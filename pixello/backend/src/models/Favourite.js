
import { query, queryOne, execute } from '../config/database.js';

class Favourite {
  // Add favorite
  static async create(userId, professionalId) {
    const sql = `
      INSERT INTO favourites (user_id, professional_id)
      VALUES (?, ?)
    `;

    const result = await execute(sql, [userId, professionalId]);
    return result.insertId;
  }

  // Get favorites for a user
  static async findByUser(userId, limit = 50, offset = 0) {
    const sql = `
      SELECT
        f.id AS favorite_id,
        f.user_id,
        f.professional_id,
        f.created_at,
        p.id AS id,
        p.headline AS professional_headline,
        p.city AS professional_city,
        u.full_name AS name,
        u.avatar_url,
        COALESCE(pp.rating_avg, 0) AS rating_avg,
        COALESCE(pp.review_count, 0) AS review_count

      FROM favourites f

      INNER JOIN professional_profiles p
        ON f.professional_id = p.id

      INNER JOIN users u
        ON p.user_id = u.id

      LEFT JOIN (
        SELECT
          professional_id,
          AVG(rating) AS rating_avg,
          COUNT(*) AS review_count
        FROM reviews
        WHERE is_hidden = 0
        GROUP BY professional_id
      ) pp
        ON f.professional_id = pp.professional_id

      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
      LIMIT ? OFFSET ?
    `;

    return await query(sql, [userId, limit, offset]);
  }

  // Check favorite
  static async exists(userId, professionalId) {
    const sql = `
      SELECT id
      FROM favourites
      WHERE user_id = ? AND professional_id = ?
      LIMIT 1
    `;

    const result = await queryOne(sql, [userId, professionalId]);
    return !!result;
  }

  // Find favorite record
  static async findById(id) {
    const sql = `
      SELECT *
      FROM favourites
      WHERE id = ?
      LIMIT 1
    `;

    return await queryOne(sql, [id]);
  }

  // Delete favorite record
  static async delete(id) {
    const sql = `
      DELETE FROM favourites
      WHERE id = ?
    `;

    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  // Delete using user and professional IDs
  static async deleteByUserAndProfessional(userId, professionalId) {
    const sql = `
      DELETE FROM favourites
      WHERE user_id = ? AND professional_id = ?
    `;

    const result = await execute(sql, [userId, professionalId]);
    return result.affectedRows > 0;
  }

  // Find with optional filters
  static async find({
    userId,
    professionalId,
    limit = 50,
    offset = 0
  } = {}) {
    const sql = `
      SELECT
        f.id AS favorite_id,
        f.user_id,
        f.professional_id,
        f.created_at,
        p.id AS id,
        p.headline AS professional_headline,
        p.city AS professional_city,
        u.full_name AS name,
        u.avatar_url,
        COALESCE(pp.rating_avg, 0) AS rating_avg,
        COALESCE(pp.review_count, 0) AS review_count

      FROM favourites f

      INNER JOIN professional_profiles p
        ON f.professional_id = p.id

      INNER JOIN users u
        ON p.user_id = u.id

      LEFT JOIN (
        SELECT
          professional_id,
          AVG(rating) AS rating_avg,
          COUNT(*) AS review_count
        FROM reviews
        WHERE is_hidden = 0
        GROUP BY professional_id
      ) pp
        ON f.professional_id = pp.professional_id

      WHERE f.user_id = ?
      ${professionalId ? 'AND f.professional_id = ?' : ''}

      ORDER BY f.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const values = professionalId
      ? [userId, professionalId, limit, offset]
      : [userId, limit, offset];

    return await query(sql, values);
  }

  // Delete all user favorites
  static async deleteByUserId(userId) {
    const sql = `
      DELETE FROM favourites
      WHERE user_id = ?
    `;

    const result = await execute(sql, [userId]);
    return result.affectedRows > 0;
  }

  // Count favorites
  static async getFavouriteCount(professionalId) {
    const sql = `
      SELECT COUNT(*) AS count
      FROM favourites
      WHERE professional_id = ?
    `;

    const result = await query(sql, [professionalId]);
    return result[0]?.count || 0;
  }
}

export { Favourite };
