<?php
require __DIR__ . '/_bootstrap.php';

if (!$isAdmin) {
  http_response_code(403);
  echo json_encode(['ok' => false, 'error' => 'forbidden']);
  exit;
}

$raw = file_get_contents('php://input');
$data = [];
if (!empty($_SERVER['CONTENT_TYPE']) && stripos($_SERVER['CONTENT_TYPE'], 'application/json') !== false) {
  $data = json_decode($raw ?: '[]', true) ?: [];
} else {
  $data = $_POST ?: [];
}

function pick_val(array $arr, string $key, ?string $default = null): ?string {
  if (!array_key_exists($key, $arr)) {
    return $default;
  }
  $value = trim((string)$arr[$key]);
  return $value === '' ? $default : $value;
}

$name = pick_val($data, 'name');
$email = pick_val($data, 'email');
$password = pick_val($data, 'password');
$role = strtolower(pick_val($data, 'role', 'agent') ?? 'agent');
if (!in_array($role, ['admin', 'agent'], true)) {
  $role = 'agent';
}

$errors = [];
if (!$name) { $errors['name'] = 'Requerido'; }
if (!$email) {
  $errors['email'] = 'Requerido';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  $errors['email'] = 'Correo invalido';
}
if (!$password) { $errors['password'] = 'Requerido'; }

if ($errors) {
  http_response_code(422);
  echo json_encode(['ok' => false, 'errors' => $errors]);
  exit;
}

try {
  $exists = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
  $exists->execute([$email]);
  if ($exists->fetch()) {
    http_response_code(409);
    echo json_encode(['ok' => false, 'error' => 'duplicate', 'field' => 'email']);
    exit;
  }

  $hash = password_hash($password, PASSWORD_DEFAULT);
  $stmt = $pdo->prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
  $stmt->execute([$name, $email, $hash, $role]);
  $newId = (int)$pdo->lastInsertId();

  echo json_encode([
    'ok' => true,
    'id' => $newId,
    'user' => [
      'id' => $newId,
      'name' => $name,
      'email' => $email,
      'role' => $role,
    ],
  ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'db', 'message' => $e->getMessage()]);
}
