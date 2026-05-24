# React Inventario Module

Modulo nuevo en React + TypeScript para control de inventario del restaurante,
sin reemplazar la aplicacion Angular actual.

## Funcionalidades

- Rutas con React Router: `/inventario`, `/movimientos`, `/recetas`, `/compras`.
- Formularios con validaciones usando `react-hook-form`.
- Hook custom `useInventario` para operaciones y datos agregados.
- Context API para compartir el ultimo movimiento registrado.
- Consumo REST mixto: `axios` + `Fetch API` hacia `/api/platos`, `/api/insumos`, `/api/recetas`, `/api/movimientos`, `/api/ordenes-compra`.
- Estilos con Bootstrap 5 y componentes reutilizables.

## Ejecutar

1. Inicia la API en la raiz del proyecto principal:

```bash
npm run json-server
```

2. Inicia este modulo React:

```bash
npm install
npm run dev
```

3. Abre:

```text
http://localhost:5173
```

La app React usa proxy de Vite para enrutar `/api` hacia `http://localhost:3000`.
