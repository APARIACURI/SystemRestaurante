import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createInsumo,
  createMovimiento,
  createOrdenCompra,
  createReceta,
  deleteInsumo,
  fetchInsumos,
  fetchMovimientos,
  fetchOrdenesCompra,
  fetchPlatos,
  fetchRecetas,
  updateInsumo,
  updateReceta,
} from '../api/inventarioApi';
import type {
  Insumo,
  InsumoInput,
  Movimiento,
  MovimientoInput,
  OrdenCompra,
  Plato,
  Receta,
  RecetaDetalle,
  RecetaInput,
} from '../types/inventario';

// Hook personalizado principal del módulo:
// - Cumple requisito de custom hooks.
// - Centraliza carga de datos, CRUD de insumos, recetas, movimientos y órdenes de compra.
// - Expone métricas derivadas (alertas y valor de inventario).
function byNewestMovement(a: Movimiento, b: Movimiento) {
  const dateA = new Date(a.fecha).getTime();
  const dateB = new Date(b.fecha).getTime();
  if (dateA !== dateB) {
    return dateB - dateA;
  }
  return b.id - a.id;
}

function byNewestOrder(a: OrdenCompra, b: OrdenCompra) {
  return b.id - a.id;
}

function byEntityName(a: { nombre: string }, b: { nombre: string }) {
  return a.nombre.localeCompare(b.nombre);
}

function byPlatoName(a: Receta, b: Receta) {
  return a.nombrePlato.localeCompare(b.nombrePlato);
}

function normalizarDetalles(detalles: RecetaDetalle[]): RecetaDetalle[] {
  const map = new Map<number, number>();
  for (const detalle of detalles) {
    const insumoId = Number(detalle.insumoId);
    const cantidad = Number(detalle.cantidad);
    if (insumoId <= 0 || !Number.isFinite(cantidad) || cantidad <= 0) {
      continue;
    }
    const acumulado = map.get(insumoId) ?? 0;
    map.set(insumoId, acumulado + cantidad);
  }
  return Array.from(map.entries()).map(([insumoId, cantidad]) => ({
    insumoId,
    cantidad: Number(cantidad.toFixed(3)),
  }));
}

