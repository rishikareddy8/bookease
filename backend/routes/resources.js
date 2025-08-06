const express = require('express');
const { readJSON, writeJSON } = require('../utils/jsonHelper');
const router = express.Router();

// Search Books (GET /resources/books)
router.get('/books', (req, res) => {
    const { query } = req.query;
    const books = readJSON('../DegreeWay-backend/data/books.json'); // Reads books from books.json

    if (!query) {
        return res.status(400).json({ error: 'Query parameter is required.' });
    }

    // Perform the search: Filter books based on the query (case-insensitive search)
    const results = books.filter(book => book.title && book.title.toLowerCase().includes(query.toLowerCase()));

    // Respond with the filtered books
    res.json({ results });
});
const fs = require('fs'); // Import fs module for file operations

// Borrow Book (POST /resources/borrow)
router.post('/borrow', (req, res) => {
    const { email, bookTitle } = req.body;  // Use bookTitle instead of bookId
    let books = readJSON('../DegreeWay-backend/data/books.json');
    let issued = readJSON('../DegreeWay-backend/data/issued.json'); // Read issued data

    // Ensure that issued is initialized as an object if it's empty or undefined
    if (!issued) {
        issued = {};  // Initialize as an empty object if undefined
    }

    // Validate inputs
    if (!email || !bookTitle) {
        return res.status(400).json({ error: 'Email and book title are required.' });
    }

    // Find the book by title (case insensitive)
    const book = books.find(b => b.title && b.title.toLowerCase() === bookTitle.toLowerCase());

    // Check if the book exists and is available
    if (!book || book.borrowed) {
        return res.status(400).json({ error: 'Book unavailable.' });
    }

    // Mark the book as borrowed
    book.borrowed = true;

    // Add to issued books with a 2-week return deadline
    if (!issued[email]) {
        issued[email] = []; // If email is not in issued, initialize it as an empty array
    }

    issued[email].push({
        ...book,
        borrowedOn: new Date(),
        returnBy: new Date(new Date().setDate(new Date().getDate() + 14)) // 14 days from now
    });

    // Log the updated issued data before writing
    console.log('Updated issued data (before writing to file):', JSON.stringify(issued, null, 2));

    // Check if issued.json is empty or not
    if (Object.keys(issued).length === 0) {
        console.log('No users in issued.json. Make sure data is being saved correctly.');
    }

    // Write the updated books and issued data
    try {
        fs.writeFileSync('../DegreeWay-backend/data/issued.json', JSON.stringify(issued, null, 2));  // Sync write to issued.json
        fs.writeFileSync('../DegreeWay-backend/data/books.json', JSON.stringify(books, null, 2));  // Sync write to books.json
        console.log('Data written successfully to issued.json and books.json');
    } catch (err) {
        console.error('Error writing to file:', err);
        return res.status(500).json({ error: 'Error writing data to file.' });
    }

    res.json({ message: 'Book borrowed successfully.' });
});


// Return Book after 2 weeks (POST /resources/return)
router.post('/return', (req, res) => {
    const { email, bookTitle } = req.body;  // Use bookTitle instead of bookId

    if (!email || !bookTitle) {
        return res.status(400).json({ error: 'Email and book title are required.' });
    }

    const issued = readJSON('../DegreeWay-backend/data/issued.json');

    // Ensure the user has borrowed books
    if (!issued[email] || issued[email].length === 0) {
        return res.status(404).json({ error: 'No borrowed books found for ${email}.' });
    }

    // Find the borrowed book by title (case insensitive)
    const bookIndex = issued[email].findIndex(book => book.title && book.title.toLowerCase() === bookTitle.toLowerCase());

    if (bookIndex === -1) {
        return res.status(404).json({ error: 'Book "${bookTitle}" not found in borrowed list for ${email}.' });
    }

    // Remove the book from issued list
    const returnedBook = issued[email].splice(bookIndex, 1)[0];

    const books = readJSON('../DegreeWay-backend/data/books.json');
    const book = books.find(b => b.title && b.title.toLowerCase() === returnedBook.title.toLowerCase());

    if (book) {
        // Mark book as available again
        book.borrowed = false;
    }

    // Write the updated books and issued data
    writeJSON('../DegreeWay-backend/data/books.json', books);
    writeJSON('../DegreeWay-backend/data/issued.json', issued);

    res.json({ message: 'Book "${bookTitle}" returned successfully by ${email}.' });
});


module.exports = router;
