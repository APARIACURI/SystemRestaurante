import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

export type InsumoFormValues = {
  nombre: string;
  categoria: string;
  unidad: string;
  stockActual: number;
  stockMinimo: number;
  costoUnitario: number;
};

type InsumoFormProps = {
  onSubmit: (values: InsumoFormValues) => Promise<boolean>;
  submitting: boolean;
  initialValues?: InsumoFormValues | null;
  onCancel?: () => void;
};

const DEFAULT_VALUES: InsumoFormValues = {
  nombre: '',
  categoria: 'Despensa',
  unidad: 'kg',
  stockActual: 0,
  stockMinimo: 5,
  costoUnitario: 1,
};

// Formulario de insumos:
// - Cumple validaciones con react-hook-form.
// - Se reutiliza para crear y editar registros.
export function InsumoForm({ onSubmit, submitting, initialValues, onCancel }: InsumoFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InsumoFormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
      return;
    }
    reset(DEFAULT_VALUES);
  }, [initialValues, reset]);

  const submit = async (values: InsumoFormValues) => {
    const ok = await onSubmit(values);
    if (ok && !initialValues) {
      reset(DEFAULT_VALUES);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <div className="row g-3">
        <div className="col-md-4">
          <label className="form-label" htmlFor="insumoNombre">
            Insumo
          </label>
          <input
            id="insumoNombre"
            type="text"
            className={`form-control ${errors.nombre ? 'is-invalid' : ''}`}
            placeholder="Ej. Cebolla"
            {...register('nombre', {
              required: 'Nombre obligatorio.',
              minLength: { value: 2, message: 'Minimo 2 caracteres.' },
            })}
          />
          {errors.nombre && <div className="invalid-feedback">{errors.nombre.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label" htmlFor="insumoCategoria">
            Categoria
          </label>
          <select id="insumoCategoria" className="form-select" {...register('categoria')}>
            <option value="Proteinas">Proteinas</option>
            <option value="Verduras">Verduras</option>
            <option value="Granos">Granos</option>
            <option value="Despensa">Despensa</option>
            <option value="Bebidas">Bebidas</option>
            <option value="Pescados">Pescados</option>
          </select>
        </div>

        <div className="col-md-2">
          <label className="form-label" htmlFor="insumoUnidad">
            Unidad
          </label>
          <select id="insumoUnidad" className="form-select" {...register('unidad')}>
            <option value="kg">kg</option>
            <option value="litros">litros</option>
            <option value="und">und</option>
            <option value="cajas">cajas</option>
          </select>
        </div>

        <div className="col-md-3">
          <label className="form-label" htmlFor="insumoCosto">
            Costo unitario (S/)
          </label>
          <input
            id="insumoCosto"
            type="number"
            step="0.01"
            className={`form-control ${errors.costoUnitario ? 'is-invalid' : ''}`}
            {...register('costoUnitario', {
              valueAsNumber: true,
              required: 'Costo obligatorio.',
              min: { value: 0.1, message: 'Debe ser mayor a 0.' },
            })}
          />
          {errors.costoUnitario && (
            <div className="invalid-feedback">{errors.costoUnitario.message}</div>
          )}
        </div>

        <div className="col-md-3">
          <label className="form-label" htmlFor="insumoStockActual">
            Stock actual
          </label>
          <input
            id="insumoStockActual"
            type="number"
            className={`form-control ${errors.stockActual ? 'is-invalid' : ''}`}
            {...register('stockActual', {
              valueAsNumber: true,
              required: 'Stock obligatorio.',
              min: { value: 0, message: 'No puede ser negativo.' },
            })}
          />
          {errors.stockActual && <div className="invalid-feedback">{errors.stockActual.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label" htmlFor="insumoStockMinimo">
            Stock minimo
          </label>
          <input
            id="insumoStockMinimo"
            type="number"
            className={`form-control ${errors.stockMinimo ? 'is-invalid' : ''}`}
            {...register('stockMinimo', {
              valueAsNumber: true,
              required: 'Stock minimo obligatorio.',
              min: { value: 1, message: 'Minimo 1.' },
            })}
          />
          {errors.stockMinimo && <div className="invalid-feedback">{errors.stockMinimo.message}</div>}
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2 mt-4">
        {initialValues && onCancel && (
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn btn-warning" disabled={submitting}>
          {submitting ? 'Guardando...' : initialValues ? 'Actualizar insumo' : 'Registrar insumo'}
        </button>
      </div>
    </form>
  );
}
