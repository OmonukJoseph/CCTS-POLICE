const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

// Import database connection
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const caseRoutes = require('./routes/caseRoutes');
const officerRoutes = require('./routes/officerRoutes');
const evidenceRoutes = require('./routes/evidenceRoutes');
const statisticsRoutes = require('./routes/statisticsRoutes');
const reportRoutes = require('./routes/reportRoutes');

// Import error handlers
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet()); // Security headers
app.use(cors({
  origin: ['https://ccts.cartlyf.com', 'http://localhost:3000', 'http://localhost:5500'],
  credentials: true,
})); // Enable CORS
app.use(morgan('dev')); // Logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CCTS Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      users: '/api/users',
      cases: '/api/cases',
      officers: '/api/officers',
      evidence: '/api/evidence',
      statistics: '/api/statistics',
      reports: '/api/reports',
    },
    timestamp: new Date().toISOString(),
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CCTS Backend API is running',
    timestamp: new Date().toISOString(),
  });
});

// Handle common static file requests (favicon, robots.txt, etc.)
app.get('/favicon.ico', (req, res) => res.status(204).end());
app.get('/robots.txt', (req, res) => res.status(204).end());
app.get(/\.(svg|ico|png|jpg|jpeg|gif|webp)$/i, (req, res) => res.status(404).json({ success: false, message: 'Not Found' }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/officers', officerRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/reports', reportRoutes);

// Debug: Log registered routes
console.log('✅ Routes registered:');
console.log('   - /api/auth');
console.log('   - /api/users');
console.log('   - /api/cases');
console.log('   - /api/officers');
console.log('   - /api/evidence');
console.log('   - /api/statistics');
console.log('   - /api/reports');

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 CCTS Backend API Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  // Close server & exit process
  // server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

module.exports = app;

