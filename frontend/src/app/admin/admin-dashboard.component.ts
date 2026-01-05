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
    activeBorrows: 0,
    overdueBorrows: 0
  };
  loading = false;

  constructor(private borrowService: BorrowService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.borrowService.getDashboardStats().subscribe({
      next: (response: any) => {
        this.stats = response;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading stats:', err);
        this.loading = false;
      }
    });
  }
}
