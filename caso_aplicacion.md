# Caso de aplicación: Gestión Catastral SINIC simplificada

## Nombre del caso

**Gestión web de información catastral predial bajo el Modelo de Aplicación LADM_COL SINIC V1.0**

## Objetivo

Crear una aplicación web que permita registrar, consultar, actualizar y eliminar información catastral básica relacionada con predios, terrenos, interesados, puntos de lindero y elementos de cartografía catastral, utilizando una base de datos espacial PostgreSQL/PostGIS.

## Alcance académico

El proyecto implementa un modelo simplificado, basado en las clases principales del Modelo de Aplicación LADM_COL SINIC V1.0. Se prioriza que el sistema sea entendible, funcional y fácil de ejecutar.

## Relación con el modelo SINIC

| Paquete / submodelo | Implementación en el proyecto | Justificación |
|---|---|---|
| Unidad Administrativa Básica | `sinic_predio` | El predio se maneja como unidad administrativa básica de la gestión catastral. |
| Unidad Espacial | `cr_terreno` | El terreno representa espacialmente el predio mediante geometría PostGIS. |
| Interesados | `cr_interesado` | Registra personas naturales o jurídicas vinculables al predio. |
| Topografía y Representación | `cr_punto_lindero` | Registra puntos de lindero y apoyo usados para la representación espacial. |
| Cartografía Catastral | `cc_cartografia_catastral` | Registra elementos como manzana, barrio, vereda, límite municipal y nomenclatura vial. |

## Descripción de los CRUD

### 1. CRUD Unidad Administrativa

Permite gestionar predios mediante la tabla `sinic_predio`. Incluye campos como departamento, municipio, número predial nacional, código homologado, dirección, tipo de predio, condición, destinación económica, área catastral, avalúo y vigencia de actualización.

### 2. CRUD Unidad Espacial

Permite gestionar terrenos mediante la tabla `cr_terreno`. Cada terreno se asocia a un predio y almacena una geometría tipo `MultiPolygon` en PostGIS.

### 3. CRUD Interesados

Permite registrar personas naturales o jurídicas mediante la tabla `cr_interesado`. Incluye tipo de documento, número de documento, nombres, apellidos, sexo, razón social y datos de contacto.

### 4. CRUD Topografía y Representación

Permite registrar puntos de lindero mediante la tabla `cr_punto_lindero`. Cada punto puede asociarse a un terreno y se almacena como geometría `Point`.

### 5. CRUD Cartografía Catastral

Permite registrar elementos de cartografía catastral mediante la tabla `cc_cartografia_catastral`, usando un campo `tipo_elemento` para diferenciar clases como `CC_Manzana`, `CC_Barrio`, `CC_Vereda`, `CC_LimiteMunicipio` y `CC_NomenclaturaVial`.

## Base de datos espacial

La base utiliza PostgreSQL + PostGIS. Las tablas espaciales contienen campos `geometry` y cuentan con índices espaciales `GIST` para mejorar consultas geográficas.

## Resultado esperado

El usuario puede abrir la aplicación web, entrar a cada sección del Modelo de Datos SINIC y realizar operaciones de crear, consultar, actualizar y borrar registros.
