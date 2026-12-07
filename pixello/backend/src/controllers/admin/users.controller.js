import { User } from '../../models/User.js';
import { ProfessionalProfile } from '../../models/ProfessionalProfile.js';
import { CustomerProfile } from '../../models/CustomerProfile.js';
import { BusinessProfile } from '../../models/BusinessProfile.js';
import { queryOne, query, execute } from '../../config/database.js';

/**
 * Get all users (Admin only)
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, role, search } = req.query;

    let sql = `
      SELECT id, full_name, email, phone, role, avatar_url, is_active, created_at
      FROM users
    `;
    const conditions = [];
    const values = [];

    if (role) {
      conditions.push('role = ?');
      values.push(role);
    }

    if (search) {
      conditions.push('(full_name LIKE ? OR email LIKE ?)');
      const searchPattern = `%${search}%`;
      values.push(searchPattern, searchPattern);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    values.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const users = await query(sql, values);
    const countResult = await queryOne(
      conditions.length > 0
        ? `SELECT COUNT(*) as count FROM users WHERE ${conditions.join(' AND ')}`
        : 'SELECT COUNT(*) as count FROM users',
      conditions.length > 0
        ? values.slice(0, -2)
        : []
    );

    res.status(200).json({
      status: 'success',
      data: {
        users,
        total: countResult?.count || users.length,
        page: parseInt(page),
        totalPages: Math.ceil((countResult?.count || users.length) / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user by ID (Admin only)
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await queryOne('SELECT id, full_name, email, phone, role, avatar_url, is_active, created_at FROM users WHERE id = ?', [req.params.id]);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle user status (Admin only)
 */
export const toggleUserStatus = async (req, res, next) => {
  try {
    const { is_active } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Cannot deactivate admin users',
      });
    }

    await User.update(req.params.id, { is_active });

    const updatedUser = await User.findById(req.params.id);

    res.status(200).json({
      status: 'success',
      message: `User ${is_active ? 'activated' : 'deactivated'} successfully`,
      data: { user: updatedUser },
    });
  } catch (error) {
    next(error);
  }
};