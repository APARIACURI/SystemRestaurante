import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { Insumo, MovimientoTipo } from '../types/inventario';

export type MovimientoFormValues = {
  insumoId: number;
  tipo: MovimientoTipo;
  cantidad: number;
  responsable: string;
  fecha: string;
  nota: string;
};

type MovimientoFormProps = {
  insumos: Insumo[];
  onSubmit: (values: MovimientoFormValues) => Promise<boolean>;
  submitting: boolean;
  apiError: string;
};

function todayISO() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Formulario de movimientos:
// - Cumple validaciones con react-hook-form.
// - Registra entradas y salidas manuales de inventario.
export function MovimientoForm({ insumos, onSubmit, submitting, apiError }: MovimientoFormProps) {
  const firstInsumoId = insumos[0]?.id ?? 0;

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<MovimientoFormValues>({
    defaultValues: {
      insumoId: firstInsumoId,
      tipo: 'salida',
      cantidad: 1,
      responsable: '',
      fecha: todayISO(),
      nota: '',
    },
  });

  useEffect(() => {
    if (insumos.length === 0) {
      return;
    }

    if (getValues('insumoId') <= 0) {
      setValue('insumoId', insumos[0].id);
    }
  }, [insumos, getValues, setValue]);

  const submit = async (values: MovimientoFormValues) => {
    const ok = await onSubmit(values);
    if (ok) {
      reset({
        insumoId: firstInsumoId,
        tipo: 'salida',
        cantidad: 1,
        responsable: '',
        fecha: todayISO(),
        nota: '',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <div className="row g-3">
        <div className="col-md-4">
          <label className="form-label" htmlFor="movInsumo">
            Insumo
          </label>
          <select
            id="movInsumo"
            className={`form-select ${errors.insumoId ? 'is-invalid' : ''}`}
            {...register('insumoId', {
              valueAsNumber: true,
              required: 'Selecciona un insumo.',
              min: { value: 1, message: 'Selecciona un insumo valido.' },
            })}
          >
            {insumos.length === 0 && <option value={0}>No hay insumos</option>}
            {insumos.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nombre}
              </option>
            ))}
          </select>
          {errors.insumoId && <div className="invalid-feedback">{errors.insumoId.message}</div>}
        </div>

        <div className="col-md-2">
          <label className="form-label" htmlFor="movTipo">
            Tipo
          </label>
          <select id="movTipo" className="form-select" {...register('tipo')}>
            <option value="ingreso">Ingreso</option>
            <option value="salida">Salida</option>
          </select>
        </div>

        <div className="col-md-2">
          <label className="form-label" htmlFor="movCantidad">
            Cantidad
          </label>
          <input
            id="movCantidad"
            type="number"
            className={`form-control ${errors.cantidad ? 'is-invalid' : ''}`}
            {...register('cantidad', {
              valueAsNumber: true,
              required: 'Cantidad obligatoria.',
              min: { value: 1, message: 'Debe ser mayor a 0.' },
            })}
          />
          {errors.cantidad && <div className="invalid-feedback">{errors.cantidad.message}</div>}
        </div>

        <div className="col-md-4">
          <label className="form-label" htmlFor="movResponsable">
            Responsable
          </label>
          <input
            id="movResponsable"
            type="text"
            className={`form-control ${errors.responsable ? 'is-invalid' : ''}`}
            placeholder="Ej. Jefe de cocina"
            {...register('responsable', {
              required: 'Responsable obligatorio.',
              minLength: { value: 3, message: 'Minimo 3 caracteres.' },
            })}
          />
          {errors.responsable && <div className="invalid-feedback">{errors.responsable.message}</div>}
        </div>

        <div className="col-md-3">
          <label className="form-label" htmlFor="movFecha">
            Fecha
          </label>
          <input
            id="movFecha"
            type="date"
            className={`form-control ${errors.fecha ? 'is-invalid' : ''}`}
            {...register('fecha', { required: 'Fecha obligatoria.' })}
          />
          {errors.fecha && <div className="invalid-feedback">{errors.fecha.message}</div>}
        </div>

        <div className="col-md-9">
          <label className="form-label" htmlFor="movNota">
            Nota
          </label>
          <input
            id="movNota"
            type="text"
            className="form-control"
            placeholder="Detalle del movimiento"
            {...register('nota')}
          />
        </div>
      </div>

      {apiError && <div className="alert alert-warning mt-3 mb-0">{apiError}</div>}

      <div className="d-flex justify-content-end mt-4">
        <button type="submit" className="btn btn-warning" disabled={submitting || insumos.length === 0}>
          {submitting ? 'Registrando...' : 'Registrar movimiento'}
        </button>
      </div>
    </form>
  );
}
