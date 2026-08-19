import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductService {

  private http = inject(HttpClient);
  private baseUrl = 'https://dummyjson.com/products';

  getProducts(limit: number = 30, skip: number = 0): Observable<any> {
    return this.http.get(`${this.baseUrl}?limit=${limit}&skip=${skip}`);
  }

  searchProducts(query: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/search?q=${query}`);
  }

  getCategoryList(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/category-list`);
  }

  getProductsByCategory(category: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/category/${category}`);
  }

  getSortedProducts(sortBy: string, order: 'asc' | 'desc' = 'asc'): Observable<any> {
    return this.http.get(`${this.baseUrl}?sortBy=${sortBy}&order=${order}`);
  }
}
