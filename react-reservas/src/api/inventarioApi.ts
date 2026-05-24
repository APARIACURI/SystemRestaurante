import axios from 'axios';
import type {
  Insumo,
  InsumoInput,
  Movimiento,
  MovimientoInput,
  OrdenCompra,
  OrdenCompraInput,
  Plato,
  Receta,
  RecetaInput,
} from '../types/inventario';

// Consumo REST mixto para la entrega:
// - Axios para inventario, movimientos y compras.
// - Fetch API para platos y recetas.
const baseApiUrl = '/api';

const api = axios.create({
  baseURL: baseApiUrl,
  timeout: 5000,
});

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${baseApiUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchInsumos(): Promise<Insumo[]> {
  const response = await api.get<Insumo[]>('/insumos');
  return response.data;
}

// Se usa Fetch API para evidenciar otro cliente HTTP además de Axios.
export async function fetchPlatos(): Promise<Plato[]> {
  return fetchJson<Plato[]>('/platos');
}

export async function createInsumo(payload: InsumoInput): Promise<Insumo> {
  const response = await api.post<Insumo>('/insumos', payload);
  return response.data;
}

export async function updateInsumo(insumo: Insumo): Promise<Insumo> {
  const response = await api.put<Insumo>(`/insumos/${insumo.id}`, insumo);
  return response.data;
}

export async function deleteInsumo(insumoId: number): Promise<void> {
  await api.delete(`/insumos/${insumoId}`);
}

export async function fetchMovimientos(): Promise<Movimiento[]> {
  const response = await api.get<Movimiento[]>('/movimientos');
  return response.data;
}

export async function createMovimiento(payload: MovimientoInput): Promise<Movimiento> {
  const response = await api.post<Movimiento>('/movimientos', payload);
  return response.data;
}

export async function fetchOrdenesCompra(): Promise<OrdenCompra[]> {
  const response = await api.get<OrdenCompra[]>('/ordenes-compra');
  return response.data;
}

export async function createOrdenCompra(payload: OrdenCompraInput): Promise<OrdenCompra> {
  const response = await api.post<OrdenCompra>('/ordenes-compra', payload);
  return response.data;
}

export async function fetchRecetas(): Promise<Receta[]> {
  return fetchJson<Receta[]>('/recetas');
}

export async function createReceta(payload: RecetaInput): Promise<Receta> {
  return fetchJson<Receta>('/recetas', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateReceta(receta: Receta): Promise<Receta> {
  return fetchJson<Receta>(`/recetas/${receta.id}`, {
    method: 'PUT',
    body: JSON.stringify(receta),
  });
}
