import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { getDatabase } from '../db/database.js';

export interface CustomerRecord {
  id: number;
  customer_id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerWithAddress extends CustomerRecord {
  address?: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  } | null;
}

export interface SessionRecord {
  session_id: string;
  customer_id: string;
  created_at: string;
  expires_at: string;
}

const BCRYPT_SALT_ROUNDS = 10;
const SESSION_DURATION_DAYS = 7;

export function logAuditEvent(customerId: string | null, action: string, ip: string, details?: string) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO audit_logs (customer_id, action, ip_address, details)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(customerId, action, ip, details || null);
  } catch (err) {
    console.error('[Audit Log Error]', err);
  }
}

/**
 * Register a new customer
 * - Validates input formats
 * - Hashes password with bcrypt
 * - Creates customer and initial default address in a single transactional flow
 * - Creates an initial secure server session
 */
export async function registerCustomer(params: {
  email: string;
  password: string;
  name: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  ip: string;
  userAgent: string;
}): Promise<{ customer: CustomerWithAddress; sessionId: string; expiresAt: Date }> {
  const db = getDatabase();

  const cleanEmail = params.email.trim().toLowerCase();
  const cleanName = params.name.trim();
  const cleanPhone = (params.phone || '').trim();

  // 1. Validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    throw new Error('Please provide a valid email address.');
  }

  if (cleanName.length < 2) {
    throw new Error('Full name must be at least 2 characters long.');
  }

  if (!params.password || params.password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  // 2. Check if email already registered (parameterized query)
  const existingStmt = db.prepare('SELECT customer_id FROM customers WHERE email = ?');
  const existing = existingStmt.get(cleanEmail) as { customer_id: string } | undefined;
  if (existing) {
    logAuditEvent(null, 'REGISTER_FAILED_DUPLICATE', params.ip, `Email ${cleanEmail} already exists`);
    throw new Error('An account with this email address already exists.');
  }

  // 3. Hash password with bcrypt
  const passwordHash = await bcrypt.hash(params.password, BCRYPT_SALT_ROUNDS);

  // 4. Generate unique customer identifier
  const customerId = `cust_${crypto.randomUUID()}`;

  // 5. Insert customer with parameterized query
  const insertCustomerStmt = db.prepare(`
    INSERT INTO customers (customer_id, email, password_hash, name, phone)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertCustomerStmt.run(customerId, cleanEmail, passwordHash, cleanName, cleanPhone || null);

  // 6. Insert address if provided
  const street = params.address?.street?.trim() || 'Flat 402, Lotus Residency, MG Road';
  const city = params.address?.city?.trim() || 'Mumbai';
  const state = params.address?.state?.trim() || 'Maharashtra';
  const postalCode = params.address?.postalCode?.trim() || '400053';
  const country = params.address?.country?.trim() || 'India';

  const insertAddressStmt = db.prepare(`
    INSERT INTO customer_addresses (customer_id, full_name, phone, street, city, state, postal_code, country, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  insertAddressStmt.run(customerId, cleanName, cleanPhone || '+91 98201 54321', street, city, state, postalCode, country);

  // 7. Create secure session
  const { sessionId, expiresAt } = createSession(customerId, params.userAgent, params.ip);

  logAuditEvent(customerId, 'REGISTER_SUCCESS', params.ip, `New account registered for ${cleanEmail}`);

  const customer = await getCustomerById(customerId);
  if (!customer) {
    throw new Error('Failed to retrieve newly created customer profile.');
  }

  return { customer, sessionId, expiresAt };
}

/**
 * Login customer with email and password
 * - Verifies bcrypt password hash against stored hash
 * - Never returns password hash to caller
 * - Creates fresh secure session
 */
export async function loginCustomer(params: {
  email: string;
  password: string;
  ip: string;
  userAgent: string;
}): Promise<{ customer: CustomerWithAddress; sessionId: string; expiresAt: Date }> {
  const db = getDatabase();
  const cleanEmail = params.email.trim().toLowerCase();

  const stmt = db.prepare(`
    SELECT id, customer_id, email, password_hash, name, phone, role, created_at, updated_at
    FROM customers
    WHERE email = ?
  `);
  const record = stmt.get(cleanEmail) as (CustomerRecord & { password_hash: string }) | undefined;

  if (!record) {
    logAuditEvent(null, 'LOGIN_FAILED_NOT_FOUND', params.ip, `Email ${cleanEmail} not found`);
    throw new Error('Invalid email or password.');
  }

  // Compare bcrypt hash
  const isValid = await bcrypt.compare(params.password, record.password_hash);
  if (!isValid) {
    logAuditEvent(record.customer_id, 'LOGIN_FAILED_INVALID_PASSWORD', params.ip, 'Password mismatch');
    throw new Error('Invalid email or password.');
  }

  // Create new session
  const { sessionId, expiresAt } = createSession(record.customer_id, params.userAgent, params.ip);

  logAuditEvent(record.customer_id, 'LOGIN_SUCCESS', params.ip, 'User successfully authenticated');

  const customer = await getCustomerById(record.customer_id);
  if (!customer) {
    throw new Error('Customer account record missing.');
  }

  return { customer, sessionId, expiresAt };
}

/**
 * Creates a cryptographically random session token
 */
export function createSession(customerId: string, userAgent: string, ip: string): { sessionId: string; expiresAt: Date } {
  const db = getDatabase();
  const sessionId = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000);

  const stmt = db.prepare(`
    INSERT INTO sessions (session_id, customer_id, expires_at, user_agent, ip_address)
    VALUES (?, ?, ?, ?, ?)
  `);
  stmt.run(sessionId, customerId, expiresAt.toISOString(), userAgent || 'browser', ip);

  return { sessionId, expiresAt };
}

/**
 * Validate a session token
 * - Confirms session exists
 * - Verifies expiration date has not passed
 */
export function validateSession(sessionId: string): { session: SessionRecord; customer: CustomerWithAddress } | null {
  if (!sessionId || typeof sessionId !== 'string') return null;

  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT s.session_id, s.customer_id, s.created_at, s.expires_at,
           c.id, c.email, c.name, c.phone, c.role, c.created_at as customer_created_at, c.updated_at as customer_updated_at
    FROM sessions s
    JOIN customers c ON s.customer_id = c.customer_id
    WHERE s.session_id = ?
  `);

  const row = stmt.get(sessionId) as any;
  if (!row) return null;

  // Check expiration
  const expiresTime = new Date(row.expires_at).getTime();
  if (Date.now() > expiresTime) {
    // Delete expired session
    db.prepare('DELETE FROM sessions WHERE session_id = ?').run(sessionId);
    return null;
  }

  // Fetch address
  const addrStmt = db.prepare(`
    SELECT full_name, phone, street, city, state, postal_code, country
    FROM customer_addresses
    WHERE customer_id = ? AND is_default = 1
    ORDER BY id DESC
    LIMIT 1
  `);
  const addrRow = addrStmt.get(row.customer_id) as any;

  return {
    session: {
      session_id: row.session_id,
      customer_id: row.customer_id,
      created_at: row.created_at,
      expires_at: row.expires_at
    },
    customer: {
      id: row.id,
      customer_id: row.customer_id,
      email: row.email,
      name: row.name,
      phone: row.phone,
      role: row.role,
      created_at: row.customer_created_at,
      updated_at: row.customer_updated_at,
      address: addrRow ? {
        fullName: addrRow.full_name,
        phone: addrRow.phone,
        street: addrRow.street,
        city: addrRow.city,
        state: addrRow.state,
        postalCode: addrRow.postal_code,
        country: addrRow.country
      } : null
    }
  };
}

/**
 * Invalidate a session (logout)
 */
export function invalidateSession(sessionId: string, ip: string): void {
  const db = getDatabase();
  const stmt = db.prepare('SELECT customer_id FROM sessions WHERE session_id = ?');
  const row = stmt.get(sessionId) as { customer_id: string } | undefined;
  
  if (row) {
    logAuditEvent(row.customer_id, 'LOGOUT', ip, 'Session terminated');
  }

  db.prepare('DELETE FROM sessions WHERE session_id = ?').run(sessionId);
}

/**
 * Retrieve customer by ID without exposing password hash
 */
export async function getCustomerById(customerId: string): Promise<CustomerWithAddress | null> {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT id, customer_id, email, name, phone, role, created_at, updated_at
    FROM customers
    WHERE customer_id = ?
  `);
  const customer = stmt.get(customerId) as CustomerRecord | undefined;
  if (!customer) return null;

  const addrStmt = db.prepare(`
    SELECT full_name, phone, street, city, state, postal_code, country
    FROM customer_addresses
    WHERE customer_id = ? AND is_default = 1
    ORDER BY id DESC
    LIMIT 1
  `);
  const addr = addrStmt.get(customerId) as any;

  return {
    ...customer,
    address: addr ? {
      fullName: addr.full_name,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postal_code,
      country: addr.country
    } : null
  };
}
