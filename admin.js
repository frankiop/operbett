
function getCookie(name){
  const m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/[$()*+./?[\\\]^{|}-]/g, '\\$&') + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : null;
}


// --- Operbett cookie token shim ---
try{
  var __ob_cookie_token = getCookie('operbett_token');
  if(!sessionStorage.getItem('operbett.token') && !localStorage.getItem('operbett.token') && __ob_cookie_token){
    sessionStorage.setItem('operbett.token', __ob_cookie_token);
  }
  var __ob_cookie_user = getCookie('operbett_user');
  if(__ob_cookie_user && (!sessionStorage.getItem('operbett.user') && !localStorage.getItem('operbett.user'))){
    sessionStorage.setItem('operbett.user', __ob_cookie_user);
  }
}catch(e){};

// ==== Robust helpers & polyfills ====



if (!(window.crypto && crypto.randomUUID)) {



  window.crypto = window.crypto || {};



  crypto.randomUUID = function () {



    const s4 = () => Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);



    return s4()+s4()+"-"+s4()+"-"+s4()+"-"+s4()+"-"+s4()+s4()+s4();



  };



}



const __hasChart = typeof window.Chart !== 'undefined';



let currentUser = { role: 'admin' };



let crmInitDone = false;



let crmActivePane = 'crm-pane-admin';



let crmRangeDays = 30;



let crmChartVolume, crmChartStages;







// admin.js ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Operbett Panel (demo + UI + charts)



const $ = (s, ctx=document)=>ctx.querySelector(s);



const $$ = (s, ctx=document)=>Array.from(ctx.querySelectorAll(s));











// ===== Theme handling =====



function applyTheme(t){



  const theme = (t==='light' ? 'light' : 'dark');



  document.documentElement.setAttribute('data-theme', theme);



  const sel = document.getElementById('selTheme');



  if(sel) sel.value = theme;



  localStorage.setItem('ob.theme', theme);



}



// on load



(function initTheme(){



  const saved = localStorage.getItem('ob.theme') || 'light';



  applyTheme(saved);



  const sel = document.getElementById('selTheme');



  if(sel){



    sel.value = saved;



    sel.addEventListener('change', (e)=> applyTheme(e.target.value));



  }







// === Lock agent status to 'activo' and hide 'inactivo' option



(function lockAgentStatus(){



  const sel = document.getElementById('ag_status');



  if(sel){



    const optInac = Array.from(sel.options).find(o=>o.value==='inactivo');



    if(optInac){ optInac.disabled = true; optInac.hidden = true; }



    sel.value = 'activo';



  }



})();



})();











// ===== SesiÃƒÆ’Ã‚Â³n mÃƒÆ’Ã‚Â­nima =====



(function guard(){



  const token = sessionStorage.getItem('operbett.token') || localStorage.getItem('operbett.token') || getCookie('operbett_token');



  if(!token){



    location.replace('index.php');



    return;



  }



  try{



    const rawUser = sessionStorage.getItem('operbett.user') || localStorage.getItem('operbett.user') || '{}';



    const user = JSON.parse(rawUser);



    currentUser = user || {};



    const roleValue = String(currentUser.role || 'admin').toLowerCase();



    currentUser.role = roleValue;



    const bodyEl = document.body;



    if(bodyEl){



      bodyEl.setAttribute('data-role', roleValue);



      bodyEl.dataset.role = roleValue;



    }



    $('#who').textContent = currentUser.email || 'Conectado';



  }catch{



    currentUser = { role: 'admin' };



    const bodyEl = document.body;



    if(bodyEl){



      bodyEl.setAttribute('data-role', 'admin');



      bodyEl.dataset.role = 'admin';



    }



    $('#who').textContent = 'Conectado';



  }



  if(typeof renderAgents === 'function'){



    try{ renderAgents(); }catch(e){}



  }



})();







function userRole(){



  return (currentUser && currentUser.role) ? String(currentUser.role).toLowerCase() : '';



}



function isAdminRole(){



  return userRole() === 'admin';



}



function isSalesRole(){



  return userRole() === 'ventas';



}



function applyRolePermissions(){



  const role = userRole();



  if(document.body){



    document.body.setAttribute('data-role-active', role);



  }



  if(role === 'ventas'){



    ['[data-target="view-roles"]','[data-target="view-agents"]','[data-target="view-history"]'].forEach(sel => {



      document.querySelectorAll(sel).forEach(el => el.remove());



    });



    ['#view-roles','#view-agents','#view-history','#btnNewAdmin','#btnNewManager','#btnNewAgent','#btnExport'].forEach(sel => {



      document.querySelectorAll(sel).forEach(el => {



        el.style.display = 'none';



        el.setAttribute('aria-hidden','true');



        if('disabled' in el){



          try{ el.disabled = true; }catch(_){}



        }



      });



    });



  }



}



applyRolePermissions();







function canDeleteAgents(){



  const email = (currentUser && currentUser.email) ? String(currentUser.email).toLowerCase() : '';



  return isAdminRole() || email === 'admin@operbett.com';



}







// ===== Sidebar responsive toggle =====



const sidebarToggle = document.getElementById('btnSidebarToggle');



const sidebarBackdrop = document.getElementById('sidebarBackdrop');



const sidebar = document.querySelector('.sidebar');



const sidebarMq = window.matchMedia ? window.matchMedia('(max-width: 1024px)') : null;



let sidebarWasMobile = null;



function setSidebarOpen(open){



  const isOpen = !!open;



  document.body.classList.toggle('sidebar-open', isOpen);



  if(sidebarToggle){



    sidebarToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');



    sidebarToggle.setAttribute('aria-label', isOpen ? 'Ocultar menu' : 'Mostrar menu');



  }



  if(sidebarBackdrop){



    const showBackdrop = isOpen && document.body.classList.contains('sidebar-mobile');



    if(showBackdrop){ sidebarBackdrop.removeAttribute('hidden'); }



    else{ sidebarBackdrop.setAttribute('hidden',''); }



  }



}



function syncSidebarMode(){



  const mobile = !!(sidebarMq && sidebarMq.matches);



  document.body.classList.toggle('sidebar-mobile', mobile);



  if(mobile){



    setSidebarOpen(false);



  }else if(sidebarWasMobile !== false){



    setSidebarOpen(true);



  }



  sidebarWasMobile = mobile;



}




sidebarToggle?.addEventListener('click', ()=>{



  setSidebarOpen(!document.body.classList.contains('sidebar-open'));



});




sidebarBackdrop?.addEventListener('click', ()=> setSidebarOpen(false));



document.addEventListener('keydown', (ev)=>{



  if(ev.key === 'Escape' && document.body.classList.contains('sidebar-mobile') && document.body.classList.contains('sidebar-open')){



    setSidebarOpen(false);



  }



});



if(sidebarMq){



  if(sidebarMq.addEventListener){ sidebarMq.addEventListener('change', syncSidebarMode); }



  else if(sidebarMq.addListener){ sidebarMq.addListener(syncSidebarMode); }



}



syncSidebarMode();







let sidebarMiniButtons = [];



function updateMiniNav(target){



  if(!sidebarMiniButtons.length) return;



  sidebarMiniButtons.forEach(btn => {



    const match = btn.getAttribute('data-target') === target;



    btn.classList.toggle('active', match);



    btn.setAttribute('aria-current', match ? 'page' : 'false');



  });



}



const sidebarMini = document.getElementById('sidebarMini');



if(sidebarMini){



  document.body.classList.add('has-mini-sidebar');



  sidebarMiniButtons = Array.from(sidebarMini.querySelectorAll('.mini-item'));



  sidebarMiniButtons.forEach(btn => {



    btn.addEventListener('click', () => {



      const target = btn.getAttribute('data-target');



      if(!target) return;



      if(document.body.classList.contains('sidebar-mobile')) setSidebarOpen(false);



      location.hash = target;



      showView(target);



    });



    btn.addEventListener('mouseenter', () => sidebarMini.setAttribute('data-hover', btn.getAttribute('aria-label') || ''));



    btn.addEventListener('mouseleave', () => sidebarMini.removeAttribute('data-hover'));



  });



}



// ===== NavegaciÃƒÆ’Ã‚Â³n =====







// Hash routing + delegation



function showView(id){



  if(!id) id = 'view-overview';



  if(isSalesRole() && ['view-roles','view-agents','view-history'].includes(id)){



    id = 'view-overview';



    if(location.hash !== '#view-overview'){



      location.hash = '#view-overview';



    }



  }



  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));



  const el = document.getElementById(id);



  if(el){ el.classList.add('active'); }



  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active', b.getAttribute('data-target')===id));



  updateMiniNav(id);



  if(id==='view-overview'){ try{ renderKpis(); buildCharts(); }catch(e){} }



  if(id==='view-agents'){ try{ renderAgents(); }catch(e){} }



  if(id==='view-roles'){ try{ renderRoles(); }catch(e){} }



  if(id==='view-crm'){ try{ initCrmEmbed(); }catch(e){} }



  if(id==='view-history'){ try{ renderHistory(); }catch(e){} }



}



document.addEventListener('click', (e)=>{



  const btn = e.target.closest('.nav-item');



  if(!btn) return;



  const id = btn.getAttribute('data-target');



  if(id){ location.hash = id; showView(id); if(document.body.classList.contains('sidebar-mobile')) setSidebarOpen(false); }



});



window.addEventListener('hashchange', ()=>{



  const id = location.hash.replace('#','');



  showView(id);



});



// Inicial



showView(location.hash ? location.hash.replace('#','') : 'view-overview');











const API_BASE = '';
const API_AGENTS_URL = `${API_BASE}api/agentes.php`;
const USE_REMOTE_AGENTS = true;

// ===== Datos de demo =====



function readStoreArray(key){



  try{



    const raw = localStorage.getItem(key);



    if(!raw) return [];



    const parsed = JSON.parse(raw);



    return Array.isArray(parsed) ? parsed : [];



  }catch{



    return [];



  }



}



const store = {



  admins: readStoreArray('ob.admins'),



  managers: readStoreArray('ob.managers'),



  agents: readStoreArray('ob.agents'),



  history: readStoreArray('ob.history'),



};



