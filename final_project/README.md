# Bookshop API

Start the server with `npm start`; it listens on port 5000 by default. Set
`PORT`, `SESSION_SECRET`, and `JWT_SECRET` to override the defaults.

## Public endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/register` | Register with `{ "username": "...", "password": "..." }` |
| `GET` | `/` | List all books |
| `GET` | `/isbn/:isbn` | Get a book by ISBN |
| `GET` | `/author/:author` | Find books by exact author name (case-insensitive) |
| `GET` | `/title/:title` | Find books by exact title (case-insensitive) |
| `GET` | `/review/:isbn` | Get a book's reviews |

## Account and review endpoints

Log in with `POST /customer/login` and the same JSON credentials used during
registration. The response includes a JWT, and the session cookie returned by
the server must be sent on subsequent review requests.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/customer/auth/review/:isbn` | Add a review |
| `PATCH` | `/customer/auth/review/:isbn` | Update your existing review |
| `DELETE` | `/customer/auth/review/:isbn` | Delete your review |
| `PUT` | `/customer/auth/review/:isbn` | Add or replace your review (upsert) |

Review requests accept `{ "review": "..." }`. Each user's review is stored
separately, and users can only update or delete their own review. User and
review data is held in memory and resets when the server restarts.

## Axios client methods

`router/general.js` exports four async Axios helpers through `bookClient`:
`getAllBooks()`, `getBookByISBN(isbn)`, `getBooksByAuthor(author)`, and
`getBooksByTitle(title)`. They return the response data and use
`BOOKSHOP_API_URL` if set, or `http://localhost:${PORT || 5000}` by default.
