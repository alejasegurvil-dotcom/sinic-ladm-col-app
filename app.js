const state = {
  entity: 'predios',
  metadata: null,
  records: [],
  editingId: null,
  lookups: {
    predios: [],
    terrenos: [],
  },
};

const entityUi = {
  predios: {
    title: 'Unidad Administrativa - SINIC_Predio',
    description: 'Clase base para registrar el predio como unidad administrativa básica.',
    fields: [
      { name: 'departamento', label: 'Departamento', type: 'text', placeholder: '11', required: true, help: 'Código DIVIPOLA de 2 dígitos.' },
      { name: 'municipio', label: 'Municipio', type: 'text', placeholder: '001', required: true, help: 'Código DIVIPOLA de 3 dígitos.' },
      { name: 'numero_predial_nacional', label: 'Número Predial Nacional', type: 'text', placeholder: '110010100000000000000000000001', required: true, full: true, help: 'Código de 30 dígitos.' },
      { name: 'codigo_homologado', label: 'Código Homologado', type: 'text', placeholder: '11001000001', required: true },
      { name: 'nupre', label: 'NUPRE', type: 'text', placeholder: 'Opcional' },
      { name: 'direccion', label: 'Dirección', type: 'text', placeholder: 'KR 1 # 1 - 01', required: true, full: true },
      { name: 'tipo_predio', label: 'Tipo de predio', type: 'select', domain: 'tipo_predio', required: true },
      { name: 'condicion_predio', label: 'Condición predio', type: 'select', domain: 'condicion_predio', required: true },
      { name: 'destinacion_economica', label: 'Destinación económica', type: 'select', domain: 'destinacion_economica', required: true },
      { name: 'area_catastral_terreno', label: 'Área catastral terreno m²', type: 'number', step: '0.01', required: true },
      { name: 'avaluo_catastral', label: 'Avalúo catastral', type: 'number', step: '0.01' },
      { name: 'vigencia_actualizacion_catastral', label: 'Vigencia actualización', type: 'date', required: true },
      { name: 'estado', label: 'Estado', type: 'select', domain: 'estado', required: true },
    ],
  },
  terrenos: {
    title: 'Unidad Espacial - CR_Terreno',
    description: 'Representación geográfica del terreno asociado al predio.',
    fields: [
      { name: 'predio_id', label: 'Predio relacionado', type: 'lookup', lookup: 'predios', required: true, full: true },
      { name: 'codigo', label: 'Código terreno', type: 'text', placeholder: 'TER-001', required: true },
      { name: 'area_geometrica', label: 'Área geométrica m²', type: 'number', step: '0.01', required: true },
      { name: 'relacion_superficie', label: 'Relación de superficie', type: 'select', domain: 'relacion_superficie' },
      { name: 'wkt', label: 'Geometría WKT', type: 'textarea', placeholder: 'POLYGON((4870000 2060000,4870100 2060000,4870100 2060100,4870000 2060100,4870000 2060000))', required: true, full: true, help: 'El backend convierte POLYGON a MULTIPOLYGON con ST_Multi.' },
    ],
  },
  interesados: {
    title: 'Interesados - CR_Interesado',
    description: 'Personas naturales o jurídicas relacionadas con la gestión catastral del predio.',
    fields: [
      { name: 'tipo_interesado', label: 'Tipo interesado', type: 'select', domain: 'tipo_interesado', required: true },
      { name: 'tipo_documento', label: 'Tipo documento', type: 'text', placeholder: 'CC / NIT', required: true },
      { name: 'numero_documento', label: 'Número documento', type: 'text', required: true },
      { name: 'primer_nombre', label: 'Primer nombre', type: 'text' },
      { name: 'segundo_nombre', label: 'Segundo nombre', type: 'text' },
      { name: 'primer_apellido', label: 'Primer apellido', type: 'text' },
      { name: 'segundo_apellido', label: 'Segundo apellido', type: 'text' },
      { name: 'sexo', label: 'Sexo', type: 'select', domain: 'sexo', required: true },
      { name: 'autoreconocimiento_campesino', label: 'Autorreconocimiento campesino', type: 'checkbox' },
      { name: 'razon_social', label: 'Razón social', type: 'text' },
      { name: 'correo', label: 'Correo', type: 'email' },
      { name: 'telefono', label: 'Teléfono', type: 'text' },
    ],
  },
  topografia: {
    title: 'Topografía y Representación - CR_PuntoLindero',
    description: 'Puntos de lindero o apoyo usados para representar la geometría catastral.',
    fields: [
      { name: 'terreno_id', label: 'Terreno relacionado', type: 'lookup', lookup: 'terrenos', full: true },
      { name: 'id_punto_lindero', label: 'ID punto lindero', type: 'text', placeholder: 'PL-001', required: true },
      { name: 'puntotipo', label: 'Tipo de punto', type: 'select', domain: 'puntotipo', required: true },
      { name: 'desacuerdo', label: 'Desacuerdo', type: 'checkbox' },
      { name: 'fotoidentificacion', label: 'Fotoidentificación', type: 'text', placeholder: 'Descripción o URL' },
      { name: 'exactitud_horizontal', label: 'Exactitud horizontal', type: 'number', step: '0.001' },
      { name: 'wkt', label: 'Geometría WKT', type: 'textarea', placeholder: 'POINT(4870000 2060000)', required: true, full: true },
    ],
  },
  cartografia: {
    title: 'Cartografía Catastral - CC_*',
    description: 'Elementos geográficos de división político-administrativa, sectorización y nomenclatura vial.',
    fields: [
      { name: 'tipo_elemento', label: 'Tipo elemento', type: 'select', domain: 'tipo_elemento', required: true, full: true },
      { name: 'codigo_departamento', label: 'Departamento', type: 'text', placeholder: '11' },
      { name: 'codigo_municipio', label: 'Municipio', type: 'text', placeholder: '001' },
      { name: 'codigo', label: 'Código', type: 'text', placeholder: 'MZ-001', required: true },
      { name: 'nombre', label: 'Nombre', type: 'text', placeholder: 'Manzana / Barrio / Vereda' },
      { name: 'tipo_via', label: 'Tipo vía', type: 'text', placeholder: 'KR / CL' },
      { name: 'numero_via', label: 'Número vía', type: 'text', placeholder: '1' },
      { name: 'wkt', label: 'Geometría WKT', type: 'textarea', placeholder: 'MULTIPOLYGON(((4869900 2059900,4870200 2059900,4870200 2060200,4869900 2060200,4869900 2059900)))', required: true, full: true },
    ],
  },
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || data.error || 'Error en la solicitud');
  return data;
}