const normalizeRoleValue = (value)=>{
  const val = String(value || '').toLowerCase().trim();
  if(val === 'administrador') return 'admin';
  if(val === 'manager' || val === 'gerente de ventas') return 'gerente';
  if(val === 'seller' || val === 'sales') return 'ventas';
  if(val === 'ventas' || val === 'gerente' || val === 'admin') return val;
  return val || 'gerente';
};

store.managers = store.managers.map((m)=>{
  const statusRaw = (m.status || m.activo || '').toString().toLowerCase();
  const isActive = typeof m.activo === 'number'
    ? m.activo === 1
    : statusRaw === '1' || statusRaw === 'activo' || statusRaw === '' || statusRaw === 'true';
  return {
    id: m.id || crypto.randomUUID(),
    name: m.name || m.nombre || '',
    email: m.email || '',
    phone: m.phone || m.telefono || '',
    rol: normalizeRoleValue(m.rol || m.role || 'gerente'),
    activo: isActive ? 1 : 0,
    created_at: m.created_at || m.created || '',
    updated_at: m.updated_at || m.updated || '',
    zone: m.zone || '',
  };
});







if(store.admins.length === 0){



  store.admins = [



    {id: crypto.randomUUID(), name:'Administrador', email:'admin@operbett.com', created: new Date().toISOString()}



  ];



}



if(store.managers.length === 0){



  const now = new Date().toISOString();
 
 
 
  store.managers = [
 
 
 
    {id: crypto.randomUUID(), name:'Gerente Norte', email:'gnorte@operbett.com', phone:'555-0101', rol:'gerente', activo:1, created_at: now, updated_at: now, zone:'Norte'},
 
 
 
    {id: crypto.randomUUID(), name:'Gerente Sur', email:'gsur@operbett.com', phone:'555-0102', rol:'gerente', activo:1, created_at: now, updated_at: now, zone:'Sur'}
 
 
 
  ];



}



if(!USE_REMOTE_AGENTS && store.agents.length === 0){



  const sample = [



    {name:'Ana Lopez', email:'ana@operbett.com'},



    {name:'Luis Lopez', email:'luis@operbett.com'},



    {name:'Diego Lopez', email:'diego@operbett.com'},



    {name:'Carla Lopez', email:'carla@operbett.com'},



    {name:'Sofia Lopez', email:'sofia@operbett.com'},



    {name:'Marcos Lopez', email:'marcos@operbett.com'},



    {name:'Elena Lopez', email:'elena@operbett.com'},



    {name:'Pablo Lopez', email:'pablo@operbett.com'},



    {name:'Ruth Lopez', email:'ruth@operbett.com'},



    {name:'Ivan Lopez', email:'ivan@operbett.com'}



  ];



  store.agents = sample.map((base,i)=>{



    const salesUnits = Math.floor(Math.random()*50)+5;



    const monthly = Array.from({length:12}, ()=> Math.max(4000, Math.round((0.6 + Math.random()*0.8) * salesUnits * 1200)));



    return {



      id: crypto.randomUUID(),



      name: base.name,



      email: base.email,



      phone: '332-000-'+String(1000+i),



      status: (i%7===0 ? 'inactivo':'activo'),



      sales30: salesUnits,



      monthlySales: monthly,



      clients30: Math.max(2, Math.round(salesUnits * (0.5 + Math.random()*0.9))),



      conversionRate: Math.round((11 + Math.random()*8)*10)/10,



      ticketsOpen: Math.floor(Math.random()*5)



    };



  });



} else if(USE_REMOTE_AGENTS){


  store.agents = [];


}







if(store.history.length === 0){

  if(USE_REMOTE_AGENTS){
    store.history = [];
  }else{

  // Generar 60 eventos variados



  const types = ['llamada','visita','cotizacion','venta'];



  for(let i=0; i<60; i++){



    const ag = store.agents[Math.floor(Math.random()*store.agents.length)];



    const t = types[Math.floor(Math.random()*types.length)];



    const when = new Date(Date.now()-Math.floor(Math.random()*1000*60*60*24*60)).toISOString();



    store.history.push({id: crypto.randomUUID(), agentId: ag.id, type:t, when, note:`${t} con cliente #${1000+i}`});



  }



}

}



store.agents = store.agents.map((agent, idx)=> {



  const copy = Object.assign({}, agent);



  const salesUnits = Number(copy.sales30) || Math.floor(Math.random()*40)+8;



  if(!Array.isArray(copy.monthlySales) || copy.monthlySales.length < 12){



    copy.monthlySales = Array.from({length:12}, ()=> Math.max(4000, Math.round((0.6 + Math.random()*0.8) * salesUnits * 1200)));



  }else{



    copy.monthlySales = copy.monthlySales.slice(-12).map(v => Number(v) || Math.max(4000, Math.round((0.6 + Math.random()*0.8) * salesUnits * 1200)));



  }



  if(typeof copy.clients30 !== 'number'){



    copy.clients30 = Math.max(2, Math.round(salesUnits * (0.5 + Math.random()*0.7)));



  }



  if(typeof copy.conversionRate !== 'number'){



    copy.conversionRate = Math.round((11 + Math.random()*8)*10)/10;



  }



  if(typeof copy.ticketsOpen !== 'number'){



    copy.ticketsOpen = Math.floor(Math.random()*4);



  }



  if(typeof copy.sales30 !== 'number' || !Number.isFinite(copy.sales30)){



    const lastMonth = Array.isArray(copy.monthlySales) && copy.monthlySales.length ? copy.monthlySales[copy.monthlySales.length-1] : 6000;



    copy.sales30 = Math.max(1, Math.round(Number(lastMonth || 6000)/1200));



  }



  return copy;



});







saveStore();











// ===== Modal helpers: Cancel buttons close without validation & backdrop click closes



try{



  const dlgAgent = document.getElementById('dlgAgent');



  const dlgRole  = document.getElementById('dlgRole');



  const btnAgentCancel = document.getElementById('btnAgentCancel');



  const btnRoleCancel  = document.getElementById('btnRoleCancel');



  if(btnAgentCancel) btnAgentCancel.addEventListener('click', ()=> dlgAgent.close());



  if(btnRoleCancel)  btnRoleCancel.addEventListener('click',  ()=> dlgRole.close());



  // Close when clicking backdrop



  if(dlgAgent) dlgAgent.addEventListener('click', (e)=>{ if(e.target === dlgAgent) dlgAgent.close(); });



  if(dlgRole)  dlgRole.addEventListener('click',  (e)=>{ if(e.target === dlgRole)  dlgRole.close();  });



}catch(e){ console.warn(e); }







function saveStore(){



  localStorage.setItem('ob.admins', JSON.stringify(store.admins));



  localStorage.setItem('ob.managers', JSON.stringify(store.managers));



  localStorage.setItem('ob.agents', JSON.stringify(store.agents));



  localStorage.setItem('ob.history', JSON.stringify(store.history));



}







// ===== KPIs & Charts (Resumenu =====



const fmtMoney = v => '$'+Intl.NumberFormat('es-MX').format(Math.round(v || 0));



const MS_DAY = 1000*60*60*24;



const MS_30D = MS_DAY*30;



let currentAgentRecord = null;







function getCurrentAgentRecord(){



  const role = (currentUser && currentUser.role || '').toLowerCase();



  const email = (currentUser && currentUser.email || '').toLowerCase();



  if(!email) return null;



  if(currentAgentRecord && (currentAgentRecord.email || '').toLowerCase() === email){



    return currentAgentRecord;



  }



  let agent = store.agents.find(a => (a.email || '').toLowerCase() === email);



  if(!agent && role === 'ventas'){



    const rawName = (currentUser.name || email.split('@')[0] || 'Agente').replace(/[_\.]/g,' ').replace(/\s+/g,' ').trim();



    const name = rawName ? rawName.replace(/\w/g, ch => ch.toUpperCase()) : 'Agente de ventas';



    const salesUnits = Math.floor(Math.random()*40)+12;



    const monthly = Array.from({length:12}, ()=> Math.max(4000, Math.round((0.65 + Math.random()*0.7) * salesUnits * 1200)));



    agent = {



      id: crypto.randomUUID(),



      name,



      email: currentUser.email,



      phone: currentUser.phone || '',



      status: 'activo',



      sales30: salesUnits,



      monthlySales: monthly,



      clients30: Math.max(3, Math.round(salesUnits * (0.6 + Math.random()*0.6))),



      conversionRate: Math.round((12 + Math.random()*6)*10)/10,



      ticketsOpen: Math.floor(Math.random()*3)



    };



    store.agents.push(agent);



    if(typeof saveStore === 'function') saveStore();



  }



  if(agent && (!Array.isArray(agent.monthlySales) || agent.monthlySales.length < 12)){



    const base = Math.max(4000, (agent.sales30 || 12) * 1200);



    const series = Array.isArray(agent.monthlySales) ? agent.monthlySales.slice(-12) : [];



    while(series.length < 12){



      series.unshift(Math.max(4000, Math.round((0.7 + Math.random()*0.5) * base)));



    }



    agent.monthlySales = series.slice(-12);



    if(typeof saveStore === 'function') saveStore();



  }



  currentAgentRecord = agent || null;



  return currentAgentRecord;



}







