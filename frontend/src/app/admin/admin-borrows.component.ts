import { Component, OnInit } from '@angular/core';
import { BorrowService } from '../services';

@Component({
  selector: 'app-admin-borrows',
  templateUrl: './admin-borrows.component.html',
  styleUrls: ['./admin-borrows.component.css']
})
export class AdminBorrowsComponent implements OnInit {
  borrowRecords: any[] = [];
  loading = false;
  filterStatus = '';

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
    this.borrowService.getAllBorrowRecords(this.filterStatus).subscribe({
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

  onFilterChange(): void {
    this.loadBorrowRecords();
  }

  payFine(borrowRecordId: string): void {
    this.triggerPopup(
      'confirm',
      'Settle Fine',
      'Confirm mark fine as paid for this record?',
      true,
      () => {
        this.borrowService.payFine(borrowRecordId).subscribe({
          next: (response: any) => {
            this.triggerPopup('success', 'Fine Paid', 'The fine settlement has been recorded.');
            this.loadBorrowRecords();
          },
          error: (err: any) => {
            this.triggerPopup('error', 'Action Failed', err.error.message || 'There was an error updating the record.');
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
