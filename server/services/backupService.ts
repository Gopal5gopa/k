import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getDatabase } from '../db/database.js';
import { logAuditEvent } from './authService.js';

const BACKUP_DIR = path.resolve(process.cwd(), 'data', 'backups');
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

export interface BackupMetadata {
  backupId: string;
  fileName: string;
  checksum: string;
  recordCount: number;
  createdAt: string;
  createdBy: string;
  sizeBytes: number;
}

/**
 * Creates a verified point-in-time snapshot of the database
 * Calculates SHA-256 checksum and saves metadata
 */
export async function createDatabaseBackup(createdBy: string = 'admin'): Promise<BackupMetadata> {
  const db = getDatabase();

  // 1. Collect records from tables
  const customers = db.prepare('SELECT id, customer_id, email, password_hash, name, phone, role, created_at, updated_at FROM customers').all();
  const addresses = db.prepare('SELECT id, customer_id, full_name, phone, street, city, state, postal_code, country, is_default, created_at, updated_at FROM customer_addresses').all();
  const auditLogs = db.prepare('SELECT id, customer_id, action, ip_address, details, timestamp FROM audit_logs ORDER BY id DESC LIMIT 200').all();

  const totalRecords = customers.length + addresses.length;

  const backupPayload = {
    version: '1.0',
    exportTimestamp: new Date().toISOString(),
    system: 'KuKu Village Customer Data Storage System',
    tables: {
      customers,
      addresses,
      auditLogs
    }
  };

  const backupJson = JSON.stringify(backupPayload, null, 2);

  // 2. Compute SHA-256 Checksum
  const checksum = crypto.createHash('sha256').update(backupJson).digest('hex');

  // 3. Write backup file
  const backupId = `backup_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const fileName = `${backupId}.json`;
  const filePath = path.join(BACKUP_DIR, fileName);

  fs.writeFileSync(filePath, backupJson, 'utf-8');
  const stats = fs.statSync(filePath);

  // 4. Save metadata in database
  const stmt = db.prepare(`
    INSERT INTO backups_metadata (backup_id, file_name, checksum, record_count, created_by)
    VALUES (?, ?, ?, ?, ?)
  `);
  stmt.run(backupId, fileName, checksum, totalRecords, createdBy);

  logAuditEvent(null, 'BACKUP_CREATED', 'server', `Backup ${backupId} created with ${totalRecords} records. Checksum: ${checksum.slice(0, 8)}...`);

  return {
    backupId,
    fileName,
    checksum,
    recordCount: totalRecords,
    createdAt: new Date().toISOString(),
    createdBy,
    sizeBytes: stats.size
  };
}

/**
 * Lists all available database backups with checksums
 */
export function listBackups(): BackupMetadata[] {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT backup_id, file_name, checksum, record_count, created_at, created_by
    FROM backups_metadata
    ORDER BY created_at DESC
  `);
  const rows = stmt.all() as any[];

  return rows.map(row => {
    const filePath = path.join(BACKUP_DIR, row.file_name);
    let sizeBytes = 0;
    try {
      if (fs.existsSync(filePath)) {
        sizeBytes = fs.statSync(filePath).size;
      }
    } catch {}
    return {
      backupId: row.backup_id,
      fileName: row.file_name,
      checksum: row.checksum,
      recordCount: row.record_count,
      createdAt: row.created_at,
      createdBy: row.created_by,
      sizeBytes
    };
  });
}

/**
 * Restores customer database from a backup
 * Verifies SHA-256 checksum to prevent corrupted or tampered data from loading
 */
export async function restoreDatabaseBackup(backupId: string, restoredBy: string = 'admin'): Promise<{ restoredRecords: number; backupId: string }> {
  const db = getDatabase();

  // Find metadata
  const metaStmt = db.prepare('SELECT backup_id, file_name, checksum FROM backups_metadata WHERE backup_id = ?');
  const metadata = metaStmt.get(backupId) as { backup_id: string; file_name: string; checksum: string } | undefined;

  if (!metadata) {
    throw new Error(`Backup with ID ${backupId} not found in catalog.`);
  }

  const filePath = path.join(BACKUP_DIR, metadata.file_name);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Backup file ${metadata.file_name} does not exist on disk.`);
  }

  const backupJson = fs.readFileSync(filePath, 'utf-8');

  // Verify SHA-256 integrity
  const calculatedChecksum = crypto.createHash('sha256').update(backupJson).digest('hex');
  if (calculatedChecksum !== metadata.checksum) {
    logAuditEvent(null, 'BACKUP_INTEGRITY_FAILED', 'server', `Tamper/Checksum mismatch on ${backupId}`);
    throw new Error('Backup integrity verification failed: Checksum mismatch! Restore aborted for security.');
  }

  const data = JSON.parse(backupJson);
  if (!data.tables || !Array.isArray(data.tables.customers)) {
    throw new Error('Invalid backup file schema structure.');
  }

  // Transactional restore
  db.exec('BEGIN TRANSACTION;');
  try {
    // Restore customers
    const insertCust = db.prepare(`
      INSERT OR REPLACE INTO customers (id, customer_id, email, password_hash, name, phone, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of data.tables.customers) {
      insertCust.run(c.id, c.customer_id, c.email, c.password_hash, c.name, c.phone, c.role || 'customer', c.created_at, c.updated_at);
    }

    // Restore addresses
    if (Array.isArray(data.tables.addresses)) {
      const insertAddr = db.prepare(`
        INSERT OR REPLACE INTO customer_addresses (id, customer_id, full_name, phone, street, city, state, postal_code, country, is_default, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const a of data.tables.addresses) {
        insertAddr.run(a.id, a.customer_id, a.full_name, a.phone, a.street, a.city, a.state, a.postal_code, a.country || 'India', a.is_default ?? 1, a.created_at, a.updated_at);
      }
    }

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw new Error(`Database restore transaction failed: ${err instanceof Error ? err.message : String(err)}`);
  }

  const restoredCount = (data.tables.customers?.length || 0) + (data.tables.addresses?.length || 0);
  logAuditEvent(null, 'BACKUP_RESTORED', 'server', `Successfully restored ${restoredCount} records from backup ${backupId} by ${restoredBy}`);

  return {
    restoredRecords: restoredCount,
    backupId
  };
}
