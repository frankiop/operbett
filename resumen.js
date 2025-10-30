    // Crear vista Resumen
    var view = document.createElement('section');
    view.id = 'view-resumen';
    view.hidden = true;
    view.innerHTML = [
      '<h2 style="margin:0 0 10px 0; font-size:18px;">Resumen</h2>',
      '<div class="resumen-grid">',
        '<section class="chart-card">',
          '<header class="chart-title">Categoría más vendida</header>',
          '<canvas id="ch-categoria" height="220"></canvas>',
        '</section>',
        '<section class="chart-card">',
          '<header class="chart-title">Subcategoría más vendida</header>',
          '<canvas id="ch-subcategoria" height="220"></canvas>',
        '</section>',
        '<section class="chart-card">',
          '<header class="chart-title">Producto más vendido</header>',
          '<canvas id="ch-producto" height="220"></canvas>',
        '</section>',
        '<section class="chart-card">',
          '<header class="chart-title">Medios de contacto más utilizados</header>',
          '<canvas id="ch-medios" height="240"></canvas>',
        '</section>',
      '</div>'
    ].join('');
    container.appendChild(view);

    // Navegación lateral
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.sidebar .nav-link'));
    var navClientes = navLinks.find(function(a){ return /Clientes/i.test((a.textContent||'')); });
    var navResumen = navLinks.find(function(a){ return /Resumen/i.test((a.textContent||'')); });
    var tabs = document.querySelector('.tabs');

    function setActiveNav(active){
      navLinks.forEach(function(a){ a.classList.toggle('is-active', a === active); });
    }

    function showResumen(e){
      if(e) e.preventDefault();
      // Oculta otras vistas preservando su estado previo
      Array.prototype.slice.call(container.children).forEach(function(ch){
        if(ch === view) return;
        try { ch.dataset.prevHidden = ch.hidden ? '1' : '0'; } catch(_){ }
        ch.hidden = true;
      });
      view.hidden = false;
      if(tabs){ tabs.hidden = true; try{ tabs.style.setProperty('display','none','important'); }catch(_){} }
      setActiveNav(navResumen);
      // Oculta Historial si estuviera visible y limpia su marca
      try{ var vh = document.getElementById('view-historial'); if(vh) vh.hidden = true; }catch(_){ }
      try{ var cont = document.querySelector('.app-shell .container'); if(cont) cont.classList.remove('is-historial'); }catch(_){ }
      renderAll();
    }

    function showClientes(e){
      if(e) e.preventDefault();
      var wasVisible = (view.hidden === false);
      view.hidden = true;
      // Asegura ocultar Historial si está visible
      try{ var vh = document.getElementById('view-historial'); if(vh) vh.hidden = true; }catch(_){ }
      if(tabs){ tabs.hidden = false; try{ tabs.style.removeProperty('display'); }catch(_){} }
      if(wasVisible) Array.prototype.slice.call(container.children).forEach(function(ch){
        if (ch === view) return;
        var hadPrev = (ch.dataset && (typeof ch.dataset.prevHidden !== 'undefined'));
        var wasHidden = hadPrev && ch.dataset.prevHidden === '1';
        try { if (ch.dataset) delete ch.dataset.prevHidden; } catch(_){ }
        if(hadPrev) ch.hidden = wasHidden;
      });
      setActiveNav(navClientes);
    }

    if(navResumen) navResumen.addEventListener('click', showResumen);
    // Evitar doble manejo: el clic de "Clientes" lo procesa app.js

    // Utilidades de render
    var palette = ['#60a5fa','#f472b6','#22c55e','#f59e0b','#a78bfa','#ef4444','#2dd4bf','#eab308','#38bdf8','#fb7185'];

    function dprSize(canvas){
      var ratio = window.devicePixelRatio || 1;
      var rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(300, rect.width) * ratio;
      canvas.height = canvas.height * ratio; // usa el alto definido en atributo
      var ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      return ctx;
    }

    function clear(ctx, canvas){
      var rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
    }

    function barChart(canvas, labels, values, opts){
      var ctx = dprSize(canvas);
      var rect = canvas.getBoundingClientRect();
      clear(ctx, canvas);
      if(!values || !values.length){
        ctx.fillStyle = '#94a3b8';
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillText('Sin datos', 12, 20);
        return;
      }
      var maxV = Math.max.apply(null, values) || 1;
      var maxIdx = values.indexOf(maxV);
      var padding = { t: 18, r: 16, b: 28, l: 36 };
      var chartW = rect.width - padding.l - padding.r;
      var chartH = rect.height - padding.t - padding.b;
      var n = values.length;
      var barW = Math.max(12, Math.min(48, chartW / (n*1.6)));
      var gap = Math.max(6, (chartW - n*barW)/Math.max(1,(n-1)) );
      var total = values.reduce(function(s,a){ return s + (a||0); }, 0) || 1;

      // Ejes simples
      ctx.strokeStyle = 'rgba(148,163,184,0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.l, rect.height - padding.b);
      ctx.lineTo(rect.width - padding.r, rect.height - padding.b);
      ctx.stroke();

      // Animación
      var start = performance.now();
      (function anim(t){
        var now = performance.now();
        var p = Math.min(1, (now - start)/650); // 650ms
        clear(ctx, canvas);
        // eje x
        ctx.strokeStyle = 'rgba(148,163,184,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding.l, rect.height - padding.b);
        ctx.lineTo(rect.width - padding.r, rect.height - padding.b);
        ctx.stroke();
        // barras
        for(var i=0;i<n;i++){
          var x = padding.l + i*(barW + gap);
          var h = chartH * (values[i]/maxV) * p;
          var y = rect.height - padding.b - h;
          var color = palette[i % palette.length];
          // gradiente vertical
          var grad = ctx.createLinearGradient(0, y, 0, y+h);
          grad.addColorStop(0, color);
          grad.addColorStop(1, 'rgba(255,255,255,0.06)');
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, barW, h);
          // nombre y porcentaje sobre cada barra
          var pct = Math.round(((values[i]||0)/total)*1000)/10; // 0.1%
          var topY = y - 6;
          var centerX = x + barW/2;
          var labelText = (labels[i]||'') + ' ' + pct + '%';
          // contorno para legibilidad sobre fondos variables
          ctx.save();
          ctx.textAlign = 'center';
          ctx.font = '12px system-ui, sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(15,23,42,0.85)';
          ctx.strokeText(labelText, centerX, topY);
          ctx.fillStyle = '#e5e7eb';
          ctx.fillText(labelText, centerX, topY);
          ctx.restore();
          // resaltar el más alto
          if(i === maxIdx){
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.35)';
            ctx.lineWidth = 2;
            ctx.strokeRect(x-1, y-1, barW+2, h+2);
            ctx.restore();
          }
          // etiqueta de eje X
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '12px system-ui, sans-serif';
          var txt = labels[i];
          var tx = x + barW/2 - Math.min(ctx.measureText(txt).width, barW*2)/2;
          ctx.save();
          ctx.globalAlpha = 0.9;
          ctx.fillText(txt, Math.max(padding.l, tx), rect.height - padding.b + 16);
          ctx.restore();
        }
        if(p < 1) requestAnimationFrame(anim);
      })();
    }

    function donutChart(canvas, series){
      var ctx = dprSize(canvas);
      var rect = canvas.getBoundingClientRect();
      clear(ctx, canvas);
      if(!series || !series.length){
        ctx.fillStyle = '#94a3b8';
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillText('Sin datos', 12, 20);
        return;
      }
      var cx = rect.width/2, cy = (rect.height/2)+4;
      var r = Math.min(rect.width, rect.height)*0.35;
      var inner = r*0.58;
      var total = series.reduce(function(s,a){ return s + (a.value||0); }, 0) || 1;
      var start = performance.now();
      (function anim(){
        var p = Math.min(1, (performance.now()-start)/800);
        clear(ctx, canvas);
        var a0 = -Math.PI/2; // empieza arriba
        var mids = [];
        for(var i=0;i<series.length;i++){
          var frac = (series[i].value||0)/total;
          var a1 = a0 + (Math.PI*2*frac)*p;
          ctx.beginPath();
          ctx.arc(cx, cy, r, a0, a1);
          ctx.arc(cx, cy, inner, a1, a0, true);
          ctx.closePath();
          ctx.fillStyle = series[i].color || palette[i%palette.length];
          ctx.fill();
          // guardar ángulo medio para etiquetas
          var mid = a0 + (a1 - a0)/2;
          mids.push({ mid: mid, frac: frac, color: ctx.fillStyle, label: series[i].label||'' });
          a0 = a1;
        }
        // etiqueta central
        ctx.fillStyle = '#e5e7eb';
        ctx.font = '14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Total: ' + total, cx, cy+5);
        // nombres y porcentajes alrededor del anillo
        ctx.font = '12px system-ui, sans-serif';
        for(var j=0;j<mids.length;j++){
          var m = mids[j];
          var pct = Math.round((m.frac*100)*10)/10;
          if(pct < 3) continue; // evita saturación con segmentos minúsculos
          var lx = cx + Math.cos(m.mid) * (r + 12);
          var ly = cy + Math.sin(m.mid) * (r + 12);
          var tx = cx + Math.cos(m.mid) * (r + 32);
          var ty = cy + Math.sin(m.mid) * (r + 32);
          ctx.strokeStyle = 'rgba(148,163,184,0.5)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          var text = (m.label||'') + ' ' + pct + '%';
          ctx.textAlign = (Math.cos(m.mid) >= 0 ? 'left' : 'right');
          // contorno para legibilidad
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(15,23,42,0.85)';
          ctx.strokeText(text, tx, ty);
          ctx.fillStyle = '#e5e7eb';
          ctx.fillText(text, tx, ty);
        }
        if(p<1) requestAnimationFrame(anim);
      })();
      // leyenda
      var y = 20;
      for(var i=0;i<series.length;i++){
        var color = series[i].color || palette[i%palette.length];
        ctx.fillStyle = color;
        ctx.fillRect(12, y-10, 10, 10);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '12px system-ui, sans-serif';
        ctx.fillText(series[i].label + ' (' + series[i].value + ')', 28, y);
        y += 16;
      }
    }

    function countBy(arr, key){
      var map = Object.create(null);
      (arr||[]).forEach(function(it){
        var v = (it && it[key]) || '';
        if(!v) return;
        map[v] = (map[v]||0) + 1;
      });
      var labels = Object.keys(map);
      var values = labels.map(function(k){ return map[k]; });
      return { labels: labels, values: values };
    }

    function gather(){
      var cat = countBy((window.clientes||[]), 'sector');
      var sub = countBy((window.clientes||[]), 'subcategoria');
      var pro = countBy((window.clientes||[]), 'producto');
      var mediosList = (window.Historial && typeof window.Historial.list === 'function') ? window.Historial.list() : [];
      var mediosMap = Object.create(null);
      (mediosList||[]).forEach(function(x){ var k = x.tipo || ''; if(!k) return; mediosMap[k] = (mediosMap[k]||0) + 1; });
      var medios = Object.keys(mediosMap).map(function(k, i){ return { label: k.charAt(0).toUpperCase()+k.slice(1), value: mediosMap[k], color: palette[i%palette.length] }; });
      return { cat: cat, sub: sub, pro: pro, medios: medios };
    }

    function renderAll(){
      var data = gather();
      var c1 = document.getElementById('ch-categoria');
      var c2 = document.getElementById('ch-subcategoria');
      var c3 = document.getElementById('ch-producto');
      var c4 = document.getElementById('ch-medios');
      if(c1) barChart(c1, data.cat.labels, data.cat.values, {});
      if(c2) barChart(c2, data.sub.labels, data.sub.values, {});
      if(c3) barChart(c3, data.pro.labels, data.pro.values, {});
      if(c4) donutChart(c4, data.medios);
    }

    // Exponer API mínima para refrescar
    window.Resumen = { render: renderAll };
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();