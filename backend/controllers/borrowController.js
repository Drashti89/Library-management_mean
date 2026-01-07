const BorrowRecord = require('../models/BorrowRecord');
const Book = require('../models/Book');
const User = require('../models/User');

// Borrow book
exports.borrowBook = async (req, res) => {
  try {
    const { bookId, dueDate } = req.body;
    const userId = req.user.id;

    const book = await Book.findById(bookId);
    if (!book || book.availableCopies <= 0) {
      return res.status(400).json({ message: 'Book not available' });
    }

    const borrowRecord = new BorrowRecord({
      user: userId,
      book: bookId,
      dueDate: new Date(dueDate) || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Default 14 days
    });

    await borrowRecord.save();
    book.availableCopies -= 1;
    await book.save();

    const user = await User.findByIdAndUpdate(userId, { $inc: { totalBooksIssued: 1 } }, { new: true });

    res.status(201).json({ message: 'Book borrowed successfully', borrowRecord });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Return book
exports.returnBook = async (req, res) => {
  try {
    const { borrowRecordId } = req.body;

    const borrowRecord = await BorrowRecord.findById(borrowRecordId);
    if (!borrowRecord) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    if (borrowRecord.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    const today = new Date();
    borrowRecord.returnDate = today;
    borrowRecord.status = 'returned';

    if (today > borrowRecord.dueDate) {
      const daysOverdue = Math.floor((today - borrowRecord.dueDate) / (1000 * 60 * 60 * 24));
      borrowRecord.fine = daysOverdue * 10;
    }

    await borrowRecord.save();

    const book = await Book.findById(borrowRecord.book);
    book.availableCopies += 1;
    await book.save();

    res.status(200).json({ message: 'Book returned successfully', borrowRecord });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get user's borrow records
exports.getUserBorrowRecords = async (req, res) => {
  try {
    const borrowRecords = await BorrowRecord.find({ user: req.user.id })
      .populate('book')
      .sort('-borrowDate');
    res.status(200).json(borrowRecords);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all borrow records (Admin only)
exports.getAllBorrowRecords = async (req, res) => {
  try {
    const { status, userId } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (userId) {
      query.user = userId;
    }

    const borrowRecords = await BorrowRecord.find(query)
      .populate('book')
      .populate('user', 'name email memberId')
      .sort('-borrowDate');

    res.status(200).json(borrowRecords);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Collect fine (Admin only) - idempotent and validates fine
exports.collectFine = async (req, res) => {
  try {
    const { borrowId } = req.params;

    const borrowRecord = await BorrowRecord.findById(borrowId);
    if (!borrowRecord) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    if (borrowRecord.finePaid) {
      return res.status(400).json({ message: 'Fine already collected', borrowRecord });
    }

    if (!borrowRecord.fine || borrowRecord.fine <= 0) {
      return res.status(400).json({ message: 'No fine to collect', borrowRecord });
    }

    borrowRecord.finePaid = true;
    borrowRecord.finePaidDate = new Date();
    await borrowRecord.save();

    res.status(200).json({ message: 'Fine collected successfully', borrowRecord });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get dashboard stats (Admin only)
exports.getDashboardStats = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments({ isActive: true });
    const totalUsers = await User.countDocuments({ isActive: true });
    const activeBorrows = await BorrowRecord.countDocuments({ status: 'borrowed' });
    const overdueBorrows = await BorrowRecord.countDocuments({ status: 'overdue' });

    res.status(200).json({
      totalBooks,
      totalUsers,
      activeBorrows,
      overdueBorrows,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