function extractClientKey(source, fallbackIdx){



  if(source && typeof source === 'object'){



    if(typeof source.company === 'string' && source.company.trim()){



      return source.company.trim();



    }



    if(typeof source.contact === 'string' && source.contact.trim()){



      const contact = source.contact.trim();



      const company = (source.company || '').trim();



      return company ? `${contact} @ ${company}` : contact;



    }



    if(typeof source.cliente === 'string' && source.cliente.trim()){



      return source.cliente.trim();



    }



    if(typeof source.note === 'string' && source.note){



      return extractClientKey(source.note, fallbackIdx);



    }



  }



  if(typeof source !== 'string'){



    return typeof fallbackIdx === 'number' ? `Cliente ${100 + fallbackIdx}` : null;



  }



  const note = source;



  const matchHash = note.match(/cliente #(\d+)/i);



  if(matchHash) return `Cliente ${matchHash[1]}`;



  const matchLabel = note.match(/cliente[:\-]?\s*([\w\s\.]+)/i);



  if(matchLabel) return matchLabel[1].trim();



  const parts = note.split(/\s+-\s+/);



  if(parts.length >= 2){



    const maybeCompany = parts[1].trim();



    if(maybeCompany) return maybeCompany;



  }



  if(typeof fallbackIdx === 'number') return `Cliente ${100 + fallbackIdx}`;



  return null;



}







function computeAgentClients(agent){



  if(!agent) return [];



  const events = (store.history || []).filter(ev => ev.agentId === agent.id);



  const counts = new Map();



  events.forEach((ev, idx)=>{



    const key = extractClientKey(ev, idx);



    if(!key) return;



    const weight = ev.type === 'venta' ? 4 : ev.type === 'cotizacion' ? 3 : ev.type === 'visita' ? 2 : 1;



    counts.set(key, (counts.get(key) || 0) + weight);



  });



  if(!counts.size){



    ['Cliente Norte','Cliente Centro','Cliente Sur','Cliente Express','Cliente Corporativo'].forEach((name, idx)=>{



      counts.set(name, 10 - idx*2);



    });



  }



  return Array.from(counts, ([name,total])=>({name,total})).sort((a,b)=> b.total - a.total).slice(0,7);



}







function collectEventsWithin(agentId, maxAge){



  const now = Date.now();



  return (store.history || []).filter(ev => {



    if(agentId && ev.agentId !== agentId) return false;



    const when = Date.parse(ev.when);



    if(Number.isNaN(when)) return false;



    return now - when <= maxAge;



  });



}







function renderKpis(){



  const role = (currentUser && currentUser.role || 'admin').toLowerCase();



  const who = $('#who');



  if(role === 'ventas'){



    const agent = getCurrentAgentRecord();



    if(!agent){



      ['#kpiSales','#kpiNewClients','#kpiConv','#kpiTickets'].forEach(sel => { const el=$(sel); if(el) el.textContent='0'; });



      ['#kpiSalesDelta','#kpiNewClientsDelta','#kpiConvDelta','#kpiTicketsDelta'].forEach(sel => { const el=$(sel); if(el) el.textContent='--'; });



      if(who && currentUser) who.textContent = currentUser.email || 'Conectado';



      return;



    }



    const monthly = Array.isArray(agent.monthlySales) ? agent.monthlySales.slice(-12).map(v=>Number(v)||0) : [];



    const salesNow = monthly.length ? monthly[monthly.length-1] : (agent.sales30||0)*1200;



    const salesPrev = monthly.length > 1 ? monthly[monthly.length-2] : salesNow;



    const salesDelta = salesPrev ? ((salesNow - salesPrev)/salesPrev)*100 : 0;



    $('#kpiSales').textContent = fmtMoney(salesNow);



    $('#kpiSalesDelta').textContent = `${salesDelta>=0?'+':''}${salesDelta.toFixed(1)}% vs mes anterior`;







    const allAgentEvents = (store.history || []).filter(ev => ev.agentId === agent.id);



    const recent = collectEventsWithin(agent.id, MS_30D);



    const previous = allAgentEvents.filter(ev => {



      const when = Date.parse(ev.when);



      if(Number.isNaN(when)) return false;



      const age = Date.now() - when;



      return age > MS_30D && age <= MS_30D*2;



    });



    const currentClientsSet = new Set();



    recent.forEach((ev, idx)=>{ const key = extractClientKey(ev, idx); if(key) currentClientsSet.add(key); });



    const previousClientsSet = new Set();



    previous.forEach((ev, idx)=>{ const key = extractClientKey(ev, idx); if(key) previousClientsSet.add(key); });



    const clientsNow = currentClientsSet.size || (typeof agent.clients30 === 'number' ? agent.clients30 : Math.max(3, Math.round((agent.sales30||0)*0.7)));



    const clientsPrev = previousClientsSet.size || Math.max(1, Math.round(clientsNow * 0.85));



    const clientsDelta = clientsPrev ? ((clientsNow - clientsPrev)/clientsPrev)*100 : 0;



    $('#kpiNewClients').textContent = clientsNow;



    $('#kpiNewClientsDelta').textContent = `${clientsDelta>=0?'+':''}${clientsDelta.toFixed(1)}% vs mes anterior`;







    const convNowRaw = recent.length ? (recent.filter(ev => ev.type === 'venta').length / recent.length) * 100 : (typeof agent.conversionRate === 'number' ? agent.conversionRate : 12.4);



    const convPrevRaw = previous.length ? (previous.filter(ev => ev.type === 'venta').length / previous.length) * 100 : convNowRaw - 0.6;



    const convNow = Number.isFinite(convNowRaw) ? convNowRaw : 0;



    const convPrev = Number.isFinite(convPrevRaw) ? convPrevRaw : convNow;



    const convDelta = convNow - convPrev;



    $('#kpiConv').textContent = convNow.toFixed(1)+'%';



    $('#kpiConvDelta').textContent = `${convDelta>=0?'+':''}${convDelta.toFixed(1)} pp`;







    const ticketsOpen = typeof agent.ticketsOpen === 'number' ? agent.ticketsOpen : 0;



    const ticketsSolved = Math.max(0, Math.round(recent.filter(ev => ev.type === 'venta').length * 0.5));



    $('#kpiTickets').textContent = String(ticketsOpen);



    $('#kpiTicketsDelta').textContent = `${ticketsSolved} resueltos esta semana`;







    if(who){



      const label = `${agent.name || (currentUser.name || 'Agente')} - Ventas`;



      if(who.textContent !== label) who.textContent = label;



    }



    renderCrmOverview();



    return;



  }







  const totals = store.agents.reduce((acc, agent)=>{



    const monthly = Array.isArray(agent.monthlySales) ? agent.monthlySales.slice(-12).map(v=>Number(v)||0) : [];



    const curr = monthly.length ? monthly[monthly.length-1] : (agent.sales30||0)*1200;



    const prev = monthly.length > 1 ? monthly[monthly.length-2] : curr;



    acc.sales += curr;



    acc.prevSales += prev;



    acc.clients += typeof agent.clients30 === 'number' ? agent.clients30 : Math.max(3, Math.round((agent.sales30||0)*0.6));



    acc.ticketOpen += typeof agent.ticketsOpen === 'number' ? agent.ticketsOpen : 0;



    return acc;



  }, {sales:0, prevSales:0, clients:0, ticketOpen:0});



  const recentAll = collectEventsWithin(null, MS_30D);



  const prevAll = (store.history || []).filter(ev => {



    const when = Date.parse(ev.when);



    if(Number.isNaN(when)) return false;



    const age = Date.now() - when;



    return age > MS_30D && age <= MS_30D*2;



  });



  const convNowAllRaw = recentAll.length ? (recentAll.filter(ev => ev.type === 'venta').length / recentAll.length)*100 : 12.4;



  const convPrevAllRaw = prevAll.length ? (prevAll.filter(ev => ev.type === 'venta').length / prevAll.length)*100 : convNowAllRaw - 0.6;



  const convNowAll = Number.isFinite(convNowAllRaw) ? convNowAllRaw : 0;



  const convPrevAll = Number.isFinite(convPrevAllRaw) ? convPrevAllRaw : convNowAll;



  const uniqueClientsNow = new Set();



  recentAll.forEach((ev, idx)=>{ const key = extractClientKey(ev, idx); if(key) uniqueClientsNow.add(key); });



  const uniqueClientsPrev = new Set();



  prevAll.forEach((ev, idx)=>{ const key = extractClientKey(ev, idx); if(key) uniqueClientsPrev.add(key); });



  const clientsNow = uniqueClientsNow.size || totals.clients;



  const clientsPrev = uniqueClientsPrev.size || Math.max(1, clientsNow * 0.92);



  const salesDelta = totals.prevSales ? ((totals.sales - totals.prevSales)/totals.prevSales)*100 : 0;



  const clientsDelta = clientsPrev ? ((clientsNow - clientsPrev)/clientsPrev)*100 : 0;



  $('#kpiSales').textContent = fmtMoney(totals.sales);



  $('#kpiSalesDelta').textContent = `${salesDelta>=0?'+':''}${salesDelta.toFixed(1)}% vs mes anterior`;



  $('#kpiNewClients').textContent = Math.round(clientsNow);



  $('#kpiNewClientsDelta').textContent = `${clientsDelta>=0?'+':''}${clientsDelta.toFixed(1)}% vs mes anterior`;



  $('#kpiConv').textContent = convNowAll.toFixed(1)+'%';



  $('#kpiConvDelta').textContent = `${(convNowAll-convPrevAll)>=0?'+':''}${(convNowAll-convPrevAll).toFixed(1)} pp`;



  $('#kpiTickets').textContent = String(totals.ticketOpen);



  $('#kpiTicketsDelta').textContent = `${Math.max(1, Math.round(prevAll.filter(ev => ev.type === 'venta').length * 0.3))} resueltos esta semana`;



  renderCrmOverview();



}



renderKpis();







function renderCrmOverview(rangeOverride){



  const chips = document.querySelectorAll('#view-crm .crm-chips b');



  const fmtInt = (v)=> Intl.NumberFormat('es-MX').format(Math.round(Number(v) || 0));



  if(!chips || chips.length < 3) return;



  const clear = ()=> chips.forEach(el => { if(el) el.textContent = '\u2014'; });



  const setText = (id, value)=>{ const el = document.getElementById(id); if(el) el.textContent = value; };



  const setDelta = (id, current, previous, opts={})=>{



    const el = document.getElementById(id); if(!el) return;



    const type = opts.type || 'percent';



    const suffix = opts.suffix || '';



    const invert = opts.invert || false;



    if(!previous){



      el.textContent = current ? '+100% vs periodo anterior' : '\u2014';



      el.classList.remove('neg');



      el.classList.remove('pos');



      return;



    }



    let diff;



    if(type === 'value'){



      diff = current - previous;



      if(invert) diff = -diff;



      el.textContent = `${diff>0?'+':''}${diff.toFixed(1)}${suffix} vs periodo`;



    }else{



      diff = ((current - previous)/previous)*100;



      if(invert) diff = -diff;



      el.textContent = `${diff>0?'+':''}${diff.toFixed(1)}% vs periodo`;



    }



    el.classList.toggle('neg', diff < 0);



    el.classList.toggle('pos', diff > 0);



  };







  const rawRange = Number(rangeOverride || crmRangeDays || 30);



  crmRangeDays = Math.max(7, rawRange);



  const rangeMs = crmRangeDays * MS_DAY;



  const now = Date.now();



  const start = now - rangeMs;



  const prevStart = start - rangeMs;



  const todayStart = (()=>{ const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); })();



  const isAgent = isSalesRole();



  const agent = isAgent ? getCurrentAgentRecord() : null;



  const allEvents = Array.isArray(store.history) ? store.history : [];







  const filterByWindow = (ev, from, to)=>{



    const when = Date.parse(ev.when);



    if(Number.isNaN(when)) return false;



    if(agent && ev.agentId !== agent.id) return false;



    return when >= from && when < to;



  };



  const windowEvents = allEvents.filter(ev => filterByWindow(ev, start, now));



  const prevEvents = allEvents.filter(ev => filterByWindow(ev, prevStart, start));







  document.querySelectorAll('[data-crm-range]').forEach(btn => {



    const val = Number(btn.getAttribute('data-crm-range')) || 30;



    btn.classList.toggle('active', val === crmRangeDays);



  });







  const stageKeys = ['llamada','visita','cotizacion','venta'];



  const stageCounts = stageKeys.reduce((acc,key)=> (acc[key]=0, acc), {});



  const prevStageCounts = stageKeys.reduce((acc,key)=> (acc[key]=0, acc), {});



  windowEvents.forEach(ev => { if(stageCounts[ev.type] !== undefined) stageCounts[ev.type]++; });



  prevEvents.forEach(ev => { if(prevStageCounts[ev.type] !== undefined) prevStageCounts[ev.type]++; });







  const clientsSet = new Set();



  windowEvents.forEach((ev, idx)=>{ const key = extractClientKey(ev, idx); if(key) clientsSet.add(key); });



  let clientsActive = clientsSet.size;



  if(clientsActive === 0){



    if(isAgent && agent && typeof agent.clients30 === 'number'){ clientsActive = agent.clients30; }



    else{ clientsActive = store.agents.reduce((acc, ag)=> acc + (ag.clients30 || 0), 0); }



  }



  const quotesToday = windowEvents.filter(ev => ev.type === 'cotizacion' && (()=>{ const when = Date.parse(ev.when); return !Number.isNaN(when) && when >= todayStart; })()).length;



  const convDen = Math.max(stageCounts.cotizacion || stageCounts.visita || windowEvents.length, 1);



  const convRate = stageCounts.venta ? (stageCounts.venta / convDen) * 100 : 0;



  const prevConvDen = Math.max(prevStageCounts.cotizacion || prevStageCounts.visita || prevEvents.length, 1);



  const prevConvRate = prevStageCounts.venta ? (prevStageCounts.venta / prevConvDen) * 100 : 0;







  if(windowEvents.length === 0){



    clear();



  } else {



    chips[0].textContent = fmtInt(clientsActive);



    chips[1].textContent = quotesToday ? fmtInt(quotesToday) : '\u2014';



    chips[2].textContent = convRate ? convRate.toFixed(1)+'%' : '\u2014';



  }







  const interactions = windowEvents.length;



  setText('crmMetricInteractions', fmtInt(interactions));



  setDelta('crmMetricInteractionsDelta', interactions, prevEvents.length);







  setText('crmMetricConversion', convRate ? convRate.toFixed(1)+'%' : '\u2014');



  setDelta('crmMetricConversionDelta', convRate, prevConvRate);







  const sortedTimes = windowEvents



    .map(ev => Date.parse(ev.when))



    .filter(v => !Number.isNaN(v))



    .sort((a,b)=>a-b);



  let avgGapDays = 0;



  if(sortedTimes.length > 1){



    let accum = 0;



    for(let i=1;i<sortedTimes.length;i++){ accum += (sortedTimes[i] - sortedTimes[i-1]); }



    avgGapDays = (accum / (sortedTimes.length-1)) / MS_DAY;



  }



  const prevSorted = prevEvents



    .map(ev => Date.parse(ev.when))



    .filter(v => !Number.isNaN(v))



    .sort((a,b)=>a-b);



  let prevAvgGap = 0;



  if(prevSorted.length > 1){



    let accum = 0;



    for(let i=1;i<prevSorted.length;i++){ accum += (prevSorted[i] - prevSorted[i-1]); }



    prevAvgGap = (accum / (prevSorted.length-1)) / MS_DAY;



  }



  const velocityLabel = avgGapDays ? `${avgGapDays.toFixed(1)} d` : '\u2014';



  setText('crmMetricVelocity', velocityLabel);



  if(avgGapDays){



    setDelta('crmMetricVelocityDelta', avgGapDays, prevAvgGap || avgGapDays, { type: 'value', suffix: ' d', invert: true });



  }else{



    setText('crmMetricVelocityDelta', '\u2014');



  }







  const followUps = Math.max(stageCounts.cotizacion - stageCounts.venta, 0);



  const prevFollowUps = Math.max(prevStageCounts.cotizacion - prevStageCounts.venta, 0);



  setText('crmMetricFollowUps', fmtInt(followUps));



  setDelta('crmMetricFollowUpsDelta', followUps, prevFollowUps || 0, { type: 'value', suffix: ' casos', invert: true });







  const volumeSubtitle = document.getElementById('crmVolumeSubtitle');



  if(volumeSubtitle){ volumeSubtitle.textContent = 'Ultimos ' + crmRangeDays + ' dias - ' + fmtInt(interactions) + ' interacciones'; }







  const bucketSize = Math.max(1, Math.round(crmRangeDays / 6));



  const bucketCount = Math.ceil(crmRangeDays / bucketSize);



  const volumeLabels = [];



  const volumeData = new Array(bucketCount).fill(0);



  for(let i=0;i<bucketCount;i++){



    const segmenuStart = start + (i * bucketSize * MS_DAY);



    const date = new Date(segmenuStart);



    volumeLabels.push(date.toLocaleDateString('es-MX', { day:'2-digit', month:'short' }));



  }



  windowEvents.forEach(ev => {



    const when = Date.parse(ev.when);



    if(Number.isNaN(when)) return;



    const offsetDays = Math.max(0, Math.floor((when - start) / MS_DAY));



    const bucketIdx = Math.min(bucketCount-1, Math.floor(offsetDays / bucketSize));



    volumeData[bucketIdx]++;



  });







  if(crmChartVolume) crmChartVolume.destroy();



  if(__hasChart){



    const ctx = document.getElementById('crmChartVolume');



    if(ctx){



      crmChartVolume = new Chart(ctx, {



        type: 'line',



        data: { labels: volumeLabels, datasets: [{



          label: 'Interacciones',



          data: volumeData,



          fill: true,



          tension: 0.35,



          borderColor: '#38bdf8',



          backgroundColor: 'rgba(56,189,248,0.25)',



          pointRadius: 3



        }]},



        options: { responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:true, ticks:{ precision:0 } } } }



      });



    }



  }







  if(crmChartStages) crmChartStages.destroy();



  if(__hasChart){



    const ctxStages = document.getElementById('crmChartStages');



    if(ctxStages){



      crmChartStages = new Chart(ctxStages, {



        type:'doughnut',



        data:{ labels:['Llamadas','Visitas','Cotizaciones','Ventas'], datasets:[{ data: stageKeys.map(k => stageCounts[k]), backgroundColor:['#0ea5e9','#6366f1','#f97316','#22c55e'], borderWidth:0 }]},



        options:{ cutout:'60%', plugins:{ legend:{ position:'bottom' } } }



      });



    }



  }







  const topList = document.getElementById('crmTopClients');



  const topSubtitle = document.getElementById('crmTopClientsSubtitle');



  if(topSubtitle){ topSubtitle.textContent = `Top 5 ÃƒÂ¯Ã‚Â¿Ã‚Â½ ${crmRangeDays} dias`; }



  if(topList){



    const scores = new Map();



    windowEvents.forEach((ev, idx)=>{



      const key = extractClientKey(ev, idx);



      if(!key) return;



      const weight = ev.type === 'venta' ? 6 : ev.type === 'cotizacion' ? 4 : ev.type === 'visita' ? 2 : 1;



      scores.set(key, (scores.get(key) || 0) + weight);



    });



    const items = Array.from(scores.entries())



      .map(([name,score])=>({name,score}))



      .sort((a,b)=> b.score - a.score)



      .slice(0,5);



    if(items.length){



      topList.innerHTML = items.map((item,idx)=>`<li><span>${idx+1}. ${item.name}</span><span class="score">${fmtInt(item.score)}</span></li>`).join('');



    }else{



      topList.innerHTML = '<li><span>Sin datos en este rango</span><span class="score">0</span></li>';



    }



  }



}











