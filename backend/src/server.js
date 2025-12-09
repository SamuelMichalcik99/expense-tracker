const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');

dotenv.config();

const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');
const transactionRoutes = require('./routes/transactions');
const authMiddleware = require('./middleware/auth');

const app = express();
const prisma = new PrismaClient({});


app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
}));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Auth routes (bez tokenu)
app.use('/api/auth', authRoutes(prisma));

// Protected routes (vyžadujú JWT)
app.use('/api/categories', authMiddleware, categoryRoutes(prisma));
app.use('/api/transactions', authMiddleware, transactionRoutes(prisma));

const PORT = process.env.PORT || 4000;

// server spúšťaj iba mimo testov
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server beží na porte ${PORT}`);
  });
}

// export pre testy
module.exports = { app, prisma };
