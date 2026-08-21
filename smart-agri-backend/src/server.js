require('dotenv').config();

console.log("AI_ENGINE_URL =", process.env.AI_ENGINE_URL);

const express = require('express');
const cors = require('cors');
const path = require('path');

const apiRouter = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(express.static(path.join(__dirname, '../public')));

app.use('/api', apiRouter);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);

  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

app.listen(PORT, () => {
  console.log("=======================================================");
  console.log("🌱 Smart Soil & Crop Advisory Backend Server Online!");
  console.log(`🚀 Listening on: http://localhost:${PORT}`);
  console.log(`📊 Visual Dashboard: http://localhost:${PORT}`);
  console.log(`🤖 AI Engine Target: ${process.env.AI_ENGINE_URL || 'NOT SET'}`);
  console.log("=======================================================");
});
