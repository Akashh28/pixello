import { query, queryOne, execute } from '../config/database.js';

class ProfessionalProfile {
  static async create(userId, profileData) {
    const sql = `
      INSERT INTO professional_profiles
      (user_id, category_id, headline, bio, city, latitude, longitude, years_experience, starting_price, cover_image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      userId,
      profileData.category_id || null,
      profileData.headline || null,
      profileData.bio || null,
      profileData.city || null,
      profileData.latitude || null,
      profileData.longitude || null,
      profileData.years_experience || 0,
      profileData.starting_price || 0,
      profileData.cover_image_url || null,
    ]);
    return result.insertId;
  }

  static async findByUserId(userId) {
    const sql = `
      SELECT pp.*, c.name as category_name, c.slug as category_slug
      FROM professional_profiles pp
      JOIN categories c ON pp.category_id = c.id
      WHERE pp.user_id = ?
    `;
    return await queryOne(sql, [userId]);
  }

  static async findById(id) {
    // Validate that id is a number
    if (typeof id !== 'number' || isNaN(id)) {
      throw new Error('Invalid professional ID');
    }

    const sql = `
      SELECT pp.*, u.full_name as name, u.avatar_url, c.name as category_name, c.slug as category_slug
      FROM professional_profiles pp
      JOIN users u ON pp.user_id = u.id
      LEFT JOIN categories c ON pp.category_id = c.id
      WHERE pp.id = ? AND u.is_active = 1
    `;
    return await queryOne(sql, [id]);
  }

  static async findAll({ category_slug, city, min_price, max_price, limit = 12, offset = 0 } = {}) {
    let sql = `
      SELECT pp.*, u.full_name as name, u.avatar_url, c.name as category_name, c.slug as category_slug
      FROM professional_profiles pp
      JOIN users u ON pp.user_id = u.id
      LEFT JOIN categories c ON pp.category_id = c.id
      WHERE u.is_active = 1
    `;
    const conditions = [];
    const values = [];

    if (category_slug) {
      conditions.push('c.slug = ?');
      values.push(category_slug);
    }
    if (city) {
      conditions.push('pp.city = ?');
      values.push(city);
    }
    if (min_price !== undefined) {
      conditions.push('pp.starting_price >= ?');
      values.push(min_price);
    }
    if (max_price !== undefined) {
      conditions.push('pp.starting_price <= ?');
      values.push(max_price);
    }

    if (conditions.length > 0) {
      sql += ' AND ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY pp.rating_avg DESC, pp.review_count DESC LIMIT ? OFFSET ?';
    values.push(limit, offset);

    return await query(sql, values);
  }

  static async count({ category_id, category_slug, city, min_price, max_price, rating_min } = {}) {
    const conditions = ['u.is_active = 1'];
    const values = [];

    if (category_id) {
      conditions.push('pp.category_id = ?');
      values.push(category_id);
    }
    if (category_slug) {
      conditions.push('c.slug = ?');
      values.push(category_slug);
    }
    if (city) {
      conditions.push('pp.city = ?');
      values.push(city);
    }
    if (min_price !== undefined) {
      conditions.push('pp.starting_price >= ?');
      values.push(min_price);
    }
    if (max_price !== undefined) {
      conditions.push('pp.starting_price <= ?');
      values.push(max_price);
    }
    if (rating_min !== undefined) {
      conditions.push('pp.rating_avg >= ?');
      values.push(rating_min);
    }

    const result = await queryOne(
      `SELECT COUNT(*) AS count
       FROM professional_profiles pp
       JOIN users u ON pp.user_id = u.id
       LEFT JOIN categories c ON pp.category_id = c.id
       WHERE ${conditions.join(' AND ')}`,
      values
    );
    return Number(result?.count || 0);
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];

    if (updates.headline !== undefined) {
      fields.push('headline = ?');
      values.push(updates.headline);
    }
    if (updates.bio !== undefined) {
      fields.push('bio = ?');
      values.push(updates.bio);
    }
    if (updates.city !== undefined) {
      fields.push('city = ?');
      values.push(updates.city);
    }
    if (updates.latitude !== undefined) {
      fields.push('latitude = ?');
      values.push(updates.latitude);
    }
    if (updates.longitude !== undefined) {
      fields.push('longitude = ?');
      values.push(updates.longitude);
    }
    if (updates.years_experience !== undefined) {
      fields.push('years_experience = ?');
      values.push(updates.years_experience);
    }
    if (updates.starting_price !== undefined) {
      fields.push('starting_price = ?');
      values.push(updates.starting_price);
    }
    if (updates.cover_image_url !== undefined) {
      fields.push('cover_image_url = ?');
      values.push(updates.cover_image_url);
    }
    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE professional_profiles SET ${fields.join(', ')} WHERE id = ?`;
    await execute(sql, values);
    const owner = await queryOne('SELECT user_id FROM professional_profiles WHERE id = ?', [id]);
    return owner ? await this.findByUserId(owner.user_id) : null;
  }

  static async search({
    category_id,
    category_slug,
    city,
    min_price,
    max_price,
    rating_min,
    sort = 'rating',
    limit = 50,
    offset = 0,
  } = {}) {
    const conditions = ['u.is_active = 1'];
    const values = [];

    if (category_id) {
      conditions.push('pp.category_id = ?');
      values.push(category_id);
    }
    if (category_slug) {
      conditions.push('c.slug = ?');
      values.push(category_slug);
    }
    if (city) {
      conditions.push('pp.city = ?');
      values.push(city);
    }
    if (min_price !== undefined) {
      conditions.push('pp.starting_price >= ?');
      values.push(min_price);
    }
    if (max_price !== undefined) {
      conditions.push('pp.starting_price <= ?');
      values.push(max_price);
    }
    if (rating_min !== undefined) {
      conditions.push('pp.rating_avg >= ?');
      values.push(rating_min);
    }

    const sortOptions = {
      rating: 'pp.rating_avg DESC, pp.review_count DESC',
      reviews: 'pp.review_count DESC, pp.rating_avg DESC',
      price_asc: 'pp.starting_price ASC, pp.rating_avg DESC',
      price_desc: 'pp.starting_price DESC, pp.rating_avg DESC',
      experience: 'pp.years_experience DESC, pp.rating_avg DESC',
      newest: 'pp.id DESC',
    };
    const orderBy = sortOptions[sort] || sortOptions.rating;
    const sql = `
      SELECT pp.*, u.full_name AS name, u.avatar_url,
             c.name AS category_name, c.slug AS category_slug
      FROM professional_profiles pp
      JOIN users u ON pp.user_id = u.id
      LEFT JOIN categories c ON pp.category_id = c.id
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;
    values.push(limit, offset);
    return await query(sql, values);
  }

  static async delete(id) {
    const sql = 'DELETE FROM professional_profiles WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async updateRating(id, avgRating, reviewCount) {
    const sql = 'UPDATE professional_profiles SET rating_avg = ?, review_count = ? WHERE id = ?';
    await execute(sql, [avgRating, reviewCount, id]);
  }
}

export { ProfessionalProfile };