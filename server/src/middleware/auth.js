const { pool } = require('../db');
const { UserRole, isUserRole } = require('../constants/enums');
const { verifyAccessToken } = require('../utils/tokens');

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      return res.status(401).json({ message: 'Access token expired or invalid.' });
    }

    const result = await pool.query(
      `SELECT id, name, email, role, created_at
       FROM users
       WHERE id = $1`,
      [payload.sub],
    );
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: Number(user.created_at),
    };
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...roles) {
  const allowed = roles.filter(isUserRole);
  return (req, res, next) => {
    if (!req.user || !allowed.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to do that.' });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole, UserRole };
