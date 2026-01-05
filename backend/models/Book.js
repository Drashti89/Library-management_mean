const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a book title'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Please provide author name'],
      trim: true,
    },
    isbn: {
      type: String,
      unique: true,
      sparse: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    publisher: String,
    publicationYear: Number,
    description: String,
    totalCopies: {
      type: Number,
      required: [true, 'Please specify total copies'],
      min: 1,
    },
    availableCopies: {
      type: Number,
      required: true,
    },
    location: String,
    coverImage: String,
    isActive: {
      type: Boolean,
      default: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

bookSchema.pre('save', function (next) {
  if (!this.availableCopies && this.availableCopies !== 0) {
    this.availableCopies = this.totalCopies;
  }
  next();
});

module.exports = mongoose.model('Book', bookSchema);
