// Botón "Añadir recordatorio" en la vista Clientes (Registros)
(function(){
  function onReady(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true }); else fn(); }
  function qs(sel, root){ return (root||document).querySelector(sel); }
  function el(tag, attrs, html){
    attrs = attrs || {}; var e = document.createElement(tag);
    Object.keys(attrs).forEach(function(k){ if(k==='class') e.className = attrs[k]; else if(k==='hidden') e.hidden = !!attrs[k]; else e.setAttribute(k, attrs[k]); });
    if(html != null) e.innerHTML = html; return e;
  }
  function nowParts(){ var d = new Date(); var pad = function(n){ return (n<10? '0' : '') + n; }; return { ymd: d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()), hm: pad(d.getHours()) + ':' + pad(d.getMinutes()) }; }

  function formHTML(){ var n = nowParts(); return [
    '<form class="add-form" id="rec-form" onsubmit="return false" aria-label="Registrar actividad">',
      '<div class="form-grid form-grid-3">',
        '<label class="col-span-3">',
          '<span>Tipo de actividad</span>',
          '<div class="stage-picker">',
            '<label class="radio-chip"><input type="radio" name="rec-tipo" value="llamada" checked /><span class="etapa etapa--contacto">Llamada</span></label>',
            '<label class="radio-chip"><input type="radio" name="rec-tipo" value="correo" /><span class="etapa etapa--producto">Correo</span></label>',
            '<label class="radio-chip"><input type="radio" name="rec-tipo" value="reunion" /><span class="etapa etapa--cotizacion">Reunión</span></label>',
          '</div>',
        '</label>',

        '<label class="col-span-3">',
          '<span>Lead (existente)</span>',
          '<select id="rec-lead"><option value="">Seleccionar...</option></select>',
        '</label>',
        '<label class="col-span-3">',
          '<span>o Cliente nuevo</span>',
          '<input id="rec-cliente" type="text" placeholder="Nombre del cliente" />',
        '</label>',

        '<label class="col-span-3">',
          '<span>Asunto / detalle</span>',
          '<input id="rec-asunto" type="text" placeholder="Ej: Llamar para seguimiento" />',
        '</label>',

        '<label>',
          '<span>Fecha</span>',
          '<input id="rec-fecha" type="date" lang="es-ES" value="', n.ymd ,'" />',
        '</label>',
        '<label>',
          '<span>Hora</span>',
          '<input id="rec-hora" type="time" value="', n.hm ,'" />',
        '</label>',

        '<label data-extra="llamada">',
          '<span>Duración (min)</span>',
          '<input id="rec-duracion" type="number" min="0" step="1" placeholder="15" />',
        '</label>',
        '<label data-extra="correo" hidden>',
          '<span>Para</span>',
          '<input id="rec-para" type="email" placeholder="cliente@correo.com" />',
        '</label>',
        '<label data-extra="reunion" hidden>',
          '<span>Ubicación / Enlace</span>',
          '<input id="rec-ubicacion" type="text" placeholder="Sala, Zoom, Meet, etc." />',
        '</label>',
      '</div>',
      '<div class="form-actions">',
        '<button type="button" class="btn" data-action="cancel">Cancelar</button>',
        '<button type="submit" class="btn primary" data-action="save">Guardar</button>',
      '</div>',
    '</form>'
  ].join(''); }

  function setup(){
    var panel = qs('#tab-registros'); if(!panel) return;
    if(qs('#rec-add-btn', panel)) return; // evitar duplicados

    var filters = qs('section.filters', panel) || panel.firstElementChild;

    var bar = el('div', { class: 'table-toolbar', 'aria-label': 'Acciones' });
    bar.innerHTML = '<div></div><div class="actions"><button id="rec-add-btn" class="btn primary" type="button">Añadir recordatorio</button></div>';

    var wrapper = el('div', { id: 'rec-form-wrap', hidden: true });

    // Insertar barra y contenedor del form antes de filtros
    if(filters){ panel.insertBefore(bar, filters); panel.insertBefore(wrapper, filters); }
    else { panel.insertBefore(bar, panel.firstChild); panel.insertBefore(wrapper, bar.nextSibling); }

    var btn = qs('#rec-add-btn', panel);
    async function fillLeadsSelect(){
      try{
        var sel = qs('#rec-lead', wrapper); if(!sel) return;
        sel.innerHTML = '<option value="">Seleccionar...</option>';
        var r = await fetch('api/leads_list.php?limit=500&order=desc', { credentials:'same-origin' });
        var j = await r.json();
        (j.items||[]).forEach(function(row){ var o=document.createElement('option'); o.value = row.id; o.textContent = row.company; sel.appendChild(o); });
      }catch(_){ }
    }
    function bindTypeExtras(){
      var radios = Array.prototype.slice.call(wrapper.querySelectorAll('input[name="rec-tipo"]'));
      function update(){ var t = (radios.find(function(r){ return r.checked; })||{}).value || 'llamada';
        ['llamada','correo','reunion'].forEach(function(k){ var elx = wrapper.querySelector('[data-extra="'+k+'"]'); if(elx){ elx.hidden = (k!==t);} });
      }
      radios.forEach(function(r){ r.addEventListener('change', update); }); update();
    }
    btn.addEventListener('click', function(){
      if(wrapper.hidden){ wrapper.innerHTML = formHTML(); wrapper.hidden = false; fillLeadsSelect(); bindTypeExtras(); }
      else { wrapper.hidden = true; wrapper.innerHTML = ''; }
    });

    wrapper.addEventListener('click', function(e){
      var cancel = e.target.closest('[data-action="cancel"]');
      if(cancel){ wrapper.hidden = true; wrapper.innerHTML = ''; }
    });

    wrapper.addEventListener('submit', async function(e){
      var form = e.target.closest('#rec-form'); if(!form) return; e.preventDefault();
      var leadSel = (form.querySelector('#rec-lead')||{}); var leadId = (leadSel && leadSel.value) ? parseInt(leadSel.value, 10) : 0;
      var cliente = (form.querySelector('#rec-cliente')||{}).value || '';
      if(!leadId && !cliente){ try{ (form.querySelector('#rec-cliente')||{}).focus(); }catch(_){} return; }
      var tipo = (form.querySelector('input[name="rec-tipo"]:checked')||{}).value || 'llamada';
      var asunto = (form.querySelector('#rec-asunto')||{}).value || '';
      var fecha = (form.querySelector('#rec-fecha')||{}).value || '';
      var hora = (form.querySelector('#rec-hora')||{}).value || '';
      // Extras por tipo
      var duracion = (form.querySelector('#rec-duracion')||{}).value || '';
      var para = (form.querySelector('#rec-para')||{}).value || '';
      var ubicacion = (form.querySelector('#rec-ubicacion')||{}).value || '';
      var item = { tipo: tipo, cliente: cliente, fecha: fecha, hora: hora };
      if(leadId) item.lead_id = leadId;
      // Notas armadas con extras
      var extras = [];
      if(asunto) extras.push(asunto);
      if(tipo==='llamada' && duracion) extras.push('Duración: '+duracion+' min');
      if(tipo==='correo' && para) extras.push('Para: '+para);
      if(tipo==='reunion' && ubicacion) extras.push('Ubicación: '+ubicacion);
      item.asunto = extras.join(' | ');
      try{
        if(window.Historial && typeof window.Historial.add === 'function'){
          var id = await window.Historial.add(item);
          if(id){ alert('Actividad registrada'); }
          else { alert('No se pudo registrar la actividad'); }
        }
      }catch(_){ alert('Error al registrar actividad'); }
      wrapper.hidden = true; wrapper.innerHTML = '';
    });
  }

  onReady(setup);
})();

