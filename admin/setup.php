<?php
declare(strict_types=1);
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/../api/database.php';
startAdminSession();

// Initial account creation is deliberately limited to the local XAMPP machine.
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    exit('Initial setup is available only from this computer.');
}

try {
    $connection = (new Database())->getConnection();
    $hasAdmin = (int) $connection->query('SELECT COUNT(*) FROM admin_users')->fetchColumn() > 0;
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    http_response_code(500);
    exit('Database unavailable. Import database.sql first.');
}
if ($hasAdmin) {
    header('Location: login.php');
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = $_POST['csrf_token'] ?? '';
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    if (!is_string($token) || !hash_equals($_SESSION['csrf_token'], $token)) {
        $error = 'Please reload the page and try again.';
    } elseif (!preg_match('/^[a-zA-Z0-9_]{3,80}$/', $username)) {
        $error = 'Username must be 3–80 letters, numbers, or underscores.';
    } elseif (!is_string($password) || strlen($password) < 12) {
        $error = 'Password must have at least 12 characters.';
    } else {
        $statement = $connection->prepare('INSERT INTO admin_users (username, password_hash) VALUES (:username, :password_hash)');
        $statement->execute(['username' => $username, 'password_hash' => password_hash($password, PASSWORD_DEFAULT)]);
        session_regenerate_id(true);
        $_SESSION['admin_id'] = (int) $connection->lastInsertId();
        header('Location: index.php');
        exit;
    }
}
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Create CMS account</title>
    <link rel="stylesheet" href="admin.css">
</head>
<body class="auth-page">
    <main class="auth-card">
        <h1>Create CMS account</h1>
        <p>Set up the first editor account for this portfolio.</p>
        <?php if ($error !== ''): ?><p class="error" role="alert"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></p><?php endif; ?>
        <form method="post">
            <input type="hidden" name="csrf_token" value="<?= adminToken() ?>">
            <label>Username <input name="username" minlength="3" maxlength="80" required autocomplete="username"></label>
            <label>Password <input name="password" type="password" minlength="12" required autocomplete="new-password"></label>
            <button type="submit">Create account</button>
        </form>
    </main>
</body>
</html>
