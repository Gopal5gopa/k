import { Router } from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { 
  updateCustomerProfile, 
  updateCustomerAddress 
} from '../services/customerService.js';
import { getCustomerById } from '../services/authService.js';
import { getDatabase } from '../db/database.js';

export const customerRouter = Router();

// Protect ALL customer routes with requireAuth
customerRouter.use(requireAuth);

// GET /api/customer/profile
customerRouter.get('/profile', async (req: AuthenticatedRequest, res) => {
  try {
    const customerId = req.customer!.customer_id;
    const profile = await getCustomerById(customerId);

    if (!profile) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    return res.json({
      success: true,
      customer: profile
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Server error' });
  }
});

// PUT /api/customer/profile (Update name or phone)
customerRouter.put('/profile', async (req: AuthenticatedRequest, res) => {
  try {
    const customerId = req.customer!.customer_id;
    const { name, phone } = req.body;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';

    // Prevent storing sensitive payment data
    if (req.body.cardNumber || req.body.cvv || req.body.expiryDate) {
      return res.status(400).json({
        success: false,
        error: 'Security alert: Storing payment card numbers or CVV in customer profile is strictly prohibited.'
      });
    }

    const updated = await updateCustomerProfile(customerId, { name, phone }, ip);

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      customer: updated
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      error: error.message || 'Profile update failed'
    });
  }
});

// PUT /api/customer/address (Update delivery address)
customerRouter.put('/address', async (req: AuthenticatedRequest, res) => {
  try {
    const customerId = req.customer!.customer_id;
    const { fullName, phone, street, city, state, postalCode, country } = req.body;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';

    const updated = await updateCustomerAddress(
      customerId, 
      { fullName, phone, street, city, state, postalCode, country },
      ip
    );

    return res.json({
      success: true,
      message: 'Delivery address updated successfully',
      customer: updated
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      error: error.message || 'Address update failed'
    });
  }
});

// GET /api/customer/audit-logs (Customer can review their own security logs)
customerRouter.get('/audit-logs', (req: AuthenticatedRequest, res) => {
  try {
    const customerId = req.customer!.customer_id;
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT id, action, ip_address, details, timestamp
      FROM audit_logs
      WHERE customer_id = ?
      ORDER BY timestamp DESC
      LIMIT 20
    `);
    const logs = stmt.all(customerId);

    return res.json({
      success: true,
      logs
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Failed to fetch logs' });
  }
});
