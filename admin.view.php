<?php declare(strict_types=1);
require_once __DIR__ . '/panel_guard.php';

$panelFile = __DIR__ . DIRECTORY_SEPARATOR . 'index.html';
if (is_file($panelFile)) {
    readfile($panelFile);
    return;
}
?>
<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Operbett • Panel</title><link rel="stylesheet" href="admin.css"></head><body>
<main class="main" style="padding:18px">
  <div class="card">
    <h2 style="margin:0 0 8px">Coloca tu panel en index.html</h2>
    <p class="muted">Crea el archivo <code>index.html</code> en esta misma carpeta. Se incrustará aquí después de pasar por la protección de sesión.</p>
  </div>
</main>
<script src="admin.js"></script>
</body></html>
