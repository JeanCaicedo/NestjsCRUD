# NestjsCRUD

API REST de aprendizaje que implementa un CRUD de productos con NestJS 10, Prisma y SQLite. Incluye DTOs, manejo de errores de Prisma y estructura de testing generada por el CLI de Nest.

![NestJS](https://img.shields.io/badge/NestJS%2010-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)

## Estado del proyecto

Proyecto de aprendizaje con un CRUD completo y funcional para la entidad `Product`. La base SQLite (`prisma/dev.db`) no está en el repo: se crea en local con `npx prisma migrate dev`.

## Stack

- Framework: NestJS 10 (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/mapped-types`)
- Lenguaje: TypeScript 5.1
- ORM: Prisma 6 con `@prisma/client`
- BD: SQLite (configurable vía `DATABASE_URL`)
- Validación: class-validator y class-transformer con el `ValidationPipe` global
- Testing: Jest 29 + Supertest
- Tooling: ESLint 8, Prettier 3

## Requisitos previos

- Node.js >= 18
- npm

## Instalación

```bash
git clone https://github.com/JeanCaicedo/NestjsCRUD.git
cd NestjsCRUD
npm install
```

## Variables de entorno

Crea un archivo `.env` con:

- `DATABASE_URL` — cadena de conexión de Prisma. Para SQLite local: `file:./dev.db`.

## Base de datos

```bash
# Crear la base y aplicar migraciones en desarrollo
npx prisma migrate dev

# Generar el cliente de Prisma
npx prisma generate

# Explorar datos con Prisma Studio
npx prisma studio
```

## Ejecución

```bash
# Desarrollo con recarga en caliente
npm run start:dev

# Producción
npm run build
npm run start:prod
```

Por defecto el servidor queda en `http://localhost:4000/api`.

## Scripts disponibles

| Script | Descripción |
| --- | --- |
| `start` | Arranca la aplicación |
| `start:dev` | Arranca en modo watch |
| `start:debug` | Arranca con `--debug --watch` |
| `start:prod` | Ejecuta el build compilado (`dist/main`) |
| `build` | Compila el proyecto con `nest build` |
| `format` | Aplica Prettier sobre `src/` y `test/` |
| `lint` | Corre ESLint con `--fix` |
| `test` | Ejecuta tests unitarios con Jest |
| `test:cov` | Jest con cobertura |
| `test:e2e` | Ejecuta tests end-to-end sobre una base SQLite aparte (`prisma/test-e2e.db`) |

## Modelo de datos

```prisma
model Product {
  id          Int      @id @default(autoincrement())
  name        String   @unique
  description String?
  price       Float
  image       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## Endpoints

Recurso `products` persistido vía Prisma:

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/api/products` | Crea un producto (body tipo `CreateProductDto`). Responde 400 si los datos no son válidos y 409 si el `name` está duplicado (código Prisma `P2002`) |
| GET | `/api/products` | Lista todos los productos |
| GET | `/api/products/:id` | Obtiene un producto por id (404 si no existe) |
| PATCH | `/api/products/:id` | Actualiza un producto (body tipo `UpdateProductDto`). Responde 400, 404 o 409 según el error |
| DELETE | `/api/products/:id` | Elimina un producto (404 si no existe) |

Un `id` que no es un número entero o que es demasiado grande responde 400.

`CreateProductDto` valida `name` y `price` (obligatorios), `description` e `image` (opcionales). `UpdateProductDto` es su versión parcial (`PartialType`).

## Estructura del proyecto

```
src/
├── app.module.ts
├── main.ts
├── prisma/
│   └── prisma.service.ts
└── products/
    ├── dto/
    │   ├── create-product.dto.ts
    │   └── update-product.dto.ts
    ├── entities/
    │   └── product.entity.ts
    ├── parse-id.pipe.ts
    ├── products.controller.ts
    ├── products.controller.spec.ts
    ├── products.module.ts
    ├── products.service.ts
    └── products.service.spec.ts
prisma/
└── schema.prisma
test/                          # Tests e2e
```

## Autor

Jean Caicedo — [@JeanCaicedo](https://github.com/JeanCaicedo)
