import type { Insumo } from '../types/inventario';

type InsumoTableProps = {
  data: Insumo[];
  loading: boolean;
  error: string;
  onEdit?: (insumo: Insumo) => void;
  onDelete?: (insumo: Insumo) => void;
  deletingId?: number | null;
};

function getBadgeClass(insumo: Insumo) {
  if (insumo.stockActual <= insumo.stockMinimo) {
    return 'bg-danger-subtle text-danger-emphasis';
  }
  if (insumo.stockActual <= insumo.stockMinimo * 1.5) {
    return 'bg-warning-subtle text-warning-emphasis';
  }
  return 'bg-success-subtle text-success-emphasis';
}

function getLabel(insumo: Insumo) {
  if (insumo.stockActual <= insumo.stockMinimo) {
    return 'Critico';
  }
  if (insumo.stockActual <= insumo.stockMinimo * 1.5) {
    return 'Bajo';
  }
  return 'Ok';
}

// Tabla de inventario con estado de stock y acciones CRUD.
export function InsumoTable({ data, loading, error, onEdit, onDelete, deletingId }: InsumoTableProps) {
  if (loading) {
    return (
      <div className="d-flex align-items-center gap-2 text-muted">
        <div className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></div>
        <span>Cargando inventario...</span>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-warning mb-0">{error}</div>;
  }

  if (data.length === 0) {
    return <p className="text-muted mb-0">No hay insumos para mostrar.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>Insumo</th>
            <th>Categoria</th>
            <th>Stock actual</th>
            <th>Minimo</th>
            <th>Costo unitario</th>
            <th>Estado</th>
            <th className="text-end">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {data.map((insumo) => (
            <tr key={insumo.id}>
              <td className="fw-semibold">{insumo.nombre}</td>
              <td>{insumo.categoria}</td>
              <td>
                {insumo.stockActual} {insumo.unidad}
              </td>
              <td>
                {insumo.stockMinimo} {insumo.unidad}
              </td>
              <td>S/ {insumo.costoUnitario.toFixed(2)}</td>
              <td>
                <span className={`badge ${getBadgeClass(insumo)}`}>{getLabel(insumo)}</span>
              </td>
              <td className="text-end">
                <div className="btn-group btn-group-sm" role="group" aria-label={`Acciones para ${insumo.nombre}`}>
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={() => onEdit?.(insumo)}
                    disabled={!onEdit}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={() => onDelete?.(insumo)}
                    disabled={!onDelete || deletingId === insumo.id}
                  >
                    {deletingId === insumo.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
