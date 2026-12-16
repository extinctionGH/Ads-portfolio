<?php
declare(strict_types=1);
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/../api/database.php';
startAdminSession();
if (!empty($_SESSION['admin_id'])) {
    header('Location: index.php');
    exit;
}
try {
    $connection = (new Database())->getConnection();
    if ((int) $connection->query('SELECT COUNT(*) FROM admin_users')->fetchColumn() === 0) {
        header('Location: setup.php');
        exit;
    }
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    http_response_code(500);
    exit('Database unavailable. Import database.sql first.');
}
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = $_POST['csrf_token'] ?? '';
    if (!is_string($token) || !hash_equals($_SESSION['csrf_token'], $token)) {
        $error = 'Please reload the page and try again.';
    } else {
        $statement = $connection->prepare('SELECT id, password_hash FROM admin_users WHERE username = :username');
        $statement->execute(['username' => trim($_POST['username'] ?? '')]);
        $admin = $statement->fetch();
        if ($admin && password_verify($_POST['password'] ?? '', $admin['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['admin_id'] = (int) $admin['id'];
            header('Location: index.php');
            exit;
        }
        $error = 'Invalid username or password.';
    }
}
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Portfolio CMS login</title>
    <link rel="stylesheet" href="admin.css">
</head>
<body class="auth-page">
    <main class="auth-card">
        <h1>Portfolio CMS</h1>
        <p>Sign in to edit your portfolio.</p>
        <?php if ($error !== ''): ?><p class="error" role="alert"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></p><?php endif; ?>
        <form method="post">
            <input type="hidden" name="csrf_token" value="<?= adminToken() ?>">
            <label>Username <input name="username" required autocomplete="username"></label>
            <label>Password <input name="password" type="password" required autocomplete="current-password"></label>
            <button type="submit">Sign in</button>
        </form>
    </main>
</body>
</html>
