require('dotenv').config(); //importing dotenv
const express = require('express'); //importing express library

const bcrypt = require('bcryptjs'); //importing bcryptjs library
const jwt = require('jsonwebtoken'); //importing jsonwebtokens library
const { readJSON, writeJSON } = require('../utils/jsonHelper'); 
const router = express.Router();

const { SECRET_KEY } = require('../config');  // Get SECRET_KEY from environment variables
express
// Sign Up
router.post('/signup', (req, res) => {
    const { username, password, email } = req.body;
    let users = readJSON('../DegreeWay-backend/data/user.json');

    // Ensure 'users' is always an array
    if (!Array.isArray(users)) {
        users = [];  // If users is not an array, set it to an empty array
    }

    // Check if the user already exists
    if (users.some(user => user.email === email)) {
        return res.status(400).json({ error: 'User already exists.' });
    }

    // Hash the password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Create new user
    const newUser = { username, email, password: hashedPassword};

    // Add the new user to the users list
    users.push(newUser);

    // Save updated user list to JSON file
    writeJSON('../DegreeWay-backend/data/user.json', users);

    res.json({ message: 'User signed up successfully.' });
});

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    const users = readJSON('../DegreeWay-backend/data/user.json');
    const user = users.find(u => u.email === email);

    if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(400).json({ error: 'Invalid credentials.' });
    }

    // Generate JWT token
    const token = jwt.sign({ email, username: user.username }, SECRET_KEY, { expiresIn: '1h' });

    res.json({ message: 'Login successful.', token });
});

// Logout route with session destroy
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: 'Error while logging out.' });
        }
        res.json({ message: 'Logged out successfully.' });
    });
});


module.exports = router;
//