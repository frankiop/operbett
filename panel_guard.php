<?php
if (session_status() === PHP_SESSION_NONE) { session_start(); }
if (!isset($_SESSION['user'])) { header('Location: index.php?e=nosession'); exit; }
if (!defined('OPERBETT_EMBED')) { define('OPERBETT_EMBED', true); }
