<?php
require __DIR__ . '/_bootstrap.php';

if (!$isAdmin) {
  http_response_code(403);
  echo json_encode(['ok' => false, 'error' => 'forbidden']);
  exit;
}

$roleFilter = isset($_GET['role']) ? strtolower(trim((string)$_GET['role'])) : '';
$allowedRoles = ['admin', 'agent'];
$filters = [];
$params = [];
if ($roleFilter && in_array($roleFilter, $allowedRoles, true)) {
  $filters[] = 'role = ?';
  $params[] = $roleFilter;
}

try {
  $sql = 'SELECT id, name, email, role, created_at FROM users';
  if ($filters) {
    $sql .= ' WHERE ' . implode(' AND ', $filters);
  }
  $sql .= ' ORDER BY role DESC, name ASC';
  $stmt = $pdo->prepare($sql);
  $stmt->execute($params);
  $rows = $stmt->fetchAll();

  echo json_encode(['ok' => true, 'items' => $rows], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'db', 'message' => $e->getMessage()]);
}
