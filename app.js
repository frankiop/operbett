// Datos de ejemplo. Reemplazar por datos reales desde API o backend.
const clientes = [
  {
    nombre: "Grupo Orion",
    contacto: { telefono: "+52 55 1234-5678", email: "contacto@orion.mx", whatsapp: "+525512345678" },
    fuente: "Inbound",
    agente: "Noa",
    sector: "Software",
    clasificacion: "Prospecto",
    etapa: "Contacto",
    fechaIngreso: "2025-10-06",
  },
  {
    nombre: "RedTel MX",
    contacto: { telefono: "+52 55 7890-1122", email: "ventas@redtel.mx", whatsapp: "+525578901122" },
    fuente: "Outbound",
    agente: "Madai",
    sector: "Telecomunicaciones",
    clasificacion: "Prospecto",
    etapa: "Contacto",
    fechaIngreso: "2025-10-04",
  },
  {
    nombre: "TechNova Cloud",
    contacto: { telefono: "+52 33 2222-3344", email: "hola@technova.cloud", whatsapp: "+523322223344" },
    fuente: "Evento",
    agente: "Noa",
    sector: "Software",
    clasificacion: "Prospecto",
    etapa: "Contacto",
    fechaIngreso: "2025-10-01",
  },
  {
    nombre: "LogiNet",
    contacto: { telefono: "+52 81 4000-7788", email: "info@logi.net", whatsapp: "+528140007788" },
    fuente: "Referencia",
    agente: "Madai",
    sector: "Telecomunicaciones",
    clasificacion: "Prospecto",
    etapa: "Contacto",
    fechaIngreso: "2025-09-29",
  },
  {
    nombre: "BlueSoft",
    contacto: { telefono: "+52 33 5555-9000", email: "ventas@bluesoft.mx", whatsapp: "+523355559000" },
    fuente: "Inbound",
    agente: "Noa",
    sector: "Software",
    clasificacion: "Prospecto",
    etapa: "Contacto",
    fechaIngreso: "2025-09-27",
  },
  {
    nombre: "DataWave",
    contacto: { telefono: "+52 55 6000-1122", email: "contacto@datawave.mx", whatsapp: "+525560001122" },
    fuente: "Otro",
    agente: "Madai",
    sector: "Telecomunicaciones",
    clasificacion: "Prospecto",
    etapa: "Contacto",
    fechaIngreso: "2025-09-25",
  },
];

function getCookie(name){
  try{
    var pattern = new RegExp('(?:^|; )' + name.replace(/[$()*+./?[\\\]^{|}-]/g, '\\$&') + '=([^;]*)');
    var match = document.cookie.match(pattern);
    return match ? decodeURIComponent(match[1]) : '';
  }catch(_){
    return '';
  }
}

function readOperbettUser(){
  try{
    var cookieRaw = getCookie('operbett_user') || '';
    if(cookieRaw){
      try{ sessionStorage.setItem('operbett.user', cookieRaw); }catch(_){}
      try{ localStorage.setItem('operbett.user', cookieRaw); }catch(_){}
      return JSON.parse(cookieRaw);
    }
    var stored = sessionStorage.getItem('operbett.user') || localStorage.getItem('operbett.user') || '';
    if(!stored) return {};
    return JSON.parse(stored);
  }catch(_){
    return {};
  }
}

const CURRENT_USER = readOperbettUser();
const CURRENT_USER_ROLE = String((CURRENT_USER.role || 'agent')).toLowerCase();
const IS_ADMIN_USER = CURRENT_USER_ROLE === 'admin';
const CURRENT_AGENT_NAME = (CURRENT_USER.name || '').trim();
const CURRENT_AGENT_EMAIL = (CURRENT_USER.email || '').trim();
const DEFAULT_AGENT = (CURRENT_AGENT_NAME || CURRENT_AGENT_EMAIL || '').trim();
try{
  window.currentUser = CURRENT_USER;
  window.DEFAULT_AGENT = DEFAULT_AGENT;
}catch(_){}

// Persistencia local de clientes (edición)
const CLIENTES_STORAGE_KEY = 'clientesData';
function loadClientesFromStorage(){
  try{
    var raw = localStorage.getItem(CLIENTES_STORAGE_KEY);
    if(!raw) return;
    var list = JSON.parse(raw);
    if(Array.isArray(list)){
      clientes.length = 0;
      list.forEach(function(c){ c = c || {}; c.contacto = c.contacto || {}; clientes.push(c); });
    }
  }catch(_){ }
}
function saveClientesToStorage(){ try{ localStorage.setItem(CLIENTES_STORAGE_KEY, JSON.stringify(clientes)); }catch(_){ } }
loadClientesFromStorage();

const state = {
  search: "",
  filtros: { fuente: "", sector: "", etapa: "", clasificacion: "" },
  sort: { key: "fechaIngreso", dir: "desc" }, // default: mÃ¡s reciente primero
  page: 1,
  perPage: 10,
};

let loadingClientes = true;
let clientesError = null;

const el = {
  buscar: document.getElementById("f-buscar"),
  fuente: document.getElementById("f-fuente"),
  clasif: document.getElementById("f-clasif"),
  
  sector: document.getElementById("f-sector"),
  etapa: document.getElementById("f-etapa"),
  cards: document.getElementById("lista-clientes"),
  resumen: document.getElementById("resumen"),
  pagination: document.getElementById("pagination"),
  perPage: document.getElementById("per-page"),
  sortKey: document.getElementById("sort-key"),
  sortDir: document.getElementById("sort-dir"),
};

try{
  var agentDisplay = document.getElementById('add-agente-display');
  if(agentDisplay){
    agentDisplay.value = DEFAULT_AGENT || 'Sin asignar';
  }
}catch(_){}

// Tabs visuales: Registros / AÃ±adir
function initTabs() {
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tabs .tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.tab-panel'));
  if (!tabButtons.length || !panels.length) return;

  function setActive(key) {
    var targetId = 'tab-' + (key || 'registros');
    tabButtons.forEach(function(btn){
      btn.classList.toggle('is-active', btn.dataset.tab === key);
    });
    panels.forEach(function(panel){
      var isActive = panel.id === targetId;
      panel.classList.toggle('is-active', isActive);
      panel.hidden = false;
      panel.removeAttribute('hidden');
      panel.style.display = isActive ? 'block' : 'none';
      try{
        if(typeof window.__diag === 'function'){
          var extra = '';
          if(isActive && panel.id === 'tab-anadir'){
            extra = ' innerChars=' + panel.innerHTML.length;
          }
          window.__diag('panel ' + panel.id + ' active=' + isActive + ' display=' + panel.style.display + extra);
        }
      }catch(_){}
    });
    if (key === 'resumen' && typeof window.refreshResumen === 'function') {
      try { window.refreshResumen(); } catch(_){}
    }
  }

  tabButtons.forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      setActive(btn.dataset.tab || 'registros');
    });
  });

  var initialKey = 'registros';
  for (var i = 0; i < tabButtons.length; i++) {
    if (tabButtons[i].classList.contains('is-active')) {
      initialKey = tabButtons[i].dataset.tab || 'registros';
      break;
    }
  }
  setActive(initialKey);
}

function uniqueValues(arr, key) {
  return Array.from(new Set(arr.map((x) => x[key]).filter(Boolean))).sort((a, b) => a.localeCompare(b, "es"));
}

function fillSelect(select, values) {
  if (!select) return;
  Array.from(select.querySelectorAll('option[data-dynamic="1"]')).forEach((opt) => opt.remove());
  values.forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    opt.dataset.dynamic = "1";
    select.appendChild(opt);
  });
}

function escapeHtml(str){
  if(str == null) return '';
  return String(str).replace(/[&<>"']/g, function(ch){
    switch(ch){
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return ch;
    }
  });
}

const VENTA_ETAPAS = ["Contacto", "Producto/Servicio", "Cotizacion", "Cierre"];
const VENTA_ORDEN = { "Contacto": 1, "Producto/Servicio": 2, "Cotizacion": 3, "Cierre": 4 };
const CLASIF_OPTS = ["Cliente", "Prospecto", "Inactivo"];

