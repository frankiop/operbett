// Enhancements for Historial view: add a "Registrar actividad" button and inline forms
// Also hide top Registros/Anadir tabs when Historial is active
(function(){
  function onReady(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function qs(sel, root){ return (root||document).querySelector(sel); }
  function nowParts(){ var d = new Date(); var pad = function(n){ return (n<10? '0' : '') + n; }; return { ymd: d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()), hm: pad(d.getHours()) + ':' + pad(d.getMinutes()) }; }
  function escapeAttr(val){ return String(val == null ? '' : val).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
  function escapeHtml(val){ return String(val == null ? '' : val).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function getClienteNombres(){
    var list = [];
    try{
      if(Array.isArray(window.clientes)) list = window.clientes;
    }catch(_){}
    if(!list || !list.length){
      try{
        var raw = localStorage.getItem('clientesData');
        if(raw){
          var parsed = JSON.parse(raw);
          if(Array.isArray(parsed)) list = parsed;
        }
      }catch(_){}
    }
    var seen = Object.create(null);
    var nombres = [];
    (list || []).forEach(function(c){
      var name = (c && (c.nombre || c.company || c.lead_company || '') || '').trim();
      if(!name || seen[name]) return;
      seen[name] = true;
      nombres.push(name);
    });
    return nombres.sort(function(a,b){ try{ return a.localeCompare(b, 'es'); }catch(_){ return a < b ? -1 : (a > b ? 1 : 0); } });
  }
  function clienteSelectMarkup(value, placeholder){
    var nombres = getClienteNombres();
    var defaultSelected = value ? '' : ' selected';
    var options = ['<option value=""'+ defaultSelected +'>'+ escapeHtml(placeholder || 'Selecciona un cliente') +'</option>'];
    var hasMatch = false;
    nombres.forEach(function(name){
      var selected = value && name === value;
      if(selected) hasMatch = true;
      options.push('<option value="' + escapeAttr(name) + '"' + (selected ? ' selected' : '') + '>' + escapeHtml(name) + '</option>');
    });
    if(value && !hasMatch){
      options.push('<option value="' + escapeAttr(value) + '" selected>' + escapeHtml(value) + '</option>');
    }
    return ['<select id="hf-cliente" required>', options.join(''), '</select>'].join('');
  }
  function typePickerHTML(){ return ['<div class="add-form" role="group" aria-label="Elegir tipo de registro">','<div class="form-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr));">','<button type="button" class="btn" data-action="pick-type" data-tipo="llamada">Llamada</button>','<button type="button" class="btn" data-action="pick-type" data-tipo="correo">Correo</button>','<button type="button" class="btn" data-action="pick-type" data-tipo="reunion">Reunion pendiente</button>','</div>','<div class="form-actions">','<button type="button" class="btn" data-action="cancel">Cerrar</button>','</div>','</div>'].join(''); }
  function formHTML(tipo){ var now = nowParts(); var title = tipo === 'llamada' ? 'Registrar llamada' : (tipo === 'correo' ? 'Registrar envio de correo' : 'Registrar reunion pendiente'); return ['<form class="add-form" id="h-form" onsubmit="return false" aria-label="', title ,'">','<div class="form-grid">','<label class="col-span-2">','<span>Cliente</span>',clienteSelectMarkup('', 'Selecciona un cliente'),'</label>','<label class="col-span-2">','<span>Asunto / detalle</span>','<input id="hf-asunto" type="text" placeholder="Ej: Seguimiento de demo" />','</label>','<label>','<span>Fecha</span>','<input id="hf-fecha" type="date" value="', now.ymd ,'" />','</label>','<label>','<span>Hora</span>','<input id="hf-hora" type="time" value="', now.hm ,'" />','</label>',(tipo === 'llamada' ? ('<label>'+'<span>Duracion (min)</span>'+'<input id="hf-duracion" type="number" min="0" step="1" placeholder="15" />'+'</label>') : ''),(tipo === 'reunion' ? ('<label class="col-span-2">'+'<span>Ubicacion / Enlace</span>'+'<input id="hf-ubicacion" type="text" placeholder="Sala, Zoom, Meet, etc." />'+'</label>') : ''),'</div>','<div class="form-actions">','<button type="button" class="btn" data-action="back">Volver</button>','<button type="submit" class="btn primary" data-action="save">Guardar</button>','</div>','<input type="hidden" id="hf-tipo" value="', tipo ,'" />','</form>'].join(''); }

  function editFormHTML(item){
    item = item || {};
    var tipo = item.tipo || 'llamada';
    var title = 'Editar ' + (tipo==='llamada'?'llamada':(tipo==='correo'?'correo':'reunion'));
    var isCall = tipo === 'llamada';
    var isMeet = tipo === 'reunion';
    var durVal = (typeof item.duracionMin === 'number'? item.duracionMin : '');
    var ubiVal = (item.ubicacion||'').replace(/\"/g,'&quot;');
    var pendiente = !!item.pendiente;
    return [
      '<form class="add-form" id="h-form" onsubmit="return false" aria-label="', title ,'">',
        '<div class="form-grid">',
          '<label class="col-span-2">',
            '<span>Cliente</span>',
            clienteSelectMarkup(item.cliente || '', 'Selecciona un cliente'),
          '</label>',
          '<label class="col-span-2">',
            '<span>Asunto / detalle</span>',
            '<input id="hf-asunto" type="text" value="', (item.asunto||'').replace(/\"/g,'&quot;') ,'" />',
          '</label>',
          '<label>',
            '<span>Fecha</span>',
            '<input id="hf-fecha" type="date" value="', (item.fecha||'') ,'" />',
          '</label>',
          '<label>',
            '<span>Hora</span>',
            '<input id="hf-hora" type="time" value="', (item.hora||'') ,'" />',
          '</label>',
          '<label>',
            '<span>Tipo</span>',
            '<select id="hf-tipo">',
              '<option value="llamada"', (isCall?' selected':''), '>Llamada</option>',
              '<option value="correo"', (tipo==='correo'?' selected':''), '>Correo</option>',
              '<option value="reunion"', (isMeet?' selected':''), '>Reunion</option>',
            '</select>',
          '</label>',
          '<div class="col-span-2" data-type-block="llamada"', (isCall?'':' hidden'), '>',
            '<label>',
              '<span>Duracion (min)</span>',
              '<input id="hf-duracion" type="number" min="0" step="1" value="', durVal ,'" />',
            '</label>',
          '</div>',
          '<div class="col-span-2" data-type-block="reunion"', (isMeet?'':' hidden'), '>',
            '<label class="col-span-2">',
              '<span>Ubicacion / Enlace</span>',
              '<input id="hf-ubicacion" type="text" value="', ubiVal ,'" />',
            '</label>',
            '<label>',
              '<span>Pendiente</span>',
              '<input id="hf-pendiente" type="checkbox"', (pendiente?' checked':''), ' />',
            '</label>',
          '</div>',
        '</div>',
        '<div class="form-actions">',
          '<button type="button" class="btn" data-action="cancel">Cancelar</button>',
          '<button type="submit" class="btn primary" data-action="save">Guardar</button>',
        '</div>',
        '<input type="hidden" id="hf-id" value="', (item.id||'') ,'" />',
      '</form>'
    ].join('');
  }
  function toggleTabsHidden(hide){ var tabs = qs('.tabs'); if(tabs) tabs.hidden = !!hide; }
  function ensureActions(){ var view = qs('#view-historial'); if(!view) return; if(qs('#h-add', view)) return; var toolbar = document.createElement('div'); toolbar.className = 'table-toolbar'; toolbar.setAttribute('aria-label', 'Acciones de historial'); toolbar.innerHTML = '<div></div><div class="actions"><button id="h-add" class="btn primary" type="button">Registrar actividad</button></div>'; var addWrap = document.createElement('div'); addWrap.id = 'h-add-wrap'; addWrap.hidden = true; var filters = qs('section.filters', view); if(filters){ view.insertBefore(toolbar, filters); view.insertBefore(addWrap, filters); } else { view.insertBefore(toolbar, view.firstChild); view.insertBefore(addWrap, view.firstChild.nextSibling); } var btn = qs('#h-add', view); btn.addEventListener('click', function(){ if(addWrap.hidden){ addWrap.innerHTML = typePickerHTML(); addWrap.hidden = false; } else { addWrap.hidden = true; addWrap.innerHTML = ''; } });

    // Abrir edición al pulsar "Editar" en filas del historial
    view.addEventListener('click', function(e){ var b = e.target.closest('[data-action="edit-interaccion"]'); if(!b) return; var id = b.getAttribute('data-id'); if(!window.Historial || typeof window.Historial.get !== 'function') return; var it = window.Historial.get(id); if(!it) return; addWrap.innerHTML = editFormHTML(it); addWrap.hidden = false; });

    addWrap.addEventListener('click', function(e){ var pick = e.target.closest('[data-action="pick-type"]'); if(pick){ var t = pick.getAttribute('data-tipo'); addWrap.innerHTML = formHTML(t); addWrap.hidden = false; return; } var back = e.target.closest('[data-action="back"]'); if(back){ addWrap.innerHTML = typePickerHTML(); return; } var cancel = e.target.closest('[data-action="cancel"]'); if(cancel){ addWrap.hidden = true; addWrap.innerHTML = ''; return; } });

    // Cambiar campos visibles según tipo (solo en modo edición)
    addWrap.addEventListener('change', function(e){
      var sel = e.target.closest('#hf-tipo'); if(!sel) return;
      var t = sel.value;
      Array.prototype.slice.call(addWrap.querySelectorAll('[data-type-block]')).forEach(function(b){ b.hidden = (b.getAttribute('data-type-block') !== t); });
    });

    addWrap.addEventListener('submit', function(e){
      var form = e.target.closest('#h-form'); if(!form) return; e.preventDefault();
      var tipo = (form.querySelector('#hf-tipo')||{}).value || '';
      var cliente = (form.querySelector('#hf-cliente')||{}).value || '';
      var asunto = (form.querySelector('#hf-asunto')||{}).value || '';
      var fecha = (form.querySelector('#hf-fecha')||{}).value || '';
      var hora = (form.querySelector('#hf-hora')||{}).value || '';
      var it = { tipo: tipo, cliente: cliente, asunto: asunto, fecha: fecha, hora: hora };
      if(tipo === 'llamada'){
        var dmin = parseInt((form.querySelector('#hf-duracion')||{}).value, 10);
        if(!isNaN(dmin)) it.duracionMin = dmin; else delete it.duracionMin;
        delete it.ubicacion; delete it.pendiente;
      }
      if(tipo === 'reunion'){
        var ub = (form.querySelector('#hf-ubicacion')||{}).value || '';
        if(ub) it.ubicacion = ub; else delete it.ubicacion;
        var pend = !!((form.querySelector('#hf-pendiente')||{}).checked);
        it.pendiente = pend;
        delete it.duracionMin;
      }
      if(tipo === 'correo'){
        delete it.duracionMin; delete it.ubicacion; delete it.pendiente;
      }
      if(!cliente){ try{ (form.querySelector('#hf-cliente')||{}).focus(); }catch(_){ } return; }
      var editId = (form.querySelector('#hf-id')||{}).value;
      if(editId && window.Historial && typeof window.Historial.update === 'function'){
        window.Historial.update(editId, it);
      } else if(window.Historial && typeof window.Historial.add === 'function'){
        it.status = 'en_proceso';
        window.Historial.add(it);
      }
      addWrap.hidden = true; addWrap.innerHTML = '';
    }); }
  function setup(){ ensureActions(); var view = qs('#view-historial'); if(view){ if(view.hidden === false) toggleTabsHidden(true); var obs = new MutationObserver(function(){ toggleTabsHidden(view.hidden === false); if(view.hidden === false) ensureActions(); }); obs.observe(view, { attributes: true, attributeFilter: ['hidden'] }); } var links = Array.prototype.slice.call(document.querySelectorAll('.sidebar .nav-link')); var navHist = links.find(function(a){ return /Historial/i.test((a.textContent||'')); }); var navCli = links.find(function(a){ return /Clientes/i.test((a.textContent||'')); }); if(navHist){ navHist.addEventListener('click', function(){ setTimeout(function(){ ensureActions(); toggleTabsHidden(true); }, 0); }); } if(navCli){ navCli.addEventListener('click', function(){ setTimeout(function(){ toggleTabsHidden(false); }, 0); }); } }
  onReady(setup);
})();
