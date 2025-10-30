<?php
require __DIR__ . '/_bootstrap.php';

$raw = file_get_contents('php://input');
$data = [];
if (!empty($_SERVER['CONTENT_TYPE']) && stripos($_SERVER['CONTENT_TYPE'], 'application/json') !== false) {
  $data = json_decode($raw ?: '[]', true) ?: [];
} else {
  $data = $_POST ?: [];
}

$id = (int)($data['id'] ?? ($_GET['id'] ?? 0));
if(!$id){ http_response_code(422); echo json_encode(['ok'=>false,'error'=>'validation','message'=>'id requerido']); exit; }

try{
  if(!$isAdmin){
    $chk = $pdo->prepare('SELECT a.lead_id, l.created_by, l.agent FROM activities a JOIN leads l ON l.id = a.lead_id WHERE a.id = ? LIMIT 1');
    $chk->execute([$id]);
    $row = $chk->fetch();
    if(!$row){
      http_response_code(404);
      echo json_encode(['ok'=>false,'error'=>'not_found']);
      exit;
    }
    $leadOwner = isset($row['created_by']) ? (int)$row['created_by'] : null;
    $leadAgent = trim((string)($row['agent'] ?? ''));
    $agentName = trim((string)($currentUser['name'] ?? ''));
    $agentEmail = trim((string)($currentUser['email'] ?? ''));
    $ownsLead = ($leadOwner !== null && $leadOwner === $currentUserId);
    if(!$ownsLead && $leadAgent !== ''){
      if($agentName !== '' && strcasecmp($leadAgent, $agentName) === 0){
        $ownsLead = true;
      }elseif($agentEmail !== '' && strcasecmp($leadAgent, $agentEmail) === 0){
        $ownsLead = true;
      }
    }
    if(!$ownsLead){
      http_response_code(403);
      echo json_encode(['ok'=>false,'error'=>'forbidden']);
      exit;
    }
  }

  $st = $pdo->prepare('DELETE FROM activities WHERE id = ?');
  $st->execute([$id]);
  echo json_encode(['ok'=>true]);
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
}
?>
