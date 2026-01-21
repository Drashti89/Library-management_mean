import { Component, OnInit, OnDestroy } from '@angular/core';
import { BorrowService } from '../services';
import { interval, Subscription } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-borrows',
  templateUrl: './admin-borrows.component.html',
  styleUrls: ['./admin-borrows.component.css']
})
export class AdminBorrowsComponent implements OnInit, OnDestroy {
  allBorrowRecords: any[] = [];
  borrowRecords: any[] = [];
  loading = false;
  filterStatus = '';
  searchQuery = '';

  private refreshSub?: Subscription;
  // Configure per-day fine amount here or fetch from backend/config
  readonly perDayFine = 10; // currency units per day

  get filteredBorrowRecords() {
    if (!this.searchQuery.trim()) {
      return this.borrowRecords;
    }
    const query = this.searchQuery.toLowerCase().trim();
    return this.borrowRecords.filter(record =>
      record.user?.name?.toLowerCase().includes(query) ||
      record.user?.email?.toLowerCase().includes(query) ||
      record.user?.memberId?.toLowerCase().includes(query) ||
      record.book?.title?.toLowerCase().includes(query) ||
      record.book?.author?.toLowerCase().includes(query) ||
      (record.computedStatus || record.status)?.toLowerCase().includes(query)
    );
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
    this.borrowService.getAllBorrowRecords().subscribe({
      next: (response: any) => {
        this.allBorrowRecords = response || [];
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
  
}

get statusFilteredRecords() {
  if (!this.filterStatus || this.filterStatus === 'all') {
    return this.borrowRecords;
  }

  return this.borrowRecords.filter(
    r => r.computedStatus === this.filterStatus.toLowerCase()
  );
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
    // Keeping for backward compatibility if used elsewhere
    this.collectFine({ _id: borrowRecordId } as any);
  }

  collectFine(record: any): void {
    if (!record || record.finePaid) {
      // Already paid or invalid record, do nothing
      return;
    }

    this.triggerPopup(
      'confirm',
      'Collect Fine',
      'Confirm collect and mark the fine as paid for this record?',
      true,
      () => {
        this.borrowService.payFine(record._id).subscribe({
          next: () => {
            // Optimistically update UI
            record.finePaid = true;
            this.triggerPopup('success', 'Fine Paid', 'The fine has been collected and marked as paid.');
            // Optionally refresh from backend to keep in sync
            this.loadBorrowRecords();
          },
          error: (err: any) => {
            this.triggerPopup('error', 'Action Failed', err.error?.message || 'There was an error updating the record.');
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

  this.borrowRecords = this.allBorrowRecords.map(r => {
    const due = r?.dueDate ? this.startOfDay(r.dueDate) : null;
    const hasReturn = !!r?.returnDate;

    const computedStatus = hasReturn
      ? 'returned'
      : (due && today > due ? 'overdue' : 'borrowed');

    return {
      ...r,
      displayFine: this.computeFine(r),
      computedStatus
    };
  });
}


  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }
}



