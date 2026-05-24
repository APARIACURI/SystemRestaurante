import { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useInventarioContext } from '../context/InventarioContext';

type RecetaDetalleForm = {
  insumoId: number;
  cantidad: number;
};

type RecetaFormValues = {
  platoId: number;
  detalles: RecetaDetalleForm[];
};

function crearDetalleVacio(defaultInsumoId: number): RecetaDetalleForm {
  return {
    insumoId: defaultInsumoId,
    cantidad: 0.1,
  };
}

// Página de recetas (punto clave del avance):
// vincula platos con insumos/cantidades para habilitar descuento automático de inventario.
// Usa react-hook-form + useFieldArray para manejar filas dinámicas de ingredientes.
export function RecetasPage() {
  const { platos, insumos, recetas, loading, error, guardarReceta } = useInventarioContext();
  const [saving, setSaving] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [localError, setLocalError] = useState('');

  const defaultInsumoId = insumos[0]?.id ?? 0;

  const {
    control,
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<RecetaFormValues>({
    defaultValues: {
      platoId: 0,
      detalles: defaultInsumoId > 0 ? [crearDetalleVacio(defaultInsumoId)] : [],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'detalles',
  });

  const platoIdSeleccionado = watch('platoId');
  const recetasPorPlato = useMemo(
    () => new Map(recetas.map((item) => [item.platoId, item])),
    [recetas],
  );

  const platosConReceta = useMemo(
    () => platos.filter((item) => recetasPorPlato.has(item.id)).length,
    [platos, recetasPorPlato],
  );

  useEffect(() => {
    if (platos.length > 0 && (!platoIdSeleccionado || platoIdSeleccionado <= 0)) {
      setValue('platoId', platos[0].id);
    }
  }, [platos, platoIdSeleccionado, setValue]);

  useEffect(() => {
    if (!platoIdSeleccionado || platoIdSeleccionado <= 0) {
      return;
    }

    // Si el plato ya tiene receta guardada, la carga en el formulario para editar.
    const receta = recetasPorPlato.get(platoIdSeleccionado);
    if (receta && receta.insumos.length > 0) {
      replace(receta.insumos.map((item) => ({ insumoId: item.insumoId, cantidad: item.cantidad })));
      return;
    }

    if (defaultInsumoId > 0) {
      replace([crearDetalleVacio(defaultInsumoId)]);
      return;
    }

    replace([]);
  }, [platoIdSeleccionado, recetasPorPlato, replace, defaultInsumoId]);

  const onSubmit = async (values: RecetaFormValues) => {
    setMensaje('');
    setLocalError('');

    const platoId = Number(values.platoId);
    if (platoId <= 0) {
      setLocalError('Selecciona un plato valido.');
      return;
    }

    const plato = platos.find((item) => item.id === platoId);
    if (!plato) {
      setLocalError('No se encontro el plato seleccionado.');
      return;
    }

    // Normaliza y acumula insumos repetidos en una sola entrada.
    const detalleMap = new Map<number, number>();
    for (const detalle of values.detalles) {
      const insumoId = Number(detalle.insumoId);
      const cantidad = Number(detalle.cantidad);
      if (insumoId <= 0 || !Number.isFinite(cantidad) || cantidad <= 0) {
        continue;
      }
      const acumulado = detalleMap.get(insumoId) ?? 0;
      detalleMap.set(insumoId, acumulado + cantidad);
    }

    if (detalleMap.size === 0) {
      setLocalError('Agrega al menos un insumo con cantidad mayor a 0.');
      return;
    }

    const recetaExistente = recetasPorPlato.has(platoId);
    const detallesPayload = Array.from(detalleMap.entries()).map(([insumoId, cantidad]) => ({
      insumoId,
      cantidad: Number(cantidad.toFixed(3)),
    }));

    setSaving(true);
    const guardada = await guardarReceta({
      platoId,
      nombrePlato: plato.nombre,
      insumos: detallesPayload,
    });
    setSaving(false);

    if (!guardada) {
      return;
    }

    setMensaje(recetaExistente ? 'Receta actualizada correctamente.' : 'Receta creada correctamente.');
  };

  const getInsumoNombre = (insumoId: number) =>
    insumos.find((item) => item.id === insumoId)?.nombre ?? `Insumo #${insumoId}`;

  return (
    <div className="row g-4">
      <div className="col-12">
        <section className="hero-panel">
          <h1 className="h4 panel-title mb-2">Recetas por plato</h1>
          <p className="panel-subtitle mb-3">
            Define la receta de cada plato para que el sistema descuente inventario automaticamente
            cuando un pedido pase a estado listo.
          </p>
          <div className="d-flex flex-wrap gap-2">
            <span className="badge text-bg-dark">Platos: {platos.length}</span>
            <span className="badge text-bg-success">Con receta: {platosConReceta}</span>
            <span className="badge text-bg-warning">Sin receta: {Math.max(platos.length - platosConReceta, 0)}</span>
          </div>
        </section>
      </div>

      <div className="col-lg-7">
        <section className="section-card">
          <h2 className="h5 panel-title mb-3">Editor de receta</h2>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="mb-3">
              <label className="form-label" htmlFor="recetaPlato">
                Plato
              </label>
              <select
                id="recetaPlato"
                className={`form-select ${errors.platoId ? 'is-invalid' : ''}`}
                {...register('platoId', {
                  valueAsNumber: true,
                  required: 'Selecciona un plato.',
                  min: { value: 1, message: 'Selecciona un plato valido.' },
                })}
              >
                {platos.length === 0 && <option value={0}>No hay platos disponibles</option>}
                {platos.map((plato) => (
                  <option key={plato.id} value={plato.id}>
                    {plato.nombre}
                  </option>
                ))}
              </select>
              {errors.platoId && <div className="invalid-feedback">{errors.platoId.message}</div>}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-2">
              <h3 className="h6 mb-0">Insumos de la receta</h3>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => append(crearDetalleVacio(defaultInsumoId))}
                disabled={insumos.length === 0}
              >
                Agregar insumo
              </button>
            </div>

            {fields.length === 0 && <p className="text-muted">No hay insumos cargados en la receta.</p>}

            {fields.map((field, index) => (
              <div key={field.id} className="border rounded-3 p-3 mb-2">
                <div className="row g-2 align-items-end">
                  <div className="col-md-7">
                    <label className="form-label" htmlFor={`detalle-insumo-${field.id}`}>
                      Insumo
                    </label>
                    <select
                      id={`detalle-insumo-${field.id}`}
                      className={`form-select ${errors.detalles?.[index]?.insumoId ? 'is-invalid' : ''}`}
                      {...register(`detalles.${index}.insumoId` as const, {
                        valueAsNumber: true,
                        required: 'Selecciona un insumo.',
                        min: { value: 1, message: 'Selecciona un insumo valido.' },
                      })}
                    >
                      {insumos.length === 0 && <option value={0}>No hay insumos</option>}
                      {insumos.map((insumo) => (
                        <option key={insumo.id} value={insumo.id}>
                          {insumo.nombre} ({insumo.unidad})
                        </option>
                      ))}
                    </select>
                    {errors.detalles?.[index]?.insumoId && (
                      <div className="invalid-feedback">{errors.detalles[index]?.insumoId?.message}</div>
                    )}
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor={`detalle-cantidad-${field.id}`}>
                      Cantidad
                    </label>
                    <input
                      id={`detalle-cantidad-${field.id}`}
                      type="number"
                      step="0.001"
                      min="0.001"
                      className={`form-control ${errors.detalles?.[index]?.cantidad ? 'is-invalid' : ''}`}
                      {...register(`detalles.${index}.cantidad` as const, {
                        valueAsNumber: true,
                        required: 'Ingresa una cantidad.',
                        min: { value: 0.001, message: 'Debe ser mayor a 0.' },
                      })}
                    />
                    {errors.detalles?.[index]?.cantidad && (
                      <div className="invalid-feedback">{errors.detalles[index]?.cantidad?.message}</div>
                    )}
                  </div>
                  <div className="col-md-2">
                    <button
                      type="button"
                      className="btn btn-outline-danger w-100"
                      onClick={() => remove(index)}
                      disabled={fields.length === 1}
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {localError && <div className="alert alert-warning mt-3 mb-0">{localError}</div>}
            {error && <div className="alert alert-warning mt-3 mb-0">{error}</div>}
            {mensaje && <div className="alert alert-success mt-3 mb-0">{mensaje}</div>}

            <div className="d-flex justify-content-end mt-4">
              <button type="submit" className="btn btn-warning" disabled={saving || platos.length === 0}>
                {saving ? 'Guardando...' : 'Guardar receta'}
              </button>
            </div>
          </form>
        </section>
      </div>

      <div className="col-lg-5">
        <section className="section-card">
          <h2 className="h5 panel-title mb-3">Recetas registradas</h2>
          {loading && (
            <div className="d-flex align-items-center gap-2 text-muted">
              <div className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></div>
              <span>Cargando recetas...</span>
            </div>
          )}

          {!loading && recetas.length === 0 && <p className="text-muted mb-0">Aun no hay recetas guardadas.</p>}

          {!loading &&
            recetas.map((receta) => (
              <article key={receta.id} className="border rounded-3 p-3 mb-2 bg-white">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h3 className="h6 mb-1">{receta.nombrePlato}</h3>
                    <p className="text-muted mb-2">Insumos: {receta.insumos.length}</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => setValue('platoId', receta.platoId)}
                  >
                    Editar
                  </button>
                </div>
                <ul className="small mb-0">
                  {receta.insumos.map((detalle) => (
                    <li key={`${receta.id}-${detalle.insumoId}`}>
                      {getInsumoNombre(detalle.insumoId)}: {detalle.cantidad}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
        </section>
      </div>
    </div>
  );
}
