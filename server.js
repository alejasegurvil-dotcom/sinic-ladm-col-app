require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const SRID = Number(process.env.SRID || 9377);

const useSsl = process.env.PGSSLMODE === 'require';
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
});

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const ENTITIES = {
  predios: {
    title: 'Unidad Administrativa - SINIC_Predio',
    table: 'sinic_predio',
    fields: [
      'departamento',
      'municipio',
      'numero_predial_nacional',
      'codigo_homologado',
      'nupre',
      'direccion',
      'tipo_predio',
      'condicion_predio',
      'destinacion_economica',
      'area_catastral_terreno',
      'avaluo_catastral',
      'vigencia_actualizacion_catastral',
      'estado',
    ],
    orderBy: 'created_at DESC',
  },
  terrenos: {
    title: 'Unidad Espacial - CR_Terreno',
    table: 'cr_terreno',
    fields: ['predio_id', 'codigo', 'area_geometrica', 'relacion_superficie'],
    geom: { column: 'geometria', mode: 'multi' },
    orderBy: 'created_at DESC',
  },
  interesados: {
    title: 'Interesados - CR_Interesado',
    table: 'cr_interesado',
    fields: [
      'tipo_interesado',
      'tipo_documento',
      'numero_documento',
      'primer_nombre',
      'segundo_nombre',
      'primer_apellido',
      'segundo_apellido',
      'sexo',
      'autoreconocimiento_campesino',
      'razon_social',
      'correo',
      'telefono',
    ],
    orderBy: 'created_at DESC',
  },
  topografia: {
    title: 'Topografía y Representación - CR_PuntoLindero',
    table: 'cr_punto_lindero',
    fields: ['terreno_id', 'id_punto_lindero', 'puntotipo', 'desacuerdo', 'fotoidentificacion', 'exactitud_horizontal'],
    geom: { column: 'geometria', mode: 'point' },
    orderBy: 'created_at DESC',
  },
  cartografia: {
    title: 'Cartografía Catastral - CC_*',
    table: 'cc_cartografia_catastral',
    fields: ['tipo_elemento', 'codigo_departamento', 'codigo_municipio', 'codigo', 'nombre', 'tipo_via', 'numero_via'],
    geom: { column: 'geometria', mode: 'any' },
    orderBy: 'created_at DESC',
  },
};

const DOMAINOS = {
  tipo_predio: ['Publico', 'Baldio', 'Fiscal_Patrimonial', 'Uso_Publico', 'Presunto_Baldio', 'Privado'],
  condicion_predio: [
    'NPH',
    'PH_Matriz',
    'PH_Unidad_Predial',
    'Condominio_Matriz',
    'Condominio_Unidad_Predial',
    'Parque_Cementerio_Matriz',
    'Parque_Cementerio_Unidad_Predial',
    'Via',
    'Informal',
    'Bien_Uso_Publico',
  ],
  destinacion_economica: [
    'Acuicola',
    'Agricola',
    'Agroindustrial',
    'Agroforestal',
    'Agropecuario',
    'Comercial',
    'Conservacion_Proteccion_Ambiental',
    'Cultural',
    'Educativo',
    'Forestal_Productor',
    'Habitacional',
    'Industrial',
    'Infraestructura_Transporte',
    'Institucional',
    'Lote_Rural',
    'Lote_Urbanizable_No_Urbanizado',
    'Lote_Urbanizado_No_Construido',
    'Pecuario',
    'Recreacional',
    'Religioso',
    'Servicios_Sociales',
    'Uso_Publico',
  ],
  estado: ['Activo', 'Cancelado'],
  relacion_superficie: ['En_Rasante', 'En_Vuelo', 'En_Subsuelo', 'Otro'],
  tipo_interesado: ['Persona_Natural', 'Persona_Juridica'],
  sexo: ['Masculino', 'Femenino', 'No_Binario', 'Sin_Determinar', 'No_Aplica'],
  puntotipo: [
    'Catastro_Poste',
    'Catastro_Construccion',
    'Catastro_Punto_Dinamico',
    'Catastro_Elemento_Natural',
    'Catastro_Piedra',
    'Catastro_Sin_Materializacion',
    'Catastro_Mojon',
    'Catastro_Incrustacion',
    'Catastro_Pilastra',
    'Control',
    'Apoyo',
    'Otro',
  ],
  tipo_elemento: [
    'CC_LimiteMunicipio',
    'CC_SectorRural',
    'CC_SectorUrbano',
    'CC_PerimetroUrbano',
    'CC_Vereda',
    'CC_Corregimiento',
    'CC_LocalidadComuna',
    'CC_CentroPoblado',
    'CC_Manzana',
    'CC_Barrio',
    'CC_NomenclaturaVial',
  ],
};

function getEntityConfig(name) {
  const config = ENTITIES[name];
  if (!config) {
    const error = new Error(`Entidad no permitida: ${name}`);
    error.status = 404;
    throw error;
  }
  return config;
}

