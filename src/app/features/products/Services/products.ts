import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product, ProductsResponse } from '../model/prodect.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {

  private http = inject(HttpClient);
  private baseUrl = 'https://dummyjson.com/products';

  getProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(this.baseUrl);
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  searchProducts(query: string): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.baseUrl}/search?q=${query}`);
  }

  getProductsPaginated(limit: number, skip: number, select?: string): Observable<ProductsResponse> {
    let url = `${this.baseUrl}?limit=${limit}&skip=${skip}`;
    if (select) {
      url += `&select=${select}`;
    }
    return this.http.get<ProductsResponse>(url);
  }

  getProductsSorted(sortBy: string, order: 'asc' | 'desc' = 'asc'): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.baseUrl}?sortBy=${sortBy}&order=${order}`);
  }
}