function showCrmPane(target){



  const embed = document.getElementById('crmEmbed');



  const nav = document.getElementById('crmNav');



  if(!embed || !nav) return;



  const panels = embed.querySelectorAll('.crm-panel');



  if(!target){



    target = crmActivePane || (panels[0] && panels[0].id) || 'crm-pane-admin';



  }



  const panel = target ? document.getElementById(target) : null;



  if(!panel) return;



  crmActivePane = target;



  panels.forEach(p => p.classList.toggle('active', p === panel));



  nav.querySelectorAll('.crm-tab').forEach(btn => {



    btn.classList.toggle('active', btn.getAttribute('data-crm-target') === target);



  });



  const selector = '[data-crm-target="' + target + '"]';



  const tab = nav.querySelector(selector);



  const iframe = panel.querySelector('iframe');



  const src = panel.getAttribute('data-crm-src') || (tab && tab.getAttribute('data-crm-src')) || '';



  if(iframe && src && iframe.src !== src){



    iframe.src = src;



  }



  panel.dataset.crmLoaded = 'true';



}







function initCrmEmbed(){



  renderCrmOverview();



  if(crmInitDone){



    showCrmPane(crmActivePane);



    return;



  }



  const embed = document.getElementById('crmEmbed');



  const nav = document.getElementById('crmNav');



  if(!embed || !nav) return;



  crmInitDone = true;



  embed.querySelectorAll('.crm-panel').forEach(panel => {



    const id = panel.id;



    const selector = '[data-crm-target="' + id + '"]';



    const tab = nav.querySelector(selector);



    if(tab && tab.getAttribute('data-crm-src')){



      panel.setAttribute('data-crm-src', tab.getAttribute('data-crm-src'));



    }



  });



  nav.addEventListener('click', (ev)=>{



    const btn = ev.target.closest('.crm-tab');



    if(!btn) return;



    ev.preventDefault();



    showCrmPane(btn.getAttribute('data-crm-target'));



  });



  document.querySelectorAll('[data-crm-go]').forEach(btn => {



    btn.addEventListener('click', ()=>{



      const targetPane = btn.getAttribute('data-crm-go');



      showCrmPane(targetPane);



      embed.scrollIntoView({behavior:'smooth', block:'start'});



    });



  });



  document.querySelectorAll('[data-crm-range]').forEach(btn => {



    btn.addEventListener('click', ()=>{



      const range = Number(btn.getAttribute('data-crm-range')) || 30;



      renderCrmOverview(range);



    });



  });



  const refreshBtn = document.getElementById('crmRefresh');



  if(refreshBtn){



    refreshBtn.addEventListener('click', ()=> renderCrmOverview());



  }



  showCrmPane(crmActivePane);



}







