const mongoose = require('mongoose');

const borrowRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    borrowDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    returnDate: Date,
    status: {
      type: String,
      enum: ['borrowed', 'returned', 'overdue'],
      default: 'borrowed',
    },
    fine: {
      type: Number,
      default: 0,
    },
    finePaid: {
      type: Boolean,
      default: false,
    },
    remarks: String,
  },
  { timestamps: true }
);

borrowRecordSchema.pre('save', async function (next) {
  if (this.isModified('dueDate') || this.isModified('status')) {
    const today = new Date();
    if (this.status === 'borrowed' && this.dueDate < today) {
      this.status = 'overdue';
      const daysOverdue = Math.floor((today - this.dueDate) / (1000 * 60 * 60 * 24));
      this.fine = daysOverdue * 10; // Rs. 10 per day
    }
  }
  next();
});

module.exports = mongoose.model('BorrowRecord', borrowRecordSchema);
