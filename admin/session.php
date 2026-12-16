<?php
declare(strict_types=1);

function startAdminSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('portfolio_admin');
    session_set_cookie_params([
        'httponly' => true,
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'samesite' => 'Lax',
        'path' => '/ADS_Activity_Portfolio/',
    ]);
    ini_set('session.use_strict_mode', '1');
    session_start();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}

function adminToken(): string
{
    startAdminSession();
    return htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8');
}
