import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product, ProductsResponse } from '../model/prodect.model';

interface ProductParams {
  search?: string;
  limit?: number;
  skip?: number;
  select?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {

  private http = inject(HttpClient);
  private baseUrl = 'https://dummyjson.com/products';

  getProducts(params?: ProductParams): Observable<ProductsResponse> {
    let url = this.baseUrl;
    let queryParams: string[] = [];

    // Determine the operation type and handle accordingly
    const operationType = this.getOperationType(params);

    switch (operationType) {
      case 'search':
        return this.http.get<ProductsResponse>(`${url}/search?q=${params?.search}`);

      case 'paginated':
        queryParams = this.buildPaginationParams(params);
        break;

      case 'sorted':
        queryParams = this.buildSortingParams(params);
        break;

      case 'combined':
        queryParams = this.buildCombinedParams(params);
        break;

      case 'default':
        // No parameters needed
        break;
    }

    if (queryParams.length > 0) {
      url += `?${queryParams.join('&')}`;
    }

    return this.http.get<ProductsResponse>(url);
  }

  private getOperationType(params?: ProductParams): string {
    if (params?.search) return 'search';
    if (params?.limit !== undefined || params?.skip !== undefined) {
      if (params?.sortBy || params?.order) return 'combined';
      return 'paginated';
    }
    if (params?.sortBy || params?.order) return 'sorted';
    return 'default';
  }

  private buildPaginationParams(params?: ProductParams): string[] {
    const paramsArray: string[] = [];
    if (params?.limit !== undefined) paramsArray.push(`limit=${params.limit}`);
    if (params?.skip !== undefined) paramsArray.push(`skip=${params.skip}`);
    if (params?.select) paramsArray.push(`select=${params.select}`);
    return paramsArray;
  }

  private buildSortingParams(params?: ProductParams): string[] {
    const paramsArray: string[] = [];
    if (params?.sortBy) paramsArray.push(`sortBy=${params.sortBy}`);
    if (params?.order) paramsArray.push(`order=${params.order}`);
    return paramsArray;
  }

  private buildCombinedParams(params?: ProductParams): string[] {
    const paramsArray: string[] = [];
    if (params?.limit !== undefined) paramsArray.push(`limit=${params.limit}`);
    if (params?.skip !== undefined) paramsArray.push(`skip=${params.skip}`);
    if (params?.select) paramsArray.push(`select=${params.select}`);
    if (params?.sortBy) paramsArray.push(`sortBy=${params.sortBy}`);
    if (params?.order) paramsArray.push(`order=${params.order}`);
    return paramsArray;
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }
}
