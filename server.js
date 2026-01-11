require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');

// --- CONFIGURATION ---
const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- MONGODB CONNECTION ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));


// --- EMAIL SETUP (Resend) ---
const transporter = nodemailer.createTransport({
    host: 'smtp.resend.com',
    port: 587,
    secure: false,
    auth: {
        user: 'resend',
        pass: process.env.RESEND_API_KEY
    }
});

// --- DATABASE SCHEMA ---
const ticketSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: String,
    ticketType: String,
    uniqueId: { type: String, unique: true },
    isUsed: { type: Boolean, default: false }
});

const Ticket = mongoose.model('Ticket', ticketSchema);

// --- ROUTES ---

// Health check
app.get('/', (req, res) => {
    res.send('FoxFam API is running!');
});

// Test email
app.post('/api/test-email', async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email required' });

    try {
        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: email,
            subject: 'FoxFam API Test Email',
            text: 'This is a test email from your FoxFam API server.'
        });

        res.json({ success: true, message: 'Email sent!' });
    } catch (error) {
        console.error('Email error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// --- START SERVER ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'FoxFam API is alive' });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`FoxFam API running on port ${PORT}`));
