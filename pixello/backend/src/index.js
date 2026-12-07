import express from 'express';
import { setupServer, config } from './config/server.js';
import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import professionalsRoutes from './routes/professionals.routes.js';
import categoriesRoutes from './routes/categories.routes.js';
import servicesRoutes from './routes/services.routes.js';
import bookingsRoutes from './routes/bookings.routes.js';
import paymentsRoutes from './routes/payments.routes.js';
import reviewsRoutes from './routes/reviews.routes.js';
import favoritesRoutes from './routes/favorites.routes.js';
import conversationsRoutes from './routes/conversations.routes.js';
import messagesRoutes from './routes/messages.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import adminRoutes from './routes/admin.routes.js';
import teamRoutes from './routes/team.routes.js';
import projectsRoutes from './routes/projects.routes.js';

// Create Express app
const app = express();
app.disable('x-powered-by');

// Setup server middleware
setupServer(app);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/professionals', professionalsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/conversations', conversationsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/reports', reportsRoutes);
// Team and Projects routes
app.use('/api/team', teamRoutes);
app.use('/api/projects', projectsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is running properly',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.all('*', (req, res, next) => {
  res.status(404).json({
    status: 'error',
    message: `Can't find ${req.originalUrl} on this server!`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ status: 'error', message: 'Request body contains invalid JSON.' });
  }

  if (err.message === 'This origin is not allowed by the CORS policy.') {
    return res.status(403).json({ status: 'error', message: 'Origin is not allowed.' });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid token. Please log in again.',
    });
  }

  // Cast error
  if (err.name === 'CastError') {
    return res.status(400).json({
      status: 'error',
      message: `${err.path} must be a valid ${err.kind}.`,
    });
  }

  // Validation error from express-validator
  if (err.array) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: err.array(),
    });
  }

  // Mongoose duplicate key error (MySQL equivalent)
  if (err.code === 'ER_DUP_ENTRY') {
    const field = err.sqlMessage.match(/'(\w+)'/)[1];
    return res.status(400).json({
      status: 'error',
      message: `${field} already exists.`,
    });
  }

  // Default error
  const statusCode = err.statusCode || err.status || 500;
  if (statusCode >= 500) console.error(err);
  res.status(statusCode).json({
    status: 'error',
    message: statusCode >= 500 && config.nodeEnv === 'production'
      ? 'An unexpected server error occurred.'
      : (err.message || 'An unexpected error occurred'),
    ...(config.nodeEnv === 'development' && { stack: err.stack }),
  });
});

// Start server
const startServer = () => {
  const port = config.port;

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
    console.log(`Environment: ${config.nodeEnv}`);
  });
};

startServer();

export default app;