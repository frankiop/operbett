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

$id       = (int)($data['id'] ?? 0);
if(!$id){ http_response_code(422); echo json_encode(['ok'=>false,'error'=>'validation','message'=>'id requerido']); exit; }

$currentAgentName = trim((string)($currentUser['name'] ?? ''));
$currentAgentEmail = trim((string)($currentUser['email'] ?? ''));
$existingLeadId = null;
try{
  $info = $pdo->prepare('SELECT a.lead_id, l.created_by, l.agent FROM activities a JOIN leads l ON l.id = a.lead_id WHERE a.id = ? LIMIT 1');
  $info->execute([$id]);
  $row = $info->fetch();
  if(!$row){
    http_response_code(404);
    echo json_encode(['ok'=>false,'error'=>'not_found']);
    exit;
  }
  $existingLeadId = (int)$row['lead_id'];
  if(!$isAdmin){
    $leadOwner = isset($row['created_by']) ? (int)$row['created_by'] : null;
    $leadAgent = trim((string)($row['agent'] ?? ''));
    $ownsLead = ($leadOwner !== null && $leadOwner === $currentUserId);
    if(!$ownsLead && $leadAgent !== ''){
      if($currentAgentName !== '' && strcasecmp($leadAgent, $currentAgentName) === 0){
        $ownsLead = true;
      }elseif($currentAgentEmail !== '' && strcasecmp($leadAgent, $currentAgentEmail) === 0){
        $ownsLead = true;
      }
    }
    if(!$ownsLead){
      http_response_code(403);
      echo json_encode(['ok'=>false,'error'=>'forbidden']);
      exit;
    }
  }
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
  exit;
}

$leadId   = (int)($data['lead_id'] ?? 0);
$leadName = pick($data,'lead_name');
$type     = pick($data,'activity_type') ?: pick($data,'type');
$notes    = pick($data,'notes') ?: pick($data,'asunto');
$dt       = pick($data,'activity_date');
$date     = pick($data,'date');
$time     = pick($data,'time');
$status   = pick($data,'status');
if($status === null){ $status = pick($data,'estado'); }
$status = normalize_activity_status($status, null);
if(!$dt && ($date || $time)){ $dt = ($date ?: (new DateTime())->format('Y-m-d')) . ' ' . ($time ?: '00:00:00'); }

try{
  $hasStatus = ensure_activity_status_column($pdo);

  // Resolver/crear lead si llega lead_name y no hay lead_id
  if(!$leadId && $leadName){
    $q = $pdo->prepare('SELECT id FROM leads WHERE company = ? LIMIT 1');
    $q->execute([$leadName]);
    $r = $q->fetch();
    if($r) { $leadId = (int)$r['id']; }
    else {
      $dateIn = (new DateTime())->format('Y-m-d');
      $agent  = $currentAgentName !== '' ? $currentAgentName : $currentAgentEmail;
      $insLead = $pdo->prepare('INSERT INTO leads(company,phone,whatsapp,email,lead_source,agent,classification,industry,stage,date_in,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?)');
      $insLead->execute([$leadName,null,null,null,'Otro',$agent,'Prospecto',null,'Contacto',$dateIn, $currentUserId ?: null]);
      $leadId = (int)$pdo->lastInsertId();
    }
  }

  if(!$isAdmin && $leadId){
    $chk = $pdo->prepare('SELECT created_by, agent FROM leads WHERE id = ? LIMIT 1');
    $chk->execute([$leadId]);
    $leadRow = $chk->fetch();
    if(!$leadRow){
      http_response_code(404);
      echo json_encode(['ok'=>false,'error'=>'lead_not_found']);
      exit;
    }
    $leadOwner = isset($leadRow['created_by']) ? (int)$leadRow['created_by'] : null;
    $leadAgent = trim((string)($leadRow['agent'] ?? ''));
    $ownsLead = ($leadOwner !== null && $leadOwner === $currentUserId);
    if(!$ownsLead && $leadAgent !== ''){
      if($currentAgentName !== '' && strcasecmp($leadAgent, $currentAgentName) === 0){
        $ownsLead = true;
      }elseif($currentAgentEmail !== '' && strcasecmp($leadAgent, $currentAgentEmail) === 0){
        $ownsLead = true;
      }
    }
    if(!$ownsLead){
      http_response_code(403);
      echo json_encode(['ok'=>false,'error'=>'forbidden']);
      exit;
    }
  }

  $set = [];$params=[];
  if($leadId){ $set[]='lead_id=?'; $params[]=$leadId; }
  if($type){ $set[]='activity_type=?'; $params[]=$type; }
  if($notes!==null){ $set[]='notes=?'; $params[]=$notes; }
  if($dt){ $set[]='activity_date=?'; $params[]=$dt; }
  if($status !== null && $hasStatus){ $set[]='status=?'; $params[]=$status; }
  if(!$set){ echo json_encode(['ok'=>true,'noop'=>true]); exit; }
  $params[]=$id;

  $sql = 'UPDATE activities SET '.implode(', ',$set).' WHERE id = ?';
  $st = $pdo->prepare($sql);
  $st->execute($params);
  echo json_encode(['ok'=>true]);
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
}
?>
