<?php
session_start();
if (!isset($_SESSION['user'])) {
  header('Location: index.php');
  exit;
}
if (($_SESSION['user']['role'] ?? 'agent') !== 'admin') {
  header('Location: admin.php'); // si no es admin, envia al CRM
  exit;
}
?>
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Panel Administrador - Operbett</title>
    <link rel="stylesheet" href="admin.css">
    <style>
      body{color:#e8f4ff;}
      .topbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:16px 18px;gap:12px;}
      .topbar h1{margin:0;font-size:20px;}
      .filters{display:flex;flex-wrap:wrap;gap:12px;}
      .filters label{display:flex;align-items:center;color:#4d6776;font-size:14px;gap:6px;}
      .filters select{background:#10252f;color:#e8f4ff;border:1px solid #1f3b49;border-radius:8px;padding:6px 10px;}
      .links{display:flex;flex-wrap:wrap;gap:10px;}
      .btn{color:#fff;background:#1f3b49;border:0;border-radius:10px;padding:10px 14px;text-decoration:none;font-size:14px;display:inline-flex;align-items:center;gap:6px;}
      .tabs{display:flex;gap:8px;padding:0 18px 10px;border-bottom:1px solid rgba(82,118,132,0.35);}
      .tab{background:transparent;border:1px solid rgba(82,118,132,0.35);color:#c5dbe8;border-radius:999px;padding:8px 16px;cursor:pointer;font:500 14px/1 system-ui;}
      .tab.active{background:#1f3b49;color:#fff;border-color:#1f3b49;}
      .panel{display:none;padding:18px;}
      .panel.active{display:block;}
      .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:18px;}
      .kpi{background:var(--card,#0f1b23);border-radius:12px;padding:16px;}
      .kpi h3{margin:0 0 6px;font-size:14px;color:#a9c6d6;text-transform:uppercase;letter-spacing:.06em;}
      .kpi .v{font:600 26px/1.2 system-ui;color:#e8f4ff;}
      .row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;}
      @media(max-width:1100px){.row{grid-template-columns:1fr;}}
      canvas{background:#0a141a;border-radius:12px;padding:8px;}
      .card{background:var(--card,#0f1b23);border-radius:12px;padding:16px;margin-bottom:16px;}
      .card h3{margin:0 0 10px;font-size:16px;color:#cfe7f4;}
      table{width:100%;border-collapse:collapse;}
      thead th{font-size:12px;text-transform:uppercase;letter-spacing:.08em;text-align:left;padding:10px 8px;color:#88aaba;border-bottom:1px solid rgba(82,118,132,0.35);}
      tbody td{padding:10px 8px;border-bottom:1px solid rgba(82,118,132,0.2);}
      tbody tr:hover{background:rgba(31,59,73,0.3);}
      .badge{display:inline-block;padding:3px 8px;border-radius:999px;background:#1f3b49;font-size:11px;text-transform:uppercase;letter-spacing:.08em;}
      form label{display:flex;flex-direction:column;gap:6px;font-size:13px;color:#a9c6d6;margin-bottom:12px;}
      form input,form select{background:#10252f;color:#e8f4ff;border:1px solid #1f3b49;border-radius:8px;padding:8px 10px;font-size:14px;}
      form .actions{display:flex;gap:10px;margin-top:8px;}
      .btn-secondary{background:transparent;border:1px solid rgba(82,118,132,0.35);color:#c5dbe8;border-radius:10px;padding:8px 14px;cursor:pointer;}
      .btn-danger{background:#b9464d;color:#fff;border-radius:8px;padding:6px 10px;border:0;cursor:pointer;}
      .flash{padding:10px 12px;border-radius:10px;margin-bottom:12px;font-size:13px;}
      .flash.error{background:rgba(185,70,77,0.2);color:#f3b5ba;border:1px solid rgba(185,70,77,0.35);}
      .flash.success{background:rgba(77,185,124,0.2);color:#b4f1d2;border:1px solid rgba(77,185,124,0.35);}
      .table-actions{display:flex;gap:8px;}
      .table-actions button{font-size:12px;padding:6px 10px;border-radius:8px;border:0;cursor:pointer;}
      .table-actions .edit{background:#1f3b49;color:#fff;}
      .table-actions .delete{background:#8a1f2a;color:#fff;}
    </style>
  </head>
  <body>
    <header class="topbar">
      <h1>Hola, <?=htmlspecialchars($_SESSION['user']['name'])?></h1>
      <div class="filters">
        <label>Rango
          <select id="f-days">
            <option value="7">7 d&iacute;as</option>
            <option value="30" selected>30 d&iacute;as</option>
            <option value="90">90 d&iacute;as</option>
          </select>
        </label>
        <label>Agente
          <select id="f-agent">
            <option value="">Todos</option>
          </select>
        </label>
      </div>
      <div class="links">
        <a class="btn" href="admin.php">Abrir CRM</a>
        <a class="btn" href="logout.php">Salir</a>
      </div>
    </header>

    <nav class="tabs">
      <button class="tab active" data-tab="overview">Resumen</button>
      <button class="tab" data-tab="agents">Gesti&oacute;n de agentes</button>
    </nav>

    <section id="tab-overview" class="panel active">
      <section class="cards">
        <div class="kpi"><h3>Leads del periodo</h3><div class="v" id="kpi-leads">0</div></div>
        <div class="kpi"><h3>Clientes convertidos</h3><div class="v" id="kpi-conv">0</div></div>
        <div class="kpi"><h3>Tasa de cierre</h3><div class="v" id="kpi-rate">0%</div></div>
        <div class="kpi"><h3>Ingresos estimados</h3><div class="v" id="kpi-rev">$0</div></div>
      </section>

      <section class="row">
        <div class="card">
          <h3>Rendimiento semanal</h3>
          <canvas id="chart1" width="600" height="260"></canvas>
        </div>
        <div class="card">
          <h3>Top fuentes de leads</h3>
          <canvas id="chart2" width="600" height="260"></canvas>
        </div>
      </section>

      <section class="card">
        <h3>Resumen por agente</h3>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Agente</th>
                <th>Leads</th>
                <th>Clientes</th>
                <th>Prospectos</th>
                <th>Perdidos</th>
                <th>Tasa</th>
              </tr>
            </thead>
            <tbody id="agents-summary-body">
              <tr><td colspan="6">Sin datos por mostrar.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <section id="tab-agents" class="panel">
      <section class="card">
        <h3 id="agent-form-title">Nuevo agente</h3>
        <div id="agents-message" class="flash" style="display:none"></div>
        <form id="agent-form" autocomplete="off">
          <input type="hidden" name="id" id="agent-id">
          <label>Nombre completo
            <input type="text" name="name" id="agent-name" required>
          </label>
          <label>Correo electr&oacute;nico
            <input type="email" name="email" id="agent-email" required>
          </label>
          <label>Rol
            <select name="role" id="agent-role">
              <option value="agent" selected>Agente</option>
              <option value="admin">Administrador</option>
            </select>
          </label>
          <label>Contrase&ntilde;a
            <input type="password" name="password" id="agent-password" placeholder="Genera una clave">
          </label>
          <div class="actions">
            <button type="submit" class="btn">Guardar</button>
            <button type="button" class="btn-secondary" id="agent-cancel" style="display:none">Cancelar</button>
          </div>
        </form>
        <small style="color:#88aaba;display:block;margin-top:8px;">La contrase&ntilde;a es obligatoria al crear un usuario y opcional al editar.</small>
      </section>

      <section class="card">
        <h3>Agentes registrados</h3>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Creado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="agents-table-body">
              <tr><td colspan="5">Sin agentes registrados.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <script>
      const ctx1 = document.getElementById('chart1').getContext('2d');
      const ctx2 = document.getElementById('chart2').getContext('2d');
      const colors = ['#3aa2da','#59c1a8','#d4a72c','#cb6f6f','#7b6fd1','#6dbf5f','#ef8f3a','#5f9df2'];

      function drawBars(ctx, labels, data){
        const w = ctx.canvas.width, h = ctx.canvas.height;
        ctx.clearRect(0,0,w,h);
        const pad = 28, bw = Math.max(6, (w - pad*2)/Math.max(1,data.length) - 6), max = Math.max(1, ...data);
        ctx.strokeStyle = '#244454'; ctx.lineWidth = 1; ctx.beginPath();
        for(let i=0;i<=4;i++){ const y = pad + (h-pad*2) * (i/4); ctx.moveTo(pad,y); ctx.lineTo(w-pad,y); }
        ctx.stroke();
        data.forEach((v,i)=>{
          const x = pad + i*(bw+6);
          const bh = (h-pad*2) * (v/max);
          ctx.fillStyle = colors[i % colors.length];
          ctx.fillRect(x, h - pad - bh, bw, bh);
          if(i%3===0){ ctx.fillStyle='#89a8b9'; ctx.font='11px system-ui'; ctx.fillText((labels[i]||'').slice(5), x, h-6); }
        });
      }

      function drawPie(ctx, parts){
        const w = ctx.canvas.width, h = ctx.canvas.height, r = Math.min(w,h)/2 - 20;
        const cx = w/2, cy = h/2; const sum = parts.reduce((a,b)=>a+b.v,0) || 1;
        let a0 = -Math.PI/2;
        parts.forEach((p,i)=>{
          const a1 = a0 + 2*Math.PI*(p.v/sum);
          ctx.beginPath(); ctx.moveTo(cx,cy); ctx.fillStyle = colors[i%colors.length];
          ctx.arc(cx,cy,r,a0,a1); ctx.closePath(); ctx.fill(); a0 = a1;
        });
        ctx.font='12px system-ui'; ctx.fillStyle='#a9c6d6';
        parts.slice(0,6).forEach((p,i)=>{ ctx.fillText(p.k+': '+p.v, 12, 20+16*i); });
      }

      function renderAgentsSummary(rows){
        const tbody = document.getElementById('agents-summary-body');
        if(!tbody) return;
        tbody.innerHTML = '';
        if(!rows || !rows.length){
          const tr = document.createElement('tr');
          tr.innerHTML = '<td colspan="6">Sin datos por mostrar.</td>';
          tbody.appendChild(tr);
          return;
        }
        rows.forEach((row)=>{
          const leads = Number(row.c||0);
          const clientes = Number(row.clientes||0);
          const prospectos = Number(row.prospectos||0);
          const perdidos = Number(row.perdidos||0);
          const rate = leads ? Math.round((clientes / leads) * 100) : 0;
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${row.a || 'Sin asignar'}</td>
            <td>${leads.toLocaleString()}</td>
            <td>${clientes.toLocaleString()}</td>
            <td>${prospectos.toLocaleString()}</td>
            <td>${perdidos.toLocaleString()}</td>
            <td>${rate}%</td>
          `;
          tbody.appendChild(tr);
        });
      }

      async function loadMetrics(){
        const days = document.getElementById('f-days').value;
        const agent = document.getElementById('f-agent').value;
        const url = new URL('api/leads_metrics.php', location.href);
        url.searchParams.set('days', days);
        if(agent) url.searchParams.set('agent', agent);
        const r = await fetch(url, { credentials:'same-origin' });
        if(!r.ok) throw new Error('metrics');
        return await r.json();
      }

      async function refresh(){
        try{
          const m = await loadMetrics();
          const sel = document.getElementById('f-agent');
          if(sel && sel.options.length <= 1 && Array.isArray(m.agents)){
            m.agents.forEach(a=>{
              if(!a) return;
              const o=document.createElement('option');
              o.value=o.textContent=a;
              sel.appendChild(o);
            });
          }
          const leads = m.totals && m.totals.leads ? Number(m.totals.leads) : 0;
          const conv = m.totals && m.totals.clientes ? Number(m.totals.clientes) : 0;
          const rate = Math.round((conv/Math.max(1,leads))*100);
          document.getElementById('kpi-leads').textContent = leads.toLocaleString();
          document.getElementById('kpi-conv').textContent = conv.toLocaleString();
          document.getElementById('kpi-rate').textContent = rate+'%';
          document.getElementById('kpi-rev').textContent = '$'+(conv*120).toLocaleString();

          const labels = (m.daily||[]).map(x=>x.d);
          const values = (m.daily||[]).map(x=>parseInt(x.c,10)||0);
          drawBars(ctx1, labels, values);

          const parts = (m.by_source||[]).map(x=>({k:x.s, v:parseInt(x.c,10)||0}));
          ctx2.clearRect(0,0,ctx2.canvas.width, ctx2.canvas.height);
          drawPie(ctx2, parts);

          renderAgentsSummary(m.by_agent || []);
        }catch(e){ console.error('metrics error', e); }
      }

      document.getElementById('f-days').addEventListener('change', refresh);
      document.getElementById('f-agent').addEventListener('change', refresh);

      document.querySelectorAll('.tab').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          const tab = btn.dataset.tab;
          document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active', b===btn));
          document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active', p.id === 'tab-'+tab));
          if(tab === 'agents'){ loadAgents(); }
        });
      });

      const agentForm = document.getElementById('agent-form');
      const agentMessage = document.getElementById('agents-message');
      const agentCancel = document.getElementById('agent-cancel');
      const agentsTableBody = document.getElementById('agents-table-body');
      const agentFormTitle = document.getElementById('agent-form-title');
      let agentsCache = [];

      function showAgentMessage(text, type='success'){
        if(!agentMessage) return;
        agentMessage.textContent = text;
        agentMessage.className = 'flash ' + type;
        agentMessage.style.display = 'block';
        setTimeout(()=>{ agentMessage.style.display = 'none'; }, 4000);
      }

      function resetAgentForm(){
        if(!agentForm) return;
        agentForm.reset();
        document.getElementById('agent-id').value = '';
        document.getElementById('agent-role').value = 'agent';
        agentFormTitle.textContent = 'Nuevo agente';
        agentCancel.style.display = 'none';
      }

      function fillAgentForm(user){
        document.getElementById('agent-id').value = user.id;
        document.getElementById('agent-name').value = user.name || '';
        document.getElementById('agent-email').value = user.email || '';
        document.getElementById('agent-role').value = user.role || 'agent';
        document.getElementById('agent-password').value = '';
        agentFormTitle.textContent = 'Editar agente';
        agentCancel.style.display = 'inline-flex';
      }

      function renderAgentsTable(){
        if(!agentsTableBody) return;
        agentsTableBody.innerHTML = '';
        if(!agentsCache.length){
          const tr = document.createElement('tr');
          tr.innerHTML = '<td colspan="5">Sin agentes registrados.</td>';
          agentsTableBody.appendChild(tr);
          return;
        }
        agentsCache.forEach(user=>{
          const tr = document.createElement('tr');
          const created = user.created_at ? new Date(user.created_at.replace(' ', 'T')) : null;
          tr.innerHTML = `
            <td>${user.name || ''}</td>
            <td>${user.email || ''}</td>
            <td><span class="badge">${(user.role || 'agent').toUpperCase()}</span></td>
            <td>${created ? created.toLocaleDateString() : ''}</td>
            <td>
              <div class="table-actions">
                <button type="button" class="edit" data-action="edit" data-id="${user.id}">Editar</button>
                <button type="button" class="delete" data-action="delete" data-id="${user.id}">Eliminar</button>
              </div>
            </td>
          `;
          agentsTableBody.appendChild(tr);
        });
      }

      async function loadAgents(){
        try{
          const r = await fetch('api/users_list.php', { credentials:'same-origin' });
          if(!r.ok) throw new Error('users_list');
          const data = await r.json();
          if(data && data.ok){
            agentsCache = Array.isArray(data.items) ? data.items : [];
            renderAgentsTable();
          }
        }catch(e){
          console.error('users_list error', e);
          showAgentMessage('No se pudieron cargar los agentes', 'error');
        }
      }

      async function submitAgentForm(ev){
        ev.preventDefault();
        const formData = new FormData(agentForm);
        const id = formData.get('id');
        const payload = {
          name: formData.get('name')?.trim(),
          email: formData.get('email')?.trim(),
          role: formData.get('role') || 'agent'
        };
        const password = formData.get('password')?.trim();
        if(id){
          payload.id = Number(id);
          if(password){ payload.password = password; }
          try{
            const r = await fetch('api/users_update.php', {
              method:'POST',
              headers:{'Content-Type':'application/json'},
              credentials:'same-origin',
              body: JSON.stringify(payload)
            });
            const data = await r.json();
            if(!r.ok || !data.ok){
              const msg = (data && data.error) ? data.error : 'No se pudo actualizar';
              if(data && data.errors){ showAgentMessage(Object.values(data.errors).join(', '), 'error'); }
              else showAgentMessage(msg, 'error');
              return;
            }
            showAgentMessage('Agente actualizado correctamente');
            resetAgentForm();
            loadAgents();
          }catch(e){
            console.error('update agent', e);
            showAgentMessage('No se pudo actualizar el agente', 'error');
          }
        }else{
          if(!password){
            showAgentMessage('La contrase\u00f1a es obligatoria al crear un usuario', 'error');
            return;
          }
          payload.password = password;
          try{
            const r = await fetch('api/users_create.php', {
              method:'POST',
              headers:{'Content-Type':'application/json'},
              credentials:'same-origin',
              body: JSON.stringify(payload)
            });
            const data = await r.json();
            if(!r.ok || !data.ok){
              const msg = (data && data.error) ? data.error : 'No se pudo crear';
              if(data && data.errors){ showAgentMessage(Object.values(data.errors).join(', '), 'error'); }
              else showAgentMessage(msg, 'error');
              return;
            }
            showAgentMessage('Agente creado correctamente');
            resetAgentForm();
            loadAgents();
          }catch(e){
            console.error('create agent', e);
            showAgentMessage('No se pudo crear el agente', 'error');
          }
        }
      }

      async function deleteAgent(id){
        if(!confirm('\u00bfEliminar este usuario?')) return;
        try{
          const r = await fetch('api/users_delete.php', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            credentials:'same-origin',
            body: JSON.stringify({ id })
          });
          const data = await r.json();
          if(!r.ok || !data.ok){
            const msg = (data && data.error) ? data.error : 'No se pudo eliminar';
            if(msg === 'cant_delete_self'){ showAgentMessage('No puedes eliminar tu propia cuenta', 'error'); }
            else if(msg === 'last_admin'){ showAgentMessage('Mant&eacute;n al menos un administrador activo', 'error'); }
            else showAgentMessage(msg, 'error');
            return;
          }
          showAgentMessage('Agente eliminado');
          loadAgents();
        }catch(e){
          console.error('delete agent', e);
          showAgentMessage('No se pudo eliminar el agente', 'error');
        }
      }

      agentForm.addEventListener('submit', submitAgentForm);
      agentCancel.addEventListener('click', resetAgentForm);
      agentsTableBody.addEventListener('click', (ev)=>{
        const btn = ev.target.closest('button[data-action]');
        if(!btn) return;
        const id = Number(btn.dataset.id);
        if(!id) return;
        if(btn.dataset.action === 'edit'){
          const user = agentsCache.find(u=>Number(u.id) === id);
          if(user){ fillAgentForm(user); }
        }else if(btn.dataset.action === 'delete'){
          deleteAgent(id);
        }
      });

      refresh();
    </script>
  </body>
</html>