function ventaEtapaLabel(raw) {
  const e = (raw || "").toString().toLowerCase();
  if (e.includes("contact") || e.includes("nuevo")) return "Contacto";
  if (e.includes("cotiz")) return "Cotizacion";
  if (e.includes("cerr")) return "Cierre";
  if (e.includes("producto") || e.includes("servicio") || e.includes("negoci")) return "Producto/Servicio";
  return "Producto/Servicio";
}

function etapaClass(etapa) {
  const s = ventaEtapaLabel(etapa).toLowerCase();
  if (s === "contacto") return "etapa etapa--contacto";
  if (s.startsWith("producto")) return "etapa etapa--producto";
  if (s === "cotizacion") return "etapa etapa--cotizacion";
  if (s === "cierre") return "etapa etapa--cierre";
  return "etapa";
}

function clasifLabel(raw) {
  const e = (raw || "").toString().toLowerCase();
  if (e.startsWith("inac")) return "Inactivo";
  if (e.startsWith("pros")) return "Prospecto";
  if (e.startsWith("clie")) return "Cliente";
  return "Prospecto";
}
function clasifClass(raw) {
  const l = clasifLabel(raw).toLowerCase();
  if (l === "inactivo") return "status status--inactivo";
  if (l === "prospecto") return "status status--prospecto";
  return "status status--cliente";
}


function paginate(array, page, perPage) {
  const total = array.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const p = Math.min(Math.max(1, page), pages);
  const start = (p - 1) * perPage;
  const end = Math.min(start + perPage, total);
  return { slice: array.slice(start, end), p, pages, total, start: start + 1, end };
}

function renderPagination(p, pages) {
  if (!el.pagination) return;
  if (pages <= 1) {
    el.pagination.innerHTML = "";
    el.pagination.hidden = true;
    el.pagination.setAttribute("aria-hidden", "true");
    return;
  }
  el.pagination.hidden = false;
  el.pagination.removeAttribute("aria-hidden");
  const prev = `<button class="page-btn" data-page="${p - 1}" ${p <= 1 ? "disabled" : ""} aria-label="Pagina anterior">Anterior</button>`;
  const next = `<button class="page-btn" data-page="${p + 1}" ${p >= pages ? "disabled" : ""} aria-label="Pagina siguiente">Siguiente</button>`;
  const nums = Array.from({ length: pages }, (_, i) => {
    const pageNum = i + 1;
    const isActive = pageNum === p;
    const attrs = isActive ? ' class="page-btn is-active" aria-current="page"' : ' class="page-btn"';
    return `<button${attrs} data-page="${pageNum}">${pageNum}</button>`;
  }).join("");
  el.pagination.innerHTML = prev + nums + next;
}

function formatDateYMDtoDMY(ymd) {
  if (!ymd) return "";
  const [y, m, d] = ymd.split("-");
  return `${d}/${m}/${y}`;
}

function cardToHTML(c, idx) {
  c = c || {};
  c.contacto = c.contacto || {};
  const telHref = c.contacto.telefono ? `tel:${c.contacto.telefono.replace(/\s|\(|\)|-/g, "")}` : null;
  const mailHref = c.contacto.email ? `mailto:${c.contacto.email}` : null;
  const waNum = c.contacto.whatsapp ? c.contacto.whatsapp.replace(/\s|\(|\)|-/g, "") : "";
  const waHref = waNum ? `https://wa.me/${waNum.replace(/^\+/, "")}` : null;
  const chips = [
    telHref ? `<span class="chip" title="Llamar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-width="2" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.12.89.31 1.76.57 2.6a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.48-1.05a2 2 0 0 1 2.11-.45c.84.26 1.71.45 2.6.57A2 2 0 0 1 22 16.92z"/></svg> <a href="${telHref}">${c.contacto.telefono}</a></span>` : "",
    mailHref ? `<span class="chip" title="Email"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-width="2" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 0l8 7 8-7"/></svg> <a href="${mailHref}">${c.contacto.email}</a></span>` : "",
    waHref ? `<span class="chip" title="WhatsApp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-width="2" d="M20.52 3.48A11.94 11.94 0 0 0 12.07 0C5.45.04.09 5.4.13 12.02c.01 2.1.56 4.13 1.59 5.93L0 24l6.18-1.64a12 12 0 0 0 5.86 1.53h.05c6.62-.04 11.98-5.4 12.02-12.02a11.94 11.94 0 0 0-3.59-8.39z"/><path stroke-width="0" fill="currentColor" d="M12.09 21.33h-.05c-1.83 0-3.63-.49-5.2-1.42l-.37-.22-3.67.97.98-3.58-.24-.37a9.6 9.6 0 0 1-1.5-5.17C2 6.5 6.55 1.97 12.07 1.93h.04c5.49 0 9.99 4.46 10.03 9.96-.03 5.52-4.56 9.96-10.05 9.96z"/></svg> <a href="${waHref}" target="_blank" rel="noopener">${c.contacto.whatsapp}</a></span>` : ""
  ].filter(Boolean).join("");

  const idxAttr = typeof idx === "number" ? idx : clientes.indexOf(c);
  const nombre = c.nombre || "Sin nombre";
  const agente = c.agente || "Sin asignar";
  const fuente = c.fuente || "Sin fuente";
  const sector = c.sector || "Sin sector";
  const fecha = formatDateYMDtoDMY(c.fechaIngreso) || "Sin fecha";

  return `
    <article class="client-card" role="listitem">
      <header class="client-card__header">
        <div class="client-card__identity">
          <h3 class="client-card__title">${nombre}</h3>
          <p class="client-card__subtitle">Agente: ${agente}</p>
        </div>
        <div class="client-card__tags">
          <span class="${clasifClass(c.clasificacion)}">${clasifLabel(c.clasificacion)}</span>
          <span class="${etapaClass(c.etapa)}">${ventaEtapaLabel(c.etapa)}</span>
        </div>
      </header>
      <div class="client-card__details">
        <div class="client-card__field"><span class="client-card__label">Fuente</span><span>${fuente}</span></div>
        <div class="client-card__field"><span class="client-card__label">Sector</span><span>${sector}</span></div>
        <div class="client-card__field"><span class="client-card__label">Fecha ingreso</span><span>${fecha}</span></div>
      </div>
      <div class="client-card__contact">
        <span class="client-card__label">Contacto</span>
        <div class="contact">
          ${chips || '<span class="chip chip--empty">Sin datos de contacto</span>'}
        </div>
      </div>
      <footer class="client-card__footer">
        <button class="btn" type="button" data-action="edit-cliente" data-idx="${idxAttr}">Editar</button>
      </footer>
    </article>
  `;
}


function compare(a, b, key) {
  if (key === "fechaIngreso") {
    // ISO comparation
    return (a[key] || "").localeCompare(b[key] || "");
  }
  if (key === "etapa") {
    const av = VENTA_ORDEN[ventaEtapaLabel(a[key])] || 0;
    const bv = VENTA_ORDEN[ventaEtapaLabel(b[key])] || 0;
    return av - bv;
  }
  if (key === "clasificacion") {
    const CLASIF_ORDEN = { Inactivo: 1, Prospecto: 2, Cliente: 3 };
    const av = CLASIF_ORDEN[clasifLabel(a[key])] || 0;
    const bv = CLASIF_ORDEN[clasifLabel(b[key])] || 0;
    return av - bv;
  }
  var aVal = (a != null && a[key] != null) ? a[key] : "";
  var bVal = (b != null && b[key] != null) ? b[key] : "";
  return aVal.toString().localeCompare(bVal.toString(), "es", { sensitivity: "base" });
}

