# Biblioteca "El Saber" — CRUD REST con Express y File System

API REST hecha con Node.js + Express que gestiona un catálogo de libros persistido de forma asíncrona en `catalogo.json` (usando `fs/promises`). Incluye además una pequeña interfaz web estática (servida por el mismo Express) para listar, crear, editar y eliminar libros desde el navegador.

## Requisitos

- Node.js instalado

## Instalación y ejecución

```bash
npm install
npm run dev     # con nodemon, recarga automática
# o bien
npm start       # sin recarga automática
```

El servidor queda escuchando en `http://localhost:3000`.

- Interfaz web: `http://localhost:3000/`
- API: `http://localhost:3000/libros`

## Estructura

```
crud-rest-express-file-system/
├─ index.js          # servidor Express + endpoints CRUD
├─ catalogo.json      # datos persistidos (se autogenera si no existe)
├─ public/            # frontend estático (HTML/CSS/JS vanilla)
└─ package.json
```

## Formato de respuesta

- Éxito: `{ "ok": true, "data": ... }`
- Error: `{ "ok": false, "mensaje": "detalle del error" }`

## Endpoints

| Método | Ruta          | Descripción                              | Códigos            |
|--------|---------------|-------------------------------------------|---------------------|
| GET    | /libros       | Lista todos los libros                    | 200                  |
| POST   | /libros       | Crea un libro (titulo, autor, anio)       | 201, 400             |
| PUT    | /libros/:id   | Actualiza un libro (parcial o completo)   | 200, 400, 404        |
| DELETE | /libros/:id   | Elimina un libro                          | 200, 404             |

### Validaciones

- `titulo` y `autor`: texto no vacío (se recorta con `trim`).
- `anio`: número entero mayor a 0 y menor o igual al año actual.
- En `POST` los tres campos son obligatorios.
- En `PUT` se admite actualización parcial: solo se validan y actualizan los campos enviados.
- El `:id` de la URL debe ser un número entero.

## Ejemplos de prueba (cURL)

```bash
# Listar libros
curl -s http://localhost:3000/libros

# Crear un libro
curl -s -X POST http://localhost:3000/libros \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Rayuela","autor":"Julio Cortázar","anio":1963}'

# Actualizar un libro (parcial: solo el año)
curl -s -X PUT http://localhost:3000/libros/1 \
  -H "Content-Type: application/json" \
  -d '{"anio":1967}'

# Eliminar un libro
curl -s -X DELETE http://localhost:3000/libros/2
```

También se puede importar la colección de rutas anteriores en Postman usando las mismas URLs, métodos y body en formato JSON (`raw`).

## Frontend incluido

- `index.html`: página de inicio con la lista de endpoints y acceso al catálogo.
- `libros.html`: tabla de libros con acciones "Editar" y "Eliminar".
- `form.html`: formulario para crear o editar un libro (según incluya `?id=` en la URL).
