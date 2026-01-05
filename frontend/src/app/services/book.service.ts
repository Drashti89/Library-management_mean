import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private apiUrl = 'http://localhost:5000/api/books';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getAllBooks(category?: string, search?: string): Observable<any> {
    let url = this.apiUrl;
    const params = new URLSearchParams();

    if (category) params.append('category', category);
    if (search) params.append('search', search);

    if (params.toString()) {
      url += '?' + params.toString();
    }

    return this.http.get(url);
  }

  getBookById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  addBook(bookData: any): Observable<any> {
    const options = bookData instanceof FormData ? this.getAuthHeaders() : this.getHeaders();
    return this.http.post(this.apiUrl, bookData, options);
  }

  updateBook(id: string, bookData: any): Observable<any> {
    const options = bookData instanceof FormData ? this.getAuthHeaders() : this.getHeaders();
    return this.http.put(`${this.apiUrl}/${id}`, bookData, options);
  }

  deleteBook(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, this.getHeaders());
  }

  private getAuthHeaders(): any {
    const token = this.authService.getToken();
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    };
  }

  private getHeaders(): any {
    const token = this.authService.getToken();
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      })
    };
  }
}
