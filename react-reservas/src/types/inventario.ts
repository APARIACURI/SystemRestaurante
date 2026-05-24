// Modelos tipados del módulo React:
// definen entidades usadas en inventario, recetas, movimientos y compras.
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

export type MovimientoTipo = 'ingreso' | 'salida';

export type Movimiento = {
  id: number;
  insumoId: number;
  tipo: MovimientoTipo;
  cantidad: number;
  responsable: string;
  fecha: string;
  nota: string;
};

export type InsumoInput = Omit<Insumo, 'id'>;
export type MovimientoInput = Omit<Movimiento, 'id'>;

export type Plato = {
  id: number;
  nombre: string;
  precio: number;
  imagen: string;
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

export type RecetaInput = Omit<Receta, 'id'>;

export type OrdenCompraItem = {
  insumoId: number;
  nombre: string;
  cantidad: number;
  unidad: string;
  costoEstimado: number;
};

export type OrdenCompra = {
  id: number;
  fecha: string;
  estado: 'sugerida' | 'emitida';
  totalEstimado: number;
  items: OrdenCompraItem[];
};

export type OrdenCompraInput = Omit<OrdenCompra, 'id'>;
