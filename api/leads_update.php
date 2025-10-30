<?php
require __DIR__ . '/_bootstrap.php';

$raw = file_get_contents('php://input');
$data = [];
if (!empty($_SERVER['CONTENT_TYPE']) && stripos($_SERVER['CONTENT_TYPE'], 'application/json') !== false) {
  $data = json_decode($raw ?: '[]', true) ?: [];
} else {
  $data = $_POST ?: [];
}

function pickAny($arr, array $keys, $def=null){
  foreach($keys as $k){ if(isset($arr[$k]) && $arr[$k] !== '') return trim((string)$arr[$k]); }
  return $def;
}

$id = (int) pickAny($data, ['id','lead_id']);
if ($id <= 0) { http_response_code(422); echo json_encode(['ok'=>false,'errors'=>['id'=>'Requerido']]); exit; }

$leadOwnerId = null;
$leadAgentName = '';
try {
  $ownSt = $pdo->prepare('SELECT created_by, agent FROM leads WHERE id = ? LIMIT 1');
  $ownSt->execute([$id]);
  $ownRow = $ownSt->fetch();
  if (!$ownRow) {
    http_response_code(404);
    echo json_encode(['ok'=>false,'error'=>'not_found']);
    exit;
  }
  $leadOwnerId = isset($ownRow['created_by']) ? (int)$ownRow['created_by'] : null;
  $leadAgentName = trim((string)($ownRow['agent'] ?? ''));
  if (!$isAdmin) {
    $agentName = trim((string)($currentUser['name'] ?? ''));
    $agentEmail = trim((string)($currentUser['email'] ?? ''));
    $ownsLead = ($leadOwnerId !== null && $leadOwnerId === $currentUserId);
    if (!$ownsLead && $leadAgentName !== '') {
      $leadAgentName = trim((string)$leadAgentName);
      if ($agentName !== '' && strcasecmp($leadAgentName, $agentName) === 0) {
        $ownsLead = true;
      } elseif ($agentEmail !== '' && strcasecmp($leadAgentName, $agentEmail) === 0) {
        $ownsLead = true;
      }
    }
    if (!$ownsLead) {
      http_response_code(403);
      echo json_encode(['ok'=>false,'error'=>'forbidden']);
      exit;
    }
  }
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
  exit;
}

$fields = [
  'company'        => pickAny($data, ['company','cliente','empresa','nombre','nombre_cliente']),
  'phone'          => pickAny($data, ['phone','numero','telefono']),
  'whatsapp'       => pickAny($data, ['whatsapp','ws','numero_ws']),
  'email'          => pickAny($data, ['email','correo']),
  'lead_source'    => pickAny($data, ['lead_source','fuente','fuente_lead','medio_contacto']),
  'agent'          => pickAny($data, ['agent','agente','responsable','agente_responsable']),
  'classification' => pickAny($data, ['classification','clasificacion']),
  'industry'       => pickAny($data, ['industry','sector','rubro']),
  'stage'          => pickAny($data, ['stage','etapa','etapa_venta']),
  'date_in'        => pickAny($data, ['date_in','fecha','fecha_ingreso']),
];

if (!$isAdmin) {
  $fields['agent'] = null;
}

if (!empty($fields['date_in']) && preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $fields['date_in'], $m)) {
  $fields['date_in'] = $m[3] . '-' . $m[2] . '-' . $m[1];
}

// Construir SET dinámico solo con claves no nulas
$set = [];
$params = [];
foreach ($fields as $k=>$v) {
  if ($v !== null && $v !== '') { $set[] = "$k = ?"; $params[] = $v; }
}
if (!$set) { echo json_encode(['ok'=>true,'changed'=>0]); exit; }

$params[] = $id;

try{
  $sql = 'UPDATE leads SET ' . implode(', ', $set) . ' WHERE id = ?';
  $st = $pdo->prepare($sql);
  $st->execute($params);
  echo json_encode(['ok'=>true,'changed'=>$st->rowCount()]);
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
}
?>
