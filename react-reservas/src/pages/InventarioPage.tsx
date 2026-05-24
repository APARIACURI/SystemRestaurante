import { useMemo, useState } from 'react';
import { InsumoForm, type InsumoFormValues } from '../components/InsumoForm';
import { InsumoTable } from '../components/InsumoTable';
import { KpiPanel } from '../components/KpiPanel';
import { useInventarioContext } from '../context/InventarioContext';
import type { Insumo } from '../types/inventario';

// Página de inventario:
// - Lista y filtra insumos.
// - Permite crear, editar y eliminar (CRUD) desde la misma vista.
// - Muestra KPIs del estado actual del almacén.
export function InventarioPage() {
  const { insumos, alertasBajoStock, valorInventario, loading, error, registrarInsumo, editarInsumo, eliminarInsumo } =
    useInventarioContext();
  const [filtroNombre, setFiltroNombre] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('todas');
  const [submitting, setSubmitting] = useState(false);
  const [editingInsumo, setEditingInsumo] = useState<Insumo | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const categorias = useMemo(() => {
    const unique = Array.from(new Set(insumos.map((item) => item.categoria)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [insumos]);

  const insumosFiltrados = useMemo(() => {
    return insumos.filter((item) => {
      const sameCategory = filtroCategoria === 'todas' || item.categoria === filtroCategoria;
      const matchesName = item.nombre.toLowerCase().includes(filtroNombre.toLowerCase().trim());
      return sameCategory && matchesName;
    });
  }, [insumos, filtroNombre, filtroCategoria]);

  const handleGuardarInsumo = async (values: InsumoFormValues): Promise<boolean> => {
    setSubmitting(true);
    let result: Insumo | null = null;

    // Si hay un insumo seleccionado, actualiza. Caso contrario, crea un nuevo registro.
    if (editingInsumo) {
      result = await editarInsumo({
        ...editingInsumo,
        nombre: values.nombre.trim(),
        categoria: values.categoria,
        unidad: values.unidad,
        stockActual: Number(values.stockActual),
        stockMinimo: Number(values.stockMinimo),
        costoUnitario: Number(values.costoUnitario),
      });
    } else {
      result = await registrarInsumo({
        nombre: values.nombre.trim(),
        categoria: values.categoria,
        unidad: values.unidad,
        stockActual: Number(values.stockActual),
        stockMinimo: Number(values.stockMinimo),
        costoUnitario: Number(values.costoUnitario),
        activo: true,
      });
    }

    setSubmitting(false);

    if (result && editingInsumo) {
      setEditingInsumo(null);
    }

    return Boolean(result);
  };

  const handleEditarInsumo = (insumo: Insumo) => {
    setEditingInsumo(insumo);
  };

  const handleEliminarInsumo = async (insumo: Insumo) => {
    const confirmado = window.confirm(`Se eliminara "${insumo.nombre}". Deseas continuar?`);
    if (!confirmado) {
      return;
    }

    setDeletingId(insumo.id);
    const ok = await eliminarInsumo(insumo.id);
    setDeletingId(null);

    if (ok && editingInsumo?.id === insumo.id) {
      setEditingInsumo(null);
    }
  };

  const initialValues = editingInsumo
    ? {
        nombre: editingInsumo.nombre,
        categoria: editingInsumo.categoria,
        unidad: editingInsumo.unidad,
        stockActual: editingInsumo.stockActual,
        stockMinimo: editingInsumo.stockMinimo,
        costoUnitario: editingInsumo.costoUnitario,
      }
    : null;

  return (
    <div className="row g-4">
      <div className="col-12">
        <section className="hero-panel">
          <h1 className="h3 panel-title mb-2">Control de inventario</h1>
          <p className="panel-subtitle mb-4">
            Funcionalidad nueva en React para registrar insumos, vigilar stock minimo y tomar
            decisiones de compra sin tocar la app Angular existente.
          </p>
          <KpiPanel
            totalInsumos={insumos.length}
            alertas={alertasBajoStock.length}
            valorInventario={valorInventario}
          />
        </section>
      </div>

      <div className="col-lg-8">
        <section className="section-card">
          <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-3">
            <h2 className="h5 panel-title mb-0">Listado de insumos</h2>
            <div className="d-flex gap-2">
              <input
                type="search"
                className="form-control"
                placeholder="Buscar por nombre"
                value={filtroNombre}
                onChange={(event) => setFiltroNombre(event.target.value)}
              />
              <select
                className="form-select"
                value={filtroCategoria}
                onChange={(event) => setFiltroCategoria(event.target.value)}
              >
                <option value="todas">Todas</option>
                {categorias.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {categoria}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <InsumoTable
            data={insumosFiltrados}
            loading={loading}
            error={error}
            onEdit={handleEditarInsumo}
            onDelete={(insumo) => {
              void handleEliminarInsumo(insumo);
            }}
            deletingId={deletingId}
          />
        </section>
      </div>

      <div className="col-lg-4">
        <section className="section-card">
          <h2 className="h5 panel-title mb-3">
            {editingInsumo ? `Editar insumo: ${editingInsumo.nombre}` : 'Registrar nuevo insumo'}
          </h2>
          <InsumoForm
            onSubmit={handleGuardarInsumo}
            submitting={submitting}
            initialValues={initialValues}
            onCancel={() => setEditingInsumo(null)}
          />
        </section>
      </div>
    </div>
  );
}
