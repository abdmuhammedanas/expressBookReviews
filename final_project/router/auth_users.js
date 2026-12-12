const express = require('express');
const jwt = require('jsonwebtoken');
const books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => users.some((user) => user.username === username);

const authenticatedUser = (username, password) =>
    users.some((user) => user.username === username && user.password === password);

const getReviewText = (body) => {
    if (typeof body === "string") {
        return body.trim();
    }
    return typeof body?.review === "string" ? body.review.trim() : "";
};

const findBook = (isbn) => books[isbn];

//only registered users can login
regd_users.post("/login", async (req, res) => {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string" ||
        !authenticatedUser(username, password)) {
        return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = jwt.sign({ username }, process.env.JWT_SECRET || "access", {
        expiresIn: "1h"
    });
    req.session.authorization = { accessToken: token };
    return res.status(200).json({ message: "Login successful", token });
});

// Create a review
regd_users.post("/auth/review/:isbn", async (req, res) => {
    const book = findBook(req.params.isbn);
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }

    const review = getReviewText(req.body);
    if (!review) {
        return res.status(400).json({ message: "A non-empty review is required" });
    }
    if (Object.hasOwn(book.reviews, req.user.username)) {
        return res.status(409).json({ message: "You already reviewed this book" });
    }

    book.reviews[req.user.username] = review;
    return res.status(201).json({ message: "Review added", review });
});

// Keep PUT as an upsert for compatibility with the original project route.
regd_users.put("/auth/review/:isbn", async (req, res) => {
    const book = findBook(req.params.isbn);
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }

    const review = getReviewText(req.body);
    if (!review) {
        return res.status(400).json({ message: "A non-empty review is required" });
    }

    book.reviews[req.user.username] = review;
    return res.status(200).json({ message: "Review saved", review });
});

// Update an existing review owned by the logged-in user.
regd_users.patch("/auth/review/:isbn", async (req, res) => {
    const book = findBook(req.params.isbn);
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }
    if (!Object.hasOwn(book.reviews, req.user.username)) {
        return res.status(404).json({ message: "Review not found" });
    }

    const review = getReviewText(req.body);
    if (!review) {
        return res.status(400).json({ message: "A non-empty review is required" });
    }

    book.reviews[req.user.username] = review;
    return res.status(200).json({ message: "Review updated", review });
});

regd_users.delete("/auth/review/:isbn", async (req, res) => {
    const book = findBook(req.params.isbn);
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }
    if (!Object.hasOwn(book.reviews, req.user.username)) {
        return res.status(404).json({ message: "Review not found" });
    }

    delete book.reviews[req.user.username];
    return res.status(200).json({ message: "Review deleted" });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
