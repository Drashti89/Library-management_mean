import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService, BorrowService } from '../services';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css']
})
export class UserProfileComponent implements OnInit {
  profileForm: FormGroup;
  loading = false;
  submitted = false;
  user: any;
  readingHistory: any[] = [];
  selectedBook: any = null;
  isModalOpen = false;
  baseUrl = 'http://localhost:5000';
  defaultCover = 'assets/harry.jpg'; 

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
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private borrowService: BorrowService
  ) {
    this.profileForm = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', Validators.required],
      phone: ['', Validators.required],
      address: ['']
    });
  }

  ngOnInit(): void {
    this.loadProfile();
    this.loadReadingHistory();
  }

  loadProfile(): void {
    this.loading = true;
    this.authService.getProfile().subscribe({
      next: (response: any) => {
        this.user = response;
        this.profileForm.patchValue({
          name: response.name,
          email: response.email,
          phone: response.phone,
          address: response.address || ''
        });
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading profile:', err);
        this.loading = false;
      }
    });
  }

  loadReadingHistory(): void {
  this.borrowService.getUserBorrowRecords().subscribe({
    next: (response: any) => {
      console.log('Borrow records:', response);

      this.readingHistory = (response || [])
        .filter((record: any) => record.status === 'returned');

      console.log('Reading history:', this.readingHistory);
    },
    error: (err: any) => {
      console.error('Error loading reading history:', err);
    }
    

  });
}


  openBookDetail(record: any): void {
    this.selectedBook = record;
    this.isModalOpen = true;
  }

  closeBookDetail(): void {
    this.isModalOpen = false;
    setTimeout(() => {
      this.selectedBook = null;
    }, 300); // Wait for animation
  }

  handleImageError(event: any): void {
   // event.target.src = this.defaultCover;
  }
  
  getBookCover(coverImage: string | null | undefined): string {
    if (!coverImage) return this.defaultCover;
    
    // If it's already a full URL or data URI
    if (coverImage.startsWith('http') || coverImage.startsWith('data:')) return coverImage;
    
    // Ensure we have the uploads prefix if it's a relative path from the backend
    let path = coverImage;
    if (!path.startsWith('uploads/') && !path.startsWith('/uploads/')) {
      path = path.startsWith('/') ? `uploads${path}` : `uploads/${path}`;
    }
    
    // Prepend baseUrl and ensure leading slash
    const finalPath = path.startsWith('/') ? path : `/${path}`;
    return `${this.baseUrl}${finalPath}`;
  }


  onSubmit(): void {
    this.submitted = true;

    if (this.profileForm.invalid) {
      return;
    }

    const updateData = {
      name: this.profileForm.value.name,
      phone: this.profileForm.value.phone,
      address: this.profileForm.value.address
    };

    this.authService.updateProfile(updateData).subscribe({
      next: (response: any) => {
        this.triggerPopup('success', 'Profile Updated', 'Your contact and address details have been successfully saved.');
        this.submitted = false;
      },
      error: (err: any) => {
        this.triggerPopup('error', 'Update Failed', err.error.message || 'There was an error updating your profile.');
      }
    });
  }

  get f() {
    return this.profileForm.controls;
  }
}
