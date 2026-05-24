import { NavLink } from 'react-router-dom';

const ANGULAR_BASE_URL = 'http://localhost:4200';

// Navegación principal del módulo React.
// Incluye accesos rápidos hacia Angular para mostrar convivencia entre frameworks.
export function AppNavbar() {
  return (
    <header className="top-nav mb-4">
      <nav className="navbar navbar-expand-lg navbar-dark container py-3">
        <NavLink to="/inventario" className="navbar-brand d-flex align-items-center gap-2">
          <span className="brand-mark">R</span>
          <span>Inventario - React</span>
        </NavLink>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse justify-content-end" id="mainNav">
          <ul className="navbar-nav gap-lg-2 me-lg-3">
            <li className="nav-item">
              <NavLink
                to="/inventario"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Inventario
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/movimientos"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Movimientos
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/recetas"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Recetas
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/compras"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Compras
              </NavLink>
            </li>
          </ul>
          <div className="d-flex flex-wrap gap-2">
            <a className="btn btn-outline-light btn-sm" href={`${ANGULAR_BASE_URL}/`}>
              Inicio Angular
            </a>
            <a className="btn btn-outline-light btn-sm" href={`${ANGULAR_BASE_URL}/carta`}>
              Carta Angular
            </a>
            <a className="btn btn-warning btn-sm" href={`${ANGULAR_BASE_URL}/admin`}>
              Admin Angular
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
