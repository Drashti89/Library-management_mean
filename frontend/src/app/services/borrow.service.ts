import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class BorrowService {
  private apiUrl = 'http://localhost:5000/api/borrow';

  constructor(private http: HttpClient, private authService: AuthService) {}

  borrowBook(bookId: string, dueDate: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/borrow`, { bookId, dueDate }, this.getHeaders());
  }

  returnBook(borrowRecordId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/return`, { borrowRecordId }, this.getHeaders());
  }

  getUserBorrowRecords(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my-records`, this.getHeaders());
  }

  getAllBorrowRecords(status?: string, userId?: string): Observable<any> {
    let url = `${this.apiUrl}`;
    const params = new URLSearchParams();

    if (status) params.append('status', status);
    if (userId) params.append('userId', userId);

    if (params.toString()) {
      url += '?' + params.toString();
    }

    return this.http.get(url, this.getHeaders());
  }

  payFine(borrowRecordId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/collect-fine/${borrowRecordId}`, {}, this.getHeaders());
  }

  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard/stats`, this.getHeaders());
  }

  private getHeaders(): any {
    const token = this.authService.getToken();
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    };
  }
}