function applyFilters(data) {
  const q = state.search.trim().toLowerCase();
  const { fuente, sector, etapa, clasificacion } = state.filtros;
  return data.filter((c) => {
    const okQ = !q || (c.nombre || "").toLowerCase().includes(q);
    const okFuente = !fuente || c.fuente === fuente;
    const okSector = !sector || c.sector === sector;
    const okEtapa = !etapa || ventaEtapaLabel(c.etapa) === etapa;
    const okClasif = !clasificacion || clasifLabel(c.clasificacion) === clasificacion;
    return okQ && okFuente && okSector && okEtapa && okClasif;
  });
}

function render() {
  if (loadingClientes) {
    if (el.cards) {
      el.cards.innerHTML = '<div class="empty-state" role="status">Cargando clientes...</div>';
    }
    if (el.resumen) {
      el.resumen.textContent = 'Cargando clientes...';
    }
    return;
  }

  if (clientesError) {
    if (el.cards) {
      el.cards.innerHTML = '<div class="empty-state error" role="alert">No se pudieron cargar los clientes.<br><small>' + escapeHtml(clientesError) + '</small></div>';
    }
    if (el.resumen) {
      el.resumen.textContent = 'No se pudo cargar la lista de clientes.';
    }
    return;
  }

  const filtered = applyFilters(clientes);
  const { key, dir } = state.sort;
  const sorted = [...filtered].sort((a, b) => compare(a, b, key));
  if (dir === "desc") sorted.reverse();

  const pager = paginate(sorted, state.page, state.perPage);
  state.page = pager.p;

  if (el.cards) {
    if (pager.slice.length) {
      el.cards.innerHTML = pager.slice.map((item) => cardToHTML(item, clientes.indexOf(item))).join("");
    } else {
      el.cards.innerHTML = '<div class="empty-state" role="status">No hay clientes que coincidan con los filtros actuales.</div>';
    }
  }

  if (el.resumen) {
    if (!pager.total) {
      el.resumen.textContent = clientes.length ? "No hay clientes que coincidan con los filtros." : "Aún no hay clientes registrados.";
    } else {
      el.resumen.textContent = `Mostrando ${pager.start}-${pager.end} de ${pager.total} resultados (total ${clientes.length}).`;
    }
  }

  renderPagination(pager.p, pager.pages);

  if (el.sortKey && el.sortKey.value !== key) {
    el.sortKey.value = key;
  }
  if (el.sortDir) {
    el.sortDir.dataset.dir = dir;
    const label = dir === "asc" ? "Orden ascendente" : "Orden descendente";
    el.sortDir.setAttribute("aria-label", `Cambiar dirección de orden (${label})`);
    el.sortDir.title = `Cambiar dirección de orden (${label})`;
  }
  if (el.perPage) {
    const current = parseInt(el.perPage.value, 10);
    if (current !== state.perPage) el.perPage.value = String(state.perPage);
  }
}
function initFilters() {
  fillSelect(el.fuente, uniqueValues(clientes, "fuente"));
  fillSelect(el.sector, uniqueValues(clientes, "sector"));
  fillSelect(el.etapa, VENTA_ETAPAS);
  if (el.clasif) fillSelect(el.clasif, CLASIF_OPTS);
}

function attachEvents() {
  if (el.buscar) {
    el.buscar.addEventListener("input", () => {
      state.search = el.buscar.value;
      state.page = 1;
      render();
    });
  }
  function updateResumenFromFilters() {
    try {
      if (typeof window.refreshResumen === 'function') {
        window.refreshResumen({
          source: state.filtros.fuente || '',
          stage: state.filtros.etapa || '',
          classification: state.filtros.clasificacion || ''
        });
      }
    } catch (_) { }
  }
  if (el.fuente) el.fuente.addEventListener("change", () => { state.filtros.fuente = el.fuente.value; state.page = 1; render(); updateResumenFromFilters(); });
  if (el.sector) el.sector.addEventListener("change", () => { state.filtros.sector = el.sector.value; state.page = 1; render(); updateResumenFromFilters(); });
  if (el.etapa) el.etapa.addEventListener("change", () => { state.filtros.etapa = el.etapa.value; state.page = 1; render(); updateResumenFromFilters(); });
  if (el.clasif) el.clasif.addEventListener("change", () => { state.filtros.clasificacion = el.clasif.value; state.page = 1; render(); updateResumenFromFilters(); });

  if (el.sortKey) {
    el.sortKey.addEventListener("change", (e) => {
      const key = e.target.value;
      if (!key) return;
      if (state.sort.key !== key) {
        state.sort.key = key;
        state.sort.dir = key === "fechaIngreso" ? "desc" : "asc";
      }
      state.page = 1;
      render();
    });
  }
  if (el.sortDir) {
    el.sortDir.addEventListener("click", () => {
      state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
      state.page = 1;
      render();
    });
  }

  if (el.perPage) {
    el.perPage.addEventListener("change", (e) => {
      state.perPage = parseInt(e.target.value, 10) || 10;
      state.page = 1;
      render();
    });
  }

  if (el.pagination) {
    el.pagination.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-page]");
      if (!btn) return;
      const go = parseInt(btn.getAttribute("data-page"), 10);
      if (isNaN(go) || go === state.page) return;
      state.page = go;
      render();
    });
  }
}

// Init
initTabs();
initFilters();
attachEvents();
// Limpia ejemplos locales; luego cargamos desde API
try{ if(Array.isArray(clientes)) clientes.length = 0; }catch(_){ }
render();

// ===== Integración con backend Operbett (leads) =====
(function(){
  function mapLead(row){
    row = row || {};
    return {
      id: row.id || null,
      nombre: row.company || '',
      contacto: {
        telefono: row.phone || '',
        email: row.email || '',
        whatsapp: row.whatsapp || ''
      },
      fuente: row.lead_source || '',
      agente: row.agent || (DEFAULT_AGENT || ''),
      sector: row.industry || '',
      clasificacion: row.classification || 'Prospecto',
      etapa: row.stage || 'Contacto',
      fechaIngreso: (row.date_in || (row.created_at||'').slice(0,10) || '')
    };
  }

  async function loadClientesFromAPI(){
    try{
      loadingClientes = true;
      clientesError = null;
      render();

      const r = await fetch("api/leads_list.php?limit=200&order=desc", { credentials: "same-origin" });
      if(!r.ok){
        let bodyText = "";
        try { bodyText = await r.text(); } catch(_){ bodyText = ""; }
        const snippet = bodyText ? bodyText.slice(0, 180).replace(/\s+/g, " ").trim() : "sin detalle";
        clientesError = "HTTP " + r.status + " - " + snippet;
        return;
      }
      let j;
      try {
        j = await r.json();
      } catch(parseErr){
        clientesError = "Respuesta no es JSON valido";
        console.warn("leads_list parse", parseErr);
        return;
      }
      if(j && j.ok && Array.isArray(j.items)){
        clientes.length = 0;
        j.items.forEach(function(row){ clientes.push(mapLead(row)); });
        saveClientesToStorage();
        if (typeof initFilters === "function") initFilters();
      } else {
        clientesError = "La API no devolvio datos validos.";
        console.warn("leads_list payload", j);
      }
    }catch(e){
      console.warn("No se pudieron cargar leads desde API", e);
      clientesError = "Error de red: " + (e && e.message ? e.message : String(e));
    }finally{
      loadingClientes = false;
      render();
    }
  }

  async function submitAddForm(e){
    e.preventDefault();
    var nombreEl = document.getElementById("add-nombre");
    var fuenteEl = document.getElementById("add-fuente");
    var fechaEl  = document.getElementById("add-fecha");
    var sectorEl = document.getElementById("add-sector");
    var medioEl  = document.getElementById("mc-select");
    var mcEl     = document.getElementById("mc-input");

    const nombre = nombreEl && nombreEl.value ? nombreEl.value.trim() : "";
    const fuente = fuenteEl && fuenteEl.value ? fuenteEl.value.trim() : "";
    const fecha  = fechaEl  && fechaEl.value  ? fechaEl.value.trim()  : "";
    const agente = DEFAULT_AGENT;
    const sector = sectorEl && sectorEl.value ? sectorEl.value.trim() : "";
    const medio  = medioEl  && medioEl.value  ? medioEl.value          : "";
    const mcVal  = mcEl     && mcEl.value     ? mcEl.value.trim()      : "";

    let phone = "", whatsapp = "", email = "";
    if (medio === "whatsapp") whatsapp = mcVal;
    else if (medio === "mail") email = mcVal;
    else if (mcVal) phone = mcVal;

    if(!nombre){ alert("Ingresa el nombre del cliente/empresa"); return; }

    const payload = {
      company: nombre,
      lead_source: fuente || "Inbound",
      date_in: fecha,
      industry: sector,
      classification: "Prospecto",
      stage: "Contacto",
      phone,
      whatsapp,
      email
    };
    if (agente) {
      payload.agent = agente;
    }

    try{
      const r = await fetch("api/leads_create.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload)
      });
      const j = await r.json();
      if (!r.ok || !j.ok){
        if(r.status === 401) return alert("Sesion expirada. Inicia sesion de nuevo.");
        if(r.status === 422 && j.errors){
          const msg = Object.entries(j.errors).map(function(pair){ return pair[0] + ": " + pair[1]; }).join("\n");
          return alert("Revisa campos:\n" + msg);
        }
        console.error("leads_create error", j);
        return alert("No se pudo guardar.");
      }
      await loadClientesFromAPI();
      try{ if(typeof window.refreshResumen === "function") window.refreshResumen(); }catch(_){ }
      try{ document.querySelector('.tabs .tab[data-tab="registros"]').click(); }catch(_){ render(); }
      alert("Guardado");
    }catch(err){
      console.error(err);
      alert("Error de red");
    }
  }  // Hook de la forma "Añadir"
  (function bindAddForm(){
    const form = document.querySelector('#tab-anadir .add-form');
    if(form){ form.addEventListener('submit', submitAddForm); }
  })();

  // Carga inicial real desde BD
  loadClientesFromAPI();
})();

