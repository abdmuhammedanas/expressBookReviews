const express = require('express');
const axios = require("axios");
const books = require("./booksdb.js");
const isValid = require("./auth_users.js").isValid;
const users = require("./auth_users.js").users;
const public_users = express.Router();
const bookApi = axios.create({
    baseURL: process.env.BOOKSHOP_API_URL || `http://localhost:${process.env.PORT || 5000}`
});

const getAllBooks = async () => (await bookApi.get("/")).data;
const getBookByISBN = async (isbn) =>
    (await bookApi.get(`/isbn/${encodeURIComponent(isbn)}`)).data;
const getBooksByAuthor = async (author) =>
    (await bookApi.get(`/author/${encodeURIComponent(author)}`)).data;
const getBooksByTitle = async (title) =>
    (await bookApi.get(`/title/${encodeURIComponent(title)}`)).data;

const validCredentials = (username, password) =>
    typeof username === "string" && username.trim().length > 0 &&
    typeof password === "string" && password.length > 0;

public_users.post("/register", async (req, res) => {
    const { username, password } = req.body || {};
    if (!validCredentials(username, password)) {
        return res.status(400).json({ message: "Username and password are required" });
    }
    if (isValid(username)) {
        return res.status(409).json({ message: "Username already exists" });
    }

    users.push({ username, password });
    return res.status(201).json({ message: "User registered successfully" });
});

// Get the book list available in the shop
public_users.get('/', async (req, res) => {
    return res.status(200).json(books);
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async (req, res) => {
    const book = books[req.params.isbn];
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }
    return res.status(200).json(book);
});
  
// Get book details based on author
public_users.get('/author/:author', async (req, res) => {
    const author = req.params.author.toLocaleLowerCase();
    const matches = Object.fromEntries(
        Object.entries(books).filter(([, book]) =>
            book.author.toLocaleLowerCase() === author)
    );
    if (Object.keys(matches).length === 0) {
        return res.status(404).json({ message: "No books found for this author" });
    }
    return res.status(200).json(matches);
});

// Get all books based on title
public_users.get('/title/:title', async (req, res) => {
    const title = req.params.title.toLocaleLowerCase();
    const matches = Object.fromEntries(
        Object.entries(books).filter(([, book]) =>
            book.title.toLocaleLowerCase() === title)
    );
    if (Object.keys(matches).length === 0) {
        return res.status(404).json({ message: "No books found with this title" });
    }
    return res.status(200).json(matches);
});

//  Get book review
public_users.get('/review/:isbn', async (req, res) => {
    const book = books[req.params.isbn];
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }
    return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
module.exports.bookClient = {
    getAllBooks,
    getBookByISBN,
    getBooksByAuthor,
    getBooksByTitle
};
