<?php
session_start();
if(!isset($_SESSION['user'])){ header('Location: index.php'); exit; }

$token = session_id();
setcookie('operbett_token', $token, time() + 60*60*24*30, '/', '', false, true);
setcookie('operbett_user', json_encode($_SESSION['user'], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES), time() + 60*60*24*30, '/', '', false, false);

if (!defined('OPERBETT_EMBED')) { define('OPERBETT_EMBED', true); }
require_once __DIR__ . '/admin.view.php';