function geometryExpression(placeholder, mode) {
  if (mode === 'multi') return `ST_Multi(ST_GeomFromText(${placeholder}, ${SRID}))`;
  return `ST_GeomFromText(${placeholder}, ${SRID})`;
}

function selectSql(config) {
  const columns = ['id', ...config.fields, 'created_at', 'updated_at'];
  if (!config.geom) return columns.join(', ');
  return `${columns.join(', ')}, ST_AsText(${config.geom.column}) AS wkt, ST_AsGeoJSON(${config.geom.column})::json AS geojson`;
}

function getAllowedBody(config, body) {
  const allowed = {};
  for (const field of config.fields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      allowed[field] = body[field] === '' ? null : body[field];
    }
  }
  return allowed;
}

async function queryDatabase(sql, values = []) {
  const client = await pool.connect();
  try {
    return await client.query(sql, values);
  } finally {
    client.release();
  }
}

app.get('/api/health', async (_req, res, next) => {
  try {
    const result = await queryDatabase('SELECT now() AS server_time, PostGIS_Version() AS postgis_version');
    res.json({ ok: true, ...result.rows[0], srid: SRID });
  } catch (error) {
    next(error);
  }
});

app.get('/api/metadata', (_req, res) => {
  res.json({ entities: ENTITIES, domainos: DOMAINOS, srid: SRID });
});

app.get('/api/lookups/predios', async (_req, res, next) => {
  try {
    const result = await queryDatabase(
      `SELECT id, numero_predial_nacional, direccion
       FROM sinic_predio
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

app.get('/api/lookups/terrenos', async (_req, res, next) => {
  try {
    const result = await queryDatabase(
      `SELECT id, codigo
       FROM cr_terreno
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

app.get('/api/:entity', async (req, res, next) => {
  try {
    const config = getEntityConfig(req.params.entity);
    const result = await queryDatabase(
      `SELECT ${selectSql(config)} FROM ${config.table} ORDER BY ${config.orderBy}`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

app.get('/api/:entity/:id', async (req, res, next) => {
  try {
    const config = getEntityConfig(req.params.entity);
    const result = await queryDatabase(
      `SELECT ${selectSql(config)} FROM ${config.table} WHERE id = $1`,
      [req.params.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Registro no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.post('/api/:entity', async (req, res, next) => {
  try {
    const config = getEntityConfig(req.params.entity);
    const body = getAllowedBody(config, req.body);
    const columns = [];
    const values = [];
    const placeholders = [];

    for (const [field, value] of Object.entries(body)) {
      columns.push(field);
      values.push(value);
      placeholders.push(`$${values.length}`);
    }

    if (config.geom) {
      if (!req.body.wkt) return res.status(400).json({ error: 'El campo wkt es obligatorio para esta entidad espacial.' });
      columns.push(config.geom.column);
      values.push(req.body.wkt);
      placeholders.push(geometryExpression(`$${values.length}`, config.geom.mode));
    }

    if (columns.length === 0) return res.status(400).json({ error: 'No se recibieron campos válidos.' });

    const result = await queryDatabase(
      `INSERT INTO ${config.table} (${columns.join(', ')})
       VALUES (${placeholders.join(', ')})
       RETURNING ${selectSql(config)}`,
      values
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.put('/api/:entity/:id', async (req, res, next) => {
  try {
    const config = getEntityConfig(req.params.entity);
    const body = getAllowedBody(config, req.body);
    const values = [];
    const assignments = [];

    for (const [field, value] of Object.entries(body)) {
      values.push(value);
      assignments.push(`${field} = $${values.length}`);
    }

    if (config.geom && Object.prototype.hasOwnProperty.call(req.body, 'wkt') && req.body.wkt) {
      values.push(req.body.wkt);
      assignments.push(`${config.geom.column} = ${geometryExpression(`$${values.length}`, config.geom.mode)}`);
    }

    if (assignments.length === 0) return res.status(400).json({ error: 'No se recibieron campos válidos para actualizar.' });

    values.push(req.params.id);
    const result = await queryDatabase(
      `UPDATE ${config.table}
       SET ${assignments.join(', ')}
       WHERE id = $${values.length}
       RETURNING ${selectSql(config)}`,
      values
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Registro no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/:entity/:id', async (req, res, next) => {
  try {
    const config = getEntityConfig(req.params.entity);
    const result = await queryDatabase(`DELETE FROM ${config.table} WHERE id = $1 RETURNING id`, [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Registro no encontrado' });
    res.json({ ok: true, deleted_id: result.rows[0].id });
  } catch (error) {
    next(error);
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  const status = error.status || 500;
  res.status(status).json({
    error: error.message || 'Error interno del servidor',
    detail: error.detail || undefined,
  });
});

app.listen(PORT, () => {
  console.log(`SINIC LADM_COL app escuchando en puerto ${PORT}`);
});
