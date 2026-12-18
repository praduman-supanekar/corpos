import AuditLog from '../models/AuditLog.js';
import ActivityLog from '../models/ActivityLog.js';

export async function logAudit({ userId, action, resource, resourceId, details, ip, userAgent }) {
  try {
    await AuditLog.create({ userId, action, resource, resourceId, details, ip, userAgent });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}

export async function logActivity({ userId, module, action, description, metadata }) {
  try {
    await ActivityLog.create({ userId, module, action, description, metadata });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
}
