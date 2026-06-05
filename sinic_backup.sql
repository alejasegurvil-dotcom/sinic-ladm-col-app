-- ============================================================
-- BACKUP / SCRIPT SQL - MODELO SIMPLIFICADO LADM_COL SINIC V1.0
-- Proyecto académico: CRUD catastral con PostgreSQL + PostGIS
-- SRID usado para geometrías: 9377
-- ============================================================

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Limpieza para restaurar el backup varias veces sin conflicto.
DROP TABLE IF EXISTS sinic_derecho_catastral CASCADE;
DROP TABLE IF EXISTS cc_cartografia_catastral CASCADE;
DROP TABLE IF EXISTS cr_punto_lindero CASCADE;
DROP TABLE IF EXISTS cr_interesado CASCADE;
DROP TABLE IF EXISTS cr_terreno CASCADE;
DROP TABLE IF EXISTS sinic_predio CASCADE;

-- ============================================================
-- 1. UNIDAD ADMINISTRATIVA BASICA: SINIC_Predio
-- Según el Modelo SINIC, el predio es la unidad administrativa básica.
-- ============================================================
CREATE TABLE sinic_predio (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    departamento CHAR(2) NOT NULL,
    municipio CHAR(3) NOT NULL,
    numero_predial_nacional CHAR(30) NOT NULL UNIQUE,
    codigo_homologado VARCHAR(11) NOT NULL,
    nupre VARCHAR(11),
    direccion TEXT NOT NULL,
    tipo_predio VARCHAR(40) NOT NULL CHECK (tipo_predio IN (
        'Publico','Baldio','Fiscal_Patrimonial','Uso_Publico','Presunto_Baldio','Privado'
    )),
    condicion_predio VARCHAR(40) NOT NULL CHECK (condicion_predio IN (
        'NPH','PH_Matriz','PH_Unidad_Predial','Condominio_Matriz','Condominio_Unidad_Predial',
        'Parque_Cementerio_Matriz','Parque_Cementerio_Unidad_Predial','Via','Informal','Bien_Uso_Publico'
    )),
    destinacion_economica VARCHAR(80) NOT NULL CHECK (destinacion_economica IN (
        'Acuicola','Agricola','Agroindustrial','Agroforestal','Agropecuario','Comercial',
        'Conservacion_Proteccion_Ambiental','Cultural','Educativo','Forestal_Productor',
        'Habitacional','Industrial','Infraestructura_Transporte','Institucional','Lote_Rural',
        'Lote_Urbanizable_No_Urbanizado','Lote_Urbanizado_No_Construido','Pecuario','Recreacional',
        'Religioso','Servicios_Sociales','Uso_Publico'
    )),
    area_catastral_terreno NUMERIC(18,2) NOT NULL CHECK (area_catastral_terreno >= 0),
    avaluo_catastral NUMERIC(18,2) CHECK (avaluo_catastral >= 0),
    vigencia_actualizacion_catastral DATE NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo','Cancelado')),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT chk_departamento_dos_digitos CHECK (departamento ~ '^[0-9]{2}$'),
    CONSTRAINT chk_municipio_tres_digitos CHECK (municipio ~ '^[0-9]{3}$'),
    CONSTRAINT chk_npn_treinta_digitos CHECK (numero_predial_nacional ~ '^[0-9]{30}$')
);

