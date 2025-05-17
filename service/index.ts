import express from 'express';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import http from 'http';
import { Server } from 'socket.io';
import apiRouter, { setSocketIO } from './src/api';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 6004;

// Enable trust proxy to fix the X-Forwarded-For issue (for apps behind reverse proxies)
app.set('trust proxy', 1);

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Pass Socket.IO to the API router
setSocketIO(io);

// Import RateLimitService
import RateLimitService from './src/rateLimit';

// Set up Socket.IO connection
io.on('connection', (socket) => {
  console.log('A client connected:', socket.id);
  
  // Send current rate limit status to newly connected client
  const rateLimitService = RateLimitService.getInstance();
  socket.emit('rateLimitStatus', rateLimitService.getStatus());
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Middleware
app.use(compression());
app.use(helmet({
  crossOriginResourcePolicy: false, // Allow images to be displayed
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      connectSrc: ["'self'", process.env.FRONTEND_URL || 'http://localhost:5173', 'ws://localhost:6004', 'wss://*'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      fontSrc: ["'self'", 'data:'],
      formAction: ["'self'"],
    },
  },
}));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// API routes
app.use('/api', apiRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Static files - serving the frontend build
const staticFilesPath = path.join(__dirname, 'public');
app.use(express.static(staticFilesPath));

// Handle all other requests by serving the frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(staticFilesPath, 'index.html'));
});

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});