import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  isLoggedIn = false;
  isAdmin = false;
  currentUser: any;
  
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

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((user: any) => {
      this.currentUser = user;
      this.isLoggedIn = !!user;
      this.isAdmin = user?.role === 'admin';
    });

    // Check on init
    this.checkIfHome(this.router.url);

    // Listen to route changes
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.checkIfHome(event.url);
      }
    });
  }

  isHomePage = false;

  checkIfHome(url: string) {
    this.isHomePage = (url === '/' || url.includes('/home'));
  }

  logout(): void {
    this.triggerPopup(
      'confirm',
      'Confirm Logout',
      'Are you sure you want to log out of your session?',
      true,
      () => {
        this.authService.logout();
        this.router.navigate(['/login']);
      }
    );
  }
}