let chartSales, chartAgents, chartFunnel, chartProducts;



function buildCharts(){



  const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];



  const role = (currentUser && currentUser.role || 'admin').toLowerCase();



  const isAgent = role === 'ventas';



  const agent = isAgent ? getCurrentAgentRecord() : null;







  const fillSeries = (series, fallback)=>{



    const arr = Array.isArray(series) ? series.slice(-12).map(v=>Number(v)||0) : [];



    const base = typeof fallback === 'number' ? fallback : (arr.length ? arr[arr.length-1] : 12000);



    if(!arr.length){



      arr.push(base);



    }



    while(arr.length < 12){



      const seed = arr[0] || base;



      arr.unshift(Math.max(4000, Math.round((0.8 + Math.random()*0.35) * seed)));



    }



    return arr.slice(-12);



  };







  const salesSeries = isAgent && agent



    ? fillSeries(agent.monthlySales, (agent.sales30||0)*1200)



    : store.agents.reduce((acc, ag)=>{



        const series = fillSeries(ag.monthlySales, (ag.sales30||0)*1200);



        return acc.map((value, idx)=> value + (series[idx] || 0));



      }, Array(12).fill(0));







  const chartSalesCanvas = $('#chartSales');

  if(chartSales){ chartSales.destroy(); chartSales = null; }

  if(__hasChart && chartSalesCanvas){

    chartSales = new Chart(chartSalesCanvas, {



      type:'line',



      data:{ labels: months, datasets:[{ label:'Ventas', data: salesSeries, tension:.35, fill:true, borderColor:'#38bdf8', backgroundColor:'rgba(56,189,248,0.25)' }]},



      options:{ responsive:true, plugins:{ legend:{display:false} } }



    });



  }







  const salesTitle = chartSalesCanvas?.previousElementSibling || chartSalesCanvas?.previousElemenuSibling;



  if(salesTitle) salesTitle.textContent = isAgent ? 'Tus ventas por mes' : 'Ventas por mes';







  const chartAgentsCanvas = $('#chartAgents');

  const barTitle = chartAgentsCanvas?.previousElementSibling;

  const agentsChartVisible = chartAgentsCanvas && chartAgentsCanvas.offsetParent !== null;

  let barDataLabels = [];



  let barDataValues = [];



  if(isAgent && agent){



    const ranking = computeAgentClients(agent);



    barDataLabels = ranking.map(item => item.name);



    barDataValues = ranking.map(item => item.total);



    if(barTitle) barTitle.textContent = 'Clientes mas activos';



  }else{



    const topAgents = [...store.agents].sort((a,b)=> (b.sales30||0) - (a.sales30||0)).slice(0,7);



    barDataLabels = topAgents.map(a=>a.name);



    barDataValues = topAgents.map(a=>a.sales30 || 0);



    if(barTitle) barTitle.textContent = 'Top agentes por ventas';



  }







  if(chartAgents){

    chartAgents.destroy();

    chartAgents = null;

  }

  if(__hasChart && chartAgentsCanvas && agentsChartVisible){

    chartAgents = new Chart(chartAgentsCanvas, {

      type:'bar',

      data:{ labels: barDataLabels, datasets:[{ label: isAgent ? 'Gestiones ponderadas' : 'Ventas 30d', data: barDataValues, backgroundColor:'rgba(14,165,233,0.6)' }]},

      options:{ indexAxis:'y', plugins:{ legend:{display:false} } }

    });

  }







  const buildFunnelData = ()=>{



    if(isAgent && agent){



      const events = (store.history || []).filter(ev => ev.agentId === agent.id);



      const counts = {llamada:0, visita:0, cotizacion:0, venta:0};



      events.forEach(ev => { if(typeof counts[ev.type] === 'number') counts[ev.type]++; });



      const totalProspects = Math.max(counts.llamada + counts.visita + counts.cotizacion + counts.venta, Math.round((agent.clients30||6)*3));



      const contactados = Math.max(counts.visita + counts.cotizacion + counts.venta, Math.round((agent.clients30||4)*2.2));



      const cotizaciones = Math.max(counts.cotizacion + counts.venta, Math.round((agent.clients30||3)*1.1));



      const cierres = Math.max(counts.venta, Math.round((agent.clients30||2) * ((agent.conversionRate||12)/100)));



      return [totalProspects, contactados, cotizaciones, cierres];



    }else{



      const counts = {llamada:0, visita:0, cotizacion:0, venta:0};



      (store.history || []).forEach(ev => { if(typeof counts[ev.type] === 'number') counts[ev.type]++; });



      const totalProspects = counts.llamada + counts.visita + counts.cotizacion + counts.venta || store.agents.length * 70;



      const contactados = counts.visita + counts.cotizacion + counts.venta || store.agents.length * 45;



      const cotizaciones = counts.cotizacion + counts.venta || store.agents.length * 28;



      const cierres = counts.venta || store.agents.length * 12;



      return [totalProspects, contactados, cotizaciones, cierres];



    }



  };







  if(chartFunnel) chartFunnel.destroy();



  if(__hasChart){



    chartFunnel = new Chart($('#chartFunnel'), {



      type:'bar',



      data:{ labels:['Prospectos','Contactados','Cotizaciones','Cierres'], datasets:[{ label:'Embudo', data: buildFunnelData(), backgroundColor:'rgba(45,212,191,0.65)' }]},



      options:{ plugins:{ legend:{display:false} } }



    });



  }



  const funnelTitle = $('#chartFunnel')?.previousElemenuSibling;



  if(funnelTitle) funnelTitle.textContent = isAgent ? 'Embudo personal' : 'Embudo de ventas';







  const donutData = ()=>{



    const counts = {llamada:0, visita:0, cotizacion:0, venta:0};



    const source = (store.history || []).filter(ev => !isAgent || ev.agentId === agent?.id);



    source.forEach(ev => { if(typeof counts[ev.type] === 'number') counts[ev.type]++; });



    return [



      Math.max(1, counts.llamada),



      Math.max(1, counts.visita),



      Math.max(1, counts.cotizacion),



      Math.max(1, counts.venta)



    ];



  };



  if(chartProducts) chartProducts.destroy();



  if(__hasChart){



    chartProducts = new Chart($('#chartProducts'), {



      type:'doughnut',



      data:{ labels:['Llamadas','Visitas','Cotizaciones','Ventas'], datasets:[{ data: donutData(), backgroundColor:['#38bdf8','#818cf8','#f97316','#22c55e'] }]},



      options:{ cutout:'60%' }



    });



  }



  const donutTitle = $('#chartProducts')?.previousElemenuSibling;



  if(donutTitle) donutTitle.textContent = isAgent ? 'Gestiones por tipo' : 'Productos/Servicios mas vendidos';







  const heat = $('#heatmap');



  if(heat){



    heat.innerHTML = '';



    const grid = Array.from({length:7}, ()=> Array(24).fill(0));



    const events = (store.history || []).filter(ev => !isAgent || ev.agentId === agent?.id);



    events.forEach(ev => {



      const when = new Date(ev.when);



      if(Number.isNaN(when.getTime())) return;



      const day = (when.getDay()+6)%7;



      const hour = when.getHours();



      grid[day][hour] = (grid[day][hour] || 0) + 1;



    });



    let max = grid.reduce((m,row)=> Math.max(m, ...row), 0);



    if(max === 0){



      for(let d=0; d<7; d++){



        for(let h=0; h<24; h++){



          const v = Math.random()*12;



          grid[d][h] = v;



          if(v>max) max = v;



        }



      }



    }



    const dayNames = ['Lun','Mar','Mie','Jue','Vie','Sab','Dom'];



    for(let d=0; d<7; d++){



      for(let h=0; h<24; h++){



        const v = grid[d][h] || 0;



        const cell = document.createElement('div');



        cell.className = 'cell';



        const alpha = max ? (v / max) : 0;



        cell.style.background = `rgba(34,211,238, ${(alpha*0.75).toFixed(3)})`;



        cell.title = `${dayNames[d]} ${String(h).padStart(2,'0')}:00 - ${Math.round(v)} gestiones`;



        heat.appendChild(cell);



      }



    }



  }



}



buildCharts();







// ===== Agentes (CRUD, filtros) =====



function renderAgents(){



  const tbody = $('#tblAgents tbody');



  if(!tbody) return;



  tbody.innerHTML='';



  const select = $('#filterAgentStatus');



  const statusFilter = select ? select.value : 'all';



  const canDelete = canDeleteAgents();



  const canEdit = isAdminRole();



  const actionsAllowed = canEdit || canDelete;



  const headerActions = document.querySelector('#tblAgents thead th:last-child');



  if(headerActions){ headerActions.style.display = actionsAllowed ? '' : 'none'; }



  store.agents



    .filter(a => statusFilter === 'all' ? true : a.status === statusFilter)



    .forEach(a => {



      const tr = document.createElement('tr');



      const statusChip = a.status==='activo'



        ? '<span class="chip ok">Activo</span>'



        : '<span class="chip bad">Inactivo</span>';



      const deleteBtn = canDelete



        ? `<button class="btn danger" data-act="del" data-id="${a.id}">&#128465;&#xfe0f; Eliminar</button>`



        : '';



      const editBtn = canEdit



        ? `<button class="btn ghost" data-act="edit" data-id="${a.id}">&#9998; Editar</button>`



        : '';



      const actionsBits = [];



      if(editBtn) actionsBits.push(editBtn);



      if(deleteBtn) actionsBits.push(deleteBtn);



      const actions = actionsBits.length ? actionsBits.join(' ') : '--';



      tr.innerHTML = `



        <td>${a.name}</td>



        <td>${a.email}</td>



        <td>${a.phone||''}</td>



        <td>${statusChip}</td>



        <td>${a.sales30}</td>



        <td>${actions}</td>



      `;



      if(!actionsAllowed){



        const lastCell = tr.querySelector('td:last-child');



        if(lastCell){ lastCell.style.display = 'none'; }



      }



      tbody.appendChild(tr);



    });



}



