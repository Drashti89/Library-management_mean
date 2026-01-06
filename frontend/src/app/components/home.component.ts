import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BookService } from '../services';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  featuredBooks: any[] = [];
  loading = false;
  baseUrl = 'http://localhost:5000';

  features = [
    {
      icon: 'bi-book',
      title: 'Browse Library',
      description: 'Explore our extensive collection of books across various categories'
    },
    {
      icon: 'bi-shield-check',
      title: 'Secure Borrowing',
      description: 'Login to borrow books and manage your reading list securely'
    },
    {
      icon: 'bi-person-circle',
      title: 'User Dashboard',
      description: 'Track your borrowed books, due dates, and reading history'
    },
    {
      icon: 'bi-gear',
      title: 'Admin Management',
      description: 'Comprehensive tools for library administrators to manage inventory'
    }
  ];

  steps = [
    {
      number: '1',
      title: 'Explore Books',
      description: 'Browse our collection and find books that interest you'
    },
    {
      number: '2',
      title: 'Login / Register',
      description: 'Create an account or sign in to access borrowing features'
    },
    {
      number: '3',
      title: 'Borrow Books',
      description: 'Select your books and manage your reading schedule'
    }
  ];

  constructor(
    private bookService: BookService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadFeaturedBooks();
  }

  loadFeaturedBooks(): void {
    this.loading = true;
    this.bookService.getAllBooks('', '').subscribe({
      next: (response: any) => {
        // Show only first 8 books as featured
        this.featuredBooks = response.slice(0, 8);
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading books:', err);
        this.loading = false;
      }
    });
  }

  getBookImageUrl(coverImage: string | null | undefined): string | null {
    if (!coverImage) return null;
    if (coverImage.startsWith('http') || coverImage.startsWith('data:')) return coverImage;
    const path = coverImage.startsWith('/') ? coverImage : `/${coverImage}`;
    return `${this.baseUrl}${path}`;
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
  }

  promptLogin(): void {
    this.router.navigate(['/login']);
  }
}
