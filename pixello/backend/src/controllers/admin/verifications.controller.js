import { ProfessionalVerification } from '../../models/ProfessionalVerification.js';
import { User } from '../../models/User.js';
import { ProfessionalProfile } from '../../models/ProfessionalProfile.js';
import { queryOne, query, execute } from '../../config/database.js';

/**
 * Get all verifications (Admin only)
 */
export const getVerifications = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 50, search } = req.query;

    let sql = `
      SELECT v.id, v.professional_id, v.document_url, v.reason, v.status, v.admin_notes, v.created_at,
             u.full_name, u.email, u.phone, u.avatar_url,
             pp.headline, pp.bio, pp.city, pp.rating_avg
      FROM professional_verifications v
      LEFT JOIN professional_profiles pp ON v.professional_id = pp.id
      JOIN users u ON pp.user_id = u.id
    `;
    const conditions = [];
    const values = [];

    if (status !== 'all') {
      conditions.push('v.status = ?');
      values.push(status);
    }

    if (search) {
      conditions.push('(v.reason LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)');
      const searchPattern = `%${search}%`;
      values.push(searchPattern, searchPattern, searchPattern);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY v.created_at DESC LIMIT ? OFFSET ?';
    values.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const verifications = await query(sql, values);

    res.status(200).json({
      status: 'success',
      data: { verifications, total: verifications.length },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update verification status (Admin only)
 */
export const updateVerification = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const verification = await queryOne(
      'SELECT * FROM professional_verifications WHERE id = ?',
      [req.params.id]
    );

    if (!verification) {
      return res.status(404).json({
        status: 'error',
        message: 'Verification not found',
      });
    }

    if (verification.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: 'Verification already processed',
      });
    }

    // Update verification status
    await execute(
      'UPDATE professional_verifications SET status = ?, admin_notes = ? WHERE id = ?',
      [status, notes, req.params.id]
    );

    // If approved, update professional profile verification status
    if (status === 'approved') {
      await execute(
        'UPDATE professional_profiles SET is_verified = 1 WHERE id = ?',
        [verification.professional_id]
      );
    }

    const updatedVerification = await queryOne(
      `SELECT v.id, v.professional_id, v.document_url, v.status, v.admin_notes, v.created_at,
       u.full_name, u.email
       FROM professional_verifications v
       JOIN professional_profiles pp ON v.professional_id = pp.id
       JOIN users u ON pp.user_id = u.id
       WHERE v.id = ?`,
      [req.params.id]
    );

    res.status(200).json({
      status: 'success',
      message: `Verification ${status} successfully`,
      data: { verification: updatedVerification },
    });
  } catch (error) {
    next(error);
  }
};