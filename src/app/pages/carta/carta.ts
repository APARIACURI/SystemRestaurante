import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PlatoService, type Plato } from '../../services/plato.service';
import { OperacionesService, type Mesa, type Pedido, type PedidoItem } from '../../services/operaciones.service';

const PLATOS_FALLBACK: Plato[] = [
  { id: 1, nombre: 'Pollo a la Plancha', precio: 15, imagen: 'assets/img/polloPlancha.png' },
  { id: 2, nombre: 'Estofado de Res', precio: 17, imagen: 'assets/img/EstofadoDeRez.png' },
  { id: 3, nombre: 'Lomo Saltado', precio: 18, imagen: 'assets/img/LomoSaltado.png' },
  { id: 4, nombre: 'Ají de Gallina', precio: 16, imagen: 'assets/img/AjidePollo.png' },
  { id: 5, nombre: 'Trucha Frita', precio: 18, imagen: 'assets/img/TruchaFrita.png' },
  { id: 6, nombre: 'Arroz con Pollo', precio: 15, imagen: 'assets/img/ArrozConPollo.png' }
];

@Component({
  selector: 'app-carta',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carta.html',
  styleUrl: './carta.css',
})
export class Carta implements OnInit {
  // ====== TABS ======
  tabActivo: string = 'dia';

  cambiarTab(tab: string) {
    this.tabActivo = tab;
  }

  // ====== DATOS DEL PEDIDO ======
  clienteNombre: string = '';
  mesa: string = '';
  metodoPago: string = 'efectivo';
  incluyeBebida: boolean = false;
  tipoBebida: string = '';
  cantidadBebida: number = 1;

  resumenPedido: string = '';
  pedidoError: string = '';
  pedidoGuardado: boolean = false;

  // ====== CARRITO ======
  carrito: { id: number; nombre: string; precio: number }[] = [];
  total: number = 0;

  // ====== PLATOS (SERVICIO REST) ======
  platos: Plato[] = [...PLATOS_FALLBACK];

  constructor(
    private platoService: PlatoService,
    private operacionesService: OperacionesService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarPlatos();
    }
  }

  cargarPlatos() {
    this.platoService.getPlatos().subscribe({
      next: (data: Plato[]) => {
        this.platos = data.length > 0 ? data : [...PLATOS_FALLBACK];
      },
      error: () => {
        this.platos = [...PLATOS_FALLBACK];
      }
    });
  }

  agregarAlCarrito(id: number, nombre: string, precio: number) {
    this.carrito.push({ id, nombre, precio });
    this.total += precio;
  }

  eliminarDelCarrito(index: number) {
    this.total -= this.carrito[index].precio;
    this.carrito.splice(index, 1);
  }

  finalizarPedido() {
    if (this.carrito.length === 0) {
      return;
    }

    this.pedidoError = '';
    this.pedidoGuardado = false;

    let resumen = '';

    resumen += `Cliente: ${this.clienteNombre || 'No especificado'}\n`;
    resumen += `Mesa: ${this.mesa || 'No seleccionada'}\n`;
    resumen += `Método de pago: ${this.metodoPago}\n`;
    if (this.incluyeBebida) {
      resumen += `Bebida: ${this.tipoBebida || 'No seleccionada'} (x${this.cantidadBebida})\n\n`;
    } else {
      resumen += `Bebida: No incluye\n\n`;
    }
    resumen += `Detalle del pedido:\n`;

    // Se estructura el pedido en items por plato para permitir
    // el descuento automático de inventario cuando el pedido pase a "listo" en Admin.
    const itemsMap = new Map<number, PedidoItem>();
    this.carrito.forEach((item) => {
      const current = itemsMap.get(item.id);
      if (current) {
        current.cantidad += 1;
        return;
      }
      itemsMap.set(item.id, {
        platoId: item.id,
        nombre: item.nombre,
        cantidad: 1,
        precioUnitario: item.precio,
      });
    });

    const items = Array.from(itemsMap.values());

    items.forEach((item, index) => {
      const subtotal = item.cantidad * item.precioUnitario;
      resumen += `${index + 1}. ${item.cantidad} x ${item.nombre} - S/ ${subtotal.toFixed(2)}\n`;
    });

    resumen += `\nTOTAL: S/ ${this.total.toFixed(2)}`;

    this.resumenPedido = resumen;

    const detalle = items
      .map((item) => `${item.cantidad} x ${item.nombre} - S/ ${(item.cantidad * item.precioUnitario).toFixed(2)}`)
      .join(', ');

    const pedidoPayload: Omit<Pedido, 'id'> = {
      cliente: `${this.clienteNombre || 'Sin nombre'} (Mesa ${this.mesa || '-'})`,
      detalle,
      total: this.total,
      estado: 'pendiente',
      mesa: this.mesa || '',
      metodoPago: this.metodoPago,
      incluyeBebida: this.incluyeBebida,
      bebidaTipo: this.incluyeBebida ? this.tipoBebida : '',
      bebidaCantidad: this.incluyeBebida ? this.cantidadBebida : 0,
      // "items" se usa en el flujo inventario/recetas para calcular consumo real.
      items,
    };

    const mesaSeleccionada = this.mesa?.trim() || '';

    this.operacionesService.createPedido(pedidoPayload).subscribe({
      next: () => {
        this.pedidoGuardado = true;
        if (mesaSeleccionada) {
          this.ocuparMesa(mesaSeleccionada);
        }
      },
      error: () => {
        this.pedidoError = 'No se pudo registrar el pedido. Intenta nuevamente.';
      },
    });

    this.carrito = [];
    this.total = 0;
    this.incluyeBebida = false;
    this.tipoBebida = '';
    this.cantidadBebida = 1;
  }

  private ocuparMesa(numeroMesa: string) {
    this.operacionesService.getMesas().subscribe({
      next: (mesas: Mesa[]) => {
        const mesa = mesas.find((item) => item.numero === numeroMesa);
        if (!mesa || mesa.estado === 'ocupada') {
          return;
        }
        const actualizada: Mesa = {
          ...mesa,
          estado: 'ocupada',
        };
        this.operacionesService.updateMesa(actualizada).subscribe();
      },
      error: () => {
        // Silencioso: el pedido ya fue registrado, la mesa se puede actualizar en Admin.
      },
    });
  }
}
