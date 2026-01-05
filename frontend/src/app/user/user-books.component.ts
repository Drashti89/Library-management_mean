import { Component, OnInit } from '@angular/core';
import { BookService, BorrowService, CategoryService } from '../services';

@Component({
  selector: 'app-user-books',
  templateUrl: './user-books.component.html',
  styleUrls: ['./user-books.component.css']
})
export class UserBooksComponent implements OnInit {
  books: any[] = [];
  categories: any[] = [];
  loading = false;
  selectedCategory = '';
  searchQuery = '';
  selectedBook: any = null;
  dueDate = '';
  minReturnDate = '';
  dateError = '';
  baseUrl = 'http://localhost:5000';

  getBookImageUrl(coverImage: string | null | undefined): string | null {
    if (!coverImage) return null;
    if (coverImage.startsWith('http') || coverImage.startsWith('data:')) return coverImage;
    // Prepend baseUrl and ensure no double slashes
    const path = coverImage.startsWith('/') ? coverImage : `/${coverImage}`;
    return `${this.baseUrl}${path}`;
  }

  popupState = {
    isVisible: false,
    type: 'success',
    title: '',
    message: '',
    isConfirm: false,
    onConfirm: () => {}
  };

  triggerPopup(type: string, title: string, message: string, isConfirm = false, onConfirm = () => {}) {
    this.popupState = { isVisible: true, type, title, message, isConfirm, onConfirm };
  }

  closePopup() {
    this.popupState.isVisible = false;
  }

  constructor(
    private bookService: BookService,
    private categoryService: CategoryService,
    private borrowService: BorrowService
  ) {}

  ngOnInit(): void {
    this.loadBooks();
    this.loadCategories();
  }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getAllBooks(this.selectedCategory, this.searchQuery).subscribe({
      next: (response: any) => {
        this.books = response;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading books:', err);
        this.loading = false;
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (response: any) => {
        this.categories = response;
      },
      error: (err: any) => {
        console.error('Error loading categories:', err);
      }
    });
  }

  onCategoryChange(): void {
    this.loadBooks();
  }

  onSearch(): void {
    this.loadBooks();
  }

  openBorrowModal(book: any): void {
    this.selectedBook = book;
    // Set minimum date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.minReturnDate = tomorrow.toISOString().split('T')[0];
    // Default to 14 days from now
    this.dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    this.dateError = '';
  }

  validateReturnDate(): void {
    if (!this.dueDate) {
      this.dateError = 'Please select a return date';
      return;
    }
    
    const selectedDate = new Date(this.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);
    
    if (selectedDate <= today) {
      this.dateError = 'Return date must be after today\'s date';
    } else {
      this.dateError = '';
    }
  }

  openBookDetails(book: any): void {
    this.selectedBook = book;
  }

  borrowBook(): void {
    // Validate date before proceeding
    this.validateReturnDate();
    
    if (!this.selectedBook || !this.dueDate) {
      this.triggerPopup('error', 'Missing Information', 'Please select a valid due date before borrowing.');
      return;
    }
    
    if (this.dateError) {
      this.triggerPopup('error', 'Invalid Date', this.dateError);
      return;
    }

    this.borrowService.borrowBook(this.selectedBook._id, this.dueDate).subscribe({
      next: (response: any) => {
        this.triggerPopup('success', 'Borrowing Successful', 'The book has been reserved for you. Please collect it from the library.');
        this.selectedBook = null;
        this.loadBooks();
      },
      error: (err: any) => {
        this.triggerPopup('error', 'Action Failed', err.error.message || 'There was an error processing your borrow request.');
      }
    });
  }
}