-- ============================================================
-- 2. UNIDAD ESPACIAL: CR_Terreno
-- Clase espacial asociada al predio; geometría obligatoria tipo MultiPolygon.
-- ============================================================
CREATE TABLE cr_terreno (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    predio_id UUID NOT NULL REFERENCES sinic_predio(id) ON DELETE CASCADE,
    codigo VARCHAR(30) NOT NULL,
    area_geometrica NUMERIC(18,2) NOT NULL CHECK (area_geometrica >= 0),
    relacion_superficie VARCHAR(30) DEFAULT 'En_Rasante' CHECK (relacion_superficie IN ('En_Rasante','En_Vuelo','En_Subsuelo','Otro')),
    geometria geometry(MultiPolygon, 9377) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX cr_terreno_geom_idx ON cr_terreno USING GIST (geometria);
CREATE INDEX cr_terreno_predio_idx ON cr_terreno (predio_id);

-- ============================================================
-- 3. INTERESADOS: CR_Interesado
-- Registra personas naturales o jurídicas relacionadas con el predio.
-- ============================================================
CREATE TABLE cr_interesado (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tipo_interesado VARCHAR(30) NOT NULL CHECK (tipo_interesado IN ('Persona_Natural','Persona_Juridica')),
    tipo_documento VARCHAR(30) NOT NULL,
    numero_documento VARCHAR(30) NOT NULL,
    primer_nombre VARCHAR(80),
    segundo_nombre VARCHAR(80),
    primer_apellido VARCHAR(80),
    segundo_apellido VARCHAR(80),
    sexo VARCHAR(20) NOT NULL DEFAULT 'No_Aplica' CHECK (sexo IN ('Masculino','Femenino','No_Binario','Sin_Determinar','No_Aplica')),
    autoreconocimiento_campesino BOOLEAN,
    razon_social VARCHAR(150),
    correo VARCHAR(120),
    telefono VARCHAR(40),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT uq_interesado_documento UNIQUE (tipo_documento, numero_documento)
);

-- Relación académica simple entre predio e interesado mediante derecho catastral.
CREATE TABLE sinic_derecho_catastral (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    predio_id UUID NOT NULL REFERENCES sinic_predio(id) ON DELETE CASCADE,
    interesado_id UUID NOT NULL REFERENCES cr_interesado(id) ON DELETE CASCADE,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('Dominio','Posesion','Ocupacion')),
    participacion NUMERIC(6,3) DEFAULT 100 CHECK (participacion >= 0 AND participacion <= 100),
    observacion TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

-- ============================================================
-- 4. TOPOGRAFIA Y REPRESENTACION: CR_PuntoLindero
-- Puntos de lindero con geometría puntual.
-- ============================================================
CREATE TABLE cr_punto_lindero (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    terreno_id UUID REFERENCES cr_terreno(id) ON DELETE SET NULL,
    id_punto_lindero VARCHAR(40) NOT NULL UNIQUE,
    puntotipo VARCHAR(40) NOT NULL CHECK (puntotipo IN (
        'Catastro_Poste','Catastro_Construccion','Catastro_Punto_Dinamico','Catastro_Elemento_Natural',
        'Catastro_Piedra','Catastro_Sin_Materializacion','Catastro_Mojon','Catastro_Incrustacion','Catastro_Pilastra',
        'Control','Apoyo','Otro'
    )),
    desacuerdo BOOLEAN NOT NULL DEFAULT false,
    fotoidentificacion VARCHAR(80),
    exactitud_horizontal NUMERIC(10,3),
    geometria geometry(Point, 9377) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX cr_punto_lindero_geom_idx ON cr_punto_lindero USING GIST (geometria);

-- ============================================================
-- 5. CARTOGRAFIA CATASTRAL: CC_* simplificado en una tabla operativa
-- Permite registrar elementos como límite municipal, sector, vereda, manzana,
-- barrio, centro poblado y nomenclatura vial.
-- ============================================================
CREATE TABLE cc_cartografia_catastral (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tipo_elemento VARCHAR(40) NOT NULL CHECK (tipo_elemento IN (
        'CC_LimiteMunicipio','CC_SectorRural','CC_SectorUrbano','CC_PerimetroUrbano',
        'CC_Vereda','CC_Corregimiento','CC_LocalidadComuna','CC_CentroPoblado',
        'CC_Manzana','CC_Barrio','CC_NomenclaturaVial'
    )),
    codigo_departamento CHAR(2),
    codigo_municipio CHAR(3),
    codigo VARCHAR(30) NOT NULL,
    nombre VARCHAR(255),
    tipo_via VARCHAR(30),
    numero_via VARCHAR(20),
    geometria geometry(Geometry, 9377) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX cc_cartografia_geom_idx ON cc_cartografia_catastral USING GIST (geometria);

-- ============================================================
-- Trigger genérico de updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sinic_predio_updated BEFORE UPDATE ON sinic_predio FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_cr_terreno_updated BEFORE UPDATE ON cr_terreno FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_cr_interesado_updated BEFORE UPDATE ON cr_interesado FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_cr_punto_lindero_updated BEFORE UPDATE ON cr_punto_lindero FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_cc_cartografia_updated BEFORE UPDATE ON cc_cartografia_catastral FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- Datos de ejemplo para probar los CRUD
-- ============================================================
INSERT INTO sinic_predio (
    departamento, municipio, numero_predial_nacional, codigo_homologado, nupre, direccion,
    tipo_predio, condicion_predio, destinacion_economica, area_catastral_terreno,
    avaluo_catastral, vigencia_actualizacion_catastral, estado
) VALUES (
    '11','001','110010100000000000000000000001','11001000001','NUPRE000001','KR 1 # 1 - 01',
    'Privado','NPH','Habitacional',100.00,120000000.00,'2025-03-01','Activo'
);

INSERT INTO cr_interesado (
    tipo_interesado, tipo_documento, numero_documento, primer_nombre, primer_apellido,
    sexo, autoreconocimiento_campesino, correo, telefono
) VALUES (
    'Persona_Natural','CC','10101010','María','Pérez','Femenino',false,'maria.perez@example.com','3000000000'
);

INSERT INTO cr_terreno (predio_id, codigo, area_geometrica, relacion_superficie, geometria)
SELECT id, 'TER-001', 100.00, 'En_Rasante',
       ST_Multi(ST_GeomFromText('POLYGON((4870000 2060000,4870100 2060000,4870100 2060100,4870000 2060100,4870000 2060000))', 9377))
FROM sinic_predio
WHERE numero_predial_nacional = '110010100000000000000000000001';

INSERT INTO sinic_derecho_catastral (predio_id, interesado_id, tipo, participacion, observacion)
SELECT p.id, i.id, 'Dominio', 100, 'Relación de ejemplo para el caso académico.'
FROM sinic_predio p, cr_interesado i
WHERE p.numero_predial_nacional = '110010100000000000000000000001'
  AND i.numero_documento = '10101010';

INSERT INTO cr_punto_lindero (terreno_id, id_punto_lindero, puntotipo, desacuerdo, fotoidentificacion, exactitud_horizontal, geometria)
SELECT t.id, 'PL-001', 'Catastro_Mojon', false, 'Foto de mojón de ejemplo', 0.050,
       ST_GeomFromText('POINT(4870000 2060000)', 9377)
FROM cr_terreno t
WHERE t.codigo = 'TER-001';

INSERT INTO cc_cartografia_catastral (
    tipo_elemento, codigo_departamento, codigo_municipio, codigo, nombre, tipo_via, numero_via, geometria
) VALUES (
    'CC_Manzana', '11', '001', 'MZ-001', 'Manzana ejemplo SINIC', NULL, NULL,
    ST_GeomFromText('MULTIPOLYGON(((4869900 2059900,4870200 2059900,4870200 2060200,4869900 2060200,4869900 2059900)))', 9377)
),(
    'CC_NomenclaturaVial', '11', '001', 'VIA-001', 'Carrera 1', 'KR', '1',
    ST_GeomFromText('LINESTRING(4869900 2060000,4870200 2060000)', 9377)
);
