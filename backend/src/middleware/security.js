const ROLE_RANK = {
  viewer: 1,
  operator: 2,
  manager: 3,
  admin: 4
};

export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
}

export function createRateLimiter({ windowMs = 60_000, maxRequests = 120 } = {}) {
  const buckets = new Map();

  return function rateLimit(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || 'local';
    const now = Date.now();
    const entry = buckets.get(key);

    if (!entry || now - entry.windowStart >= windowMs) {
      buckets.set(key, { windowStart: now, count: 1 });
      return next();
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      return res.status(429).json({ error: 'Rate limit exceeded' });
    }
    return next();
  };
}

export function requireRole(minimumRole = 'operator') {
  const requiredRank = ROLE_RANK[minimumRole] ?? ROLE_RANK.operator;

  return function authorize(req, res, next) {
    const rawRole = String(req.headers['x-role'] || 'operator').toLowerCase();
    const actorRank = ROLE_RANK[rawRole] ?? 0;

    if (actorRank < requiredRank) {
      return res.status(403).json({
        error: 'Forbidden',
        requiredRole: minimumRole,
        providedRole: rawRole
      });
    }
    req.actorRole = rawRole;
    return next();
  };
}