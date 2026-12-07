import { query, queryOne, execute } from '../config/database.js';

class BusinessProject {
  static async create(businessProfileId, data) {
    const result = await execute(
      `INSERT INTO business_projects
        (business_profile_id, title, description, budget, status, start_date, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        businessProfileId,
        data.title,
        data.description || null,
        data.budget ?? null,
        data.status || 'planning',
        data.start_date || null,
        data.due_date || null,
      ]
    );
    return result.insertId;
  }

  static async findByBusinessProfileId(businessProfileId) {
    return await query(
      'SELECT * FROM business_projects WHERE business_profile_id = ? ORDER BY created_at DESC',
      [businessProfileId]
    );
  }

  static async findById(id) {
    return await queryOne('SELECT * FROM business_projects WHERE id = ?', [id]);
  }

  static async update(id, data) {
    const allowed = ['title', 'description', 'budget', 'status', 'start_date', 'due_date'];
    const fields = [];
    const values = [];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(key + ' = ?');
        values.push(data[key] === '' ? null : data[key]);
      }
    }

    if (!fields.length) return await this.findById(id);
    values.push(id);
    await execute(
      'UPDATE business_projects SET ' + fields.join(', ') + ', updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      values
    );
    return await this.findById(id);
  }

  static async delete(id) {
    const result = await execute('DELETE FROM business_projects WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

export { BusinessProject };
