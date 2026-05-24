# SegundaEntrega

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.1.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## React module (inventario)

This repository now includes a separate React module in `react-reservas/` for inventory and stock movements.

Run JSON API from root:

```bash
npm run json-server
```

Run React module from root:

```bash
npm run react:dev
```

React app URL:

```text
http://localhost:5173
```

## JSON Server (REST)

To start the JSON REST API, run:

```bash
npm run json-server
```

The API will be available at `http://localhost:3000/api/platos`.

### Endpoints

- `GET /api/platos`
- `GET /api/platos/:id`
- `POST /api/platos`
- `PUT /api/platos/:id`
- `DELETE /api/platos/:id`
- `GET /api/reservas`
- `POST /api/reservas`
- `PUT /api/reservas/:id`
- `GET /api/pedidos`
- `POST /api/pedidos`
- `PUT /api/pedidos/:id`
- `GET /api/mesas`
- `PUT /api/mesas/:id`
- `GET /api/insumos`
- `PUT /api/insumos/:id`
- `GET /api/movimientos`
- `POST /api/movimientos`
- `GET /api/recetas`
- `GET /api/ordenes-compra`
- `POST /api/ordenes-compra`

### Quick tests (curl)

```bash
curl http://localhost:3000/api/platos
```

```bash
curl -X POST http://localhost:3000/api/platos -H "Content-Type: application/json" -d "{\"nombre\":\"Causa Limeña\",\"precio\":13.5,\"imagen\":\"assets/img/polloPlancha.png\"}"
```

```bash
curl -X PUT http://localhost:3000/api/platos/1 -H "Content-Type: application/json" -d "{\"id\":1,\"nombre\":\"Pollo a la Plancha\",\"precio\":16,\"imagen\":\"assets/img/polloPlancha.png\"}"
```

```bash
curl -X DELETE http://localhost:3000/api/platos/1
```

```bash
curl http://localhost:3000/api/reservas
```

```bash
curl -X POST http://localhost:3000/api/reservas -H "Content-Type: application/json" -d "{\"nombre\":\"Diego Perez\",\"hora\":\"12:30\",\"personas\":2,\"confirmada\":false}"
```

```bash
curl -X PUT http://localhost:3000/api/reservas/1 -H "Content-Type: application/json" -d "{\"id\":1,\"nombre\":\"Lucia Ramos\",\"hora\":\"12:30\",\"personas\":2,\"confirmada\":true}"
```

```bash
curl http://localhost:3000/api/pedidos
```

```bash
curl -X POST http://localhost:3000/api/pedidos -H "Content-Type: application/json" -d "{\"cliente\":\"Teléfono\",\"detalle\":\"1 Lomo\",\"total\":18,\"estado\":\"pendiente\"}"
```

```bash
curl http://localhost:3000/api/mesas
```

```bash
curl -X PUT http://localhost:3000/api/mesas/2 -H "Content-Type: application/json" -d "{\"id\":2,\"numero\":\"2\",\"capacidad\":4,\"estado\":\"libre\"}"
```

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
