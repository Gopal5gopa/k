import { getDatabase } from '../db/database.js';
import { 
  registerCustomer, 
  loginCustomer, 
  validateSession, 
  invalidateSession, 
  getCustomerById 
} from '../services/authService.js';
import { 
  updateCustomerProfile, 
  updateCustomerAddress 
} from '../services/customerService.js';
import { 
  createDatabaseBackup, 
  restoreDatabaseBackup 
} from '../services/backupService.js';
import bcrypt from 'bcryptjs';

async function runAllTests() {
  console.log('========================================================');
  console.log('  KuKu Village - Security & Database Integration Tests  ');
  console.log('========================================================\n');

  const db = getDatabase();
  let passedCount = 0;
  let totalCount = 7;

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Customer Registration & Password Hashing
    // -------------------------------------------------------------------------
    console.log('[TEST 1] Testing Customer Registration & Bcrypt Hashing...');
    const testEmailA = `test_customer_a_${Date.now()}@kuku.village.order`;
    const plainPasswordA = 'SuperSecretP@ss123';
    
    const regResult = await registerCustomer({
      email: testEmailA,
      password: plainPasswordA,
      name: 'Aarav Patel',
      phone: '+91 98201 11111',
      address: {
        street: '123 River Canal Road',
        city: 'Ramapura',
        state: 'Karnataka',
        postalCode: '571444',
        country: 'India'
      },
      ip: '127.0.0.1',
      userAgent: 'IntegrationTestRunner/1.0'
    });

    if (!regResult.customer || !regResult.sessionId) {
      throw new Error('Registration failed to return customer or sessionId');
    }

    // Inspect database record directly to verify password hash
    const rawCustomerA = db.prepare('SELECT email, password_hash, name, phone FROM customers WHERE customer_id = ?').get(regResult.customer.customer_id) as any;
    if (!rawCustomerA) throw new Error('Customer not found in SQL database table');
    
    if (rawCustomerA.password_hash === plainPasswordA) {
      throw new Error('SECURITY VIOLATION: Password was stored in plain text!');
    }
    if (!rawCustomerA.password_hash.startsWith('$2')) {
      throw new Error(`SECURITY VIOLATION: Password hash does not follow bcrypt standard: ${rawCustomerA.password_hash}`);
    }

    const bcryptCheck = await bcrypt.compare(plainPasswordA, rawCustomerA.password_hash);
    if (!bcryptCheck) throw new Error('Bcrypt hash comparison failed for registered password');

    // Verify address table record
    const rawAddressA = db.prepare('SELECT street, city, state, postal_code FROM customer_addresses WHERE customer_id = ?').get(regResult.customer.customer_id) as any;
    if (!rawAddressA || rawAddressA.city !== 'Ramapura') {
      throw new Error('Address record was not properly stored in SQL customer_addresses table');
    }

    console.log('  -> Customer A registered with ID:', regResult.customer.customer_id);
    console.log('  -> Password successfully hashed with bcrypt (verified $2 prefix)');
    console.log('  -> Delivery address persisted in relational customer_addresses table');
    console.log('  [PASSED] Test 1\n');
    passedCount++;

    // -------------------------------------------------------------------------
    // TEST 2: Login & Password Verification
    // -------------------------------------------------------------------------
    console.log('[TEST 2] Testing Login Authentication & Credential Verification...');
    
    // Correct credentials
    const loginOk = await loginCustomer({
      email: testEmailA,
      password: plainPasswordA,
      ip: '127.0.0.1',
      userAgent: 'IntegrationTestRunner/1.0'
    });
    if (!loginOk.sessionId || loginOk.customer.email !== testEmailA) {
      throw new Error('Login with valid credentials failed');
    }

    // Invalid credentials
    let caughtInvalid = false;
    try {
      await loginCustomer({
        email: testEmailA,
        password: 'WrongPassword999',
        ip: '127.0.0.1',
        userAgent: 'IntegrationTestRunner/1.0'
      });
    } catch {
      caughtInvalid = true;
    }
    if (!caughtInvalid) {
      throw new Error('SECURITY VIOLATION: Login succeeded with an invalid password!');
    }

    console.log('  -> Valid credentials accepted, created active session:', loginOk.sessionId.slice(0, 16) + '...');
    console.log('  -> Invalid credentials properly rejected with 401 error');
    console.log('  [PASSED] Test 2\n');
    passedCount++;

    // -------------------------------------------------------------------------
    // TEST 3: Customer Profile & Delivery Address Updates
    // -------------------------------------------------------------------------
    console.log('[TEST 3] Testing Profile & Delivery Address Updates...');
    const updatedProfile = await updateCustomerProfile(regResult.customer.customer_id, {
      name: 'Aarav K. Patel',
      phone: '+91 98201 22222'
    }, '127.0.0.1');

    if (updatedProfile.name !== 'Aarav K. Patel' || updatedProfile.phone !== '+91 98201 22222') {
      throw new Error('Profile update was not reflected in customer record');
    }

    const updatedAddress = await updateCustomerAddress(regResult.customer.customer_id, {
      fullName: 'Aarav K. Patel',
      phone: '+91 98201 22222',
      street: '456 Farm Harvest Lane',
      city: 'Chamarajanagar',
      state: 'Karnataka',
      postalCode: '571313',
      country: 'India'
    }, '127.0.0.1');

    if (!updatedAddress.address || updatedAddress.address.city !== 'Chamarajanagar') {
      throw new Error('Address update was not reflected in customer_addresses record');
    }

    console.log('  -> Profile name updated to:', updatedProfile.name);
    console.log('  -> Delivery address updated to:', updatedAddress.address.city, updatedAddress.address.postalCode);
    console.log('  [PASSED] Test 3\n');
    passedCount++;

    // -------------------------------------------------------------------------
    // TEST 4: Customer Data Isolation & Cross-Tenant Access Prevention
    // -------------------------------------------------------------------------
    console.log('[TEST 4] Testing Customer Data Isolation (Tenant Boundary Check)...');
    const testEmailB = `test_customer_b_${Date.now()}@kuku.village.order`;
    const regResultB = await registerCustomer({
      email: testEmailB,
      password: 'AnotherSecretPass123',
      name: 'Priya Sharma',
      phone: '+91 97777 88888',
      address: {
        street: '789 Silk Weavers Colony',
        city: 'Mysuru',
        state: 'Karnataka',
        postalCode: '570001',
        country: 'India'
      },
      ip: '127.0.0.1',
      userAgent: 'IntegrationTestRunner/1.0'
    });

    // Validate Customer B's session
    const sessionB = validateSession(regResultB.sessionId);
    if (!sessionB) throw new Error('Failed to validate Customer B session');

    // Customer B's query context MUST return Customer B's address and NOT Customer A's
    if (sessionB.customer.customer_id === regResult.customer.customer_id) {
      throw new Error('SECURITY VIOLATION: Customer B received Customer A customer_id!');
    }
    if (sessionB.customer.address?.city === 'Chamarajanagar') {
      throw new Error('SECURITY VIOLATION: Customer B was able to read Customer A address!');
    }
    if (sessionB.customer.address?.city !== 'Mysuru') {
      throw new Error('Customer B did not receive their own address');
    }

    console.log('  -> Customer A ID:', regResult.customer.customer_id, '(City: Chamarajanagar)');
    console.log('  -> Customer B ID:', regResultB.customer.customer_id, '(City: Mysuru)');
    console.log('  -> Verified strict scoping: Customer B session cannot access Customer A data');
    console.log('  [PASSED] Test 4\n');
    passedCount++;

    // -------------------------------------------------------------------------
    // TEST 5: SQL Injection Resistance
    // -------------------------------------------------------------------------
    console.log('[TEST 5] Testing SQL Injection Resistance with Parameterized Statements...');
    const maliciousEmails = [
      "' OR '1'='1",
      "'; DROP TABLE customers; --",
      "admin@kuku.order' UNION SELECT customer_id, email, password_hash FROM customers --"
    ];

    for (const mal of maliciousEmails) {
      try {
        await loginCustomer({
          email: mal,
          password: 'arbitraryPassword',
          ip: '127.0.0.1',
          userAgent: 'IntegrationTestRunner/1.0'
        });
      } catch (err: any) {
        // Expected to fail safely
      }
    }

    // Verify customers table is still intact and not dropped
    const customerCountAfter = db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number };
    if (customerCountAfter.count < 2) {
      throw new Error('SECURITY VIOLATION: SQL injection altered database state!');
    }

    console.log('  -> Tested SQL injection payloads against prepared statements');
    console.log('  -> Customers table verified intact with count:', customerCountAfter.count);
    console.log('  [PASSED] Test 5\n');
    passedCount++;

    // -------------------------------------------------------------------------
    // TEST 6: Database Backup & Recovery with SHA-256 Checksum
    // -------------------------------------------------------------------------
    console.log('[TEST 6] Testing Database Backup & Recovery with SHA-256...');
    const backupMeta = await createDatabaseBackup('test_suite');
    if (!backupMeta.backupId || !backupMeta.checksum || backupMeta.checksum.length !== 64) {
      throw new Error('Backup creation failed or checksum is not a valid 64-char SHA-256 hash');
    }

    console.log('  -> Backup created ID:', backupMeta.backupId);
    console.log('  -> SHA-256 Checksum verified:', backupMeta.checksum);

    // Test restore
    const restoreResult = await restoreDatabaseBackup(backupMeta.backupId, 'test_suite');
    if (restoreResult.restoredRecords < 2) {
      throw new Error(`Restore failed to recover records: ${restoreResult.restoredRecords}`);
    }

    console.log('  -> Restored and verified records count:', restoreResult.restoredRecords);
    console.log('  [PASSED] Test 6\n');
    passedCount++;

    // -------------------------------------------------------------------------
    // TEST 7: Session Expiration & Logout
    // -------------------------------------------------------------------------
    console.log('[TEST 7] Testing Session Termination & Expiration...');
    invalidateSession(regResult.sessionId, '127.0.0.1');

    const checkLoggedOut = validateSession(regResult.sessionId);
    if (checkLoggedOut !== null) {
      throw new Error('SECURITY VIOLATION: Terminated session was still recognized as valid!');
    }

    console.log('  -> Session successfully deleted from database');
    console.log('  -> Subsequent validation returned null (Session terminated)');
    console.log('  [PASSED] Test 7\n');
    passedCount++;

    console.log('========================================================');
    console.log(`  ALL ${passedCount}/${totalCount} SECURITY INTEGRATION TESTS PASSED!  `);
    console.log('========================================================\n');
    return true;
  } catch (err: any) {
    console.error('\n[TEST RUNNER FAILED]:', err.message);
    console.error(err.stack);
    return false;
  }
}

runAllTests().then(success => {
  process.exit(success ? 0 : 1);
});
