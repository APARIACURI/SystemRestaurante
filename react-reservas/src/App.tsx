import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { AppNavbar } from './components/AppNavbar';
import { InventarioProvider } from './context/InventarioContext';
import { ComprasPage } from './pages/ComprasPage';
import { InventarioPage } from './pages/InventarioPage';
import { MovimientosPage } from './pages/MovimientosPage';
import { RecetasPage } from './pages/RecetasPage';

// Entregable React:
// - Cumple navegación con React Router.
// - Sección funcional separada de Angular para Inventario, Movimientos, Recetas y Compras.
// - Usa Context Provider global para compartir estado entre páginas.
function App() {
  return (
    <InventarioProvider>
      <div className="app-shell">
        <AppNavbar />
        <main className="container py-4">
          <Routes>
            <Route path="/inventario" element={<InventarioPage />} />
            <Route path="/movimientos" element={<MovimientosPage />} />
            <Route path="/recetas" element={<RecetasPage />} />
            <Route path="/compras" element={<ComprasPage />} />
            <Route path="*" element={<Navigate to="/inventario" replace />} />
          </Routes>
        </main>
      </div>
    </InventarioProvider>
  );
}

export default App;
