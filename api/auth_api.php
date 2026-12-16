<?php
declare(strict_types=1);
require_once __DIR__ . '/common.php';
require_once __DIR__ . '/database.php';
require_once __DIR__ . '/../admin/session.php';

try {
    startAdminSession();
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method === 'GET') {
        respond(200, ['status' => 'success', 'data' => ['signed_in' => !empty($_SESSION['admin_id'])]]);
    }
    if ($method === 'POST') {
        $body = requestBody();
        $username = field($body, 'username', 80, true);
        $password = $body['password'] ?? null;
        if (!is_string($password)) {
            respond(422, ['status' => 'error', 'message' => 'Password is required.']);
        }
        $statement = (new Database())->getConnection()->prepare(
            'SELECT id, password_hash FROM admin_users WHERE username = :username'
        );
        $statement->execute(['username' => $username]);
        $admin = $statement->fetch();
        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            respond(401, ['status' => 'error', 'message' => 'Invalid username or password.']);
        }
        session_regenerate_id(true);
        $_SESSION['admin_id'] = (int) $admin['id'];
        respond(200, ['status' => 'success', 'data' => ['csrf_token' => $_SESSION['csrf_token']]]);
    }
    if ($method === 'DELETE') {
        requireEditor();
        $_SESSION = [];
        session_destroy();
        respond(200, ['status' => 'success', 'message' => 'Signed out.']);
    }
    header('Allow: GET, POST, DELETE');
    respond(405, ['status' => 'error', 'message' => 'Method not allowed.']);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    respond(500, ['status' => 'error', 'message' => 'Authentication failed.']);
}
