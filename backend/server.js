const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User');
const Order = require('./models/Order');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your_jwt_secret_key'; // Secure this in production

app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json());

mongoose.connect('mongodb://localhost:27017/ecommerce', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection failed:', err));

// 🔒 Auth Middleware
const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ msg: 'Authorization header missing' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ msg: 'Token missing' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Invalid token' });
  }
};

// 👤 Register
app.post('/register', async (req, res) => {
  const { email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ msg: 'User already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const newUser = new User({ email, password: hashed });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id, email }, JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ msg: 'User registered successfully', token });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// 🔐 Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, email }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ msg: 'Login successful', token });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// 🧾 Save COD Order
app.post('/order/cod', authenticateUser, async (req, res) => {
  const { items } = req.body;

  try {
    const newOrder = new Order({
      userId: req.user.id,
      items
    });
    await newOrder.save();

    res.status(200).json({ msg: "Order placed successfully!", orderId: newOrder._id });
  } catch (err) {
    res.status(500).json({ msg: "Failed to place order" });
  }
});

// 📦 Fetch Orders
app.get('/orders', authenticateUser, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch orders" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
