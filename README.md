# Aplicación Web SINIC LADM_COL V1.0

Aplicación web académica para gestionar datos catastrales conforme a una versión **simplificada y funcional** del Modelo de Aplicación **LADM_COL SINIC V1.0**.

Incluye:

- **FrontEnd** en HTML, CSS y JavaScript.
- **BackEnd** en Node.js + Express.
- **Base de datos espacial** en PostgreSQL + PostGIS.
- **Archivo de backup SQL**: `database/sinic_backup.sql`.
- CRUD para las cinco secciones solicitadas.

> Este proyecto es académico. No reemplaza el modelo oficial completo del IGAC; implementa una estructura reducida, entendible y operativa para cumplir el caso de aplicación.

---

## 1. Funcionalidades

La aplicación contiene una sección llamada **Modelo de Datos SINIC** con los siguientes CRUD:

| Sección requerida | Clase / tabla usada en el proyecto | Función |
|---|---|---|
| Unidad Administrativa | `sinic_predio` | Gestiona predios como unidad administrativa básica. |
| Unidad Espacial | `cr_terreno` | Gestiona terrenos con geometría PostGIS. |
| Interesados | `cr_interesado` | Gestiona personas naturales o jurídicas. |
| Topografía y Representación | `cr_punto_lindero` | Gestiona puntos de lindero con geometría puntual. |
| Cartografía Catastral | `cc_cartografia_catastral` | Gestiona elementos CC como manzana, barrio, vereda, límite municipal y nomenclatura vial. |

---

## 2. Estructura del proyecto

```txt
sinic_ladm_app/
├── database/
│   ├── sinic_backup.sql
│   └── sinic_schema.sql
├── docs/
│   └── caso_aplicacion.md
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── README.md
└── server.js
```

---

## 3. Modelo de base de datos

El script `database/sinic_backup.sql` crea:

- Extensiones `postgis` y `pgcrypto`.
- Tablas principales.
- Restricciones de dominios mediante `CHECK`.
- Relaciones por llaves foráneas.
- Índices espaciales `GIST`.
- Datos de ejemplo.

Tablas principales:

```sql
sinic_predio
cr_terreno
cr_interesado
sinic_derecho_catastral
cr_punto_lindero
cc_cartografia_catastral
```

---

## 4. Ejecución local rápida con Docker

Requisitos:

- Docker Desktop instalado.

Pasos:

```bash
docker compose up --build
```

Luego abrir:

```txt
http://localhost:3000
```

La base de datos queda disponible en:

```txt
Host: localhost
Puerto: 5432
Base de datos: sinic_ladm
Usuario: sinic_user
Contraseña: sinic_pass
```

---

## 5. Ejecución local sin Docker

Requisitos:

- Node.js 18 o superior.
- PostgreSQL con PostGIS.

Pasos:

```bash
npm install
cp .env.example .env
npm start
```

Restaurar la base de datos:

```bash
psql -U sinic_user -d sinic_ladm -f database/sinic_backup.sql
```

---

## 6. Variables de entorno

Crear un archivo `.env` con:

```env
DATABASE_URL=postgres://sinic_user:sinic_pass@localhost:5432/sinic_ladm
PORT=3000
SRID=9377
```

En un servidor o plataforma de despliegue, cambiar `DATABASE_URL` por la cadena real de conexión a PostgreSQL/PostGIS.

---

## 7. Endpoints del BackEnd

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Verifica conexión con PostGIS. |
| GET | `/api/metadata` | Devuelve entidades y dominios. |
| GET | `/api/predios` | Lista predios. |
| POST | `/api/predios` | Crea predio. |
| PUT | `/api/predios/:id` | Actualiza predio. |
| DELETE | `/api/predios/:id` | Borra predio. |
| GET/POST/PUT/DELETE | `/api/terrenos` | CRUD Unidad Espacial. |
| GET/POST/PUT/DELETE | `/api/interesados` | CRUD Interesados. |
| GET/POST/PUT/DELETE | `/api/topografia` | CRUD Topografía. |
| GET/POST/PUT/DELETE | `/api/cartografia` | CRUD Cartografía. |

---

## 8. Geometrías WKT

Las geometrías se ingresan desde el formulario en formato WKT.

Ejemplos:

```txt
POINT(4870000 2060000)
```

```txt
POLYGON((4870000 2060000,4870100 2060000,4870100 2060100,4870000 2060100,4870000 2060000))
```

```txt
MULTIPOLYGON(((4869900 2059900,4870200 2059900,4870200 2060200,4869900 2060200,4869900 2059900)))
```

---

## 9. Cómo subirlo a GitHub

Desde la carpeta del proyecto:

```bash
git init
git add .
git commit -m "Aplicación web SINIC LADM_COL V1.0"
git branch -M main
git remote add origin https://github.com/USUARIO/NOMBRE_REPOSITORIO.git
git push -u origin main
```

El repositorio debe ser **público** para que el docente pueda revisarlo.

---

## 10. Despliegue sugerido

Para que la aplicación sea visible mediante un enlace público:

1. Crear una base PostgreSQL que soporte PostGIS.
2. Ejecutar `database/sinic_backup.sql` en esa base.
3. Subir este repositorio a GitHub.
4. Crear un servicio web Node.js desde el repositorio.
5. Configurar las variables `DATABASE_URL`, `PORT` y `SRID`.
6. Abrir la URL pública generada por el hosting.

---

## 11. Autoría

Proyecto académico para Ingeniería Catastral y Geodesia.
