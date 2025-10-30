const logArea = document.createElement('pre');
logArea.style.position = 'fixed';
logArea.style.zIndex = '9999';
logArea.style.bottom = '8px';
logArea.style.right = '8px';
logArea.style.maxWidth = '40vw';
logArea.style.maxHeight = '40vh';
logArea.style.overflow = 'auto';
logArea.style.padding = '12px';
logArea.style.background = 'rgba(15,23,42,0.85)';
logArea.style.color = '#fbbf24';
logArea.style.fontSize = '12px';
logArea.style.fontFamily = 'ui-monospace, SFMono-Regular, SFMono, Consolas, Liberation Mono, Menlo, monospace';
logArea.style.border = '1px solid rgba(251,191,36,0.4)';
logArea.style.borderRadius = '8px';
logArea.textContent = 'diag...\n';
document.body.appendChild(logArea);

function log(msg){
  var time = new Date().toISOString().slice(11,19);
  logArea.textContent += '[' + time + '] ' + msg + '\n';
}

log('DOM listo, cargando app.js');

window.addEventListener('error', function(ev){
  try{
    var src = ev.filename ? (ev.filename.split('/').slice(-1)[0] + ':' + ev.lineno) : 'sin-origen';
    log('ERROR ' + src + ' -> ' + ev.message);
  }catch(_){}
});

window.addEventListener('unhandledrejection', function(ev){
  var reason = ev && ev.reason;
  var msg;
  if(!reason){ msg = 'Promise rejection sin detalle'; }
  else if(typeof reason === 'string'){ msg = reason; }
  else if(reason && reason.message){ msg = reason.message; }
  else { try{ msg = JSON.stringify(reason); }catch(_){ msg = String(reason); } }
  log('REJECTION: ' + msg);
});

window.__diag = log;
