import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home.component';
import { LoginComponent } from './components/login.component';
import { RegisterComponent } from './components/register.component';
import { UserBooksComponent } from './user/user-books.component';
import { UserBorrowsComponent } from './user/user-borrows.component';
import { UserProfileComponent } from './user/user-profile.component';
import { AdminDashboardComponent } from './admin/admin-dashboard.component';
import { AdminBooksComponent } from './admin/admin-books.component';
import { AdminUsersComponent } from './admin/admin-users.component';
import { AdminBorrowsComponent } from './admin/admin-borrows.component';
import { AdminCategoriesComponent } from './admin/admin-categories.component';
import { AuthGuard, AdminGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // User routes
  { path: 'user/books', component: UserBooksComponent, canActivate: [AuthGuard] },
  { path: 'user/my-borrows', component: UserBorrowsComponent, canActivate: [AuthGuard] },
  { path: 'user/profile', component: UserProfileComponent, canActivate: [AuthGuard] },

  // Admin routes
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [AdminGuard] },
  { path: 'admin/books', component: AdminBooksComponent, canActivate: [AdminGuard] },
  { path: 'admin/users', component: AdminUsersComponent, canActivate: [AdminGuard] },
  { path: 'admin/borrows', component: AdminBorrowsComponent, canActivate: [AdminGuard] },
  { path: 'admin/categories', component: AdminCategoriesComponent, canActivate: [AdminGuard] },

  // Wildcard route
  { path: '**', redirectTo: '/home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