// --- Resumen en pestaña (para todos) ---
;(function(){
  var tab = document.getElementById('tab-resumen');
  if(!tab) return;
  // Si el markup no existe (por alguna razón), constrúyelo aquí
  if(!tab.querySelector('#r-chart1')){
    tab.innerHTML = [
      '<section class="filters" aria-label="Filtros de resumen">',
        '<div class="filter-row">',
          '<label class="filter-item">',
            '<span>Rango</span>',
            '<select id="r-days"><option value="7">7 días</option><option value="30" selected>30 días</option><option value="90">90 días</option></select>',
          '</label>',
        '</div>',
      '</section>',
      '<section class="cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:10px 0 16px;">',
        '<div class="kpi" style="background:#0f1b23;border-radius:12px;padding:12px"><div style="color:#a9c6d6;font-size:13px">Leads</div><div id="k-leads" style="font:600 24px system-ui;color:#e8f4ff">0</div></div>',
        '<div class="kpi" style="background:#0f1b23;border-radius:12px;padding:12px"><div style="color:#a9c6d6;font-size:13px">Prospectos</div><div id="k-pros" style="font:600 24px system-ui;color:#e8f4ff">0</div></div>',
        '<div class="kpi" style="background:#0f1b23;border-radius:12px;padding:12px"><div style="color:#a9c6d6;font-size:13px">Clientes</div><div id="k-cli" style="font:600 24px system-ui;color:#e8f4ff">0</div></div>',
        '<div class="kpi" style="background:#0f1b23;border-radius:12px;padding:12px"><div style="color:#a9c6d6;font-size:13px">Perdidos</div><div id="k-loss" style="font:600 24px system-ui;color:#e8f4ff">0</div></div>',
      '</section>',
      '<div class="row" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">',
        '<div><h3 style="color:#a9c6d6;margin:0 0 6px 6px;font-weight:500">Leads por día</h3><canvas id="r-chart1" width="600" height="260" style="background:#0a141a;border-radius:12px;padding:8px"></canvas></div>',
        '<div><h3 style="color:#a9c6d6;margin:0 0 6px 6px;font-weight:500">Fuentes</h3><canvas id="r-chart2" width="600" height="260" style="background:#0a141a;border-radius:12px;padding:8px"></canvas></div>',
      '</div>'
    ].join('');
  }
  var c1 = tab.querySelector('#r-chart1');
  var c2 = tab.querySelector('#r-chart2');
  var c3 = tab.querySelector('#r-chart3');
  var c4 = tab.querySelector('#r-chart4');
  var ctx1 = c1.getContext('2d');
  var ctx2 = c2.getContext('2d');
  var ctx3 = c3.getContext('2d');
  var ctx4 = c4.getContext('2d');
  var colors = ['#3aa2da','#59c1a8','#d4a72c','#cb6f6f','#7b6fd1','#6dbf5f'];

  // Animación básica
  var prevDaily = [], prevSource = [], prevStage = [], prevAgent = [];
  var lastDailyLabels = [], lastStagesLabels = [], lastAgentsLabels = [];
  function easeOutCubic(t){ return 1 - Math.pow(1 - t, 3); }
  function animate(ms, draw, done){
    var start=null; function step(ts){ if(start===null) start=ts; var t=(ts-start)/ms; if(t>1) t=1; draw(easeOutCubic(t)); if(t<1) requestAnimationFrame(step); else if(typeof done==='function') done(); }
    requestAnimationFrame(step);
  }
  function tweenArray(from,to,t){ var n=Math.max(from.length,to.length), out=new Array(n); for(var i=0;i<n;i++){ var a=+from[i]||0, b=+to[i]||0; out[i]=a+(b-a)*t; } return out; }

  // Escala retina + responsive
  function fitCanvas(canvas){
    try{ var dpr = window.devicePixelRatio || 1; var box = canvas.parentElement.getBoundingClientRect(); var w = Math.max(300, Math.floor(box.width)); var h = Math.max(220, Math.floor(box.height||260)); canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr); canvas.style.width = w+'px'; canvas.style.height = h+'px'; var ctx = canvas.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0); return {w:w,h:h,ctx:ctx}; }catch(_){ return {w:canvas.width, h:canvas.height, ctx:canvas.getContext('2d')}; }
  }
  function onResize(){ fitCanvas(c1); fitCanvas(c2); fitCanvas(c3); fitCanvas(c4); }
  try{ window.addEventListener('resize', onResize); onResize(); }catch(_){ }

  function drawBars(ctx, labels, data, opts){
    opts = opts||{}; var w=ctx.canvas.clientWidth||600, h=ctx.canvas.clientHeight||260; ctx.clearRect(0,0,w,h);
    var padL=40, padR=14, padT=18, padB=28, areaW=w-padL-padR, areaH=h-padT-padB;
    // Ejes
    ctx.strokeStyle='rgba(148,163,184,.2)'; ctx.lineWidth=1; ctx.beginPath();
    for(var i=0;i<=4;i++){ var y=padT+areaH*(i/4); ctx.moveTo(padL,y); ctx.lineTo(w-padR,y);} ctx.stroke();
    // Escala
    var max = Math.max(1, Math.max.apply(null, data.concat([1])));
    var bw = Math.max(6, areaW/Math.max(1,data.length) - 6);
    var grad = ctx.createLinearGradient(0,padT,0,h-padB); grad.addColorStop(0, opts.colorTop||'#60a5fa'); grad.addColorStop(1, opts.colorBottom||'#3aa2da');
    // Barras con bordes redondeados
    data.forEach(function(v,i){ var x = padL + i*(bw+6); var bh = areaH*(v/max); var y = h-padB-bh; var r=Math.min(8,bw/2,bh); ctx.fillStyle=grad; roundRect(ctx,x,y,bw,bh,r); ctx.fill(); });
    // Labels X espaciados
    ctx.fillStyle='#89a8b9'; ctx.font='11px system-ui';
    data.forEach(function(_,i){ if(i%Math.ceil(data.length/6)===0){ var t=(labels[i]||'').slice(5); ctx.fillText(t, padL + i*(bw+6), h-8); } });
  }
  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  function drawPie(ctx, parts){
    var w=ctx.canvas.clientWidth||600,h=ctx.canvas.clientHeight||260,r=Math.min(w,h)/2-24,cx=w/2, cy=h/2; var sum=parts.reduce(function(a,b){return a+b.v;},0)||1; var a0=-Math.PI/2; ctx.clearRect(0,0,w,h);
    parts.forEach(function(p,i){ var a1=a0+2*Math.PI*(p.v/sum); ctx.beginPath(); ctx.moveTo(cx,cy); ctx.fillStyle=colors[i%colors.length]; ctx.arc(cx,cy,r,a0,a1); ctx.closePath(); ctx.fill(); a0=a1; });
    // Donut
    ctx.globalCompositeOperation='destination-out'; ctx.beginPath(); ctx.arc(cx,cy,r*0.55,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over';
    ctx.font='12px system-ui'; ctx.fillStyle='#a9c6d6'; parts.slice(0,6).forEach(function(p,i){ ctx.fillText(p.k+': '+p.v, 12, 20+16*i); });
  }
  function drawHBar(ctx, labels, data){
    var w=ctx.canvas.clientWidth||600, h=ctx.canvas.clientHeight||260; ctx.clearRect(0,0,w,h);
    var padL=100,padR=18,padT=18,padB=18, areaW=w-padL-padR, areaH=h-padT-padB; var step = areaH/Math.max(1,data.length);
    var max = Math.max(1, Math.max.apply(null,data.concat([1])));
    ctx.fillStyle='#89a8b9'; ctx.font='12px system-ui';
    data.forEach(function(v,i){ var y=padT + i*step + 6; var bh = Math.max(12, step-10); var bw = areaW*(v/max); var x=padL; ctx.fillStyle='#89a8b9'; ctx.fillText(labels[i]||'', 10, y+bh-2); var grad = ctx.createLinearGradient(x,y,x+bw,y); grad.addColorStop(0,'#59c1a8'); grad.addColorStop(1,'#2aa38a'); ctx.fillStyle=grad; roundRect(ctx,x,y,bw,bh,6); ctx.fill(); ctx.fillStyle='#cfe7f2'; ctx.fillText(String(v), x+bw+6, y+bh-2); });
    // Axis line
    ctx.strokeStyle='rgba(148,163,184,.25)'; ctx.beginPath(); ctx.moveTo(padL,padT); ctx.lineTo(padL,h-padB); ctx.stroke();
  }

  async function fetchMetrics(filters){
    var days = (tab.querySelector('#r-days')||{}).value || 30;
    var url = new URL('api/leads_metrics.php', location.href); url.searchParams.set('days', days);
    if(filters){
      if(filters.source) url.searchParams.set('source', filters.source);
      if(filters.stage) url.searchParams.set('stage', filters.stage);
      if(filters.classification) url.searchParams.set('classification', filters.classification);
      if(filters.agent) url.searchParams.set('agent', filters.agent);
    }
    var r = await fetch(url.toString(), { credentials:'same-origin' });
    if(!r.ok) throw new Error('metrics');
    return r.json();
  }
  async function refresh(filters){
    try{
      var opts = filters ? Object.assign({}, filters) : {};
      if (!opts.agent && !IS_ADMIN_USER && DEFAULT_AGENT) { opts.agent = DEFAULT_AGENT; }
      var m = await fetchMetrics(opts);
      (tab.querySelector('#k-leads')||{}).textContent = (m.totals && m.totals.leads || 0).toLocaleString();
      (tab.querySelector('#k-pros')||{}).textContent = (m.totals && m.totals.prospectos || 0).toLocaleString();
      (tab.querySelector('#k-cli')||{}).textContent   = (m.totals && m.totals.clientes || 0).toLocaleString();
      (tab.querySelector('#k-loss')||{}).textContent  = (m.totals && m.totals.perdidos || 0).toLocaleString();
      var labels = (m.daily||[]).map(function(x){ return x.d; });
      var values = (m.daily||[]).map(function(x){ return parseInt(x.c||0,10); });
      lastDailyLabels = labels.slice();
      animate(700, function(t){ var cur = tweenArray(prevDaily, values, t); drawBars(ctx1, labels, cur, { colorTop:'#60a5fa', colorBottom:'#3aa2da' }); }, function(){ prevDaily = values.slice(); });

      var parts = (m.by_source||[]).map(function(x){ return {k: x.s, v: parseInt(x.c||0,10)}; });
      var srcTo = parts.map(function(p){ return p.v; });
      animate(700, function(t){ var cur = tweenArray(prevSource, srcTo, t); var p = parts.map(function(it,i){ return {k: it.k, v: cur[i]||0}; }); drawPie(ctx2, p); }, function(){ prevSource = srcTo.slice(); });

      // Extra barras: etapas y agentes
      var stages = (m.by_stage||[]).map(function(x){ return {k:x.s, v: parseInt(x.c||0,10)}; });
      var agentsRows = (m.by_agent||[]).map(function(x){
        var label = x.a || '';
        if (!label && DEFAULT_AGENT) { label = DEFAULT_AGENT; }
        return { a: label, c: parseInt(x.c||0,10) };
      });
      var agents = agentsRows.map(function(x){ return {k: x.a || '-', v: x.c}; });
      lastStagesLabels = stages.map(function(x){return x.k;});
      lastAgentsLabels = agents.map(function(x){return x.k;});
      var stTo = stages.map(function(x){return x.v;});
      var agTo = agents.map(function(x){return x.v;});
      animate(700, function(t){ var cur=tweenArray(prevStage, stTo, t); drawHBar(ctx3, lastStagesLabels, cur); }, function(){ prevStage = stTo.slice(); });
      animate(700, function(t){ var cur=tweenArray(prevAgent, agTo, t); drawHBar(ctx4, lastAgentsLabels, cur); }, function(){ prevAgent = agTo.slice(); });

      // Tablas auxiliares
      function fillTable(id, rows, key, val){
        var tbody = tab.querySelector(id+' tbody'); if(!tbody) return;
        if(!rows || !rows.length){ tbody.innerHTML = '<tr><td colspan="2" style="color:#a9c6d6;padding:10px">Sin datos</td></tr>'; return; }
        tbody.innerHTML = rows.map(function(r){ var k=r[key]||'-'; var v=parseInt(r[val]||0,10); return '<tr><td>'+k+'</td><td>'+v.toLocaleString()+'</td></tr>'; }).join('');
      }
      fillTable('#r-top-sources', m.by_source||[], 's', 'c');
      fillTable('#r-by-stage',   m.by_stage||[],  's', 'c');
      fillTable('#r-by-agent',   agentsRows,      'a', 'c');
    }catch(e){ console.warn('metrics resumen', e); }
  }

  if(tab.querySelector('#r-days')) tab.querySelector('#r-days').addEventListener('change', function(){ refresh(); });
  window.refreshResumen = refresh;
  // Vincular enlace lateral "Resumen" a la pestaña
  try{
    var navResumen = Array.prototype.slice.call(document.querySelectorAll('.sidebar .nav-link')).find(function(a){ return /Resumen/i.test((a.textContent||'')); });
    if(navResumen){ navResumen.addEventListener('click', function(e){
      e.preventDefault();
      // Asegura el cambio de pestaña incluso si no hay handlers
      var tabsBar = document.querySelector('.tabs');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.tabs .tab'));
      btns.forEach(function(b){ b.classList.toggle('is-active', b.dataset.tab==='resumen'); });
      var pReg = document.getElementById('tab-registros');
      var pAdd = document.getElementById('tab-anadir');
      var pRes = document.getElementById('tab-resumen');
      if(pReg) pReg.hidden = true; if(pAdd) pAdd.hidden = true; if(pRes) pRes.hidden = false;
      try{ if(tabsBar) tabsBar.scrollIntoView({behavior:'smooth', block:'start'}); }catch(_){ }
      try{ refresh(); }catch(_){ }
    }); }
    var tabBtn = document.querySelector('.tabs .tab[data-tab="resumen"]');
    if(tabBtn){ tabBtn.addEventListener('click', function(){ try{ refresh(); }catch(_){} }); }
  }catch(_){ }
  // Primer render en background (por si el usuario abre luego la pestaña)
  try{ refresh(); }catch(_){ }
})();

