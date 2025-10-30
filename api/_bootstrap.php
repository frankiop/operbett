<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if (session_status() === PHP_SESSION_NONE) { session_start(); }
if (!isset($_SESSION['user'])) { http_response_code(401); echo json_encode(['ok'=>false,'error'=>'unauthorized']); exit; }

$currentUser = $_SESSION['user'];
$currentUserId = (int)($currentUser['id'] ?? 0);
$currentUserRole = strtolower((string)($currentUser['role'] ?? 'agent'));
$isAdmin = ($currentUserRole === 'admin');

require_once __DIR__ . '/../Conexion.php';
?>