function showMessage(text, isError = false) {
  const box = $('#message');
  box.textContent = text;
  box.classList.toggle('error', isError);
  box.classList.remove('hidden');
  window.setTimeout(() => box.classList.add('hidden'), 5000);
}

function short(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function labelForPredio(item) {
  return `${item.numero_predial_nacional} - ${item.direccion}`;
}

function labelForTerreno(item) {
  return item.codigo;
}

async function refreshLookups() {
  try {
    const [predios, terrenos] = await Promise.all([
      api('/api/lookups/predios'),
      api('/api/lookups/terrenos'),
    ]);
    state.lookups.predios = predios;
    state.lookups.terrenos = terrenos;
  } catch (error) {
    console.warn('No se pudieron cargar listas relacionadas:', error.message);
  }
}

function createInput(field) {
  const wrapper = document.createElement('div');
  wrapper.className = `field ${field.full ? 'full' : ''}`;

  const label = document.createElement('label');
  label.setAttribute('for', field.name);
  label.textContent = field.label;
  wrapper.appendChild(label);

  let input;
  if (field.type === 'textarea') {
    input = document.createElement('textarea');
  } else if (field.type === 'select') {
    input = document.createElement('select');
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Seleccione...';
    input.appendChild(placeholder);
    const options = state.metadata.domainos[field.domain] || [];
    for (const value of options) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      input.appendChild(option);
    }
  } else if (field.type === 'lookup') {
    input = document.createElement('select');
    const empty = document.createElement('option');
    empty.value = '';
    empty.textContent = field.required ? 'Seleccione...' : 'Sin relación';
    input.appendChild(empty);
    const options = state.lookups[field.lookup] || [];
    for (const item of options) {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = field.lookup === 'predios' ? labelForPredio(item) : labelForTerreno(item);
      input.appendChild(option);
    }
  } else {
    input = document.createElement('input');
    input.type = field.type || 'text';
    if (field.step) input.step = field.step;
  }

  input.id = field.name;
  input.name = field.name;
  if (field.placeholder) input.placeholder = field.placeholder;
  if (field.required) input.required = true;

  if (field.type === 'checkbox') {
    const checkLine = document.createElement('div');
    checkLine.className = 'checkbox-line';
    input.type = 'checkbox';
    checkLine.appendChild(input);
    const span = document.createElement('span');
    span.textContent = 'Sí / No';
    checkLine.appendChild(span);
    wrapper.appendChild(checkLine);
  } else {
    wrapper.appendChild(input);
  }

  if (field.help) {
    const help = document.createElement('div');
    help.className = 'help';
    help.textContent = field.help;
    wrapper.appendChild(help);
  }
  return wrapper;
}

