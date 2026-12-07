import { queryOne, query } from '../../config/database.js';

export const getAnalytics = async (req, res, next) => {
  try {
    const { range = '30d' } = req.query;
    const { start, end } = getDateRange(range);
    const duration = end.getTime() - start.getTime();
    const previousStart = new Date(start.getTime() - duration);
    const dateFormat = range === '1y' ? '%Y-%m' : '%Y-%m-%d';

    const [
      totalUsers,
      professionals,
      customers,
      business,
      totalRevenue,
      previousRevenue,
      bookingsCount,
      previousBookings,
      currentUsers,
      previousUsers,
      ratings,
      userGrowthRows,
      revenueRows,
      platformStats,
      categoryRows,
    ] = await Promise.all([
      queryOne('SELECT COUNT(*) AS count FROM users'),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE role = ?', ['professional']),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE role = ?', ['customer']),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE role = ?', ['business']),
      queryOne("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'success' AND paid_at BETWEEN ? AND ?", [start, end]),
      queryOne("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'success' AND paid_at BETWEEN ? AND ?", [previousStart, start]),
      queryOne('SELECT COUNT(*) AS count FROM bookings WHERE created_at BETWEEN ? AND ?', [start, end]),
      queryOne('SELECT COUNT(*) AS count FROM bookings WHERE created_at BETWEEN ? AND ?', [previousStart, start]),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE created_at BETWEEN ? AND ?', [start, end]),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE created_at BETWEEN ? AND ?', [previousStart, start]),
      queryOne('SELECT COALESCE(AVG(rating), 0) AS average, COUNT(*) AS count FROM reviews WHERE is_hidden = 0'),
      query(
        `SELECT DATE_FORMAT(created_at, '${dateFormat}') AS bucket, COUNT(*) AS value
         FROM users WHERE created_at BETWEEN ? AND ?
         GROUP BY bucket ORDER BY MIN(created_at) ASC`,
        [start, end]
      ),
      query(
        `SELECT DATE_FORMAT(paid_at, '${dateFormat}') AS bucket, COALESCE(SUM(amount), 0) AS value
         FROM payments WHERE status = 'success' AND paid_at BETWEEN ? AND ?
         GROUP BY bucket ORDER BY MIN(paid_at) ASC`,
        [start, end]
      ),
      getPlatformStats(),
      query(
        `SELECT c.name, COUNT(b.id) AS bookings
         FROM bookings b
         JOIN services s ON b.service_id = s.id
         JOIN professional_profiles pp ON b.professional_id = pp.id
         JOIN categories c ON pp.category_id = c.id
         WHERE b.created_at BETWEEN ? AND ?
         GROUP BY c.id, c.name
         ORDER BY bookings DESC
         LIMIT 6`,
        [start, end]
      ),
    ]);

    const revenueGrowth = calculateGrowth(Number(totalRevenue?.total || 0), Number(previousRevenue?.total || 0));
    const usersGrowth = calculateGrowth(Number(currentUsers?.count || 0), Number(previousUsers?.count || 0));
    const bookingsGrowth = calculateGrowth(Number(bookingsCount?.count || 0), Number(previousBookings?.count || 0));
    const categoryTotal = categoryRows.reduce((sum, row) => sum + Number(row.bookings || 0), 0);
    const popularCategories = categoryRows.map((row) => ({
      name: row.name,
      bookings: Number(row.bookings || 0),
      percentage: categoryTotal ? Number(((Number(row.bookings || 0) / categoryTotal) * 100).toFixed(1)) : 0,
    }));

    return res.status(200).json({
      status: 'success',
      data: {
        overview: {
          total_revenue: Number(totalRevenue?.total || 0),
          users: {
            total: Number(totalUsers?.count || 0),
            professionals: Number(professionals?.count || 0),
            business: Number(business?.count || 0),
            customers: Number(customers?.count || 0),
            growth: usersGrowth,
          },
          bookings: {
            total: Number(bookingsCount?.count || 0),
            growth: bookingsGrowth,
          },
          ratings: {
            average: Number(ratings?.average || 0),
            count: Number(ratings?.count || 0),
          },
          revenue_growth: revenueGrowth,
          users_growth: usersGrowth,
        },
        userGrowth: userGrowthRows.map((row) => ({ label: formatBucket(row.bucket, range), value: Number(row.value || 0) })),
        revenue: revenueRows.map((row) => ({ label: formatBucket(row.bucket, range), value: Number(row.value || 0) })),
        growth: { users: usersGrowth, revenue: revenueGrowth },
        platform_stats: platformStats,
        popularCategories,
        range,
      },
    });
  } catch (error) {
    return next(error);
  }
};

function getDateRange(range) {
  const daysByRange = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
  const days = daysByRange[range] || 30;
  const end = new Date();
  return { start: new Date(end.getTime() - days * 86400000), end };
}

function calculateGrowth(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function formatBucket(bucket, range) {
  if (range === '1y') {
    const [year, month] = bucket.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' });
  }
  const date = new Date(`${bucket}T00:00:00Z`);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

async function getPlatformStats() {
  const [totalServices, totalReviews, pendingVerifications] = await Promise.all([
    queryOne('SELECT COUNT(*) AS count FROM services WHERE is_active = 1'),
    queryOne('SELECT COUNT(*) AS count FROM reviews WHERE is_hidden = 0'),
    queryOne("SELECT COUNT(*) AS count FROM professional_verifications WHERE status = 'pending'"),
  ]);

  return {
    total_services: Number(totalServices?.count || 0),
    total_reviews: Number(totalReviews?.count || 0),
    pending_verifications: Number(pendingVerifications?.count || 0),
  };
}
