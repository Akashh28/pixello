import { queryOne, query, execute } from '../../config/database.js';

/**
 * Get professional verification requests for administrators.
 */
export const getVerifications = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 50, search } = req.query;
    const safePage = Math.max(Number.parseInt(page, 10) || 1, 1);
    const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 50, 1), 100);
    const conditions = [];
    const values = [];

    if (status !== 'all') {
      conditions.push('v.status = ?');
      values.push(status);
    }
    if (search) {
      conditions.push('(v.notes LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)');
      const pattern = `%${String(search).slice(0, 100)}%`;
      values.push(pattern, pattern, pattern);
    }

    const where = conditions.length ? ' WHERE ' + conditions.join(' AND ') : '';
    const sql = `
      SELECT v.id, v.professional_id, v.document_url, v.notes, v.notes AS message, v.status,
             v.reviewed_by, v.reviewed_at, v.submitted_at, v.submitted_at AS created_at,
             v.document_url AS document_url_for_ui,
             u.full_name, u.email, u.phone, u.avatar_url,
             pp.headline, pp.bio, pp.city, pp.rating_avg
      FROM professional_verifications v
      JOIN professional_profiles pp ON v.professional_id = pp.id
      JOIN users u ON pp.user_id = u.id
      ${where}
      ORDER BY v.submitted_at DESC
      LIMIT ? OFFSET ?
    `;
    const verifications = await query(sql, [...values, safeLimit, (safePage - 1) * safeLimit]);

    return res.status(200).json({
      status: 'success',
      data: { verifications, page: safePage, limit: safeLimit },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Approve or reject a pending professional verification.
 */
export const updateVerification = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Status must be approved or rejected.' });
    }

    const verification = await queryOne(
      'SELECT * FROM professional_verifications WHERE id = ?',
      [req.params.id]
    );
    if (!verification) {
      return res.status(404).json({ status: 'error', message: 'Verification not found.' });
    }
    if (verification.status !== 'pending') {
      return res.status(409).json({ status: 'error', message: 'Verification has already been processed.' });
    }

    await execute(
      'UPDATE professional_verifications SET status = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, req.user.id, req.params.id]
    );

    if (status === 'approved') {
      await execute(
        'UPDATE professional_profiles SET is_verified = 1 WHERE id = ?',
        [verification.professional_id]
      );
    } else {
      await execute(
        'UPDATE professional_profiles SET is_verified = 0 WHERE id = ?',
        [verification.professional_id]
      );
    }

    const updatedVerification = await queryOne(
      `SELECT v.id, v.professional_id, v.document_url, v.notes, v.notes AS message, v.status,
              v.reviewed_by, v.reviewed_at, v.submitted_at, v.submitted_at AS created_at,
              v.document_url AS document_url_for_ui,
              u.full_name, u.email
       FROM professional_verifications v
       JOIN professional_profiles pp ON v.professional_id = pp.id
       JOIN users u ON pp.user_id = u.id
       WHERE v.id = ?`,
      [req.params.id]
    );

    return res.status(200).json({
      status: 'success',
      message: `Verification ${status} successfully.`,
      data: { verification: updatedVerification },
    });
  } catch (error) {
    return next(error);
  }
};
