import { Component, OnInit, OnDestroy } from '@angular/core';
import { BorrowService } from '../services';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-admin-borrows',
  templateUrl: './admin-borrows.component.html',
  styleUrls: ['./admin-borrows.component.css']
})
export class AdminBorrowsComponent implements OnInit, OnDestroy {
  borrowRecords: any[] = [];
  loading = false;
  filterStatus = '';

  private refreshSub?: Subscription;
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
    // Recalculate fines periodically so the UI updates after due date passes
    this.refreshSub = interval(60 * 60 * 1000).subscribe(() => {
      this.applyComputedFines();
    });
  }

  loadBorrowRecords(): void {
    this.loading = true;
    this.borrowService.getAllBorrowRecords(this.filterStatus).subscribe({
      next: (response: any) => {
        this.borrowRecords = (response || []).map((r: any) => ({ ...r }));
        this.applyComputedFines();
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

  markAsReturned(borrowRecordId: string): void {
    this.triggerPopup(
      'confirm',
      'Mark as Returned',
      'Confirm mark this book as returned?',
      true,
      () => {
        this.borrowService.returnBook(borrowRecordId).subscribe({
          next: () => {
            this.triggerPopup('success', 'Book Returned', 'The book has been marked as returned.');
            this.loadBorrowRecords();
          },
          error: (err: any) => {
            this.triggerPopup('error', 'Action Failed', err.error?.message || 'There was an error updating the record.');
          }
        });
      }
    );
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

  // Compute display-only fine using today's date if not returned, else returnDate. Only positive days count.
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
    const today = this.startOfDay(new Date());
    this.borrowRecords = (this.borrowRecords || []).map(r => {
      const due = r?.dueDate ? this.startOfDay(r.dueDate) : null;
      const hasReturn = !!r?.returnDate;
      const computedStatus = hasReturn
        ? 'returned'
        : (due && today > due ? 'overdue' : 'borrowed');

      return {
        ...r,
        // Do not modify server-provided fine used by settlement; display-only value below
        displayFine: this.computeFine(r),
        computedStatus
      };
    });
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }
}
