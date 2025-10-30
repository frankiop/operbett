<?php session_start();if(!isset($_SESSION['user'])){header('Location:index.php');exit;}?>
<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Panel - Operbett</title><link rel="stylesheet" href="style.css"></head><body><div class="bg"></div><main class="card">
<h1>Panel de control</h1><p class="sub">Bienvenido, <?=htmlspecialchars($_SESSION['user']['name'])?></p>
<p style="text-align:left;color:#cfe7f2">Aquí puedes colocar enlaces para administrar reservas, menú, etc.</p>
<div style="margin-top:18px;text-align:center"><a href="logout.php" style="color:#fff;background:#2b4a5a;padding:10px 18px;border-radius:8px;text-decoration:none;">Cerrar sesión</a></div>
</main></body></html>