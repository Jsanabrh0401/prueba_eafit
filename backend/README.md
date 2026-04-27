# Persona AI Agent — Backend (NestJS)

API REST para autenticación, gestión de bots (Persona AI) y un catálogo de MCPs para el creador de agentes.

## Requisitos

- Node.js 20+
- PostgreSQL 14+

## Configuración

Crea/ajusta `.env` (puedes partir del que viene en el repo):

- **`PORT`**: puerto del API (default `3000`)
- **`DB_*`**: conexión Postgres
- **`JWT_SECRET`**: firma de tokens
- **`KUBECONFIG_PATH`**: ruta al kubeconfig (requerida para publicar / despublicar; el deploy real a k8s se implementa en los siguientes pasos)
- **`BASE_DOMAIN`**: sufijo de dominio para armar el URL público: `https://<slug>.<BASE_DOMAIN>`

> Reemplaza `<team_name>` en `BASE_DOMAIN` con el de tu equipo (según el challenge).

## Instalación y ejecución

```bash
npm install
npm run start:dev
```

Health check:

- `GET /health`

## Autenticación (JWT)

- **`POST /auth/register`**

```json
{ "email": "you@example.com", "password": "password123", "displayName": "You" }
```

- **`POST /auth/login`**

```json
{ "email": "you@example.com", "password": "password123" }
```

Responde con `accessToken` (Bearer).

- **`GET /auth/me`**: requiere `Authorization: Bearer <token>`

- **`POST /auth/logout`**: requiere Bearer (204). Con JWT, el “logout” real es descartar el token en el cliente.

## Bots (My AI Bots)

Todas las rutas requieren `Authorization: Bearer <token>`.

- **`GET /bots`**: listar
- **`POST /bots`**: crear

```json
{
  "slug": "my-plumber-bot",
  "personaName": "Alex",
  "personaProfession": "Plumber",
  "personaDescription": "Licensed plumber, fast response",
  "personaPhotoUrl": "https://example.com/photo.jpg",
  "serviceName": "Emergency repairs",
  "serviceDescription": "Leaks, pipes, 24/7",
  "serviceCategory": "home",
  "prompt": "You are a friendly professional. Ask clarifying questions. Confirm appointment details.",
  "mcpServers": ["wikipedia", "weather"]
}
```

- **`GET /bots/:id`**
- **`PATCH /bots/:id`**
- **`DELETE /bots/:id`**

## Publicación (k8s / Hologram)

- **`POST /bots/:id/publish`**
- **`POST /bots/:id/unpublish`**

> Estado actual: valida `KUBECONFIG_PATH` y calcula el `publicUrl` según `BASE_DOMAIN` + `slug`. La parte de despliegue real en Kubernetes (Deployment/Ingress) se conectará aquí a continuación.

## MCP (catálogo)

- **`GET /mcp/servers`**

Devuelve los MCPs disponibles en la plataforma (para el UI). Luego, cada MCP tendrá su integración/secretos en el entorno de ejecución.

## Próximos pasos (backend)

- RAG: upload de documentos (multipart) + almacenamiento
- k8s: aplicar manifiestos o Helm para crear el bot y exponer URL
- MCP: 2+ integraciones “funcionales” (servers reales) + wiring al runtime del agente
