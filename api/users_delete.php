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

$id = isset($data['id']) ? (int)$data['id'] : (int)($_GET['id'] ?? 0);
if ($id <= 0) {
  http_response_code(422);
  echo json_encode(['ok' => false, 'errors' => ['id' => 'Requerido']]);
  exit;
}

try {
  $stmt = $pdo->prepare('SELECT id, role FROM users WHERE id = ? LIMIT 1');
  $stmt->execute([$id]);
  $user = $stmt->fetch();
  if (!$user) {
    http_response_code(404);
    echo json_encode(['ok' => false, 'error' => 'not_found']);
    exit;
  }

  if ((int)$user['id'] === $currentUserId) {
    http_response_code(409);
    echo json_encode(['ok' => false, 'error' => 'cant_delete_self']);
    exit;
  }

  $role = strtolower((string)($user['role'] ?? 'agent'));
  if ($role === 'admin') {
    $countStmt = $pdo->prepare('SELECT COUNT(*) AS c FROM users WHERE role = ? AND id <> ?');
    $countStmt->execute(['admin', $id]);
    $remaining = (int)($countStmt->fetch()['c'] ?? 0);
    if ($remaining === 0) {
      http_response_code(409);
      echo json_encode(['ok' => false, 'error' => 'last_admin']);
      exit;
    }
  }

  $del = $pdo->prepare('DELETE FROM users WHERE id = ?');
  $del->execute([$id]);

  echo json_encode(['ok' => true, 'deleted' => $del->rowCount()]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'db', 'message' => $e->getMessage()]);
}
