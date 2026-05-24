import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin, map, Observable, of, Subject, switchMap, takeUntil, throwError } from 'rxjs';

import { PlatoService, type Plato } from '../../services/plato.service';
import {
  OperacionesService,
  type Insumo,
  type Mesa,
  type MovimientoInsumo,
  type Pedido,
  type Receta,
  type Reserva,
} from '../../services/operaciones.service';

// Dashboard Angular:
// mantiene operaciones administrativas y, en este avance, integra el cierre de pedido
// con descuento automático de inventario basado en recetas.
@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit, OnDestroy {
  inventarioReactUrl: string = 'http://localhost:5173/inventario';
  usuario: string = '';
  clave: string = '';
  loginError: string = '';
  isAuthenticated: boolean = false;

  ventasDiarias = [
    { dia: 'Lun', total: 420 },
    { dia: 'Mar', total: 510 },
    { dia: 'Mie', total: 610 },
    { dia: 'Jue', total: 480 },
    { dia: 'Vie', total: 760 },
    { dia: 'Sab', total: 980 },
    { dia: 'Dom', total: 650 },
  ];
  ticketPromedio: number = 28.5;
  chartHeight: number = 180;

  reservasHoyList: Reserva[] = [];
  reservasCargando: boolean = false;
  reservasError: string = '';

  pedidosPendientesList: Pedido[] = [];
  pedidosCargando: boolean = false;
  pedidosError: string = '';
  procesandoPedidoId: number | null = null;

  mesasList: Mesa[] = [];
  mesasCargando: boolean = false;
  mesasError: string = '';

  pedidoTelCliente: string = '';
  pedidoTelTelefono: string = '';
  pedidoTelDetalle: string = '';
  pedidoTelTotal: number | null = null;

  platos: Plato[] = [];
  platosCargando: boolean = false;
  platosError: string = '';

  formId: number | null = null;
  formNombre: string = '';
  formPrecio: number | null = null;
  formImagen: string = '';
  imagenError: string = '';

  private readonly destroy$ = new Subject<void>();

  constructor(
    private platoService: PlatoService,
    private operacionesService: OperacionesService,
    private cdr: ChangeDetectorRef
  ) {}
//Se suscribe a refreshEventos del servicio.
//Cuando llega un evento (reservas, pedidos, mesas), recarga la lista correspondiente solo si ya está logueado.
  ngOnInit() {
    this.operacionesService.refreshEventos
      .pipe(takeUntil(this.destroy$))
      .subscribe((tipo) => {
        if (!this.isAuthenticated) {
          return;
        }
        if (tipo === 'reservas') {
          this.cargarReservas();
        }
        if (tipo === 'pedidos') {
          this.cargarPedidos();
        }
        if (tipo === 'mesas') {
          this.cargarMesas();
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get maxVentas(): number {
    return this.ventasDiarias.reduce((max, item) => Math.max(max, item.total), 1);
  }

  get ventasHoy(): number {
    return this.ventasDiarias[this.ventasDiarias.length - 1]?.total ?? 0;
  }

  get pedidosPendientes(): number {
    return this.pedidosPendientesList.filter((pedido) => pedido.estado === 'pendiente').length;
  }

  get reservasHoy(): number {
    return this.reservasHoyList.filter((reserva) => !reserva.confirmada).length;
  }

  get mesasOcupadas(): number {
    return this.mesasList.filter((mesa) => mesa.estado === 'ocupada').length;
  }

  get pedidosPendientesVisibles(): Pedido[] {
    return this.pedidosPendientesList.filter((pedido) => pedido.estado === 'pendiente');
  }

  obtenerAlturaBarra(total: number): number {
    return Math.round((total / this.maxVentas) * this.chartHeight);
  }

  login() {
    if (this.usuario.trim() === 'admin' && this.clave.trim() === '1234') {
      this.isAuthenticated = true;
      this.loginError = '';
      this.cdr.markForCheck();
      this.cargarPlatos();
      this.cargarReservas();
      this.cargarPedidos();
      this.cargarMesas();
      return;
    }

    this.loginError = 'Credenciales inválidas. Usa admin / 1234.';
    this.cdr.markForCheck();
  }

  logout() {
    this.isAuthenticated = false;
    this.usuario = '';
    this.clave = '';
    this.loginError = '';
    this.limpiarFormulario();
    this.cdr.markForCheck();
  }

  cargarPlatos() {
    this.platosCargando = true;
    this.platosError = '';
    this.cdr.markForCheck();

    this.platoService.getPlatos()
      .pipe(finalize(() => {
        this.platosCargando = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (data: Plato[]) => {
          this.platos = data;
          this.cdr.markForCheck();
        },
        error: () => {
          this.platos = [];
          this.platosError = 'No se pudo conectar al API. Inicia json-server y reintenta.';
          this.cdr.markForCheck();
        }
      });
  }

  cargarReservas() {
    this.reservasCargando = true;
    this.reservasError = '';
    this.cdr.markForCheck();

    this.operacionesService.getReservas()
      .pipe(finalize(() => {
        this.reservasCargando = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (data: Reserva[]) => {
          this.reservasHoyList = data;
          this.cdr.markForCheck();
        },
        error: () => {
          this.reservasHoyList = [];
          this.reservasError = 'No se pudo cargar reservas.';
          this.cdr.markForCheck();
        }
      });
  }

  cargarPedidos() {
    this.pedidosCargando = true;
    this.pedidosError = '';
    this.cdr.markForCheck();

    this.operacionesService.getPedidos()
      .pipe(finalize(() => {
        this.pedidosCargando = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (data: Pedido[]) => {
          this.pedidosPendientesList = data;
          this.cdr.markForCheck();
        },
        error: () => {
          this.pedidosPendientesList = [];
          this.pedidosError = 'No se pudo cargar pedidos.';
          this.cdr.markForCheck();
        }
      });
  }

  cargarMesas() {
    this.mesasCargando = true;
    this.mesasError = '';
    this.cdr.markForCheck();

    this.operacionesService.getMesas()
      .pipe(finalize(() => {
        this.mesasCargando = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (data: Mesa[]) => {
          this.mesasList = data;
          this.cdr.markForCheck();
        },
        error: () => {
          this.mesasList = [];
          this.mesasError = 'No se pudo cargar mesas.';
          this.cdr.markForCheck();
        }
      });
  }

  registrarPedidoTelefonico() {
    const cliente = this.pedidoTelCliente.trim();
    const telefono = this.pedidoTelTelefono.trim();
    const detalle = this.pedidoTelDetalle.trim();
    const total = Number(this.pedidoTelTotal);

    if (!cliente || !telefono || !detalle || !total || total <= 0) {
      return;
    }

    const payload: Omit<Pedido, 'id'> = {
      cliente: `${cliente} (Tel: ${telefono})`,
      detalle,
      total,
      estado: 'pendiente',
    };

    this.operacionesService.createPedido(payload).subscribe((nuevo) => {
      this.pedidosPendientesList = [nuevo, ...this.pedidosPendientesList];
      this.pedidoTelCliente = '';
      this.pedidoTelTelefono = '';
      this.pedidoTelDetalle = '';
      this.pedidoTelTotal = null;
      this.cdr.markForCheck();
    });
  }

  confirmarReserva(reservaId: number) {
    const reserva = this.reservasHoyList.find((item) => item.id === reservaId);
    if (!reserva) {
      return;
    }

    const actualizada: Reserva = {
      ...reserva,
      confirmada: !reserva.confirmada,
    };

    this.operacionesService.updateReserva(actualizada).subscribe((response) => {
      this.reservasHoyList = this.reservasHoyList.map((item) =>
        item.id === response.id ? response : item
      );
      this.cdr.markForCheck();
    });
  }

  marcarPedidoListo(pedidoId: number) {
    const pedido = this.pedidosPendientesList.find((item) => item.id === pedidoId);
    if (!pedido) {
      return;
    }

    if (pedido.estado === 'listo') {
      return;
    }

    this.pedidosError = '';
    this.procesandoPedidoId = pedidoId;
    this.cdr.markForCheck();

    const actualizado: Pedido = {
      ...pedido,
      estado: 'listo',
    };

    // Secuencia de negocio:
    // 1) validar/descontar insumos + registrar movimientos
    // 2) si todo sale bien, actualizar estado del pedido a "listo"
    this.descontarInsumosPorPedido(pedido)
      .pipe(
        switchMap(() => this.operacionesService.updatePedido(actualizado)),
        finalize(() => {
          this.procesandoPedidoId = null;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (response) => {
          this.pedidosPendientesList = this.pedidosPendientesList.map((item) =>
            item.id === response.id ? response : item
          );
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.pedidosError =
            error instanceof Error
              ? error.message
              : 'No se pudo marcar el pedido como listo.';
          this.cdr.markForCheck();
        },
      });
  }

  toggleMesaEstado(mesa: Mesa) {
    const actualizado: Mesa = {
      ...mesa,
      estado: mesa.estado === 'ocupada' ? 'libre' : 'ocupada',
    };

    this.operacionesService.updateMesa(actualizado).subscribe((response) => {
      this.mesasList = this.mesasList.map((item) =>
        item.id === response.id ? response : item
      );
      this.cdr.markForCheck();
    });
  }

  irAGestionCarta() {
    if (typeof document !== 'undefined') {
      document.getElementById('carta-admin')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  prepararEdicion(plato: Plato) {
    this.formId = plato.id;
    this.formNombre = plato.nombre;
    this.formPrecio = plato.precio;
    this.formImagen = plato.imagen;
  }

  limpiarFormulario() {
    this.formId = null;
    this.formNombre = '';
    this.formPrecio = null;
    this.formImagen = '';
    this.imagenError = '';
  }

  guardarPlato() {
    const nombre = this.formNombre.trim();
    const precio = Number(this.formPrecio);
    const imagen = this.formImagen.trim() || 'assets/img/polloPlancha.png';

    if (!nombre || !precio || precio <= 0) {
      return;
    }

    if (this.formId) {
      const payload: Plato = {
        id: this.formId,
        nombre,
        precio,
        imagen,
      };
      this.platoService.updatePlato(this.formId, payload).subscribe((actualizado) => {
        this.platos = this.platos.map((plato) =>
          plato.id === actualizado.id ? actualizado : plato
        );
        this.limpiarFormulario();
      });
      return;
    }

    this.platoService.createPlato({ nombre, precio, imagen }).subscribe((nuevo) => {
      this.platos = [...this.platos, nuevo];
      this.limpiarFormulario();
    });
  }

  eliminarPlato(id: number) {
    this.platoService.deletePlato(id).subscribe(() => {
      this.platos = this.platos.filter((plato) => plato.id !== id);
      if (this.formId === id) {
        this.limpiarFormulario();
      }
    });
  }

  onImagenSeleccionada(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];
    if (!file.type.startsWith('image/')) {
      this.imagenError = 'Selecciona un archivo de imagen válido.';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.formImagen = String(reader.result || '');
      this.imagenError = '';
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  private obtenerFechaActualIso(): string {
    const fecha = new Date();
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private calcularConsumoPorInsumo(pedido: Pedido, recetas: Receta[]): Map<number, number> {
    const acumulado = new Map<number, number>();
    const items = pedido.items ?? [];

    // Convierte items de pedido + receta en consumo total por insumo.
    for (const item of items) {
      const receta = recetas.find((current) => current.platoId === item.platoId);
      if (!receta) {
        continue;
      }

      const cantidadPlatos = Number(item.cantidad) || 0;
      for (const detalle of receta.insumos) {
        const totalActual = acumulado.get(detalle.insumoId) ?? 0;
        acumulado.set(detalle.insumoId, totalActual + detalle.cantidad * cantidadPlatos);
      }
    }

    return acumulado;
  }

  private descontarInsumosPorPedido(pedido: Pedido): Observable<void> {
    if (!pedido.items || pedido.items.length === 0) {
      return of(void 0);
    }

    // Carga recetas e inventario actual para validar disponibilidad.
    return forkJoin([
      this.operacionesService.getRecetas(),
      this.operacionesService.getInsumos(),
    ]).pipe(
      switchMap(([recetas, insumos]) => {
        const consumo = this.calcularConsumoPorInsumo(pedido, recetas);

        if (consumo.size === 0) {
          return of(void 0);
        }

        const operaciones: Observable<Insumo | MovimientoInsumo>[] = [];

        for (const [insumoId, cantidad] of consumo.entries()) {
          const insumo = insumos.find((item) => item.id === insumoId);
          if (!insumo) {
            return throwError(() => new Error(`No existe el insumo con ID ${insumoId}.`));
          }

          if (insumo.stockActual < cantidad) {
            return throwError(
              () =>
                new Error(
                  `Stock insuficiente de ${insumo.nombre}. Disponible: ${insumo.stockActual.toFixed(2)} ${insumo.unidad}.`
                )
            );
          }

          const nuevoStock = Number((insumo.stockActual - cantidad).toFixed(3));
          // Actualiza stock y deja movimiento de salida como trazabilidad.
          operaciones.push(this.operacionesService.updateInsumo({ ...insumo, stockActual: nuevoStock }));
          operaciones.push(
            this.operacionesService.createMovimientoInsumo({
              insumoId: insumo.id,
              tipo: 'salida',
              cantidad: Number(cantidad.toFixed(3)),
              responsable: 'Sistema (pedido)',
              fecha: this.obtenerFechaActualIso(),
              nota: `Descuento automatico por pedido #${pedido.id}`,
            })
          );
        }

        return operaciones.length > 0
          ? forkJoin(operaciones).pipe(map(() => void 0))
          : of(void 0);
      })
    );
  }
}
