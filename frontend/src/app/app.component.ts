import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Library Management System';
  showSidebar: boolean = true;
  isHomePage: boolean = false;

  constructor(public authService: AuthService, private router: Router) {
    // Hide sidebar on Login and Register routes
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects || event.url;
      this.showSidebar = !(url.includes('/login') || url.includes('/register'));
      this.isHomePage = (url === '/' || url.includes('/home'));
    });
  }
}
