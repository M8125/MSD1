const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const FILE_PATH = path.join(__dirname, "books.json");

function readBooks() {
  try {
    const data = fs.readFileSync(FILE_PATH, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
}

function writeBooks(books) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

app.get("/books", (req, res) => {
  const books = readBooks();
  res.json(books);
});

app.get("/books/available", (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter(b => b.available === true);
  res.json(availableBooks);
});

app.post("/books", (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || typeof available !== "boolean") {
    return res.status(400).json({ error: "Invalid book data" });
  }

  const books = readBooks();
  const newId = books.length > 0 ? books[books.length - 1].id + 1 : 1;
  const newBook = { id: newId, title, author, available };
  books.push(newBook);

  writeBooks(books);
  res.status(201).json(newBook);
});

app.put("/books/:id", (req, res) => {
  const bookId = parseInt(req.params.id);
  const { title, author, available } = req.body;
  const books = readBooks();
  const index = books.findIndex(b => b.id === bookId);

  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (title !== undefined) books[index].title = title;
  if (author !== undefined) books[index].author = author;
  if (available !== undefined) books[index].available = available;

  writeBooks(books);
  res.json(books[index]);
});

app.delete("/books/:id", (req, res) => {
  const bookId = parseInt(req.params.id);
  const books = readBooks();
  const index = books.findIndex(b => b.id === bookId);

  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  const deletedBook = books.splice(index, 1)[0];
  writeBooks(books);
  res.json({ message: "Book deleted successfully", deletedBook });
});

app.listen(3030, () => {
  console.log("📚 Book API running on http://localhost:3030");
});
