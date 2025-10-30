<?php
require __DIR__ . '/_bootstrap.php';

function g(string $k, $def=null){ return $_GET[$k] ?? $_POST[$k] ?? $def; }

$days = max(1, (int) g('days', 30));
$toStr = (string) g('to', 'today');
try { $to = new DateTime($toStr); } catch(Throwable $e){ $to = new DateTime('today'); }
$from = clone $to; $from->modify('-'.$days.' days');

$filters = ['date_in BETWEEN ? AND ?'];
$params  = [$from->format('Y-m-d'), $to->format('Y-m-d')];

$opt = [
  'agent' => ['col'=>'agent'],
  'source'=> ['col'=>'lead_source'],
  'stage' => ['col'=>'stage'],
  'classification' => ['col'=>'classification'],
];
foreach($opt as $q => $cfg){
  $v = trim((string)(g($q, '')));
  if($v !== ''){ $filters[] = $cfg['col'] . ' = ?'; $params[] = $v; }
}
$agentName = trim((string)($currentUser['name'] ?? ''));
$agentEmail = trim((string)($currentUser['email'] ?? ''));
if (!$isAdmin) {
  $clauses = ['created_by = ?'];
  $params[] = $currentUserId;
  if ($agentName !== '') {
    $clauses[] = 'LOWER(agent) = LOWER(?)';
    $params[] = $agentName;
  }
  if ($agentEmail !== '' && ($agentName === '' || strcasecmp($agentEmail, $agentName) !== 0)) {
    $clauses[] = 'LOWER(agent) = LOWER(?)';
    $params[] = $agentEmail;
  }
  $filters[] = '(' . implode(' OR ', $clauses) . ')';
}
$where = 'WHERE ' . implode(' AND ', $filters);

$res = [
  'ok' => true,
  'range' => ['from'=>$from->format('Y-m-d'), 'to'=>$to->format('Y-m-d')],
  'totals' => ['leads'=>0,'clientes'=>0,'prospectos'=>0,'perdidos'=>0],
  'daily' => [],
  'by_source' => [],
  'by_stage' => [],
  'by_agent' => [],
  'agents' => [],
];

try{
  // Totales por clasificación
  $st = $pdo->prepare("SELECT classification, COUNT(*) c FROM leads $where GROUP BY classification");
  $st->execute($params);
  while($r = $st->fetch()){
    $cls = strtolower($r['classification'] ?? '');
    $res['totals']['leads'] += (int)$r['c'];
    if($cls === 'cliente') $res['totals']['clientes'] = (int)$r['c'];
    if($cls === 'prospecto') $res['totals']['prospectos'] = (int)$r['c'];
    if($cls === 'perdido') $res['totals']['perdidos'] = (int)$r['c'];
  }

  // Serie diaria
  $st = $pdo->prepare("SELECT DATE(date_in) d, COUNT(*) c FROM leads $where GROUP BY DATE(date_in) ORDER BY d");
  $st->execute($params);
  $res['daily'] = $st->fetchAll();

  // Por fuente
  $st = $pdo->prepare("SELECT lead_source s, COUNT(*) c FROM leads $where GROUP BY lead_source ORDER BY c DESC");
  $st->execute($params);
  $res['by_source'] = $st->fetchAll();

  // Por etapa
  $st = $pdo->prepare("SELECT stage s, COUNT(*) c FROM leads $where GROUP BY stage ORDER BY c DESC");
  $st->execute($params);
  $res['by_stage'] = $st->fetchAll();

  // Por agente
  $st = $pdo->prepare("
    SELECT 
      agent a, 
      COUNT(*) c,
      SUM(CASE WHEN classification = 'Cliente' THEN 1 ELSE 0 END) clientes,
      SUM(CASE WHEN classification = 'Prospecto' THEN 1 ELSE 0 END) prospectos,
      SUM(CASE WHEN classification = 'Perdido' THEN 1 ELSE 0 END) perdidos
    FROM leads
    $where
    GROUP BY agent
    ORDER BY c DESC
  ");
  $st->execute($params);
  $res['by_agent'] = $st->fetchAll();

  // Lista de agentes para filtros (sin filtros de agente)
  if ($isAdmin) {
    $q = $pdo->query('SELECT DISTINCT agent FROM leads ORDER BY agent');
    $res['agents'] = array_values(array_filter(array_map(fn($r)=>$r['agent'] ?? '', $q->fetchAll())));
  } else {
    $selfLabel = $agentName !== '' ? $agentName : ($agentEmail !== '' ? $agentEmail : 'Yo');
    $res['agents'] = [$selfLabel];
  }

  echo json_encode($res, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
}
?>
