# Wishly — Wishlist en Next.js + PostgreSQL

Aplicación Next.js (App Router + TypeScript + Tailwind CSS) conectada directamente a **PostgreSQL** mediante Route Handlers (`/api/...`), sin necesidad de un servidor backend separado.

## Esquema de base de datos (3 tablas)

El esquema está definido en `db/schema.sql` (y además se inicializa automáticamente con `CREATE TABLE IF NOT EXISTS` en la primera consulta):

- **`usuario`**: almacena los datos de cuenta (`id`, `nombre`, `username`, `email`, `password_hash`) y la configuración pública de su wishlist (`wishlist_titulo`, `wishlist_ocasion`, `wishlist_descripcion`, `wishlist_publica`, `share_slug`).
- **`item`**: almacena cada deseo (`id`, `titulo`, `precio`, `moneda`, `categoria`, `prioridad`, `url`, `imagen_url`, `notas`).
- **`wishlist`**: une a `usuario` con sus `item`s mediante sus IDs (`usuario_id`, `item_id`) y guarda el estado de reserva (`reservado_por`, `reservado_at`).

## Configuración de PostgreSQL

1. Copia `.env.example` a `.env.local` y configura tu cadena de conexión:

```env
DATABASE_URL="postgresql://usuario:clave@localhost:5432/wishly"
AUTH_SECRET="una-clave-secreta-larga"
```

2. (Opcional) Si prefieres crear las tablas manualmente, ejecuta `db/schema.sql` en tu instancia de PostgreSQL. De lo contrario, se crearán automáticamente en la primera petición.

3. Instala dependencias y ejecuta en desarrollo:

```powershell
npm.cmd install
npm.cmd run dev
```

Abre `http://localhost:3000`.
