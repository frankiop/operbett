<?php
require __DIR__ . '/_bootstrap.php';

$limit  = max(1, min(200, (int)($_GET['limit'] ?? 50)));
$offset = max(0, (int)($_GET['offset'] ?? 0));
$orderParam = $_GET['order'] ?? 'desc';
if (!in_array($orderParam, ['asc', 'desc'], true)) {
  $orderParam = 'desc';
}
$order = $orderParam;

$filters = [];
$params  = [];
$agentFilter = trim((string)($_GET['agent'] ?? ''));
if ($isAdmin && $agentFilter !== '') { $filters[] = 'agent = ?'; $params[] = $agentFilter; }
if (!empty($_GET['stage'])) { $filters[] = 'stage = ?'; $params[] = $_GET['stage']; }
if (!empty($_GET['classification'])) { $filters[] = 'classification = ?'; $params[] = $_GET['classification']; }

if (!$isAdmin) {
  $agentName = trim((string)($currentUser['name'] ?? ''));
  $agentEmail = trim((string)($currentUser['email'] ?? ''));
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

$where = $filters ? ('WHERE '.implode(' AND ', $filters)) : '';

try{
  $sql = "SELECT id, company, phone, whatsapp, email, lead_source, agent, classification, industry, stage, date_in, created_at FROM leads $where ORDER BY date_in $order, id $order LIMIT $limit OFFSET $offset";
  $st = $pdo->prepare($sql);
  $st->execute($params);
  $rows = $st->fetchAll();

  echo json_encode(['ok'=>true,'items'=>$rows]);
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
}
?>
