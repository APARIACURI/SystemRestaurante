type KpiPanelProps = {
  totalInsumos: number;
  alertas: number;
  valorInventario: number;
};

export function KpiPanel({ totalInsumos, alertas, valorInventario }: KpiPanelProps) {
  return (
    <div className="row g-3">
      <div className="col-md-4">
        <article className="kpi-card">
          <p className="kpi-label">Insumos activos</p>
          <p className="kpi-value">{totalInsumos}</p>
        </article>
      </div>
      <div className="col-md-4">
        <article className="kpi-card">
          <p className="kpi-label">Alertas de stock</p>
          <p className="kpi-value">{alertas}</p>
        </article>
      </div>
      <div className="col-md-4">
        <article className="kpi-card">
          <p className="kpi-label">Valor estimado</p>
          <p className="kpi-value">S/ {valorInventario.toFixed(2)}</p>
        </article>
      </div>
    </div>
  );
}