function todayISO() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function useInventario() {
  const [platos, setPlatos] = useState<Plato[]>([]);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [ordenesCompra, setOrdenesCompra] = useState<OrdenCompra[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [platosApi, insumosApi, recetasApi, movimientosApi, ordenesApi] = await Promise.all([
        fetchPlatos(),
        fetchInsumos(),
        fetchRecetas(),
        fetchMovimientos(),
        fetchOrdenesCompra(),
      ]);
      setPlatos([...platosApi].sort(byEntityName));
      setInsumos([...insumosApi].sort(byEntityName));
      setRecetas([...recetasApi].sort(byPlatoName));
      setMovimientos([...movimientosApi].sort(byNewestMovement));
      setOrdenesCompra([...ordenesApi].sort(byNewestOrder));
    } catch {
      setError('No se pudo cargar el inventario. Verifica json-server.');
    } finally {
      setLoading(false);
    }
  }, []);

  const registrarInsumo = useCallback(async (payload: InsumoInput): Promise<Insumo | null> => {
    setError('');
    try {
      const nuevo = await createInsumo(payload);
      setInsumos((prev) => [...prev, nuevo].sort(byEntityName));
      return nuevo;
    } catch {
      setError('No se pudo registrar el insumo.');
      return null;
    }
  }, []);

  const editarInsumo = useCallback(async (payload: Insumo): Promise<Insumo | null> => {
    setError('');
    try {
      const actualizado = await updateInsumo(payload);
      setInsumos((prev) =>
        prev
          .map((item) => (item.id === actualizado.id ? actualizado : item))
          .sort(byEntityName),
      );
      return actualizado;
    } catch {
      setError('No se pudo actualizar el insumo.');
      return null;
    }
  }, []);

  const eliminarInsumo = useCallback(
    async (insumoId: number): Promise<boolean> => {
      setError('');

      // Regla de negocio: un insumo vinculado a receta no se elimina para evitar inconsistencias.
      const asociadoAReceta = recetas.some((receta) =>
        receta.insumos.some((detalle) => detalle.insumoId === insumoId),
      );

      if (asociadoAReceta) {
        setError('No puedes eliminar este insumo porque esta asociado a una receta.');
        return false;
      }

      try {
        await deleteInsumo(insumoId);
        setInsumos((prev) => prev.filter((item) => item.id !== insumoId));
        return true;
      } catch {
        setError('No se pudo eliminar el insumo.');
        return false;
      }
    },
    [recetas],
  );

  const guardarReceta = useCallback(
    async (payload: RecetaInput): Promise<Receta | null> => {
      setError('');

      const plato = platos.find((item) => item.id === payload.platoId);
      if (!plato) {
        setError('Selecciona un plato valido para la receta.');
        return null;
      }

      const detalles = normalizarDetalles(payload.insumos);
      if (detalles.length === 0) {
        setError('La receta debe incluir al menos un insumo con cantidad mayor a 0.');
        return null;
      }

      const recetaPayload: RecetaInput = {
        platoId: plato.id,
        nombrePlato: plato.nombre,
        insumos: detalles,
      };

      const recetaExistente = recetas.find((item) => item.platoId === recetaPayload.platoId);

      try {
        const guardada = recetaExistente
          ? await updateReceta({
              id: recetaExistente.id,
              ...recetaPayload,
            })
          : await createReceta(recetaPayload);

        setRecetas((prev) => {
          const existe = prev.some((item) => item.id === guardada.id);
          const updated = existe
            ? prev.map((item) => (item.id === guardada.id ? guardada : item))
            : [...prev, guardada];
          return updated.sort(byPlatoName);
        });

        return guardada;
      } catch {
        setError('No se pudo guardar la receta.');
        return null;
      }
    },
    [platos, recetas],
  );

  const registrarMovimiento = useCallback(
    async (payload: MovimientoInput): Promise<Movimiento | null> => {
      setError('');

      const insumo = insumos.find((item) => item.id === payload.insumoId);
      if (!insumo) {
        setError('El insumo seleccionado no existe.');
        return null;
      }

      const stockResultante =
        payload.tipo === 'ingreso'
          ? insumo.stockActual + payload.cantidad
          : insumo.stockActual - payload.cantidad;

      // Valida stock antes de registrar salida manual.
      if (stockResultante < 0) {
        setError(`Stock insuficiente para salida de ${insumo.nombre}.`);
        return null;
      }

      try {
        const movimientoCreado = await createMovimiento(payload);
        const insumoActualizado = await updateInsumo({
          ...insumo,
          stockActual: stockResultante,
        });

        setMovimientos((prev) => [movimientoCreado, ...prev].sort(byNewestMovement));
        setInsumos((prev) =>
          prev
            .map((item) => (item.id === insumoActualizado.id ? insumoActualizado : item))
            .sort(byEntityName),
        );

        return movimientoCreado;
      } catch {
        setError('No se pudo registrar el movimiento.');
        return null;
      }
    },
    [insumos],
  );

  const generarOrdenCompra = useCallback(async (): Promise<OrdenCompra | null> => {
    setError('');
    // Genera orden sugerida solo para insumos por debajo de stock mínimo.
    const alertas = insumos.filter((item) => item.activo && item.stockActual <= item.stockMinimo);
    if (alertas.length === 0) {
      return null;
    }

    const items = alertas.map((item) => {
      const cantidad = Math.max(item.stockMinimo * 2 - item.stockActual, 1);
      const costoEstimado = Number((cantidad * item.costoUnitario).toFixed(2));
      return {
        insumoId: item.id,
        nombre: item.nombre,
        cantidad,
        unidad: item.unidad,
        costoEstimado,
      };
    });

    const totalEstimado = Number(items.reduce((acc, item) => acc + item.costoEstimado, 0).toFixed(2));

    try {
      const nueva = await createOrdenCompra({
        fecha: todayISO(),
        estado: 'sugerida',
        totalEstimado,
        items,
      });
      setOrdenesCompra((prev) => [nueva, ...prev].sort(byNewestOrder));
      return nueva;
    } catch {
      setError('No se pudo generar la orden de compra.');
      return null;
    }
  }, [insumos]);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const alertasBajoStock = useMemo(
    () => insumos.filter((item) => item.activo && item.stockActual <= item.stockMinimo),
    [insumos],
  );

  const valorInventario = useMemo(
    () => insumos.reduce((acc, item) => acc + item.stockActual * item.costoUnitario, 0),
    [insumos],
  );

  return {
    platos,
    insumos,
    recetas,
    movimientos,
    ordenesCompra,
    alertasBajoStock,
    valorInventario,
    loading,
    error,
    cargarDatos,
    registrarInsumo,
    editarInsumo,
    eliminarInsumo,
    guardarReceta,
    registrarMovimiento,
    generarOrdenCompra,
  };
}
