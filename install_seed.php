<?php
// Crea un usuario admin por defecto si no existe.
// Idempotente y silencioso: no imprime nada ni cambia cabeceras.
try {
  require_once __DIR__ . '/Conexion.php';

  // Asegura tabla users (por si no existe)
  try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS `users` (
      `id` int NOT NULL AUTO_INCREMENT,
      `name` varchar(100) NOT NULL,
      `email` varchar(150) NOT NULL UNIQUE,
      `password` varchar(255) NOT NULL,
      `role` enum('admin','agent') NOT NULL DEFAULT 'agent',
      `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");
  } catch (Throwable $e) {}

  // Intenta agregar columna role si falta
  try { $pdo->exec("ALTER TABLE `users` ADD COLUMN `role` enum('admin','agent') NOT NULL DEFAULT 'agent' AFTER `password`"); } catch (Throwable $e) {}

  // ¿Ya hay admin?
  $hasRole = false;
  try { $hasRole = (bool)$pdo->query("SHOW COLUMNS FROM `users` LIKE 'role'")->rowCount(); } catch (Throwable $e) {}

  $adminCount = 0;
  if ($hasRole) {
    try { $adminCount = (int)($pdo->query("SELECT COUNT(*) c FROM users WHERE role='admin' OR role=1")->fetch()['c'] ?? 0); } catch (Throwable $e) { $adminCount = 0; }
  } else {
    try { $st = $pdo->prepare('SELECT COUNT(*) c FROM users WHERE email=?'); $st->execute(['admin@operbett.com']); $adminCount = (int)($st->fetch()['c'] ?? 0); } catch (Throwable $e) { $adminCount = 0; }
  }

  if ($adminCount === 0) {
    $name='Administrador';
    $email='admin@operbett.com';
    $plain='Admin123!';
    $hash = password_hash($plain, PASSWORD_DEFAULT);
    // Intenta insert con enum primero
    try { $st = $pdo->prepare('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)'); $st->execute([$name,$email,$hash,'admin']); }
    catch (Throwable $e1) {
      try { $st = $pdo->prepare('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)'); $st->execute([$name,$email,$hash,1]); }
      catch (Throwable $e2) { $st = $pdo->prepare('INSERT INTO users (name,email,password) VALUES (?,?,?)'); $st->execute([$name,$email,$hash]); }
    }
  }
} catch (Throwable $e) {
  // silencioso
}
?>

