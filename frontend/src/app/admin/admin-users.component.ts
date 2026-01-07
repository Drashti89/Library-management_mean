import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.css']
})
export class AdminUsersComponent implements OnInit {
  users: any[] = [];
  loading = false;
  searchQuery = '';

  get filteredUsers() {
    if (!this.searchQuery.trim()) {
      return this.users;
    }
    const query = this.searchQuery.toLowerCase().trim();
    return this.users.filter(user =>
      user.memberId?.toLowerCase().includes(query) ||
      user.name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.phone?.toLowerCase().includes(query) ||
      user.role?.toLowerCase().includes(query)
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

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.authService.getAllUsers().subscribe({
      next: (response: any) => {
        this.users = response;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading users:', err);
        this.loading = false;
      }
    });
  }

  deactivateUser(userId: string): void {
    this.triggerPopup(
      'confirm',
      'Deactivate User',
      'Are you sure you want to deactivate this member account?',
      true,
      () => {
        this.authService.deactivateUser(userId).subscribe({
          next: (response: any) => {
            this.triggerPopup('success', 'User Deactivated', 'The member account has been deactivated.');
            this.loadUsers();
          },
          error: (err: any) => {
            this.triggerPopup('error', 'Action Failed', err.error.message || 'There was an error deactivating the user.');
          }
        });
      }
    );
  }
}
