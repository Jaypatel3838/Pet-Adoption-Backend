import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import connectDB from './config/database.js';
import router from './modules/v1/index.js';
import path from 'path'

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '35mb' }));
app.use(express.urlencoded({ extended: true, limit: '35mb', parameterLimit: 50000 }));
app.use(express.text());

// Mount router
app.use('/api/v1', router);

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("*", (req, res) => {
  res.status(404).json({ message: '404 Not Found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

app.listen(PORT, () => {
  console.log(`😈 App Running ⚡On 🔥 ${PORT} 🔥`);
});