renderAgents();



$('#filterAgentStatus').addEventListener('change', renderAgents);








const agentDialog = document.getElementById('dlgAgent');
const agentForm = document.getElementById('frmAgent');
function normalizeAgent(row){
  if(!row) return null;
  const rawId = row.numericId ?? row.id ?? row.ID ?? row.uuid ?? row.uid ?? row.dbId ?? row.identifier ?? null;
  const numericId = Number(rawId);
  const id = Number.isFinite(numericId) ? String(numericId) : String(rawId || crypto.randomUUID());
  const rawStatus = row.status ?? row.estatus ?? row.estado ?? (Number(row.activo ?? row.active ?? 1) ? 'activo' : 'inactivo');
  const status = (typeof rawStatus === 'string' && rawStatus.toLowerCase() === 'inactivo') ? 'inactivo' : 'activo';
  return {
    id,
    numericId: Number.isFinite(numericId) ? numericId : null,
    name: row.name ?? row.nombre ?? '',
    email: row.email ?? '',
    phone: row.phone ?? row.telefono ?? '',
    status,
    role: row.role ?? row.rol ?? 'ventas',
    activo: status === 'activo' ? 1 : 0,
    createdAt: row.createdAt ?? row.created_at ?? null,
    updatedAt: row.updatedAt ?? row.updated_at ?? null,
    sales30: Number(row.sales30 ?? row.ventas30 ?? 0) || 0,
    monthlySales: Array.isArray(row.monthlySales) ? row.monthlySales : [],
    clients30: Number(row.clients30 ?? row.clientes30 ?? 0) || 0,
    ticketsOpen: Number(row.ticketsOpen ?? row.tickets ?? 0) || 0,
    conversionRate: Number(row.conversionRate ?? row.conversion ?? 0) || 0
  };
}

async function apiFetchAgents(){
  if(!USE_REMOTE_AGENTS) return [];
  const resp = await fetch(API_AGENTS_URL, { credentials:'include' });
  const data = await resp.json().catch(()=>({}));
  if(!resp.ok || data.success === false){
    throw new Error(data.error || `Error ${resp.status}`);
  }
  const list = Array.isArray(data.agentes) ? data.agentes : (Array.isArray(data) ? data : []);
  return list.map(normalizeAgent).filter(Boolean);
}

async function apiCreateAgent(payload){
  if(!USE_REMOTE_AGENTS) return Object.assign({ id: crypto.randomUUID() }, payload);
  const resp = await fetch(API_AGENTS_URL, {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    credentials:'include',
    body: JSON.stringify(payload)
  });
  const data = await resp.json().catch(()=>({}));
  if(!resp.ok || data.success === false){
    throw new Error(data.error || `Error ${resp.status}`);
  }
  return data.agente || data.data || payload;
}

async function apiUpdateAgent(payload){
  if(!USE_REMOTE_AGENTS) return payload;
  const resp = await fetch(API_AGENTS_URL, {
    method:'PUT',
    headers:{ 'Content-Type':'application/json' },
    credentials:'include',
    body: JSON.stringify(payload)
  });
  const data = await resp.json().catch(()=>({}));
  if(!resp.ok || data.success === false){
    throw new Error(data.error || `Error ${resp.status}`);
  }
  return data.agente || payload;
}

async function apiDeleteAgent(id){
  if(!USE_REMOTE_AGENTS) return { success:true };
  const resp = await fetch(`${API_AGENTS_URL}?id=${encodeURIComponent(id)}`, {
    method:'DELETE',
    credentials:'include'
  });
  const data = await resp.json().catch(()=>({}));
  if(!resp.ok || data.success === false){
    throw new Error(data.error || `Error ${resp.status}`);
  }
  return data;
}

async function syncAgentsFromServer(){
  if(!USE_REMOTE_AGENTS) return;
  try{
    const remote = await apiFetchAgents();
    if(Array.isArray(remote)){
      store.agents = remote;
      saveStore();
      renderAgents();
    }
  }catch(err){
    console.error('No se pudo cargar agentes remotos', err);
  }
}

const btnNewAgent = $('#btnNewAgent');

if(btnNewAgent){

  btnNewAgent.addEventListener('click', ()=>{

    if(!isAdminRole()){

      alert('Solo un administrador puede crear agentes.');

      return;

    }

    if(agentForm){
      agentForm.dataset.mode = 'new';
      agentForm.dataset.agentNumericId = '';
      agentForm.dataset.agentId = '';
    }
    $('#dlgAgentTitle').textContent = 'Nuevo agente';
    $('#ag_name').value=''; $('#ag_email').value=''; $('#ag_phone').value=''; $('#ag_status').value='activo';
    agentDialog?.showModal();
  });

}

$('#tblAgents').addEventListener('click', async (e)=>{
  const btn = e.target.closest('button[data-act]');
  if(!btn) return;
  const idAttr = btn.getAttribute('data-id');
  const act = btn.getAttribute('data-act');
  if(!idAttr || !act) return;
  const agent = store.agents.find(a=> a.id === idAttr || String(a.numericId) === idAttr);

  if(act==='edit'){

    if(!isAdminRole()){

      alert('Solo un administrador puede editar agentes.');

      return;

    }

    if(agent){
      if(agentForm){
        agentForm.dataset.mode = 'edit';
        agentForm.dataset.agentNumericId = agent.numericId != null ? String(agent.numericId) : '';
        agentForm.dataset.agentId = agent.id;
      }
      $('#dlgAgentTitle').textContent = 'Editar agente';
      $('#ag_name').value = agent.name || '';
      $('#ag_email').value = agent.email || '';
      $('#ag_phone').value = agent.phone || '';
      $('#ag_status').value = agent.status || 'activo';
      agentDialog?.showModal();
    }

  }else if(act==='del'){

    if(!canDeleteAgents()){

      alert('Solo un administrador puede eliminar agentes.');

      return;

    }

    const numericId = agent?.numericId ?? Number(idAttr);
    if(!Number.isFinite(numericId)){
      alert('Id de agente invÃƒÆ’Ã‚Â¡lido.');
      return;
    }

    if(!confirm('Eliminar agente?')) return;

    try{
      await apiDeleteAgent(numericId);
      store.agents = store.agents.filter(a => !(a.id === idAttr || String(a.numericId) === String(numericId)));
      saveStore();
      renderAgents();
      if(USE_REMOTE_AGENTS){ syncAgentsFromServer(); }
    }catch(err){
      console.error(err);
      alert('No se pudo eliminar el agente. ' + (err?.message || ''));
    }

  }

});

agentForm?.addEventListener('submit', async (ev)=>{
  ev.preventDefault();

  if(!isAdminRole()){

    alert('Solo un administrador puede guardar agentes.');

    return;

  }

  const name = $('#ag_name').value.trim();
  const email = $('#ag_email').value.trim();

  if(!name || !email){ alert('Por favor completa Nombre y Correo.'); return; }

  const payload = {
    nombre: name,
    email,
    telefono: $('#ag_phone').value.trim(),
    status: $('#ag_status').value || 'activo',
    rol: 'ventas'
  };

  try{
    let saved;
    if(agentForm.dataset.mode === 'edit'){
      const numericId = Number(agentForm.dataset.agentNumericId || agentForm.dataset.agentId || '0');
      if(!Number.isFinite(numericId) || numericId <= 0){
        throw new Error('Id de agente invÃƒÆ’Ã‚Â¡lido.');
      }
      payload.id = numericId;
      saved = await apiUpdateAgent(payload);
    }else{
      saved = await apiCreateAgent(payload);
    }

    const normalized = normalizeAgent(saved);
    if(normalized){
      const idx = store.agents.findIndex(a => a.id === normalized.id || (normalized.numericId && a.numericId === normalized.numericId));
      if(idx >= 0){
        store.agents[idx] = Object.assign({}, store.agents[idx], normalized);
      }else{
        store.agents.push(normalized);
      }
      saveStore();
      renderAgents();
      if(USE_REMOTE_AGENTS){ syncAgentsFromServer(); }
    }

    agentDialog?.close();
    agentForm.reset();
    agentForm.dataset.mode = 'new';
    agentForm.dataset.agentNumericId = '';
    agentForm.dataset.agentId = '';

  }catch(err){
    console.error(err);
    alert('No se pudo guardar el agente. ' + (err?.message || ''));
  }
});

if(USE_REMOTE_AGENTS){
  syncAgentsFromServer();
}

// ===== Roles (Admins y Managers) =====



