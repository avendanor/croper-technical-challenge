import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  PaginatedProducts,
  Product,
  ProductPayload,
  ProductQuery,
} from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/products`;

  list(query: ProductQuery): Observable<PaginatedProducts> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('limit', query.limit);
    if (query.category) params = params.set('category', query.category);
    if (query.search) params = params.set('search', query.search);
    return this.http.get<PaginatedProducts>(this.base, { params });
  }

  get(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  create(payload: ProductPayload): Observable<Product> {
    return this.http.post<Product>(this.base, payload);
  }

  update(id: string, payload: ProductPayload): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/${id}`, payload);
  }

  remove(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(
      `${this.base}/${id}`,
    );
  }
}
