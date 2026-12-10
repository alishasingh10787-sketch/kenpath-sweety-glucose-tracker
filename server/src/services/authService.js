const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { UserRole, isUserRole } = require('../constants/enums');
const { nowEpochMs, isExpiredEpoch } = require('../utils/epoch');
const {
  signAccessToken,
  createRefreshToken,
  hashToken,
} = require('../utils/tokens');

const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 10);

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    created_at: Number(row.created_at),
  };
}

function validateAuthFields({ name, email, password }, { requireName = false } = {}) {
  if (requireName && (!name || !String(name).trim())) {
    const err = new Error('Name is required.');
    err.status = 400;
    throw err;
  }
  if (!email || !String(email).trim()) {
    const err = new Error('Email is required.');
    err.status = 400;
    throw err;
  }
  if (!password) {
    const err = new Error('Password is required.');
    err.status = 400;
    throw err;
  }
  if (requireName && String(password).length < 8) {
    const err = new Error('Password must be at least 8 characters long.');
    err.status = 400;
    throw err;
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    const err = new Error('Please enter a valid email address.');
    err.status = 400;
    throw err;
  }
  return {
    name: name ? String(name).trim() : undefined,
    email: normalizedEmail,
    password: String(password),
  };
}

async function storeRefreshToken(userId, tokenHash, expiresAt, client = pool) {
  await client.query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at, created_at)
     VALUES ($1, $2, $3, $4)`,
    [userId, tokenHash, expiresAt, nowEpochMs()],
  );
}

async function issueTokens(user) {
  const accessToken = signAccessToken(user);
  const refresh = createRefreshToken();
  await storeRefreshToken(user.id, refresh.tokenHash, refresh.expiresAt);
  return {
    user: publicUser(user),
    accessToken,
    refreshToken: refresh.token,
  };
}

async function register({ name, email, password, role = UserRole.PATIENT }) {
  const fields = validateAuthFields({ name, email, password }, { requireName: true });
  if (role != null && role !== '' && !isUserRole(role)) {
    const err = new Error('Please choose Patient or Doctor.');
    err.status = 400;
    throw err;
  }
  const safeRole = isUserRole(role) ? role : UserRole.PATIENT;
  const passwordHash = await bcrypt.hash(fields.password, BCRYPT_ROUNDS);
  const createdAt = nowEpochMs();

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, created_at)
       VALUES ($1, $2, $3, $4::user_role, $5)
       RETURNING id, name, email, role, created_at`,
      [fields.name, fields.email, passwordHash, safeRole, createdAt],
    );
    return issueTokens(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      const conflict = new Error('An account with this email already exists.');
      conflict.status = 409;
      throw conflict;
    }
    throw err;
  }
}

async function login({ email, password }) {
  const fields = validateAuthFields({ email, password });
  const result = await pool.query(
    `SELECT id, name, email, role, password_hash, created_at
     FROM users
     WHERE email = $1`,
    [fields.email],
  );
  const user = result.rows[0];
  if (!user) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  const ok = await bcrypt.compare(fields.password, user.password_hash);
  if (!ok) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  return issueTokens(user);
}

async function refresh(refreshToken) {
  if (!refreshToken) {
    const err = new Error('Refresh token is required.');
    err.status = 400;
    throw err;
  }

  const tokenHash = hashToken(refreshToken);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query(
      `SELECT rt.id, rt.user_id, rt.expires_at, rt.revoked_at,
              u.id AS uid, u.name, u.email, u.role, u.created_at
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token_hash = $1
       FOR UPDATE OF rt`,
      [tokenHash],
    );
    const row = existing.rows[0];
    if (!row || row.revoked_at != null || isExpiredEpoch(row.expires_at)) {
      const err = new Error('Refresh token is invalid or expired.');
      err.status = 401;
      throw err;
    }

    await client.query(
      `UPDATE refresh_tokens SET revoked_at = $1 WHERE id = $2`,
      [nowEpochMs(), row.id],
    );

    const user = {
      id: row.uid,
      name: row.name,
      email: row.email,
      role: row.role,
      created_at: row.created_at,
    };
    const accessToken = signAccessToken(user);
    const next = createRefreshToken();
    await storeRefreshToken(user.id, next.tokenHash, next.expiresAt, client);
    await client.query('COMMIT');

    return {
      user: publicUser(user),
      accessToken,
      refreshToken: next.token,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function logout(refreshToken) {
  if (!refreshToken) return;
  const tokenHash = hashToken(refreshToken);
  await pool.query(
    `UPDATE refresh_tokens
     SET revoked_at = $1
     WHERE token_hash = $2 AND revoked_at IS NULL`,
    [nowEpochMs(), tokenHash],
  );
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  publicUser,
};
