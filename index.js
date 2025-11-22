require('dotenv').config();
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// To parse JSON body
app.use(express.json());
// Allow requests from React app
app.use(cors({
  origin: 'http://localhost:3000'
}));

// In-memory user storage
const users = []; // { id, name, email, passwordHash }

app.get('/', function (req, res) {
  res.send('JWT Auth API is running 🚀');
});

// -------- REGISTER --------
app.post('/auth/register', async function (req, res) {
  try {
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = users.find(function (user) {
      return user.email === email;
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = {
      id: users.length + 1,
      name: name,
      email: email,
      passwordHash: passwordHash
    };

    users.push(newUser);
    console.log('Users after register:', users);

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// -------- LOGIN --------
app.post('/auth/login', async function (req, res) {
  try {
    const email = req.body.email;
    const password = req.body.password;

    console.log('Login request body:', req.body);
    console.log('Current users:', users);

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = users.find(function (u) {
      return u.email === email;
    });

    console.log('Found user:', user);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password (user not found)' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    console.log('Password match:', isMatch);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password (wrong password)' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      message: 'Login successful',
      token: token
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// -------- JWT MIDDLEWARE --------
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization']; // "Bearer token"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token missing' });
  }

  jwt.verify(token, process.env.JWT_SECRET, function (err, userData) {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }

    req.user = userData;
    next();
  });
}

// -------- PROTECTED ROUTE --------
app.get('/profile', authenticateToken, function (req, res) {
  res.json({
    message: 'This is your profile data',
    user: req.user
  });
});

// OPTIONAL: Debug route to see all users
app.get('/debug/users', function (req, res) {
  res.json(users);
});

app.listen(PORT, function () {
  console.log('Server running on port ' + PORT);
});
