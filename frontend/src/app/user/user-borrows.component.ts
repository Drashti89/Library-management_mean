import { Component, OnInit } from '@angular/core';
import { BorrowService } from '../services';

@Component({
  selector: 'app-user-borrows',
  templateUrl: './user-borrows.component.html',
  styleUrls: ['./user-borrows.component.css']
})
export class UserBorrowsComponent implements OnInit {
  borrowRecords: any[] = [];
  loading = false;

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

  constructor(private borrowService: BorrowService) {}

  ngOnInit(): void {
    this.loadBorrowRecords();
  }

  loadBorrowRecords(): void {
    this.loading = true;
    this.borrowService.getUserBorrowRecords().subscribe({
      next: (response: any) => {
        this.borrowRecords = response;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading borrow records:', err);
        this.loading = false;
      }
    });
  }

  returnBook(borrowRecordId: string): void {
    this.triggerPopup(
      'confirm',
      'Return Book',
      'Are you sure you want to return this book to the library?',
      true,
      () => {
        this.borrowService.returnBook(borrowRecordId).subscribe({
          next: (response: any) => {
            this.triggerPopup('success', 'Return Successful', 'Thank you! The book has been marked as returned.');
            this.loadBorrowRecords();
          },
          error: (err: any) => {
            this.triggerPopup('error', 'Action Failed', err.error.message || 'There was an error returning the book.');
          }
        });
      }
    );
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'borrowed':
        return 'badge-borrowed';
      case 'returned':
        return 'badge-returned';
      case 'overdue':
        return 'badge-overdue';
      default:
        return 'badge-secondary';
    }
  }
}
