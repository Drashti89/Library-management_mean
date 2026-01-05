import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services';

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
    private authService: AuthService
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
