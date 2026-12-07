import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import { User } from '../models/index.js';
import { config } from '../config/env.js';

const verifyToken = promisify(jwt.verify).bind(jwt);
const tokenOptions = { algorithms: ['HS256'] };

const readBearerToken = (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
};

const authMiddleware = async (req, res, next) => {
  const token = readBearerToken(req);

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'You are not logged in. Please log in to access this resource.',
    });
  }

  let decoded;
  try {
    decoded = await verifyToken(token, config.jwtSecret, tokenOptions);
  } catch (error) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid or expired token. Please log in again.',
    });
  }

  const userId = Number(decoded.id);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(401).json({ status: 'error', message: 'Invalid token. Please log in again.' });
  }

  // Re-read the account so deactivation and role changes take effect immediately.
  try {
    const user = await User.findById(userId);
    if (!user || !user.is_active || user.role === 'business') {
      return res.status(401).json({ status: 'error', message: 'Your account is unavailable. Please log in again.' });
    }
    req.user = { id: user.id, role: user.role, email: user.email };
    return next();
  } catch (error) {
    return next(error);
  }
};

const protect = authMiddleware;

const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      status: 'error',
      message: 'You do not have permission to perform this action.',
    });
  }
  return next();
};

const optionalAuth = async (req, res, next) => {
  const token = readBearerToken(req);
  if (!token) return next();

  try {
    const decoded = await verifyToken(token, config.jwtSecret, tokenOptions);
    const user = await User.findById(Number(decoded.id));
    if (user && user.is_active && user.role !== 'business') {
      req.user = { id: user.id, role: user.role, email: user.email };
    }
  } catch (error) {
    // Public endpoints remain public when an optional token is invalid.
  }

  return next();
};

export { authMiddleware, protect, restrictTo, optionalAuth };
