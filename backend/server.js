require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/database');
const apiRoutes = require('./routes/api');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

async function start() {
  const port = Number(process.env.PORT || 3001);
  try {
    await db.initialize();
  } catch (error) {
    console.error(`Oracle initialization failed: ${error.message}`);
  }

  app.listen(port, () => console.log(`BrewMetrics API listening on port ${port}`));
}

async function shutdown() {
  await db.close();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

start();
