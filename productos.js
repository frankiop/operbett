// Manejo de Productos: sector, subcategoría y producto
;(function(){
  function init(){
    var sector = document.getElementById('add-sector');
    var subWrap = document.getElementById('pf-subcat');
    var sub = document.getElementById('add-subcategoria');
    var prodWrap = document.getElementById('pf-producto');
    var prod = document.getElementById('add-producto');
    var form = document.querySelector('#tab-anadir .add-form');
    if(!sector || !subWrap || !sub || !prodWrap || !prod) return;

    var DATA = {
      Software: {
        'CONTPAQI': ['Contabilidad','Nóminas','Factura Electrónica','XML en Línea','Comercial Premium','Comercial Pro','Personía','Contabiliza','iVende'],
        'Microsoft': ['Office 365','Office Profesional','Windows 10','Windows 11','Windows Server 2022'],
        'TSL PLUS': ['Antivirus','Kaspersky','ESET'],
        'Respaldos': ['Back Apps']
      },
      Telecomunicaciones: ['Cableado e Infraestructura','CCTV','Electricidad','Venta de Equipo']
    };

    function fillSelect(sel, arr){
      sel.innerHTML = '';
      var opt0 = document.createElement('option');
      opt0.value = ''; opt0.textContent = 'Seleccionar';
      sel.appendChild(opt0);
      (arr||[]).forEach(function(x){
        var o = document.createElement('option');
        o.value = x; o.textContent = x;
        sel.appendChild(o);
      });
    }

    function onSector(){
      var v = sector.value;
      // reset values
      sub.value = '';
      prod.value = '';
      // default hidden/disabled
      subWrap.hidden = true;
      prodWrap.hidden = true;
      sub.disabled = true;
      prod.disabled = true;
      if(!v){
        return;
      }
      if(v === 'Software'){
        subWrap.hidden = false;
        sub.disabled = false;
        fillSelect(sub, Object.keys(DATA.Software));
        // producto se habilita luego de elegir subcategoría
        prodWrap.hidden = true;
        prod.disabled = true;
        fillSelect(prod, []);
      } else if(v === 'Telecomunicaciones'){
        // Oculta o deshabilita subcategoría y sólo muestra productos
        subWrap.hidden = true;
        sub.disabled = true;
        prodWrap.hidden = false;
        prod.disabled = false;
        fillSelect(prod, DATA.Telecomunicaciones);
      }
    }

    function onSubcat(){
      if(sector.value !== 'Software'){
        prodWrap.hidden = true;
        prod.disabled = true;
        return;
      }
      var cat = sub.value;
      if(!cat){
        prodWrap.hidden = true;
        prod.disabled = true;
        fillSelect(prod, []);
        return;
      }
      var items = (DATA.Software[cat] || []);
      prodWrap.hidden = false;
      prod.disabled = false;
      fillSelect(prod, items);
    }

    sector.addEventListener('change', onSector);
    sub.addEventListener('change', onSubcat);

    // Inicializa estado oculto/visible según selección actual
    onSector();
    onSubcat();

    // Oculta campos dependientes al resetear el formulario
    if(form){
      form.addEventListener('reset', function(){
        setTimeout(function(){
          sector.value = '';
          sub.value = '';
          prod.value = '';
          subWrap.hidden = true;
          prodWrap.hidden = true;
          sub.disabled = true;
          prod.disabled = true;
        }, 0);
      });
    }
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