function renderForm() {
  const config = entityUi[state.entity];
  $('#entityTitle').textContent = config.title;
  $('#formTitle').textContent = state.editingId ? 'Editar registro' : 'Crear registro';
  const form = $('#crudForm');
  form.innerHTML = '';
  for (const field of config.fields) {
    form.appendChild(createInput(field));
  }
}

function getFormData() {
  const data = {};
  for (const field of entityUi[state.entity].fields) {
    const element = document.getElementById(field.name);
    if (!element) continue;
    if (field.type === 'checkbox') {
      data[field.name] = element.checked;
    } else {
      data[field.name] = element.value;
    }
  }
  return data;
}

function setFormData(record) {
  for (const field of entityUi[state.entity].fields) {
    const element = document.getElementById(field.name);
    if (!element) continue;
    const value = field.name === 'wkt' ? record.wkt : record[field.name];
    if (field.type === 'checkbox') element.checked = Boolean(value);
    else element.value = value ?? '';
  }
}

function clearForm() {
  state.editingId = null;
  $('#cancelEditBtn').classList.add('hidden');
  $('#saveBtn').textContent = 'Guardar';
  renderForm();
}

function visibleColumns() {
  const fields = entityUi[state.entity].fields.map((field) => field.name);
  const columns = fields.filter((name) => name !== 'wkt');
  if (entityUi[state.entity].fields.some((f) => f.name === 'wkt')) columns.push('wkt');
  columns.push('created_at');
  return columns;
}

function renderTable() {
  const table = $('#recordsTable');
  const thead = table.querySelector('thead');
  const tbody = table.querySelector('tbody');
  const columns = visibleColumns();
  const filter = $('#searchInput').value.toLowerCase().trim();

  thead.innerHTML = `
    <tr>
      ${columns.map((col) => `<th>${col}</th>`).join('')}
      <th>Acciones</th>
    </tr>
  `;

  const rows = state.records.filter((row) => JSON.stringify(row).toLowerCase().includes(filter));
  tbody.innerHTML = rows.map((row) => `
    <tr>
      ${columns.map((col) => `<td><div class="truncate" title="${short(row[col]).replace(/"/g, '&quot;')}">${short(row[col])}</div></td>`).join('')}
      <td class="actions">
        <button class="small" data-action="edit" data-id="${row.id}">Editar</button>
        <button class="small danger" data-action="delete" data-id="${row.id}">Borrar</button>
      </td>
    </tr>
  `).join('');
}

async function loadRecords() {
  state.records = await api(`/api/${state.entity}`);
  renderTable();
}

async function init() {
  try {
    const health = await api('/api/health');
    $('#apiStatus').classList.add('ok');
    $('#apiStatusText').textContent = `PostGIS activo · SRID ${health.srid}`;
  } catch (error) {
    $('#apiStatus').classList.add('fail');
    $('#apiStatusText').textContent = 'Sin conexión a base de datos';
  }

  state.metadata = await api('/api/metadata');
  await refreshLookups();
  renderForm();
  await loadRecords();
}

$$('.tab').forEach((button) => {
  button.addEventListener('click', async () => {
    $$('.tab').forEach((tab) => tab.classList.remove('active'));
    button.classList.add('active');
    state.entity = button.dataset.entity;
    clearForm();
    await refreshLookups();
    renderForm();
    await loadRecords();
  });
});

$('#crudForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const data = getFormData();
    if (state.editingId) {
      await api(`/api/${state.entity}/${state.editingId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      showMessage('Registro actualizado correctamente.');
    } else {
      await api(`/api/${state.entity}`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      showMessage('Registro creado correctamente.');
    }
    clearForm();
    await refreshLookups();
    await loadRecords();
  } catch (error) {
    showMessage(error.message, true);
  }
});

$('#recordsTable').addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === 'edit') {
    const record = await api(`/api/${state.entity}/${id}`);
    state.editingId = id;
    $('#cancelEditBtn').classList.remove('hidden');
    $('#saveBtn').textContent = 'Actualizar';
    renderForm();
    setFormData(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (action === 'delete') {
    const sure = window.confirm('¿Desea borrar este registro? Esta acción no se puede deshacer.');
    if (!sure) return;
    try {
      await api(`/api/${state.entity}/${id}`, { method: 'DELETE' });
      showMessage('Registro borrado correctamente.');
      await refreshLookups();
      await loadRecords();
    } catch (error) {
      showMessage(error.message, true);
    }
  }
});

$('#cancelEditBtn').addEventListener('click', clearForm);
$('#refreshBtn').addEventListener('click', loadRecords);
$('#searchInput').addEventListener('input', renderTable);

init().catch((error) => showMessage(error.message, true));
