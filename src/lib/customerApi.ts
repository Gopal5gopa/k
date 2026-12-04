export interface CustomerData {
  id: number;
  customer_id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  created_at: string;
  updated_at: string;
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

export interface SecurityAuditResult {
  timestamp: string;
  tests: {
    name: string;
    status: 'PASSED' | 'FAILED';
    details: string;
  }[];
}

// Memory-only session token fallback for browsers blocking 3rd-party cookies in iframes
let inMemorySessionToken: string | null = null;

export function setMemorySessionToken(token: string | null) {
  inMemorySessionToken = token;
}

export function getMemorySessionToken(): string | null {
  return inMemorySessionToken;
}

function getAuthHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json'
  };
  if (inMemorySessionToken) {
    headers['Authorization'] = `Bearer ${inMemorySessionToken}`;
  }
  return headers;
}

/**
 * Register a new customer on the backend
 */
export async function apiRegisterCustomer(params: {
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
}): Promise<CustomerData> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    credentials: 'include', // Sends & receives HttpOnly cookie
    headers: getAuthHeaders(),
    body: JSON.stringify(params)
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Registration failed');
  }

  if (data.token) {
    setMemorySessionToken(data.token);
  }

  return data.customer;
}

/**
 * Sign in customer with email & password verified on backend with bcrypt
 */
export async function apiLoginCustomer(email: string, password: string): Promise<CustomerData> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include', // Sends & receives HttpOnly cookie
    headers: getAuthHeaders(),
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Invalid credentials');
  }

  if (data.token) {
    setMemorySessionToken(data.token);
  }

  return data.customer;
}

/**
 * Sign out customer and invalidate server session
 */
export async function apiLogoutCustomer(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: getAuthHeaders()
    });
  } finally {
    setMemorySessionToken(null);
  }
}

/**
 * Retrieve current authenticated customer from server session
 */
export async function apiGetMe(): Promise<CustomerData | null> {
  try {
    const response = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      headers: getAuthHeaders()
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data.customer || null;
  } catch {
    return null;
  }
}

/**
 * Update customer profile details (Name, Phone) in SQL Database
 */
export async function apiUpdateCustomerProfile(data: { name?: string; phone?: string }): Promise<CustomerData> {
  const response = await fetch('/api/customer/profile', {
    method: 'PUT',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to update profile');
  }

  return result.customer;
}

/**
 * Update customer delivery address in SQL Database
 */
export async function apiUpdateCustomerAddress(address: {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
}): Promise<CustomerData> {
  const response = await fetch('/api/customer/address', {
    method: 'PUT',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: JSON.stringify(address)
  });

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to update address');
  }

  return result.customer;
}

/**
 * Fetch database system status & security posture
 */
export async function apiGetSystemStatus(): Promise<any> {
  const response = await fetch('/api/system/status');
  if (!response.ok) throw new Error('Failed to fetch system status');
  return await response.json();
}

/**
 * Run internal security audit suite
 */
export async function apiRunSecurityAudit(): Promise<SecurityAuditResult> {
  const response = await fetch('/api/system/security-audit');
  if (!response.ok) throw new Error('Failed to run security audit');
  const data = await response.json();
  return data.audit;
}

/**
 * Trigger secure database backup
 */
export async function apiCreateBackup(): Promise<any> {
  const response = await fetch('/api/system/backup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ createdBy: 'admin' })
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Backup creation failed');
  }
  return data.backup;
}

/**
 * List backups
 */
export async function apiListBackups(): Promise<any[]> {
  const response = await fetch('/api/system/backups');
  const data = await response.json();
  return data.backups || [];
}

/**
 * Restore from backup
 */
export async function apiRestoreBackup(backupId: string): Promise<any> {
  const response = await fetch('/api/system/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ backupId })
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Backup restore failed');
  }
  return data;
}