function renderRoles(){
  if(!isAdminRole()) return;

  const tbodyA = $("#tblAdmins tbody"); tbodyA.innerHTML="";
  store.admins.forEach(a=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${a.name}</td><td>${a.email}</td><td>${new Date(a.created).toLocaleDateString()}</td>
      <td><button class="btn ghost" data-r="admin" data-act="del" data-id="${a.id}">Eliminar</button></td>`;
    tbodyA.appendChild(tr);
  });

  const tbodyM = $("#tblManagers tbody"); tbodyM.innerHTML="";
  store.managers.forEach(m=>{
    const tr = document.createElement("tr");
    const estado = (m.activo === 1 || m.activo === "1" || m.activo === true) ? "Activo" : "Inactivo";
    const normalizedRole = normalizeRoleValue(m.rol || 'gerente');
    const roleLabel = normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1);
    tr.innerHTML = `<td>${m.name}</td><td>${m.email}</td><td>${m.phone||''}</td><td>${roleLabel}</td><td>${estado}</td>
      <td><button class="btn ghost" data-r="man" data-act="edit" data-id="${m.id}">Editar</button>
      <button class="btn danger" data-r="man" data-act="del" data-id="${m.id}">Eliminar</button></td>`;
    tbodyM.appendChild(tr);
  });
}

renderRoles();







const btnNewAdmin = $('#btnNewAdmin');



if(btnNewAdmin){



  btnNewAdmin.addEventListener('click', ()=>{



    if(!isAdminRole()) return;



    $('#dlgRoleTitle').textContent='Nuevo administrador';



    const frm = $('#frmRole');
 
 
 
    if(frm){ frm.dataset.editId=''; }
 
 
 
    $('#role_name').value=''; $('#role_email').value='';
 
 
 
    $('#role_phone').value='';
 
 
 
    $('#role_role').value='admin';
 
 
 
    $('#role_active').value='1';



    $('#dlgRole').dataset.mode='admin';



    $('#dlgRole').showModal();



  });



}



const btnNewManager = $('#btnNewManager');



if(btnNewManager){



  btnNewManager.addEventListener('click', ()=>{



    if(!isAdminRole()) return;



    $('#dlgRoleTitle').textContent='Nuevo gerente';



    const frm = $('#frmRole');
 
 
 
    if(frm){ frm.dataset.editId=''; }
 
 
 
    $('#role_name').value=''; $('#role_email').value='';
 
 
 
    $('#role_phone').value='';
 
 
 
    $('#role_role').value='gerente';
 
 
 
    $('#role_active').value='1';



    $('#dlgRole').dataset.mode='manager';



    $('#dlgRole').showModal();



  });



}











$("#frmRole").addEventListener('submit', (ev)=>{
  ev.preventDefault();
  if(!isAdminRole()) return;

  const dialog = $("#dlgRole");
  const form = $("#frmRole");
  const mode = dialog?.dataset.mode || 'manager';

  const name = $("#role_name").value.trim();
  const email = $("#role_email").value.trim();
  const phoneInput = document.getElementById('role_phone');
  const phone = phoneInput ? phoneInput.value.trim() : '';
  const roleSelect = document.getElementById('role_role');
  const roleValue = normalizeRoleValue(roleSelect ? roleSelect.value : 'gerente');
  const activeSelect = document.getElementById('role_active');
  const activoValue = (activeSelect && activeSelect.value === '0') ? 0 : 1;

  if(!name || !email){ alert('Por favor completa Nombre y Correo.'); return; }

  if(mode === 'admin'){
    store.admins.push({
      id: crypto.randomUUID(),
      name,
      email,
      created: new Date().toISOString(),
      phone,
      rol: 'admin',
      activo: activoValue
    });
  }else if(mode === 'manager-edit'){
    const editId = form?.dataset.editId || '';
    const idx = store.managers.findIndex(m=>m.id===editId);
    if(idx >= 0){
      const target = store.managers[idx];
      target.name = name;
      target.email = email;
      target.phone = phone;
      target.rol = roleValue || 'gerente';
      target.activo = activoValue;
      target.updated_at = new Date().toISOString();
    }
  }else{
    const now = new Date().toISOString();
  store.managers.push({
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      rol: roleValue || 'gerente',
      activo: activoValue,
      created_at: now,
      updated_at: now
    });
  }

  saveStore();
  renderRoles();
  dialog?.close();
  if(form){
    form.dataset.editId = '';
  }
  if(dialog){
    dialog.dataset.mode = 'manager';
  }
});






document.addEventListener('click', (e)=>{



  if(!isAdminRole()) return;



  const act = e.target.getAttribute('data-act');



  if(!act) return;



  const role = e.target.getAttribute('data-r');



  const id = e.target.getAttribute('data-id');



  if(role==='admin' && act==='del'){



    store.admins = store.admins.filter(a=>a.id!==id);



    saveStore(); renderRoles();



  }



  if(role==='man'){



    const idx = store.managers.findIndex(m=>m.id===id);



    if(act==='del'){



      if(idx>=0){ store.managers.splice(idx,1); saveStore(); renderRoles(); }



    }



    if(act==='edit'){



      const m = store.managers[idx];



      if(!m) return;



      $('#dlgRoleTitle').textContent='Editar gerente';



      const dialog = $("#dlgRole");



      const form = $("#frmRole");



      if(form){ form.dataset.editId = id; }



      if(dialog){ dialog.dataset.mode = 'manager-edit'; }



      $("#role_name").value = m.name || '';



      $("#role_email").value = m.email || '';



      const phoneInput = document.getElementById('role_phone');



      if(phoneInput){ phoneInput.value = m.phone || ''; }



      const roleSelect = document.getElementById('role_role');



      if(roleSelect){ roleSelect.value = normalizeRoleValue(m.rol || 'gerente'); }



      const activeSelect = document.getElementById('role_active');



      if(activeSelect){ activeSelect.value = (m.activo === 1 || m.activo === '1' || m.activo === true) ? '1' : '0'; }



      dialog?.showModal();



    }



  }



});







// ===== Historial =====



function renderHistory(){



  const selAg = document.getElementById('selHistoryAgent');



  if(selAg){



    selAg.innerHTML = '<option value="all">Todos</option>'



      + store.agents.map(a=>`<option value="${a.id}">${a.name}</option>`).join('');



  }



  const list = document.getElementById('historyList');



  if(!list) return;



  const agentSelect = document.getElementById('selHistoryAgent');



  const typeSelect = document.getElementById('selHistoryType');



  const agentId = agentSelect ? (agentSelect.value || 'all') : 'all';



  const t = typeSelect ? (typeSelect.value || 'all') : 'all';



  const escapeHtml = (value)=> String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[ch] || ch));



  const rows = (store.history || [])



    .filter(h => agentId === 'all' ? true : h.agentId === agentId)



    .filter(h => t === 'all' ? true : h.type === t)



    .sort((a,b)=> new Date(b.when) - new Date(a.when))



    .slice(0,100);



  list.innerHTML = '';



  rows.forEach(h => {



    const ag = store.agents.find(a=>a.id===h.agentId);



    const when = (()=>{ try{ return new Date(h.when).toLocaleString(); }catch{return h.when||'';} })();



    const parts = [];



    if(h.company) parts.push(h.company);



    if(h.contact) parts.push(h.contact);



    if(h.stage) parts.push(h.stage);



    const body = parts.length ? parts.join(' - ') : (h.note || '');



    const div = document.createElement('div');



    div.className='event';



    div.innerHTML = `<div class="meta">${escapeHtml(when)} ÃƒÂ¯Ã‚Â¿Ã‚Â½ <strong>${escapeHtml(h.type||'')}</strong> ÃƒÂ¯Ã‚Â¿Ã‚Â½ ${escapeHtml(ag?.name||'Agente')}</div>



      <div>${escapeHtml(body)}</div>`;



    list.appendChild(div);



  });



}



renderHistory();



const historyAgentSel = document.getElementById('selHistoryAgent');



if(historyAgentSel) historyAgentSel.addEventListener('change', renderHistory);



const historyTypeSel = document.getElementById('selHistoryType');



if(historyTypeSel) historyTypeSel.addEventListener('change', renderHistory);



// ===== Exportar =====



const btnExport = $('#btnExport');



if(btnExport){



  btnExport.addEventListener('click', ()=>{



    if(!isAdminRole()){



      alert('Solo un administrador puede exportar datos.');



      return;



    }



    const sep = $('#selExportSep')?.value || ',';



    const rows = [['name','email','phone','status','sales30']].concat(



      store.agents.map(a=>[a.name,a.email,a.phone||'',a.status,a.sales30])



    );



    const csv = rows.map(r=> r.map(x=>String(x).includes(sep)?`"${String(x).replaceAll('"','""')}"`:x).join(sep)).join('\n');



    const blob = new Blob([csv], {type:'text/csv;charset=utf-8'});



    const a = document.createElement('a');



    a.href = URL.createObjectURL(blob);



    a.download = 'agents.csv';



    a.click();



    URL.revokeObjectURL(a.href);



  });



}







// ===== Logout =====



$('#btnLogout').addEventListener('click', ()=>{



  sessionStorage.removeItem('operbett.token');



  sessionStorage.removeItem('operbett.user');



  localStorage.removeItem('operbett.token');



  localStorage.removeItem('operbett.user');



  setSidebarOpen(false);




  fetch('logout.php', { method: 'POST', credentials: 'same-origin' })
    .finally(() => {
      try {
        window.location.replace('index.php');
      } catch (_) {
        window.location.href = 'index.php';
      }
    });



});








// ===== Buscador global =====



$('#globalSearch').addEventListener('input', (e)=>{



  const q = e.target.value.toLowerCase();



  $$('#tblAgents tbody tr').forEach(tr => {



    const hit = tr.textContent.toLowerCase().includes(q);



    tr.style.display = hit ? '' : 'none';



  });



});



























window.addEventListener('message', (event)=>{



  const data = event?.data;



  if(!data || data.type !== 'operbett-crm-history-updated') return;



  try{



    const history = JSON.parse(localStorage.getItem('ob.history') || '[]');



    if(Array.isArray(history)) store.history = history;



  }catch{



    store.history = [];



  }



  try{



    const agents = JSON.parse(localStorage.getItem('ob.agents') || '[]');



    if(Array.isArray(agents)) store.agents = agents;



  }catch{}



  currentAgentRecord = null;



  try{ renderKpis(); }catch{}



  try{ buildCharts(); }catch{}



  try{ renderCrmOverview(crmRangeDays); }catch{}



  try{ renderHistory(); }catch{}



  try{ renderAgents(); }catch{}



});



/* === PATCH: Robust Eliminar handler (no quita nada de lo existente) === */



(function(){



  document.addEventListener('click', function(e){



    const btn = e.target.closest('button');



    if(!btn) return;



    const text = (btn.textContent||'').toLowerCase();



    const act  = btn.getAttribute('data-act');



    if(act === 'del' || text.includes('eliminar')){



      if(!canDeleteAgents()) return;



      // Fallback para asegurar eliminaciÃƒÂ¯Ã‚Â¿Ã‚Â½n



      try{



        const id   = btn.getAttribute('data-id') || '';



        const fila = btn.closest('tr');



        // Si existe el store.agents, eliminar del arreglo y re-renderizar



        if(typeof store !== 'undefined' && Array.isArray(store.agents)){



          const idx = id ? store.agents.findIndex(a=>a.id===id) : -1;



          if(idx >= 0){



            if(confirm('Eliminar agente?')){



              store.agents.splice(idx,1);



              if(typeof saveStore==='function') saveStore();



              if(typeof renderAgents==='function') renderAgents();



            }



            return;



          }



        }



        // Fallback visual: elimina solo la fila de la tabla



        if(fila && confirm('Eliminar fila?')) fila.remove();



      }catch(err){ /* silencioso */ }



    }



  }, true); // en captura para no depender del orden



})();















