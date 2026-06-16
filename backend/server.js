const express = require('express');
const cors = require('cors');
require('dotenv').config();

const employeeRoutes = require('./routes/employees');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'API running ', time: new Date() })
);

app.use('/api/employees', employeeRoutes);

app.use('*', (req, res) =>
  res.status(404).json({ success: false, message: 'Route not found' })
);

app.use((err, req, res, next) =>
  res.status(500).json({ success: false, message: 'Server error' })
);

app.listen(PORT, () => console.log(` Server → http://localhost:${PORT}`));