// ===== Logout robusto =====
(function(){
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest && e.target.closest('a.nav-logout');
    if(!a) return;
    e.preventDefault();
    try{
      sessionStorage.removeItem('operbett.user');
    }catch(_){}
    try{
      localStorage.removeItem('operbett.user');
    }catch(_){}
    try { window.location.href = 'logout.php'; }
    catch(_){ window.location.assign('logout.php'); }
  });
})();

// Edición inline de clientes
(function(){
  function qs(sel, root){ return (root||document).querySelector(sel); }
  function el(tag, attrs, html){ attrs = attrs||{}; var e = document.createElement(tag); Object.keys(attrs).forEach(function(k){ if(k==='class') e.className=attrs[k]; else if(k==='hidden') e.hidden=!!attrs[k]; else e.setAttribute(k, attrs[k]); }); if(html!=null) e.innerHTML = html; return e; }
  function optionsHTML(values, current){ return values.map(function(v){ var sel = (String(v) === String(current)) ? ' selected' : ''; return '<option value="'+v+'"'+sel+'>'+v+'</option>'; }).join(''); }
  function formHTML(c, idx){ c = c||{}; c.contacto = c.contacto||{}; return [
    '<form class="add-form" id="cli-edit-form" data-idx="', idx ,'" onsubmit="return false" aria-label="Editar cliente">',
      '<div class="form-grid">',
        '<label class="col-span-2"><span>Nombre</span><input id="ce-nombre" type="text" value="', (c.nombre||'').replace(/"/g,'&quot;') ,'" required /></label>',
        '<label><span>Teléfono</span><input id="ce-telefono" type="text" value="', (c.contacto.telefono||'').replace(/"/g,'&quot;') ,'" /></label>',
        '<label><span>Email</span><input id="ce-email" type="email" value="', (c.contacto.email||'').replace(/"/g,'&quot;') ,'" /></label>',
        '<label><span>WhatsApp</span><input id="ce-whatsapp" type="text" value="', (c.contacto.whatsapp||'').replace(/"/g,'&quot;') ,'" /></label>',
        '<label><span>Fuente</span><input id="ce-fuente" type="text" value="', (c.fuente||'').replace(/"/g,'&quot;') ,'" /></label>',
        '<label><span>Agente</span><input id="ce-agente" type="text" value="', (((c.agente||'').trim()) || (DEFAULT_AGENT||'')).replace(/"/g,'&quot;') ,'" /></label>',
        '<label><span>Sector</span><input id="ce-sector" type="text" value="', (c.sector||'').replace(/"/g,'&quot;') ,'" /></label>',
        '<label><span>Clasificación</span><select id="ce-clasif">', optionsHTML(CLASIF_OPTS, clasifLabel(c.clasificacion)) ,'</select></label>',
        '<label><span>Etapa</span><select id="ce-etapa">', optionsHTML(VENTA_ETAPAS, ventaEtapaLabel(c.etapa)) ,'</select></label>',
        '<label><span>Fecha de ingreso</span><input id="ce-fecha" type="date" value="', (c.fechaIngreso||'') ,'" /></label>',
      '</div>',
      '<div class="form-actions">',
        '<button type="button" class="btn" data-action="cancel">Cancelar</button>',
        '<button type="submit" class="btn primary" data-action="save">Guardar</button>',
      '</div>',
    '</form>'
  ].join(''); }

  function ensureUI(){
    var panel = qs('#tab-registros'); if(!panel) return;
    var filters = qs('section.filters', panel) || panel.firstElementChild;
    var wrap = qs('#cli-edit-wrap', panel);
    if(!wrap){ wrap = el('div', { id: 'cli-edit-wrap', hidden: true }); panel.insertBefore(wrap, filters || panel.firstChild); }
    var list = qs('#lista-clientes', panel);
    if(list && !list._editBound){ list._editBound = true; list.addEventListener('click', function(e){ var btn = e.target.closest('[data-action="edit-cliente"]'); if(!btn) return; var idx = parseInt(btn.getAttribute('data-idx'), 10); if(isNaN(idx) || idx<0 || idx>=clientes.length) return; wrap.innerHTML = formHTML(clientes[idx], idx); wrap.hidden = false; }); }
    wrap.addEventListener('click', function(e){ var cancel = e.target.closest('[data-action="cancel"]'); if(cancel){ wrap.hidden = true; wrap.innerHTML = ''; }});
    wrap.addEventListener('submit', async function(e){ var form = e.target.closest('#cli-edit-form'); if(!form) return; e.preventDefault(); var idx = parseInt(form.getAttribute('data-idx'), 10); if(isNaN(idx) || idx<0 || idx>=clientes.length) return; var c = clientes[idx] || {}; c.contacto = c.contacto || {}; c.nombre = (form.querySelector('#ce-nombre')||{}).value || c.nombre; c.contacto.telefono = (form.querySelector('#ce-telefono')||{}).value || ''; c.contacto.email = (form.querySelector('#ce-email')||{}).value || ''; c.contacto.whatsapp = (form.querySelector('#ce-whatsapp')||{}).value || ''; c.fuente = (form.querySelector('#ce-fuente')||{}).value || ''; c.agente = (form.querySelector('#ce-agente')||{}).value || ''; c.sector = (form.querySelector('#ce-sector')||{}).value || ''; c.clasificacion = (form.querySelector('#ce-clasif')||{}).value || c.clasificacion; c.etapa = (form.querySelector('#ce-etapa')||{}).value || c.etapa; c.fechaIngreso = (form.querySelector('#ce-fecha')||{}).value || c.fechaIngreso; clientes[idx] = c; saveClientesToStorage(); try{ if (c.id){ var payload = { id: c.id, company: c.nombre, phone: c.contacto.telefono, email: c.contacto.email, whatsapp: c.contacto.whatsapp, lead_source: c.fuente, agent: c.agente, industry: c.sector, classification: c.clasificacion, stage: c.etapa, date_in: c.fechaIngreso }; var r = await fetch('api/leads_update.php', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', body: JSON.stringify(payload) }); var j = await r.json().catch(function(){ return {}; }); if(!r.ok || !j.ok){ console.warn('No se pudo actualizar en DB', j); } } }catch(err){ console.warn('Error al actualizar en DB', err); } wrap.hidden = true; wrap.innerHTML = ''; render(); try{ if(typeof window.refreshResumen === 'function') window.refreshResumen(); }catch(_){ } });
  }

  try{ ensureUI(); }catch(_){ }
})();


// --- Historial de interacciones (timeline de llamadas, reuniones y correos) ---
;(function(){
  function el(tag, attrs, html){
    attrs = attrs || {};
    var e = document.createElement(tag);
    Object.keys(attrs).forEach(function(k){
      if(k === 'class') e.className = attrs[k];
      else if(k === 'dataset'){
        Object.keys(attrs[k]||{}).forEach(function(d){ e.dataset[d] = attrs[k][d]; });
      } else if (k === 'hidden'){
        e.hidden = !!attrs[k];
      } else {
        e.setAttribute(k, attrs[k]);
      }
    });
    if(html != null) e.innerHTML = html;
    return e;
  }

  var container = document.querySelector('.app-shell .container');
  var tabs = document.querySelector('.tabs');
  if(!container) return;

  // Construye la vista de historial y la agrega al contenedor principal
  var view = el('section', { id: 'view-historial', hidden: true });
  view.innerHTML = [
    '<h2 style="margin:0 0 10px 0; font-size:18px;">Historial de interacciones</h2>',
    '<section class="filters" aria-label="Filtros de historial">',
      '<div class="filter-row" style="grid-template-columns: repeat(4, minmax(0, 1fr));">',
        '<label class="filter-item">',
          '<span>Buscar</span>',
          '<input id="h-buscar" type="search" placeholder="Cliente o asunto" />',
        '</label>',
        '<label class="filter-item">',
          '<span>Tipo</span>',
          '<select id="h-tipo">',
            '<option value="">Todos</option>',
            '<option value="llamada">Llamadas</option>',
            '<option value="reunion">Reuniones</option>',
            '<option value="correo">Correos</option>',
          '</select>',
        '</label>',
        '<label class="filter-item">',
          '<span>Desde</span>',
          '<input id="h-desde" type="date" lang="es-ES" />',
        '</label>',
        '<label class="filter-item">',
          '<span>Hasta</span>',
          '<input id="h-hasta" type="date" lang="es-ES" />',
        '</label>',
      '</div>',
    '</section>',
    '<section class="table-wrap" aria-label="Historial de interacciones">',
      '<table id="tabla-historial">',
        '<thead>',
          '<tr><th>Tipo</th><th>Cliente</th><th>Detalle</th><th>Estado</th><th>Fecha y hora</th><th>Acciones</th></tr>',
        '</thead>',
        '<tbody></tbody>',
      '</table>',
    '</section>',
    '<footer class="footer"><div id="h-resumen"></div></footer>'
  ].join('');
  container.appendChild(view);

  var interacciones = [];
  async function fetchInteracciones(){
    try{
      var url = new URL('api/activities_list.php', location.href);
      var d1 = (hDesde && hDesde.value) ? hDesde.value : '';
      var d2 = (hHasta && hHasta.value) ? hHasta.value : '';
      var tipo = (hTipo && hTipo.value) ? hTipo.value : '';
      if(d1) url.searchParams.set('from', d1);
      if(d2) url.searchParams.set('to', d2);
      if(tipo) url.searchParams.set('type', tipo);
      var r = await fetch(url.toString(), { credentials:'same-origin' });
      var j = await r.json().catch(function(){ return {}; });
      if(r.ok && j && j.ok && Array.isArray(j.items)){
        interacciones = j.items.map(function(row){
          var dt = (row.activity_date||'').replace('T',' ');
          var ymd = dt.slice(0,10), hm = dt.slice(11,16);
          var status = (row.status || '').toLowerCase();
          if(status !== 'realizado' && status !== 'no_realizado' && status !== 'en_proceso'){ status = 'en_proceso'; }
          return { id: row.id, tipo: row.activity_type, cliente: row.lead_company || '', asunto: row.notes || '', fecha: ymd, hora: hm, status: status };
        });
      } else { interacciones = []; }
    }catch(e){ console.warn('No se pudieron cargar actividades', e); interacciones = []; }
  }

  var hBuscar = view.querySelector('#h-buscar');
  var hTipo = view.querySelector('#h-tipo');
  var hDesde = view.querySelector('#h-desde');
  var hHasta = view.querySelector('#h-hasta');
  var hBody = view.querySelector('#tabla-historial tbody');
  var hResumen = view.querySelector('#h-resumen');

  function icon(tipo){
    if(tipo === 'llamada') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-width="2" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.12.89.31 1.76.57 2.6a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.48-1.05a2 2 0 0 1 2.11-.45c.84.26 1.71.45 2.6.57A2 2 0 0 1 22 16.92z"/></svg>';
    if(tipo === 'correo') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-width="2" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 0l8 7 8-7"/></svg>';
    if(tipo === 'reunion') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="1" y="5" width="16" height="14" rx="2" ry="2"/><path stroke-width="2" d="M23 7l-7 5 7 5z"/></svg>';
    return '';
  }

  function statusMeta(status){
    var key = (status || '').toLowerCase();
    var map = {
      realizado: { label: 'Realizado', bg: '#198754', color: '#ffffff' },
      'no_realizado': { label: 'No realizado', bg: '#dc3545', color: '#ffffff' },
      'en_proceso': { label: 'En proceso', bg: '#fd7e14', color: '#1b1b1b' }
    };
    return map[key] || map['en_proceso'];
  }

  function statusBadge(status){
    var meta = statusMeta(status);
    return '<span class="status-badge" style="display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:600;background:' + meta.bg + ';color:' + meta.color + ';">' + meta.label + '</span>';
  }

  function parseDT(it){
    return (it.fecha || '') + ' ' + (it.hora || '00:00');
  }

  function matchFilter(it){
    var q = (hBuscar.value || '').trim().toLowerCase();
    var tipoV = hTipo.value;
    var dDesde = hDesde.value;
    var dHasta = hHasta.value;
    var statusLabel = statusMeta(it.status).label.toLowerCase();
    var okQ = !q || (it.cliente || '').toLowerCase().includes(q) || (it.asunto || '').toLowerCase().includes(q) || statusLabel.includes(q);
    var okTipo = !tipoV || it.tipo === tipoV;
    var okFecha = true;
    if(dDesde) okFecha = okFecha && (it.fecha >= dDesde);
    if(dHasta) okFecha = okFecha && (it.fecha <= dHasta);
    return okQ && okTipo && okFecha;
  }

  function fmtDate(ymd, hm){
    if(!ymd) return '';
    var p = ymd.split('-');
    if(p.length !== 3) return ymd + (hm? (' ' + hm) : '');
    return p[2] + '/' + p[1] + '/' + p[0] + (hm? (' ' + hm) : '');
  }

  function rowHTML(it){
    var meta = (it.tipo === 'llamada' && it.duracionMin) ? (' · ' + it.duracionMin + ' min') :
               (it.tipo === 'reunion' && it.ubicacion) ? (' · ' + it.ubicacion) : '';
    var tipoLabel = it.tipo ? (it.tipo.charAt(0).toUpperCase() + it.tipo.slice(1)) : '';
    return [
      '<tr>',
        '<td data-label="Tipo"><div class="contact"><span class="chip">', icon(it.tipo), ' ', tipoLabel, '</span></div></td>',
        '<td data-label="Cliente">', (it.cliente||''), '</td>',
        '<td data-label="Detalle">', (it.asunto||''), meta, '</td>',
        '<td data-label="Estado">', statusBadge(it.status), '</td>',
        '<td data-label="Fecha y hora">', fmtDate(it.fecha, it.hora), '</td>',
        '<td data-label="Acciones">',
          '<div class="actions" style="display:flex; gap:6px; flex-wrap:wrap">',
            '<button class="btn" type="button" data-action="status-interaccion" data-id="', (it.id||''),'">Cambiar estatus</button>',
            '<button class="btn" type="button" data-action="edit-interaccion" data-id="', (it.id||''),'">Editar</button>',
            '<button class="btn" type="button" data-action="del-interaccion" data-id="', (it.id||''),'">Eliminar</button>',
          '</div>',
        '</td>',
      '</tr>'
    ].join('');
  }

  var statusMenu = null;
  var statusMenuForId = null;

  function closeStatusMenu(){
    if(statusMenu){
      try{ statusMenu.remove(); }catch(_){}
      statusMenu = null;
      statusMenuForId = null;
      document.removeEventListener('click', handleOutsideStatusClick, true);
      window.removeEventListener('resize', closeStatusMenu);
      window.removeEventListener('scroll', closeStatusMenu, true);
    }
  }

  function handleOutsideStatusClick(ev){
    if(!statusMenu) return;
    if(statusMenu.contains(ev.target)) return;
    closeStatusMenu();
  }

  function openStatusMenu(btn, item){
    closeStatusMenu();
    statusMenuForId = item.id;
    statusMenu = document.createElement('div');
    statusMenu.className = 'status-menu-popup';
    statusMenu.style.position = 'absolute';
    statusMenu.style.minWidth = '180px';
    statusMenu.style.padding = '8px';
    statusMenu.style.borderRadius = '8px';
    statusMenu.style.background = '#1f2430';
    statusMenu.style.boxShadow = '0 8px 20px rgba(0,0,0,0.25)';
    statusMenu.style.border = '1px solid rgba(255,255,255,0.1)';
    statusMenu.style.zIndex = '2000';
    statusMenu.setAttribute('role','menu');
    statusMenu.setAttribute('aria-label','Cambiar estatus');

    ['realizado','en_proceso','no_realizado'].forEach(function(key){
      var meta = statusMeta(key);
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = meta.label;
      button.dataset.statusValue = key;
      button.style.display = 'block';
      button.style.width = '100%';
      button.style.margin = '4px 0';
      button.style.padding = '6px 10px';
      button.style.borderRadius = '6px';
      button.style.border = '1px solid transparent';
      button.style.background = (item.status === key) ? meta.bg : 'transparent';
      button.style.color = (item.status === key) ? meta.color : '#f0f0f0';
      button.style.cursor = 'pointer';
      button.style.textAlign = 'left';
      button.style.fontSize = '13px';
      button.dataset.action = 'status-option';
      statusMenu.appendChild(button);
    });

    document.body.appendChild(statusMenu);
    var rect = btn.getBoundingClientRect();
    statusMenu.style.left = Math.max(12, rect.left + window.pageXOffset) + 'px';
    statusMenu.style.top = (rect.bottom + window.pageYOffset + 6) + 'px';

    statusMenu.addEventListener('click', async function(ev){
      var opt = ev.target.closest('[data-action=\"status-option\"]');
      if(!opt) return;
      ev.preventDefault();
      var newStatus = opt.dataset.statusValue;
      var targetId = statusMenuForId;
      closeStatusMenu();
      if(!targetId) return;
      try{
        await window.Historial.setStatus(targetId, newStatus);
      }catch(err){
        console.warn('No se pudo actualizar estatus', err);
      }
    });

    document.addEventListener('click', handleOutsideStatusClick, true);
    window.addEventListener('resize', closeStatusMenu);
    window.addEventListener('scroll', closeStatusMenu, true);
  }

  async function renderHistorial(){
    closeStatusMenu();
    if(!interacciones || !interacciones.length){ await fetchInteracciones(); }
    var items = interacciones.filter(matchFilter).sort(function(a,b){
      var A = parseDT(a); var B = parseDT(b);
      return A.localeCompare(B);
    }).reverse();
    hBody.innerHTML = items.map(rowHTML).join('');
    hResumen.textContent = 'Mostrando ' + items.length + ' de ' + interacciones.length + ' interacciones';
  }

  [hBuscar].forEach(function(inp){ if(!inp) return; inp.addEventListener('input', function(){ renderHistorial(); }); });
  [hTipo, hDesde, hHasta].forEach(function(sel){ if(!sel) return; sel.addEventListener('change', async function(){ await fetchInteracciones(); renderHistorial(); }); });

  // Enlaces de navegación izquierda
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.sidebar .nav-link'));
  var navClientes = navLinks.find(function(a){ return /Clientes/i.test((a.textContent||'')); });
  var navHistorial = navLinks.find(function(a){ return /Historial/i.test((a.textContent||'')); });

  function setActiveNav(active){
    navLinks.forEach(function(a){ a.classList.toggle('is-active', a === active); });
  }
  function showHistorial(e){
    if(e) e.preventDefault();
    Array.prototype.slice.call(container.children).forEach(function(ch){
      if (ch === view) return;
      try { ch.dataset.prevHidden = ch.hidden ? '1' : '0'; } catch {}
      ch.hidden = true;
    });
    view.hidden = false;
    if(tabs){ tabs.hidden = true; try{ tabs.style.setProperty('display','none','important'); }catch(_){} }
    setActiveNav(navHistorial);
    try{ container.classList.add('is-historial'); }catch(_){}
    fetchInteracciones().then(function(){ renderHistorial(); });
  }
  function showClientes(e){
    if(e) e.preventDefault();
    var wasHist = (view.hidden === false);
    view.hidden = true;
    if(tabs){ tabs.hidden = false; try{ tabs.style.removeProperty('display'); }catch(_){} }
    if(wasHist) Array.prototype.slice.call(container.children).forEach(function(ch){
      if (ch === view) return;
      var hadPrev = (ch.dataset && (typeof ch.dataset.prevHidden !== 'undefined')); var wasHidden = hadPrev && ch.dataset.prevHidden === '1'; try { if (ch.dataset) delete ch.dataset.prevHidden; } catch {} if(hadPrev) ch.hidden = wasHidden;
    });
    setActiveNav(navClientes);
    try{ container.classList.remove('is-historial'); }catch(_){}
  }
  if(navHistorial) navHistorial.addEventListener('click', showHistorial);
  if(navClientes) navClientes.addEventListener('click', showClientes);

  // API para agregar/editar interacciones (DB)
  window.Historial = {
    add: async function(it){
      try{
        var payload = {
          lead_id: it.lead_id || undefined,
          lead_name: it.cliente || undefined,
          activity_type: it.tipo || 'llamada',
          notes: it.asunto || '',
          activity_date: (it.fecha||'') + ' ' + (it.hora||'00:00'),
          status: (it.status || 'en_proceso')
        };
        var r = await fetch('api/activities_create.php', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', body: JSON.stringify(payload) });
        var j = await r.json().catch(function(){ return {}; });
        if(!r.ok || !j.ok){ console.warn('No se pudo crear actividad', j); return null; }
        await fetchInteracciones(); renderHistorial(); return j.id || null;
      }catch(err){ console.warn('err add act', err); return null; }
    },
    update: async function(id, patch){
      try{
        var payload = Object.assign({ id: id }, patch||{});
        var r = await fetch('api/activities_update.php', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', body: JSON.stringify(payload) });
        var j = await r.json().catch(function(){ return {}; });
        if(!r.ok || !j.ok){ console.warn('No se pudo actualizar actividad', j); return false; }
        await fetchInteracciones(); renderHistorial(); return true;
      }catch(err){ console.warn('err upd act', err); return false; }
    },
    setStatus: async function(id, status){
      var value = (status || '').toLowerCase();
      if(value !== 'realizado' && value !== 'no_realizado' && value !== 'en_proceso'){ value = 'en_proceso'; }
      var entry = window.Historial.get(id);
      var prevStatus = entry ? entry.status : null;
      if(entry && prevStatus !== value){
        entry.status = value;
        renderHistorial();
      }
      var ok = await window.Historial.update(id, { status: value });
      if(!ok && entry){
        entry.status = prevStatus;
        renderHistorial();
      }
      return ok;
    },
    delete: async function(id){
      try{
        var r = await fetch('api/activities_delete.php', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', body: JSON.stringify({ id: id }) });
        var j = await r.json().catch(function(){ return {}; });
        if(!r.ok || !j.ok){ console.warn('No se pudo eliminar actividad', j); return false; }
        await fetchInteracciones(); renderHistorial(); return true;
      }catch(err){ console.warn('err del act', err); return false; }
    },
    get: function(id){ id = parseInt(id,10); return interacciones.find(function(x){ return (x.id||0) === id; }); },
    list: function(){ return interacciones.slice(); }
  };

  // Acciones en la tabla (eliminar rápido)
  hBody.addEventListener('click', async function(e){
    var btnStatus = e.target.closest('[data-action="status-interaccion"]');
    if(btnStatus){
      var sId = parseInt(btnStatus.getAttribute('data-id'), 10);
      if(!sId || isNaN(sId)) return;
      var item = window.Historial.get(sId);
      if(!item) return;
      e.preventDefault();
      openStatusMenu(btnStatus, item);
      return;
    }
    var btnDel = e.target.closest('[data-action="del-interaccion"]');
    if(btnDel){
      var id = parseInt(btnDel.getAttribute('data-id'), 10);
      if(!id || isNaN(id)) return;
      if(!confirm('¿Eliminar actividad #' + id + '?')) return;
      try{ await window.Historial.delete(id); }catch(_){ }
    }
  });
})();






































