import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import { User } from '../models/index.js';
import { config } from '../config/env.js';

const verifyToken = promisify(jwt.verify).bind(jwt);

const authMiddleware = async (req, res, next) => {
  let token;

  // Get token from Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Get token from cookies (for refresh token flow)
  if (!token && req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'You are not logged in! Please log in to access this resource.',
    });
  }

  try {
    // Verify token
    const decoded = await verifyToken(token, config.jwtSecret);

    // Attach user to request
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid token. Please log in again.',
    });
  }
};

const protect = authMiddleware;

// Role-based access control
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to perform this action.',
      });
    }
    next();
  };
};

// Optional auth - for endpoints that work for both logged in and non-logged users
const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = await verifyToken(token, config.jwtSecret);
      req.user = decoded;
    } catch (err) {
      // Don't throw error, just continue without user
    }
  }

  next();
};

export { authMiddleware, protect, restrictTo, optionalAuth };