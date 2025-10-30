<?php
session_start();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: index.php');
  exit;
}
require 'Conexion.php';

$loginTypeRaw = $_POST['login_type'] ?? '';
$loginType = strtolower(trim((string)$loginTypeRaw)) === 'admin' ? 'admin' : 'agent';
$loginLanding = $loginType === 'admin' ? 'admin_login.php' : 'index.php';

$email = trim($_POST['email'] ?? '');
$pass = $_POST['password'] ?? '';
if (!$email || !$pass) {
  header("Location: {$loginLanding}?error=Faltan+credenciales");
  exit;
}

// Intentar obtener la columna role si existe; retroceder si no
try {
  $stmt = $pdo->prepare('SELECT id,name,email,password,role FROM users WHERE email=? LIMIT 1');
} catch (Throwable $e) {
  $stmt = $pdo->prepare('SELECT id,name,email,password FROM users WHERE email=? LIMIT 1');
}
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($pass, $user['password'])) {
  header("Location: {$loginLanding}?error=Usuario+o+clave+incorrectos");
  exit;
}

// Determinar rol (acepta enum o entero). Por defecto: agente.
$roleRaw = $user['role'] ?? null;
if ($roleRaw === null) {
  $role = 'agent';
} else {
  $v = strtolower(trim((string)$roleRaw));
  if ($v === 'admin' || $v === '1' || $v === 'true' || $v === 'yes') {
    $role = 'admin';
  } elseif ($v === 'agent' || $v === '0' || $v === 'false' || $v === 'no' || $v === '') {
    $role = 'agent';
  } else {
    $role = in_array($v, ['admin', 'agent'], true) ? $v : 'agent';
  }
}

if ($loginType === 'admin' && $role !== 'admin') {
  header('Location: admin_login.php?error=Cuenta+sin+permisos+de+admin');
  exit;
}
if ($loginType === 'agent' && $role !== 'agent') {
  header('Location: index.php?error=Perfil+no+habilitado+como+agente');
  exit;
}

session_regenerate_id(true);
$_SESSION['user'] = [
  'id' => $user['id'],
  'name' => $user['name'],
  'email' => $user['email'],
  'role' => $role,
];

$token = session_id();
setcookie('operbett_token', $token, time() + 60 * 60 * 24 * 30, '/', '', false, true);
setcookie(
  'operbett_user',
  json_encode($_SESSION['user'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
  time() + 60 * 60 * 24 * 30,
  '/',
  '',
  false,
  false
);
if (!empty($_POST['remember'])) {
  setcookie(session_name(), session_id(), time() + (60 * 60 * 24 * 30), '/');
}

// Redirigir segun rol
if ($role === 'admin') {
  header('Location: admin_dashboard.php');
} else {
  header('Location: admin.php');
}
exit;
