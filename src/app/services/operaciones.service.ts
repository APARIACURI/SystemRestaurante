import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, tap, timeout } from 'rxjs';

// Servicio central de operaciones del restaurante:
// expone pedidos/reservas/mesas y, en este avance, endpoints de inventario + recetas
// para habilitar descuento automático de stock al cerrar pedidos.
export type Reserva = {
  id: number;
  nombre: string;
  hora: string;
  personas: number;
  confirmada: boolean;
};

export type Pedido = {
  id: number;
  cliente: string;
  detalle: string;
  total: number;
  estado: 'pendiente' | 'listo';
  mesa?: string;
  metodoPago?: string;
  incluyeBebida?: boolean;
  bebidaTipo?: string;
  bebidaCantidad?: number;
  items?: PedidoItem[];
};

export type PedidoItem = {
  platoId: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
};

export type Mesa = {
  id: number;
  numero: string;
  capacidad: number;
  estado: 'ocupada' | 'libre';
};

export type Insumo = {
  id: number;
  nombre: string;
  categoria: string;
  unidad: string;
  stockActual: number;
  stockMinimo: number;
  costoUnitario: number;
  activo: boolean;
};

export type MovimientoInsumo = {
  id: number;
  insumoId: number;
  tipo: 'ingreso' | 'salida';
  cantidad: number;
  responsable: string;
  fecha: string;
  nota: string;
};

export type RecetaDetalle = {
  insumoId: number;
  cantidad: number;
};

export type Receta = {
  id: number;
  platoId: number;
  nombrePlato: string;
  insumos: RecetaDetalle[];
};

@Injectable({
  providedIn: 'root'
})
export class OperacionesService {
  private readonly baseUrl = 'http://localhost:3000/api';
  private readonly refresh$ = new Subject<'reservas' | 'pedidos' | 'mesas'>();

  constructor(private http: HttpClient) {}

  get refreshEventos(): Observable<'reservas' | 'pedidos' | 'mesas'> {
    return this.refresh$.asObservable();
  }

  private notify(tipo: 'reservas' | 'pedidos' | 'mesas'): void {
    this.refresh$.next(tipo);
  }

  getReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.baseUrl}/reservas`).pipe(timeout(5000));
  }

  createReserva(payload: Omit<Reserva, 'id'>): Observable<Reserva> {
    return this.http
      .post<Reserva>(`${this.baseUrl}/reservas`, payload)
      .pipe(
        tap(() => this.notify('reservas')),
        timeout(5000)
      );
  }

  updateReserva(reserva: Reserva): Observable<Reserva> {
    return this.http
      .put<Reserva>(`${this.baseUrl}/reservas/${reserva.id}`, reserva)
      .pipe(
        tap(() => this.notify('reservas')),
        timeout(5000)
      );
  }

  getPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.baseUrl}/pedidos`).pipe(timeout(5000));
  }

  createPedido(payload: Omit<Pedido, 'id'>): Observable<Pedido> {
    return this.http
      .post<Pedido>(`${this.baseUrl}/pedidos`, payload)
      .pipe(
        tap(() => this.notify('pedidos')),
        timeout(5000)
      );
  }

  updatePedido(pedido: Pedido): Observable<Pedido> {
    return this.http
      .put<Pedido>(`${this.baseUrl}/pedidos/${pedido.id}`, pedido)
      .pipe(
        tap(() => this.notify('pedidos')),
        timeout(5000)
      );
  }

  getMesas(): Observable<Mesa[]> {
    return this.http.get<Mesa[]>(`${this.baseUrl}/mesas`).pipe(timeout(5000));
  }

  updateMesa(mesa: Mesa): Observable<Mesa> {
    return this.http
      .put<Mesa>(`${this.baseUrl}/mesas/${mesa.id}`, mesa)
      .pipe(
        tap(() => this.notify('mesas')),
        timeout(5000)
      );
  }

  getInsumos(): Observable<Insumo[]> {
    return this.http.get<Insumo[]>(`${this.baseUrl}/insumos`).pipe(timeout(5000));
  }

  // Actualiza stock de un insumo luego de consumos o ingresos.
  updateInsumo(insumo: Insumo): Observable<Insumo> {
    return this.http.put<Insumo>(`${this.baseUrl}/insumos/${insumo.id}`, insumo).pipe(timeout(5000));
  }

  // Obtiene recetas (plato -> insumos) para calcular consumo real por pedido.
  getRecetas(): Observable<Receta[]> {
    return this.http.get<Receta[]>(`${this.baseUrl}/recetas`).pipe(timeout(5000));
  }

  // Registra trazabilidad de inventario (entrada/salida) en el historial de movimientos.
  createMovimientoInsumo(payload: Omit<MovimientoInsumo, 'id'>): Observable<MovimientoInsumo> {
    return this.http
      .post<MovimientoInsumo>(`${this.baseUrl}/movimientos`, payload)
      .pipe(timeout(5000));
  }
}
