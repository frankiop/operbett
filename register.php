<?php
if($_SERVER['REQUEST_METHOD'] === 'POST'){
  require 'Conexion.php';
  $name = trim($_POST['name'] ?? '');
  $email = trim($_POST['email'] ?? '');
  $pass = $_POST['password'] ?? '';
  if(!$name || !$email || !$pass){ header('Location: register.php?error=Faltan+datos'); exit; }
  $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
  $stmt->execute([$email]);
  if($stmt->fetch()){ header('Location: register.php?error=Email+ya+registrado'); exit; }
  $hash = password_hash($pass, PASSWORD_DEFAULT);
  $ins = $pdo->prepare('INSERT INTO users (name,email,password) VALUES (?,?,?)');
  $ins->execute([$name,$email,$hash]);
  header('Location: index.php?success=Cuenta+creada'); exit;
}
?>
<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Registro - Operbett</title><link rel="stylesheet" href="style.css"></head><body><div class="bg"></div><main class="card">
<h1>Registro</h1><p class="sub">Crea una cuenta para acceder al panel</p><?php if(isset($_GET['error'])):?><div class="error"><?=htmlspecialchars($_GET['error'])?></div><?php endif; ?>
<form method="post" action="register.php" novalidate>
<label>Nombre completo</label><input type="text" name="name" required>
<label>Correo</label><input type="email" name="email" required>
<label>Contraseña</label><input type="password" name="password" required>
<button class="btn" type="submit">Crear cuenta</button>
</form><p class="muted">¿Ya tienes cuenta? <a href="index.php">Entrar</a></p></main></body></html>
