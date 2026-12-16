<?php
declare(strict_types=1);
require_once __DIR__ . '/session.php';
startAdminSession();
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals($_SESSION['csrf_token'], $_POST['csrf_token'] ?? '')) {
    http_response_code(403);
    exit('Invalid request.');
}
$_SESSION = [];
session_destroy();
header('Location: login.php');
exit;