/* === Ajustes formulario de agente: añadir contraseña y ocultar estatus === */
(function () {
  const $ = (sel) => document.querySelector(sel);

  function ensureAgentFormMods() {
    const frm = $('#frmAgent');
    if (!frm) return;

    try {
      const status = $('#ag_status');
      if (status) {
        const wrap = status.closest('label') || status.parentElement;
        if (wrap) {
          wrap.style.display = 'none';
        }
      }
    } catch (error) {
      console.error(error);
    }

    if (!$('#ag_password')) {
      const email = $('#ag_email');
      if (email) {
        const label = document.createElement('label');
        label.innerHTML = '<span>Contraseña</span><input type="password" id="ag_password" placeholder="********" autocomplete="new-password">';

        const emailWrap = email.closest('label') || email.parentElement;
        if (emailWrap && emailWrap.parentElement) {
          emailWrap.parentElement.insertBefore(label, emailWrap.nextSibling);
        } else {
          frm.appendChild(label);
        }
      }
    }
  }

  document.addEventListener(
    'click',
    (event) => {
      const id = event.target?.id;
      if (
        id === 'btnNewAgent' ||
        id === 'btnEditAgent' ||
        event.target?.getAttribute?.('data-act') === 'edit'
      ) {
        setTimeout(ensureAgentFormMods, 30);
      }
    },
    true
  );

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(ensureAgentFormMods, 80);
  });

  document.addEventListener(
    'submit',
    (event) => {
      if (event.target?.id === 'frmAgent') {
        setTimeout(() => {
          try {
            const name = $('#ag_name')?.value?.trim() || '';
            const email = $('#ag_email')?.value?.trim() || '';
            const phone = $('#ag_phone')?.value?.trim() || '';
            const password = $('#ag_password')?.value?.trim() || '';

            const agentPayload = {
              name,
              email,
              phone,
              password,
            };
            window.lastAgentFormData = agentPayload;

            const isEditMode =
              (
                document.getElementById('frmAgent')?.dataset?.mode || 'new'
              ).toLowerCase() === 'edit';
            if (!isEditMode && name && email && password) {
              try {
                fetch('api/save_agent.php', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(agentPayload),
                })
                  .then((response) => response.json())
                  .then((result) => {
                    if (!result?.ok) {
                      console.error('API save_agent.php', result);
                    }
                  })
                  .catch((apiError) =>
                    console.error('Error al enviar al backend', apiError)
                  );
              } catch (sendError) {
                console.error(sendError);
              }
            }

            if (Array.isArray(window.store?.agents)) {
              const normalizedEmail = email.toLowerCase();
              const emailIndex = window.store.agents.findIndex(
                (agent) => (agent.email || '').toLowerCase() === normalizedEmail
              );
              const agentIndex =
                emailIndex >= 0
                  ? emailIndex
                  : window.store.agents.findIndex(
                      (agent) => (agent.name || '') === name
                    );

              if (agentIndex >= 0) {
                if (password) {
                  window.store.agents[agentIndex].password = password;
                }
                if (!window.store.agents[agentIndex].status) {
                  window.store.agents[agentIndex].status = 'activo';
                }
                window.store.agents[agentIndex].phone =
                  phone || window.store.agents[agentIndex].phone || '';
                if (typeof window.saveStore === 'function') window.saveStore();
                if (typeof window.renderAgents === 'function') window.renderAgents();
              }
            }
          } catch (error) {
            console.error(error);
          }
        }, 30);
      }
    },
    true
  );
})();











// === [PATCH Operbett \u2014 Historial: correcciÃƒÂ¯Ã‚Â¿Ã‚Â½n fuerte de mojibake en tÃƒÂ¯Ã‚Â¿Ã‚Â½tulos/nombres] ===



(function(){



  function fixMojibakeStrong(str){



    if(typeof str !== "string") return str;



    return str



      .replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â/g, "\u2014").replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â¢/g, "\u2014")



      .replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã‹Å“/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â³/g, "?")



      .replace(/ÃƒÆ’Ã‚Â¡/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã‚Â©/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã‚Â­/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã‚Â³/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã‚Âº/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½")



      .replace(/ÃƒÆ’Ã‚Â/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã¢â‚¬Â°/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã‚Â/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã¢â‚¬Å“/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã…Â¡/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½")



      .replace(/ÃƒÆ’Ã‚Â±/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½").replace(/ÃƒÆ’Ã¢â‚¬Ëœ/g, "ÃƒÂ¯Ã‚Â¿Ã‚Â½")



      .replace(/ÃƒÂ¯Ã‚Â¿Ã‚Â½/g, "");



  }



  function sanitizeHistoryList(){



    const list = document.querySelector('#historyList');



    if(!list) return;



    const walker = document.createTreeWalker(list, NodeFilter.SHOW_TEXT, null);



    const nodes = [];



    while(walker.nextNode()) nodes.push(walker.currentNode);



    nodes.forEach(n=>{



      const fixed = fixMojibakeStrong(n.nodeValue);



      if(fixed !== n.nodeValue) n.nodeValue = fixed;



    });



  }



  function hook(fnName){



    try{



      if(typeof window[fnName] === 'function'){



        const orig = window[fnName];



        window[fnName] = function(){



          const r = orig.apply(this, argumenus);



          try{ sanitizeHistoryList(); }catch(e){}



          return r;



        };



      }



    }catch(e){}



  }



  if(document.readyState === 'loading'){



    document.addEventListener('DOMContentLoaded', sanitizeHistoryList);



  } else {



    sanitizeHistoryList();



  }



  ['renderHistoryPatched','renderHistory'].forEach(hook);



})();



// === [/PATCH Operbett] ===

















































































































































































try{
  const raw = localStorage.getItem('operbett.user') || sessionStorage.getItem('operbett.user') || '{}';
  const u = JSON.parse(raw);
  const who = document.getElementById('who');
  if(who && (u && (u.name || u.email))){
    who.textContent = (u.name ? u.name : (u.email||'Conectado'));
  }
}catch(e){}

// ===== Operbett Leads: Guardar + Pintar Tabla con DB =====
(function(){
  function $(s, ctx=document){ return ctx.querySelector(s); }
  function findEl(){ for(const s of arguments){ const el=$(s); if(el) return el; } return null; }
  function pickVal(){ for (const s of arguments){ const el=findEl(s); if(el && 'value' in el) return String(el.value||'').trim(); } return ''; }

  function collectLeadPayload(){
    return {
      company:       pickVal('#inpNombreCliente','#cliente','[name=cliente]','[name=company]','#empresa','#nombreCliente'),
      phone:         pickVal('#inpNumero','#numero','[name=numero]','[name=phone]','#telefono'),
      whatsapp:      pickVal('#inpWhatsapp','#whatsapp','[name=whatsapp]','#numero_ws'),
      email:         pickVal('#inpEmail','[name=email]','[name=correo]'),
      lead_source:   pickVal('#selFuenteLead','#fuente','[name=fuente]','[name=lead_source]','#medioContacto'),
      agent:         pickVal('#selAgente','[name=agente]','[name=agent]','#agenteResponsable'),
      classification:pickVal('#selClasificacion','[name=clasificacion]','[name=classification]') || 'Prospecto',
      industry:      pickVal('#selSector','#sector','[name=sector]','[name=industry]'),
      stage:         pickVal('#selEtapa','#etapa','[name=etapa]','[name=stage]') || 'Contacto',
      date_in:       pickVal('#inpFechaIngreso','[name=fecha_ingreso]','[name=date_in]','#fecha')
    };
  }

  function findLeadsTbody(){
    const candidates = [
      '#leadsTable tbody', '#tblLeads tbody', '[data-role="leads-table"] tbody', '.hst-table tbody', 'table tbody'
    ];
    for(const sel of candidates){ const el=$(sel); if(el) return el; }
    return null;
  }

  function renderLeadsTable(items, append=false){
    const tbody = findLeadsTbody();
    if(!tbody) return;
    if(!append) tbody.innerHTML = '';
    const fmt = (v)=> v==null? '' : String(v);
    items.forEach(it=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${fmt(it.company)}</td>
        <td>
          ${it.phone? `<div>${fmt(it.phone)}</div>`:''}
          ${it.whatsapp? `<div>${fmt(it.whatsapp)}</div>`:''}
          ${it.email? `<div>${fmt(it.email)}</div>`:''}
        </td>
        <td>${fmt(it.lead_source)}</td>
        <td>${fmt(it.agent)}</td>
        <td><span class="chip">${fmt(it.classification||'Prospecto')}</span></td>
        <td>${fmt(it.industry)}</td>
        <td><span class="chip">${fmt(it.stage||'Contacto')}</span></td>
        <td>${fmt(it.date_in || (it.created_at||'').slice(0,10))}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  async function loadLeads(){
    try{
      const r = await fetch('api/leads_list.php?limit=200&order=desc', { credentials:'same-origin' });
      const j = await r.json();
      if(j && j.ok && Array.isArray(j.items)) renderLeadsTable(j.items, false);
    }catch(e){ console.warn('No se pudieron cargar leads', e); }
  }

  async function guardarLead(e){
    if(e) e.preventDefault();
    const payload = collectLeadPayload();
    try{
      const r = await fetch('api/leads_create.php', {
        method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', body: JSON.stringify(payload)
      });
      const j = await r.json();
      if(!r.ok || !j.ok){
        if(r.status===401) return alert('Sesión expirada. Inicia sesión.');
        if(r.status===422 && j.errors){
          const msg = Object.entries(j.errors).map(([k,v])=>`${k}: ${v}`).join('\n');
          return alert('Revisa campos:\n'+msg);
        }
        console.error('Guardar lead error', j); return alert('No se pudo guardar.');
      }
      renderLeadsTable([{...payload, id:j.id}], true);
      alert('Guardado');
    }catch(err){ console.error(err); alert('Error de red'); }
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    loadLeads();
    const btn = findEl('#btnGuardar','[data-action="guardar-lead"]');
    if(btn) btn.addEventListener('click', guardarLead);
    else {
      document.addEventListener('click', (ev)=>{
        const t = ev.target; if(t && t.tagName==='BUTTON' && /guardar/i.test(t.textContent||'')) guardarLead(ev);
      });
    }
  });
})();
