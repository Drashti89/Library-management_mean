import { Component, OnInit } from '@angular/core';
import { BookService, CategoryService } from '../services';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-books',
  templateUrl: './admin-books.component.html',
  styleUrls: ['./admin-books.component.css']
})
export class AdminBooksComponent implements OnInit {
  books: any[] = [];
  categories: any[] = [];
  bookForm: FormGroup;
  loading = false;
  showForm = false;
  editingId: string | null = null;
  imagePreview: string | null = null;
  baseUrl = 'http://localhost:5000';
  selectedFile: File | null = null;

  searchQuery = '';

  get filteredBooks() {
    if (!this.searchQuery.trim()) {
      return this.books;
    }
    const query = this.searchQuery.toLowerCase().trim();
    return this.books.filter(book =>
      book.title?.toLowerCase().includes(query) ||
      book.author?.toLowerCase().includes(query) ||
      book.isbn?.toLowerCase().includes(query) ||
      book.category?.name?.toLowerCase().includes(query) ||
      book.publisher?.toLowerCase().includes(query) ||
      book.location?.toLowerCase().includes(query)
    );
  }

  getBookImageUrl(coverImage: string | null | undefined): string | null {
    if (!coverImage) return null;
    if (coverImage.startsWith('http') || coverImage.startsWith('data:')) return coverImage;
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
    private formBuilder: FormBuilder
  ) {
    this.bookForm = this.formBuilder.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      isbn: [''],
      category: ['', Validators.required],
      publisher: [''],
      publicationYear: [''],
      description: [''],
      totalCopies: [1, Validators.required],
      location: [''],
      coverImage: ['']
    });
  }

  ngOnInit(): void {
    this.loadBooks();
    this.loadCategories();
  }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getAllBooks().subscribe({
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

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.bookForm.reset();
      this.editingId = null;
      this.imagePreview = null;
      this.selectedFile = null;
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.triggerPopup('error', 'Invalid File', 'Please upload a JPG, JPEG or PNG image.');
        return;
      }

      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        this.triggerPopup('error', 'File Too Large', 'Image size should be less than 2MB.');
        return;
      }

      this.selectedFile = file;

      // Show preview
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit(): void {
    if (this.bookForm.invalid) {
      return;
    }

    const formData = new FormData();
    const formValues = this.bookForm.value;

    // Append all form fields to FormData
    Object.keys(formValues).forEach(key => {
      if (key !== 'coverImage') {
        formData.append(key, formValues[key]);
      }
    });

    // Append the file if selected
    if (this.selectedFile) {
      formData.append('coverImage', this.selectedFile);
    }

    if (this.editingId) {
      this.bookService.updateBook(this.editingId, formData).subscribe({
        next: (response: any) => {
          this.triggerPopup('success', 'Book Updated', 'The book entry has been successfully updated.');
          this.toggleForm();
          this.loadBooks();
        },
        error: (err: any) => {
          this.triggerPopup('error', 'Update Failed', err.error.message || 'There was an error updating the book.');
        }
      });
    } else {
      this.bookService.addBook(formData).subscribe({
        next: (response: any) => {
          this.triggerPopup('success', 'Book Added', 'New book has been added to the inventory.');
          this.toggleForm();
          this.loadBooks();
        },
        error: (err: any) => {
          this.triggerPopup('error', 'Add Failed', err.error.message || 'There was an error adding the book.');
        }
      });
    }
  }

  editBook(book: any): void {
    this.editingId = book._id;
    this.bookForm.patchValue({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category._id,
      publisher: book.publisher,
      publicationYear: book.publicationYear,
      description: book.description,
      totalCopies: book.totalCopies,
      location: book.location,
      coverImage: book.coverImage || ''
    });
    
    this.imagePreview = this.getBookImageUrl(book.coverImage);
    this.showForm = true;
  }

  deleteBook(id: string): void {
    this.triggerPopup(
      'confirm',
      'Delete Book',
      'Are you sure you want to permanently remove this book from the records?',
      true,
      () => {
        this.bookService.deleteBook(id).subscribe({
          next: (response: any) => {
            this.triggerPopup('success', 'Book Deleted', 'The book record has been removed.');
            this.loadBooks();
          },
          error: (err: any) => {
            this.triggerPopup('error', 'Delete Failed', err.error.message || 'There was an error deleting the book.');
          }
        });
      }
    );
  }

  get f() {
    return this.bookForm.controls;
  }
}
