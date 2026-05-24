import type { Insumo, Movimiento } from '../types/inventario';

type MovimientoTableProps = {
  movimientos: Movimiento[];
  insumos: Insumo[];
  loading: boolean;
  error: string;
};

function insumoNombre(insumos: Insumo[], insumoId: number) {
  return insumos.find((item) => item.id === insumoId)?.nombre ?? `#${insumoId}`;
}

// Historial de movimientos para auditoría operativa de almacén.
export function MovimientoTable({ movimientos, insumos, loading, error }: MovimientoTableProps) {
  if (loading) {
    return (
      <div className="d-flex align-items-center gap-2 text-muted">
        <div className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></div>
        <span>Cargando movimientos...</span>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-warning mb-0">{error}</div>;
  }

  if (movimientos.length === 0) {
    return <p className="text-muted mb-0">No hay movimientos registrados.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Insumo</th>
            <th>Tipo</th>
            <th>Cantidad</th>
            <th>Responsable</th>
            <th>Nota</th>
          </tr>
        </thead>
        <tbody>
          {movimientos.map((movimiento) => (
            <tr key={movimiento.id}>
              <td>{movimiento.fecha}</td>
              <td>{insumoNombre(insumos, movimiento.insumoId)}</td>
              <td>
                <span
                  className={`badge ${
                    movimiento.tipo === 'ingreso'
                      ? 'bg-success-subtle text-success-emphasis'
                      : 'bg-warning-subtle text-warning-emphasis'
                  }`}
                >
                  {movimiento.tipo}
                </span>
              </td>
              <td>{movimiento.cantidad}</td>
              <td>{movimiento.responsable}</td>
              <td>{movimiento.nota || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
