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

$id = isset($data['id']) ? (int)$data['id'] : 0;
if ($id <= 0) {
  http_response_code(422);
  echo json_encode(['ok' => false, 'errors' => ['id' => 'Requerido']]);
  exit;
}

function pick_update(array $arr, string $key): ?string {
  if (!array_key_exists($key, $arr)) {
    return null;
  }
  $value = trim((string)$arr[$key]);
  return $value === '' ? '' : $value;
}

$name = pick_update($data, 'name');
$email = pick_update($data, 'email');
$role = pick_update($data, 'role');
$password = pick_update($data, 'password');

$updates = [];
$params = [];
$errors = [];

try {
  $stmt = $pdo->prepare('SELECT id, email, role FROM users WHERE id = ? LIMIT 1');
  $stmt->execute([$id]);
  $existing = $stmt->fetch();
  if (!$existing) {
    http_response_code(404);
    echo json_encode(['ok' => false, 'error' => 'not_found']);
    exit;
  }

  if ($name !== null) {
    if ($name === '') {
      $errors['name'] = 'Requerido';
    } else {
      $updates[] = 'name = ?';
      $params[] = $name;
    }
  }

  if ($email !== null) {
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
      $errors['email'] = 'Correo invalido';
    } else {
      $dup = $pdo->prepare('SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1');
      $dup->execute([$email, $id]);
      if ($dup->fetch()) {
        $errors['email'] = 'Correo ya registrado';
      } else {
        $updates[] = 'email = ?';
        $params[] = $email;
      }
    }
  }

  if ($role !== null) {
    $roleValue = strtolower($role);
    if (!in_array($roleValue, ['admin', 'agent'], true)) {
      $errors['role'] = 'Rol invalido';
    } else {
      $updates[] = 'role = ?';
      $params[] = $roleValue;
    }
  }

  if ($password !== null) {
    if ($password === '') {
      $errors['password'] = 'La contrasena no puede estar vacia';
    } else {
      $hash = password_hash($password, PASSWORD_DEFAULT);
      $updates[] = 'password = ?';
      $params[] = $hash;
    }
  }

  if ($errors) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'errors' => $errors]);
    exit;
  }

  if (!$updates) {
    echo json_encode(['ok' => true, 'changed' => 0]);
    exit;
  }

  $params[] = $id;
  $sql = 'UPDATE users SET ' . implode(', ', $updates) . ' WHERE id = ?';
  $upd = $pdo->prepare($sql);
  $upd->execute($params);

  echo json_encode(['ok' => true, 'changed' => $upd->rowCount()]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'db', 'message' => $e->getMessage()]);
}
