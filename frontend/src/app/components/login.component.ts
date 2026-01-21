import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  submitted = false;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';
 
    if (this.loginForm.invalid) {
      return;
    }
 
    this.loading = true;
    this.authService.login(this.f['email'].value, this.f['password'].value).subscribe({
      next: (response: any) => {
        this.authService.setToken(response.token, response.user);
        if (response.user.role === 'admin') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/user/books']);
        }
      },
      error: (err: any) => {
        this.error = err.error.message || 'Login failed';
        this.loading = false;
      }
    });
  }

  navigateBack(): void {
    this.router.navigate(['/']);
  }
}
