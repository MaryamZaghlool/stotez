import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly baseUrl = 'https://dummyjson.com/products';

  constructor(private http: HttpClient) { }

  getProducts(
    pagination: { limit: number; skip: number },
    filter: {
      search?: string;
      category?: string;
      sortBy?: string;
      order?: string;
    }
  ) {
    const { limit, skip } = pagination;
    const { search, category, sortBy, order } = filter;

    let params = new HttpParams()
      .set('limit', limit)
      .set('skip', skip);

    if (search?.trim()) {
      params = params.set('q', search.trim());
    }

    if (sortBy) {
      params = params.set('sortBy', sortBy);
    }

    if (order) {
      params = params.set('order', order);
    }

    const url = search?.trim()
      ? `${this.baseUrl}/search`
      : category
        ? `${this.baseUrl}/category/${category}`
        : this.baseUrl;

    return this.http.get(url, { params });
  }
}