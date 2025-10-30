<?php
session_start();
// Semilla: crea admin por defecto si no existe
@require_once __DIR__ . '/install_seed.php';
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
    <title>Operbett - Acceso agentes</title>
    <link rel="stylesheet" href="admin_auth.css">
  </head>
  <body>
    <div class="auth-shell">
      <header class="topbar">
        <div class="brand">
          <span class="brand-pill">Operbett</span>
          <span>Panel de agentes</span>
        </div>
        <div class="topbar-actions">
          <a href="admin_login.php">Acceso administradores</a>
          <a href="register.php">Crear cuenta agente</a>
        </div>
      </header>
      <main class="auth-main">
        <section class="auth-card">
          <h1>Iniciar sesi&oacute;n</h1>
          <p class="auth-sub">Introduce tus credenciales de agente</p>
          <?php if(isset($_GET['error'])): ?><div class="flash error"><?=htmlspecialchars($_GET['error'])?></div><?php endif; ?>
          <?php if(isset($_GET['success'])): ?><div class="flash success"><?=htmlspecialchars($_GET['success'])?></div><?php endif; ?>
          <form action="authenticate.php" method="post" autocomplete="off" novalidate>
            <input type="hidden" name="login_type" value="agent">
            <div class="field">
              <label>Correo corporativo</label>
              <input type="email" name="email" placeholder="agente@operbett.com" required>
            </div>
            <div class="field">
              <label>Clave de acceso</label>
              <input type="password" name="password" placeholder="********" required>
            </div>
            <div class="actions">
              <label class="remember"><input type="checkbox" name="remember"> Recordarme</label>
              <a class="link" href="register.php">&iquest;Olvidaste tu clave?</a>
            </div>
            <button class="btn" type="submit">Entrar al CRM</button>
          </form>
          <p class="muted">&iquest;Eres administrador? <a class="link" href="admin_login.php">Ir al panel administrativo</a></p>
        </section>
      </main>
      <footer>Operbett - Acceso agentes</footer>
    </div>
  </body>
</html>
