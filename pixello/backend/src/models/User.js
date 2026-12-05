import { query, queryOne, execute, getConnection } from '../config/database.js';

class User {
  static async create(userData) {
    const sql = `
      INSERT INTO users (email, password_hash, full_name, phone, role, avatar_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      userData.email,
      userData.password_hash,
      userData.full_name,
      userData.phone || null,
      userData.role,
      userData.avatar_url || null,
    ]);
    return result.insertId;
  }

  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    return await queryOne(sql, [email]);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM users WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async update(id, userData) {
    const fields = [];
    const values = [];

    if (userData.full_name) {
      fields.push('full_name = ?');
      values.push(userData.full_name);
    }
    if (userData.phone) {
      fields.push('phone = ?');
      values.push(userData.phone);
    }
    if (userData.avatar_url) {
      fields.push('avatar_url = ?');
      values.push(userData.avatar_url);
    }
    if (userData.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(userData.is_active);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async deactivate(id) {
    const sql = 'UPDATE users SET is_active = 0 WHERE id = ?';
    await execute(sql, [id]);
    return true;
  }

  static async findAll({ role, limit = 50, offset = 0 } = {}) {
    let sql = 'SELECT id, email, full_name, phone, role, avatar_url, is_active, created_at FROM users';
    const conditions = [];
    const values = [];

    if (role) {
      conditions.push('role = ?');
      values.push(role);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    values.push(limit, offset);

    return await query(sql, values);
  }

  static async comparePassword(candidatePassword, hashedPassword) {
    const bcrypt = await import('bcrypt');
    return await bcrypt.compare(candidatePassword, hashedPassword);
  }

  static async hashPassword(password) {
    const bcrypt = await import('bcrypt');
    return await bcrypt.hash(password, 10);
  }

  static async delete(id) {
    const sql = 'DELETE FROM users WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

export { User };