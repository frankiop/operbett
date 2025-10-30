<?php
require __DIR__ . '/_bootstrap.php';
require_once __DIR__ . '/_activities_helpers.php';

function p($k,$d=null){ return $_GET[$k] ?? $_POST[$k] ?? $d; }

$from = p('from');
$to   = p('to');
$type = trim((string)p('type',''));

try{
  $hasStatus = ensure_activity_status_column($pdo);
  $statusSelect = $hasStatus ? 'COALESCE(a.status, \'en_proceso\') AS status' : "'en_proceso' AS status";

  if(!$from){ $from = (new DateTime('today -30 days'))->format('Y-m-d'); }
  if(!$to){   $to   = (new DateTime('today +30 days'))->format('Y-m-d'); }

$filters = [ 'DATE(a.activity_date) BETWEEN ? AND ?' ];
$params  = [ $from, $to ];
if($type !== ''){ $filters[] = 'a.activity_type = ?'; $params[] = $type; }

$agentName = trim((string)($currentUser['name'] ?? ''));
$agentEmail = trim((string)($currentUser['email'] ?? ''));
if(!$isAdmin){
  $visibility = [];
  $visibility[] = 'a.user_id = ?';
  $params[] = $currentUserId;
  if($currentUserId){
    $visibility[] = 'l.created_by = ?';
    $params[] = $currentUserId;
  }
  if($agentName !== ''){
    $visibility[] = 'LOWER(l.agent) = LOWER(?)';
    $params[] = $agentName;
  }
  if($agentEmail !== '' && strcasecmp($agentEmail, $agentName) !== 0){
    $visibility[] = 'LOWER(l.agent) = LOWER(?)';
    $params[] = $agentEmail;
  }
  if($visibility){
    $filters[] = '(' . implode(' OR ', $visibility) . ')';
  }
}
$where = $filters ? 'WHERE ' . implode(' AND ', $filters) : '';

  $sql = 'SELECT a.id, a.activity_type, a.notes, a.activity_date, a.lead_id, a.user_id, '.$statusSelect.', l.company AS lead_company
          FROM activities a
          JOIN leads l ON l.id = a.lead_id
          ' . $where . '
          ORDER BY a.activity_date DESC, a.id DESC
          LIMIT 500';

  $st = $pdo->prepare($sql);
  $st->execute($params);
  $rows = $st->fetchAll();

  echo json_encode(['ok'=>true,'items'=>$rows], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
}
?>
