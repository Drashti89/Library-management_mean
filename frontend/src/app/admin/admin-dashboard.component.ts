import { Component, OnInit } from '@angular/core';
import { BorrowService } from '../services';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  stats = {
    totalBooks: 0,
    totalUsers: 0,
    totalBorrowed: 0,
    returnedBorrows: 0,
    overdueBorrows: 0
  };
  loading = false;

  constructor(private borrowService: BorrowService) {}

 ngOnInit(): void {
  this.loadStats();        // borrows → active & overdue

  this.borrowService.getDashboardStats().subscribe({
    next: (res: any) => {
      this.stats.totalBooks = res.totalBooks;
      this.stats.totalUsers = res.totalUsers;
    },
    error: (err: any) => {
      console.error('Dashboard stats error:', err);
    }
  });
}


 loadStats(): void {
  this.loading = true;

  this.borrowService.getAllBorrowRecords().subscribe({
    next: (borrows: any[]) => {

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // ACTIVE (not overdue)
      this.stats.overdueBorrows = 0;
      let active = 0;

      borrows.forEach(b => {
        if (b.returnDate == null) {
          const due = new Date(b.dueDate);
          due.setHours(0, 0, 0, 0);

          if (due < today) {
            this.stats.overdueBorrows++;
          } else {
            active++;
          }
        }
      });

      // 👉 OPTION-2 style (no activeBorrows variable)
      this.stats.totalBorrowed = active;

      this.loading = false;
    },
    error: (err: any) => {
      console.error(err);
      this.loading = false;
    }
  });
}


}
