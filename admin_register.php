<?php
session_start();

// Si ya hay sesion y es agente, redirige al panel de agentes.
if (isset($_SESSION['user']) && ($_SESSION['user']['role'] ?? 'agent') === 'agent') {
  header('Location: admin.php');
  exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  require 'Conexion.php';

  $name = trim($_POST['name'] ?? '');
  $email = trim($_POST['email'] ?? '');
  $pass = $_POST['password'] ?? '';
  $confirm = $_POST['confirm'] ?? '';

  if (!$name || !$email || !$pass || !$confirm) {
    header('Location: admin_register.php?error=Faltan+datos');
    exit;
  }
  if ($pass !== $confirm) {
    header('Location: admin_register.php?error=Las+claves+no+coinciden');
    exit;
  }

  // Verifica si ya existe el correo.
  $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
  $stmt->execute([$email]);
  if ($stmt->fetch()) {
    header('Location: admin_register.php?error=Correo+ya+registrado');
    exit;
  }

  $hash = password_hash($pass, PASSWORD_DEFAULT);

  try {
    $ins = $pdo->prepare('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)');
    $ins->execute([$name, $email, $hash, 'admin']);
  } catch (Throwable $e) {
    try {
      $ins = $pdo->prepare('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)');
      $ins->execute([$name, $email, $hash, 1]);
    } catch (Throwable $e2) {
      $ins = $pdo->prepare('INSERT INTO users (name,email,password) VALUES (?,?,?)');
      $ins->execute([$name, $email, $hash]);
    }
  }

  header('Location: admin_login.php?success=Administrador+creado');
  exit;
}
?>
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Registro de administradores - Operbett</title>
    <link rel="stylesheet" href="admin_auth.css">
  </head>
  <body>
    <div class="auth-shell">
      <header class="topbar">
        <div class="brand">
          <span class="brand-pill">Operbett</span>
          <span>Panel administrativo</span>
        </div>
        <div class="topbar-actions">
          <a href="admin_login.php">Volver al login</a>
          <a href="index.php">Entrar como agente</a>
        </div>
      </header>
      <main class="auth-main">
        <section class="auth-card">
          <h1>Crear administrador</h1>
          <p class="auth-sub">Agrega un usuario con rol 1 para gestionar el CRM</p>
          <?php if(isset($_GET['error'])): ?><div class="flash error"><?=htmlspecialchars($_GET['error'])?></div><?php endif; ?>
          <form method="post" action="admin_register.php" novalidate>
            <div class="field">
              <label>Nombre completo</label>
              <input type="text" name="name" required>
            </div>
            <div class="field">
              <label>Correo corporativo</label>
              <input type="email" name="email" required>
            </div>
            <div class="field">
              <label>Clave de acceso</label>
              <input type="password" name="password" required>
            </div>
            <div class="field">
              <label>Confirmar clave</label>
              <input type="password" name="confirm" required>
            </div>
            <button class="btn" type="submit">Crear administrador</button>
          </form>
          <p class="muted">Ya tienes acceso? <a class="link" href="admin_login.php">Ingresar como admin</a></p>
        </section>
      </main>
      <footer>Operbett - Panel administrativo</footer>
    </div>
  </body>
</html>
