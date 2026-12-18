import { logAudit } from '../utils/auditLogger.js';

export const auditMiddleware = (action, resource) => (req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode < 400 && req.user) {
      logAudit({
        userId: req.user._id,
        action,
        resource,
        resourceId: req.params.id || body?.data?._id,
        details: { method: req.method, path: req.path },
        ip: req.ip,
        userAgent: req.get('user-agent'),
      });
    }
    return originalJson(body);
  };
  next();
};
