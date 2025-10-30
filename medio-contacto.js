// Manejo del selector "Medio de contacto" en la pestaña Añadir
;(function(){
  function init(){
    var sel = document.getElementById('mc-select');
    var icon = document.getElementById('mc-icon');
    var field = document.getElementById('mc-field');
    var fieldLabel = document.getElementById('mc-field-label');
    var input = document.getElementById('mc-input');
    if(!sel || !icon || !field || !fieldLabel || !input) return;

    var icons = {
      llamada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="16" height="16"><path stroke-width="2" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.12.89.31 1.76.57 2.6a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.48-1.05a2 2 0 0 1 2.11-.45c.84.26 1.71.45 2.6.57A2 2 0 0 1 22 16.92z"/></svg>',
      mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="16" height="16"><path stroke-width="2" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 0l8 7 8-7"/></svg>',
      whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12.09 21.33h-.05c-1.83 0-3.63-.49-5.2-1.42l-.37-.22-3.67.97.98-3.58-.24-.37a9.6 9.6 0 0 1-1.5-5.17C2 6.5 6.55 1.97 12.07 1.93h.04c5.49 0 9.99 4.46 10.03 9.96-.03 5.52-4.56 9.96-10.05 9.96z"/></svg>',
      visita: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="16" height="16"><path stroke-width="2" d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
      recomendado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="16" height="16"><circle cx="9" cy="7" r="4"/><path d="M17 11l2 2 4-4"/><path d="M17 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/></svg>',
      facebook: '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M13 22v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3V2h-3a5 5 0 0 0-5 5v3H6v4h3v8h4z"/></svg>',
      instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="16" height="16"><rect x="3" y="3" width="18" height="18" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.5" y2="6.5"/></svg>',
      linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM0 8h5v16H0zM7 8h5v2.5h.07C12.53 9.37 14.36 8 16.5 8 21 8 22 10.69 22 15v9h-5v-8c0-1.9-.03-4.34-2.64-4.34-2.64 0-3.04 2.06-3.04 4.2V24H7z"/></svg>',
      tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M21 8.5a7.5 7.5 0 0 1-5-2v8.1a6.6 6.6 0 1 1-5-6.4v3.5a3.1 3.1 0 1 0 2.2 3V2h2.8a7.5 7.5 0 0 0 5 2z"/></svg>',
      camara: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="16" height="16"><path stroke-width="2" d="M3 22h18M12 2l9 4v6c0 5-4 9-9 9S3 17 3 12V6l9-4z"/></svg>'
    };

    var config = {
      llamada: { label: 'Número', type: 'tel', placeholder: 'Ej: +54 11 4567-8901' },
      mail: { label: 'Email', type: 'email', placeholder: 'correo@dominio.com' },
      whatsapp: { label: 'WhatsApp', type: 'tel', placeholder: 'Ej: +54911…' },
      visita: { label: 'Lugar/nota', type: 'text', placeholder: 'Dirección o nota de visita' },
      recomendado: { label: 'Quién recomendó', type: 'text', placeholder: 'Nombre de quien recomendó' },
      facebook: { label: 'URL de Facebook', type: 'url', placeholder: 'https://facebook.com/...' },
      instagram: { label: 'URL de Instagram', type: 'url', placeholder: 'https://instagram.com/...' },
      linkedin: { label: 'URL de LinkedIn', type: 'url', placeholder: 'https://linkedin.com/in/...' },
      tiktok: { label: 'URL de Tiktok', type: 'url', placeholder: 'https://tiktok.com/@...' },
      camara: { label: 'Cámara/Contacto', type: 'text', placeholder: 'Nombre de la cámara o contacto' }
    };

    function update(){
      var v = sel.value;
      if(!v){ field.hidden = true; icon.innerHTML=''; return; }
      var c = config[v] || {};
      icon.innerHTML = icons[v] || '';
      field.hidden = false;
      fieldLabel.textContent = c.label || 'Detalle';
      input.type = c.type || 'text';
      input.placeholder = c.placeholder || '';
    }

    sel.addEventListener('change', update);
    update();
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

