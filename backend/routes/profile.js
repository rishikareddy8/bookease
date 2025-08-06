const express = require('express');
const { readJSON, writeJSON } = require('../utils/jsonHelper');
const router = express.Router();

// Update Profile (Username and Password)
router.post('/update', (req, res) => {
    const { email, username, password } = req.body;

    // Read users from the JSON file
    const users = readJSON('../DegreeWay-backend/data/user.json');
    const user = users.find(u => u.email === email);

    // Check if user exists
    if (!user) {
        return res.status(404).json({ error: 'User not found.' });
    }

    // Update the fields if provided in the request
    if (username) user.username = username;
    if (password) user.password = password;  // Make sure to hash the password if needed

    // Write the updated users list back to the JSON file
    writeJSON('../DegreeWay-backend/data/user.json', users);

    // Respond with the updated user data
    res.json({ message: 'Profile updated successfully.', user });
});

module.exports = router;
