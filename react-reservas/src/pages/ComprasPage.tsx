import { useMemo, useState } from 'react';
import { useInventarioContext } from '../context/InventarioContext';

// Página de compras:
// - calcula sugerencias de reposición por stock mínimo.
// - guarda órdenes de compra sugeridas y muestra su historial.
export function ComprasPage() {
  const { alertasBajoStock, ordenesCompra, loading, error, generarOrdenCompra } = useInventarioContext();
  const [generadoEn, setGeneradoEn] = useState<string>('');
  const [generando, setGenerando] = useState(false);
  const [mensajeOrden, setMensajeOrden] = useState('');

  const sugerencias = useMemo(
    () =>
      alertasBajoStock.map((item) => {
        const cantidadSugerida = Math.max(item.stockMinimo * 2 - item.stockActual, 1);
        const costoEstimado = cantidadSugerida * item.costoUnitario;
        return {
          ...item,
          cantidadSugerida,
          costoEstimado,
        };
      }),
    [alertasBajoStock],
  );

  const totalCompra = useMemo(
    () => sugerencias.reduce((acc, item) => acc + item.costoEstimado, 0),
    [sugerencias],
  );

  const ultimasOrdenes = useMemo(() => ordenesCompra.slice(0, 5), [ordenesCompra]);

  const handleGenerarOrden = async () => {
    setGenerando(true);
    setMensajeOrden('');
    const nueva = await generarOrdenCompra();
    setGenerando(false);

    if (!nueva) {
      setMensajeOrden('No se genero orden porque no hay insumos bajo minimo.');
      return;
    }

    setGeneradoEn(new Date().toLocaleString());
    setMensajeOrden(`Orden #${nueva.id} guardada correctamente.`);
  };

  return (
    <div className="row g-4">
      <div className="col-12">
        <section className="hero-panel">
          <h1 className="h4 panel-title mb-2">Planificador de compras</h1>
          <p className="panel-subtitle mb-3">
            Esta vista genera una propuesta de reposicion para insumos por debajo del stock minimo.
          </p>
          <button
            className="btn btn-warning"
            type="button"
            onClick={() => void handleGenerarOrden()}
            disabled={generando || loading}
          >
            {generando ? 'Generando...' : 'Generar orden sugerida'}
          </button>
          {mensajeOrden && <p className="text-muted mt-2 mb-0">{mensajeOrden}</p>}
          {generadoEn && (
            <p className="text-muted mt-2 mb-0">
              Ultima generacion: <strong>{generadoEn}</strong>
            </p>
          )}
        </section>
      </div>

      <div className="col-12">
        <section className="section-card">
          <div className="d-flex flex-column flex-md-row justify-content-between mb-3 gap-2">
            <h2 className="h5 panel-title mb-0">Items para reposicion</h2>
            <span className="badge text-bg-dark align-self-start align-self-md-center">
              Costo total estimado: S/ {totalCompra.toFixed(2)}
            </span>
          </div>

          {loading && (
            <div className="d-flex align-items-center gap-2 text-muted">
              <div className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></div>
              <span>Analizando inventario...</span>
            </div>
          )}

          {!loading && error && <div className="alert alert-warning mb-0">{error}</div>}

          {!loading && !error && sugerencias.length === 0 && (
            <p className="text-muted mb-0">No hay alertas. El stock esta en niveles saludables.</p>
          )}

          {!loading && !error && sugerencias.length > 0 && (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Insumo</th>
                    <th>Stock actual</th>
                    <th>Stock minimo</th>
                    <th>Sugerencia compra</th>
                    <th>Costo estimado</th>
                  </tr>
                </thead>
                <tbody>
                  {sugerencias.map((item) => (
                    <tr key={item.id}>
                      <td className="fw-semibold">{item.nombre}</td>
                      <td>
                        {item.stockActual} {item.unidad}
                      </td>
                      <td>
                        {item.stockMinimo} {item.unidad}
                      </td>
                      <td>
                        {item.cantidadSugerida} {item.unidad}
                      </td>
                      <td>S/ {item.costoEstimado.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <div className="col-12">
        <section className="section-card">
          <div className="d-flex flex-column flex-md-row justify-content-between mb-3 gap-2">
            <h2 className="h5 panel-title mb-0">Historial de ordenes de compra</h2>
            <span className="badge text-bg-secondary align-self-start align-self-md-center">
              Registros: {ordenesCompra.length}
            </span>
          </div>

          {ultimasOrdenes.length === 0 && <p className="text-muted mb-0">No hay ordenes registradas.</p>}

          {ultimasOrdenes.length > 0 && (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Total</th>
                    <th>Items</th>
                  </tr>
                </thead>
                <tbody>
                  {ultimasOrdenes.map((orden) => (
                    <tr key={orden.id}>
                      <td>#{orden.id}</td>
                      <td>{orden.fecha}</td>
                      <td>{orden.estado}</td>
                      <td>S/ {orden.totalEstimado.toFixed(2)}</td>
                      <td>{orden.items.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
