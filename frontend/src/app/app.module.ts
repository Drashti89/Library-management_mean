import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Components
import { LoginComponent } from './components/login.component';
import { RegisterComponent } from './components/register.component';
import { NavbarComponent } from './components/navbar.component';
import { AdminSidebarComponent } from './components/admin-sidebar.component';
import { UserSidebarComponent } from './components/user-sidebar.component';
import { HomeComponent } from './components/home.component';

// User Components
import { UserBooksComponent } from './user/user-books.component';
import { UserBorrowsComponent } from './user/user-borrows.component';
import { UserProfileComponent } from './user/user-profile.component';

// Admin Components
import { AdminDashboardComponent } from './admin/admin-dashboard.component';
import { AdminBooksComponent } from './admin/admin-books.component';
import { AdminUsersComponent } from './admin/admin-users.component';
import { AdminBorrowsComponent } from './admin/admin-borrows.component';
import { AdminCategoriesComponent } from './admin/admin-categories.component';

// Services
import { AuthService, BookService, BorrowService, CategoryService } from './services';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    NavbarComponent,
    UserBooksComponent,
    UserBorrowsComponent,
    UserProfileComponent,
    AdminDashboardComponent,
    AdminBooksComponent,
    AdminUsersComponent,
    AdminBorrowsComponent,
    AdminCategoriesComponent,
    AdminSidebarComponent,
    UserSidebarComponent,
    HomeComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  providers: [
    AuthService,
    BookService,
    BorrowService,
    CategoryService
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
