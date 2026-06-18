import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { MovementQuery, PaginatedMovements } from '../models/movement.model';

@Injectable({ providedIn: 'root' })
export class MovementsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/movements`;

  list(query: MovementQuery): Observable<PaginatedMovements> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('limit', query.limit);
    if (query.productId) params = params.set('productId', query.productId);
    return this.http.get<PaginatedMovements>(this.base, { params });
  }
}
