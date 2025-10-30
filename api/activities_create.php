<?php
require __DIR__ . '/_bootstrap.php';
require_once __DIR__ . '/_activities_helpers.php';

$raw = file_get_contents('php://input');
$data = [];
if (!empty($_SERVER['CONTENT_TYPE']) && stripos($_SERVER['CONTENT_TYPE'], 'application/json') !== false) {
  $data = json_decode($raw ?: '[]', true) ?: [];
} else {
  $data = $_POST ?: [];
}

function pick($arr,$k,$def=null){ return isset($arr[$k]) && $arr[$k] !== '' ? trim((string)$arr[$k]) : $def; }

$leadId   = (int)($data['lead_id'] ?? 0);
$leadName = pick($data,'lead_name');
$type     = pick($data,'activity_type') ?: pick($data,'type');
$notes    = pick($data,'notes') ?: pick($data,'asunto');
$dt       = pick($data,'activity_date');
$date     = pick($data,'date');
$time     = pick($data,'time');
$status   = pick($data,'status');
if($status === null){ $status = pick($data,'estado'); }
$status = normalize_activity_status($status, 'en_proceso');

if(!$dt){
  if($date && $time){ $dt = $date.' '.$time; }
  elseif($date){ $dt = $date.' 00:00:00'; }
}

if(!$type){ http_response_code(422); echo json_encode(['ok'=>false,'error'=>'validation','message'=>'activity_type requerido']); exit; }
if(!$dt){ $dt = (new DateTime())->format('Y-m-d H:i:s'); }

try{
  if(!$leadId){
    if($leadName){
      $q = $pdo->prepare('SELECT id FROM leads WHERE company = ? LIMIT 1');
      $q->execute([$leadName]);
      $r = $q->fetch();
      if($r) { $leadId = (int)$r['id']; }
      else {
        // Crear lead placeholder si no existe
        $dateIn = (new DateTime())->format('Y-m-d');
        $agentName = trim((string)($currentUser['name'] ?? ''));
        $agentEmail = trim((string)($currentUser['email'] ?? ''));
        $agent  = $agentName !== '' ? $agentName : ($agentEmail !== '' ? $agentEmail : 'Agente');
        $insLead = $pdo->prepare('INSERT INTO leads(company,phone,whatsapp,email,lead_source,agent,classification,industry,stage,date_in,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?)');
        $insLead->execute([$leadName,null,null,null,'Otro',$agent,'Prospecto',null,'Contacto',$dateIn, $currentUserId ?: null]);
        $leadId = (int)$pdo->lastInsertId();
      }
    }
  }
  if(!$leadId){ http_response_code(422); echo json_encode(['ok'=>false,'error'=>'validation','message'=>'lead_id o lead_name requerido/no encontrado']); exit; }

  if(!$isAdmin){
    $agentName = trim((string)($currentUser['name'] ?? ''));
    $agentEmail = trim((string)($currentUser['email'] ?? ''));
    $chk = $pdo->prepare('SELECT created_by, agent FROM leads WHERE id = ? LIMIT 1');
    $chk->execute([$leadId]);
    $leadRow = $chk->fetch();
    if(!$leadRow){
      http_response_code(404);
      echo json_encode(['ok'=>false,'error'=>'lead_not_found']);
      exit;
    }
    $leadOwner = isset($leadRow['created_by']) ? (int)$leadRow['created_by'] : null;
    $leadAgent = (string)($leadRow['agent'] ?? '');
    $ownsLead = ($leadOwner !== null && $leadOwner === $currentUserId);
    if (!$ownsLead && $leadAgent !== '') {
      $leadAgent = trim((string)$leadAgent);
      if ($agentName !== '' && strcasecmp($leadAgent, $agentName) === 0) {
        $ownsLead = true;
      } elseif ($agentEmail !== '' && strcasecmp($leadAgent, $agentEmail) === 0) {
        $ownsLead = true;
      }
    }
    if(!$ownsLead){
      http_response_code(403);
      echo json_encode(['ok'=>false,'error'=>'forbidden']);
      exit;
    }
  }

  $hasStatus = ensure_activity_status_column($pdo);

  if($hasStatus){
    $ins = $pdo->prepare('INSERT INTO activities(lead_id,user_id,activity_type,notes,activity_date,status) VALUES(?,?,?,?,?,?)');
    $ins->execute([$leadId, $currentUserId ?: 0, $type, $notes, $dt, $status]);
  }else{
    $ins = $pdo->prepare('INSERT INTO activities(lead_id,user_id,activity_type,notes,activity_date) VALUES(?,?,?,?,?)');
    $ins->execute([$leadId, $currentUserId ?: 0, $type, $notes, $dt]);
  }
  echo json_encode(['ok'=>true,'id'=>$pdo->lastInsertId()]);
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
}
?>
