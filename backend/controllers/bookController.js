const Book = require('../models/Book');
const BorrowRecord = require('../models/BorrowRecord');

// Get all books
exports.getAllBooks = async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
      ];
    }

    const books = await Book.find(query).populate('category');
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get book by ID
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('category');
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add book (Admin only)
exports.addBook = async (req, res) => {
  try {
    const { title, author, isbn, category, publisher, publicationYear, description, totalCopies, location, coverImage } = req.body;

    if (!title || !author || !category || !totalCopies) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const book = new Book({
      title,
      author,
      isbn,
      category,
      publisher,
      publicationYear,
      description,
      totalCopies,
      availableCopies: totalCopies,
      location,
      coverImage: req.file ? `/uploads/${req.file.filename}` : (coverImage || ''),
    });

    await book.save();
    await book.populate('category');

    res.status(201).json({ message: 'Book added successfully', book });
  } catch (error) {
    console.error('DEBUG: addBook error:', error);
    
    // Check if it's a Mongoose validation error
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: 'Validation failed', errors: messages });
    }
    
    // Check for duplicate ISBN
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A book with this ISBN already exists' });
    }

    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update book (Admin only)
exports.updateBook = async (req, res) => {
  try {
    // Collect all fields from request body
    const updateData = { ...req.body };

    // Remove fields that should not be updated manually or could cause errors
    // If a file is uploaded, it takes precedence. Otherwise, keep coverImage from body if present.
    if (!req.file && !updateData.coverImage) {
        delete updateData.coverImage; 
    }
    delete updateData._id;
    delete updateData.__v;

    // Only update coverImage if a new file is uploaded
    if (req.file) {
      updateData.coverImage = `/uploads/${req.file.filename}`;
    }

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('category');

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.status(200).json({ message: 'Book updated successfully', book });
  } catch (error) {
    console.error('DEBUG: updateBook error:', error);

    // Check if it's a Mongoose validation error
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: 'Validation failed', errors: messages });
    }

    // Check for duplicate ISBN
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A book with this ISBN already exists' });
    }

    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete book (Admin only)
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(200).json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
