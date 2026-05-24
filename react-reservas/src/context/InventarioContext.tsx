import { createContext, useContext, useState, type ReactNode } from 'react';
import { useInventario } from '../hooks/useInventario';
import type { Movimiento } from '../types/inventario';

type InventarioContextValue = ReturnType<typeof useInventario> & {
  ultimoMovimiento: Movimiento | null;
  setUltimoMovimiento: (movimiento: Movimiento | null) => void;
};

const InventarioContext = createContext<InventarioContextValue | undefined>(undefined);

// Cumplimiento de React Context:
// centraliza el estado del módulo de inventario para evitar props drilling entre páginas.
export function InventarioProvider({ children }: { children: ReactNode }) {
  const inventario = useInventario();
  const [ultimoMovimiento, setUltimoMovimiento] = useState<Movimiento | null>(null);

  const value: InventarioContextValue = {
    ...inventario,
    ultimoMovimiento,
    setUltimoMovimiento,
  };

  return <InventarioContext.Provider value={value}>{children}</InventarioContext.Provider>;
}

export function useInventarioContext() {
  const context = useContext(InventarioContext);
  if (!context) {
    throw new Error('useInventarioContext debe usarse dentro de InventarioProvider.');
  }
  return context;
}
