import { getDatabase } from '../db/database.js';
import { CustomerWithAddress, getCustomerById, logAuditEvent } from './authService.js';

export interface UpdateProfileParams {
  name?: string;
  phone?: string;
}

export interface UpdateAddressParams {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
}

/**
 * Updates customer profile information (Name, Phone)
 * Scoped strictly to the authenticated customerId
 */
export async function updateCustomerProfile(
  customerId: string, 
  data: UpdateProfileParams, 
  ip: string
): Promise<CustomerWithAddress> {
  const db = getDatabase();

  const updates: string[] = [];
  const params: any[] = [];

  if (data.name !== undefined) {
    const cleanName = data.name.trim();
    if (cleanName.length < 2) {
      throw new Error('Name must be at least 2 characters.');
    }
    updates.push('name = ?');
    params.push(cleanName);
  }

  if (data.phone !== undefined) {
    const cleanPhone = data.phone.trim();
    updates.push('phone = ?');
    params.push(cleanPhone || null);
  }

  if (updates.length === 0) {
    const current = await getCustomerById(customerId);
    if (!current) throw new Error('Customer not found.');
    return current;
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(customerId);

  const query = `
    UPDATE customers 
    SET ${updates.join(', ')} 
    WHERE customer_id = ?
  `;

  const stmt = db.prepare(query);
  stmt.run(...params);

  logAuditEvent(customerId, 'UPDATE_PROFILE', ip, `Updated fields: ${Object.keys(data).join(', ')}`);

  const updated = await getCustomerById(customerId);
  if (!updated) throw new Error('Customer record not found.');
  return updated;
}

/**
 * Updates or creates customer delivery address
 * Scoped strictly to the authenticated customerId
 */
export async function updateCustomerAddress(
  customerId: string, 
  data: UpdateAddressParams, 
  ip: string
): Promise<CustomerWithAddress> {
  const db = getDatabase();

  // Validate address fields
  if (!data.fullName || data.fullName.trim().length < 2) {
    throw new Error('Full Name for delivery is required.');
  }
  if (!data.phone || data.phone.trim().length < 7) {
    throw new Error('Valid contact phone number is required.');
  }
  if (!data.street || data.street.trim().length < 3) {
    throw new Error('Street address or village details are required.');
  }
  if (!data.city || data.city.trim().length < 2) {
    throw new Error('City or District is required.');
  }
  if (!data.state || data.state.trim().length < 2) {
    throw new Error('State is required.');
  }
  if (!data.postalCode || data.postalCode.trim().length < 3) {
    throw new Error('PIN / Postal code is required.');
  }

  const cleanFullName = data.fullName.trim();
  const cleanPhone = data.phone.trim();
  const cleanStreet = data.street.trim();
  const cleanCity = data.city.trim();
  const cleanState = data.state.trim();
  const cleanPostalCode = data.postalCode.trim();
  const cleanCountry = (data.country || 'India').trim();

  // Check if default address already exists for customer
  const checkStmt = db.prepare('SELECT id FROM customer_addresses WHERE customer_id = ? AND is_default = 1');
  const existing = checkStmt.get(customerId) as { id: number } | undefined;

  if (existing) {
    // Update existing address
    const updateStmt = db.prepare(`
      UPDATE customer_addresses
      SET full_name = ?, phone = ?, street = ?, city = ?, state = ?, postal_code = ?, country = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND customer_id = ?
    `);
    updateStmt.run(cleanFullName, cleanPhone, cleanStreet, cleanCity, cleanState, cleanPostalCode, cleanCountry, existing.id, customerId);
  } else {
    // Insert new default address
    const insertStmt = db.prepare(`
      INSERT INTO customer_addresses (customer_id, full_name, phone, street, city, state, postal_code, country, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertStmt.run(customerId, cleanFullName, cleanPhone, cleanStreet, cleanCity, cleanState, cleanPostalCode, cleanCountry);
  }

  logAuditEvent(customerId, 'UPDATE_ADDRESS', ip, `Updated address: ${cleanCity}, ${cleanState}`);

  const customer = await getCustomerById(customerId);
  if (!customer) throw new Error('Customer record not found.');
  return customer;
}
