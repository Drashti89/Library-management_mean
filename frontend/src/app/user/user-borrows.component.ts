import { Component, OnDestroy, OnInit } from '@angular/core';
import { BorrowService } from '../services';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-user-borrows',
  templateUrl: './user-borrows.component.html',
  styleUrls: ['./user-borrows.component.css']
})
export class UserBorrowsComponent implements OnInit, OnDestroy {
  borrowRecords: any[] = [];
  loading = false;
  private refreshSub?: Subscription;
  searchQuery = '';
  // Configure per-day fine amount here or fetch from backend/config
  readonly perDayFine = 10; // currency units per day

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
    // Recalculate fines every hour to ensure UI updates after midnight without reload
    this.refreshSub = interval(60 * 60 * 1000).subscribe(() => {
      this.applyComputedFines();
    });
  }

  loadBorrowRecords(): void {
    this.loading = true;
    this.borrowService.getUserBorrowRecords().subscribe({
      next: (response: any) => {
        this.borrowRecords = (response || [])
          // ❌ hide returned books
          .filter((r: any) => r.status !== 'returned')
          .map((r: any) => ({ ...r }));

        this.applyComputedFines();
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading borrow records:', err);
        this.loading = false;
      }
    });
  }

  returnBook(record: any): void {
    const hasFine = this.computeFine(record) > 0;
    const message = hasFine
      ? 'This book is overdue and a fine applies. Do you want to proceed with the return?'
      : 'Are you sure you want to return this book to the library?';

    this.triggerPopup(
      'confirm',
      'Return Book',
      message,
      true,
      () => {
        this.borrowService.returnBook(record._id).subscribe({
          next: () => {
            this.triggerPopup('success', 'Return Successful', 'Thank you! The book has been marked as returned.');
            // Reload from backend; backend should set returnDate = today and freeze fine
            this.loadBorrowRecords();
          },
          error: (err: any) => {
            this.triggerPopup('error', 'Action Failed', err.error?.message || 'There was an error returning the book.');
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

  // Compute fine using today's date if not returned, else returnDate. Only positive days count.
  private computeFine(record: any): number {
    if (!record || !record.dueDate) return 0;

    const due = this.startOfDay(record.dueDate);
    const today = this.startOfDay(new Date());

    let effectiveEnd: Date | null = null;

    if (record.returnDate) {
      const ret = this.startOfDay(record.returnDate);
      if (ret > due) effectiveEnd = ret; // late return
    } else {
      if (today > due) effectiveEnd = today; // not returned and overdue
    }

    if (!effectiveEnd) return 0;

    const lateDays = Math.floor((effectiveEnd.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
    return lateDays > 0 ? lateDays * this.perDayFine : 0;
  }

  private startOfDay(dateInput: string | number | Date): Date {
    const d = new Date(dateInput);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  private applyComputedFines(): void {
    this.borrowRecords = (this.borrowRecords || []).map(r => ({
      ...r,
      fine: this.computeFine(r),
      // Optionally update status to overdue if not returned and past due
      status: !r.returnDate && this.startOfDay(new Date()) > this.startOfDay(r.dueDate) ? 'overdue' : r.status
    }));
  }

  get filteredBorrowRecords(): any[] {
    if (!this.searchQuery.trim()) return this.borrowRecords;
    const query = this.searchQuery.toLowerCase();
    return this.borrowRecords.filter(r =>
      r.book?.title?.toLowerCase().includes(query) ||
      r.book?.author?.toLowerCase().includes(query) ||
      r.status?.toLowerCase().includes(query)
    );
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }
}
