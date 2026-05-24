import { useMemo, useState } from 'react';
import { MovimientoForm, type MovimientoFormValues } from '../components/MovimientoForm';
import { MovimientoTable } from '../components/MovimientoTable';
import { useInventarioContext } from '../context/InventarioContext';

// Página de movimientos:
// registra ingresos/salidas manuales y muestra historial operativo del stock.
export function MovimientosPage() {
  const { insumos, movimientos, loading, error, registrarMovimiento, ultimoMovimiento, setUltimoMovimiento } =
    useInventarioContext();
  const [submitting, setSubmitting] = useState(false);

  const movimientosRecientes = useMemo(() => movimientos.slice(0, 20), [movimientos]);

  const handleMovimiento = async (values: MovimientoFormValues): Promise<boolean> => {
    setSubmitting(true);
    const nuevo = await registrarMovimiento({
      insumoId: Number(values.insumoId),
      tipo: values.tipo,
      cantidad: Number(values.cantidad),
      responsable: values.responsable.trim(),
      fecha: values.fecha,
      nota: values.nota.trim(),
    });
    setSubmitting(false);

    if (!nuevo) {
      return false;
    }

    setUltimoMovimiento(nuevo);
    return true;
  };

  return (
    <div className="row g-4">
      <div className="col-12">
        <section className="section-card">
          <h1 className="h4 panel-title mb-2">Movimientos de stock</h1>
          <p className="panel-subtitle mb-0">
            Registra ingresos y salidas de inventario para mantener el stock actualizado.
          </p>
        </section>
      </div>

      <div className="col-lg-5">
        <section className="section-card">
          <h2 className="h5 panel-title mb-3">Nuevo movimiento</h2>
          <MovimientoForm
            insumos={insumos}
            onSubmit={handleMovimiento}
            submitting={submitting}
            apiError={error}
          />
        </section>

        {ultimoMovimiento && (
          <section className="section-card mt-4">
            <h3 className="h6 panel-title mb-2">Ultimo movimiento</h3>
            <p className="mb-1">
              <strong>ID:</strong> {ultimoMovimiento.id}
            </p>
            <p className="mb-1">
              <strong>Tipo:</strong> {ultimoMovimiento.tipo}
            </p>
            <p className="mb-1">
              <strong>Cantidad:</strong> {ultimoMovimiento.cantidad}
            </p>
            <p className="mb-0">
              <strong>Fecha:</strong> {ultimoMovimiento.fecha}
            </p>
          </section>
        )}
      </div>

      <div className="col-lg-7">
        <section className="section-card">
          <h2 className="h5 panel-title mb-3">Historial reciente</h2>
          <MovimientoTable
            movimientos={movimientosRecientes}
            insumos={insumos}
            loading={loading}
            error={error}
          />
        </section>
      </div>
    </div>
  );
}
