<?php
require __DIR__ . '/_bootstrap.php';
echo json_encode([
  'ok' => true,
  'user' => $_SESSION['user'],
  'time' => time(),
]);
?>

