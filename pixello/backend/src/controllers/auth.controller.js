import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User, CustomerProfile } from '../models/index.js';
import { config } from '../config/env.js';

// Generate JWT tokens
const signToken = (payload, secret, expiresIn) => {
  return jwt.sign(payload, secret, { expiresIn });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken({ id: user.id, role: user.role }, config.jwtSecret, config.jwtExpiresIn);

  const tokenRefresh = signToken({ id: user.id }, config.jwtRefreshSecret, config.jwtRefreshExpiresIn);

  // Don't include password in response
  const userData = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    phone: user.phone,
    role: user.role,
    avatar_url: user.avatar_url,
    is_active: user.is_active,
    created_at: user.created_at,
  };

  res.status(statusCode).json({
    status: 'success',
    token,
    token_refresh: tokenRefresh,
    data: {
      user: userData,
    },
  });
};

const register = async (req, res, next) => {
  try {
    const { email, password, full_name, phone, role } = req.body;

    if (!['customer', 'professional'].includes(role)) {
      return res.status(400).json({ status: 'error', message: 'Choose either Customer or Professional account.' });
    }

    // Check if email already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Email already exists. Please use a different email.',
      });
    }

    // Hash password
    const passwordHash = await User.hashPassword(password);

    // Create user
    const userId = await User.create({
      email,
      password_hash: passwordHash,
      full_name,
      phone,
      role,
    });

    // Create profile based on role
    if (role === 'customer') {
      await CustomerProfile.create(userId, {});
    } else if (role === 'professional') {
      // Default profile will be created later via complete-profile endpoint
    }

    // Get the newly created user
    const user = await User.findById(userId);

    createSendToken(user, 201, res);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if email and password exist
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide email and password.',
      });
    }

    // Get user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials.',
      });
    }

    // Check if password is correct
    const isMatch = await User.comparePassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials.',
      });
    }

    if (user.role === 'business') {
      return res.status(403).json({ status: 'error', message: 'Business accounts are no longer supported. Please contact support for assistance.' });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is deactivated. Please contact support.',
      });
    }

    createSendToken(user, 200, res);
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        status: 'error',
        message: 'Refresh token is required.',
      });
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.jwtRefreshSecret);
    } catch (err) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid refresh token.',
      });
    }

    // Get user
    const user = await User.findById(decoded.id);
    if (!user || !user.is_active || user.role === 'business') {
      return res.status(401).json({
        status: 'error',
        message: 'User not found or deactivated.',
      });
    }

    createSendToken(user, 200, res);
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          phone: user.phone,
          role: user.role,
          avatar_url: user.avatar_url,
          is_active: user.is_active,
          created_at: user.created_at,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  createSendToken,
  signToken,
};