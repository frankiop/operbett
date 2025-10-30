<?php
require __DIR__ . '/_bootstrap.php';

// Admite JSON o x-www-form-urlencoded
$raw = file_get_contents('php://input');
$data = [];
if (!empty($_SERVER['CONTENT_TYPE']) && stripos($_SERVER['CONTENT_TYPE'], 'application/json') !== false) {
  $data = json_decode($raw ?: '[]', true) ?: [];
} else {
  $data = $_POST ?: [];
}

function pick($arr, $k, $def=null){ return isset($arr[$k]) && $arr[$k] !== '' ? trim((string)$arr[$k]) : $def; }

// Soporta alias de nombres en tu formulario (ej. "cliente", "numero", "fecha_ingreso", etc.)
function pickAny($arr, array $keys, $def=null){
  foreach($keys as $k){ if(isset($arr[$k]) && $arr[$k] !== '') return trim((string)$arr[$k]); }
  return $def;
}

$company = pickAny($data, ['company','cliente','empresa','nombre','nombre_cliente']);
$phone   = pickAny($data, ['phone','numero','telefono']);
$whats   = pickAny($data, ['whatsapp','ws','numero_ws']);
$email   = pickAny($data, ['email','correo']);
$source  = pickAny($data, ['lead_source','fuente','fuente_lead','medio_contacto'], 'Inbound');
$agent   = pickAny($data, ['agent','agente','responsable','agente_responsable'], $currentUser['name'] ?? '');
$class   = pickAny($data, ['classification','clasificacion'], 'Prospecto');
$industry= pickAny($data, ['industry','sector','rubro']);
$stage   = pickAny($data, ['stage','etapa','etapa_venta'], 'Contacto');
$dateIn  = pickAny($data, ['date_in','fecha','fecha_ingreso'], (new DateTime('today'))->format('Y-m-d'));

if (!$isAdmin) {
  $preferredName = trim((string)($currentUser['name'] ?? ''));
  $preferredEmail = trim((string)($currentUser['email'] ?? ''));
  if ($preferredName !== '') {
    $agent = $preferredName;
  } elseif ($preferredEmail !== '') {
    $agent = $preferredEmail;
  } else {
    $agent = 'Agente';
  }
}

// Normaliza valores permitidos
$allowedSource = ['Inbound','Outbound','Evento','Referencia','Otro'];
if (!in_array(ucfirst(strtolower($source)), $allowedSource, true)) {
  $source = 'Inbound';
} else { $source = ucfirst(strtolower($source)); }

$allowedClass = ['Prospecto','Cliente','Perdido'];
if (!in_array(ucfirst(strtolower($class)), $allowedClass, true)) {
  $class = 'Prospecto';
} else { $class = ucfirst(strtolower($class)); }

$allowedStage = ['Contacto','Calificación','Calificacion','Propuesta','Negociación','Negociacion','Ganado','Perdido'];
if (!in_array($stage, $allowedStage, true)) {
  // tolera sin acentos
  $m = [
    'calificacion' => 'Calificación',
    'negociacion'  => 'Negociación'
  ];
  $stageL = strtolower($stage ?: 'contacto');
  $stage = $m[$stageL] ?? ucfirst($stageL);
}

// Acepta fecha dd/mm/yyyy
if ($dateIn && preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $dateIn, $m)) {
  $dateIn = $m[3] . '-' . $m[2] . '-' . $m[1];
}

// Validación básica
$errors = [];
if (!$company) $errors['company'] = 'Requerido';
if (!$agent)   $errors['agent']   = 'Requerido';
// fecha válida
try { $dt = new DateTime($dateIn); $dateIn = $dt->format('Y-m-d'); } catch(Throwable $e){ $errors['date_in']='Fecha inválida'; }

if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Email inválido';

if ($errors) { http_response_code(422); echo json_encode(['ok'=>false,'errors'=>$errors]); exit; }

try {
  $stmt = $pdo->prepare('INSERT INTO leads(company,phone,whatsapp,email,lead_source,agent,classification,industry,stage,date_in,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?)');
  $stmt->execute([
    $company,$phone,$whats,$email,$source,$agent,$class,$industry,$stage,$dateIn, $currentUserId ?: null
  ]);

  echo json_encode(['ok'=>true,'id'=>$pdo->lastInsertId()]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'db','message'=>$e->getMessage()]);
}
?>
