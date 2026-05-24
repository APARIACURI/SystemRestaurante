import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';

export type Plato = {
  id: number;
  nombre: string;
  precio: number;
  imagen: string;
};

@Injectable({
  providedIn: 'root'
})
export class PlatoService {
  private readonly baseUrl = 'http://localhost:3000/api/platos';

  constructor(private http: HttpClient) {}

  getPlatos(): Observable<Plato[]> {
    return this.http.get<Plato[]>(this.baseUrl).pipe(timeout(5000));
  }

  getPlato(id: number): Observable<Plato> {
    return this.http.get<Plato>(`${this.baseUrl}/${id}`).pipe(timeout(5000));
  }

  createPlato(payload: Omit<Plato, 'id'>): Observable<Plato> {
    return this.http.post<Plato>(this.baseUrl, payload).pipe(timeout(5000));
  }

  updatePlato(id: number, payload: Plato): Observable<Plato> {
    return this.http.put<Plato>(`${this.baseUrl}/${id}`, payload).pipe(timeout(5000));
  }

  deletePlato(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(timeout(5000));
  }
}
