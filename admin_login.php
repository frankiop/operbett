<?php
session_start();
if (isset($_SESSION['user'])) {
  $role = $_SESSION['user']['role'] ?? 'agent';
  if ($role === 'admin') {
    header('Location: admin_dashboard.php');
  } else {
    header('Location: admin.php');
  }
  exit;
}
?>
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Operbett - Acceso administradores</title>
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
          <a href="index.php">Acceso agentes</a>
          <a href="admin_register.php">Crear cuenta admin</a>
        </div>
      </header>
      <main class="auth-main">
        <section class="auth-card">
          <h1>Iniciar sesión</h1>
          <p class="auth-sub">Introduce tus credenciales de administrador</p>
          <?php if(isset($_GET['error'])): ?><div class="flash error"><?=htmlspecialchars($_GET['error'])?></div><?php endif; ?>
          <?php if(isset($_GET['success'])): ?><div class="flash success"><?=htmlspecialchars($_GET['success'])?></div><?php endif; ?>
          <form action="authenticate.php" method="post" autocomplete="off" novalidate>
            <input type="hidden" name="login_type" value="admin">
            <div class="field">
              <label>Correo corporativo</label>
              <input type="email" name="email" placeholder="admin@operbett.com" required>
            </div>
            <div class="field">
              <label>Clave de acceso</label>
              <input type="password" name="password" placeholder="********" required>
            </div>
            <div class="actions">
              <span></span>
              <a class="link" href="admin_register.php">Crear un administrador</a>
            </div>
            <button class="btn" type="submit">Entrar al panel</button>
          </form>
          <p class="muted">Necesitas acceder como agente? <a class="link" href="index.php">Ir al CRM</a></p>
        </section>
      </main>
      <footer>Operbett - Panel administrativo</footer>
    </div>
  </body>
</html>
