<?php
declare(strict_types=1);
require_once __DIR__ . '/common.php';
require_once __DIR__ . '/database.php';

try {
    (new Database())->getConnection()->query('SELECT 1');
    respond(200, ['status' => 'success', 'message' => 'Database connected successfully.']);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    respond(500, ['status' => 'error', 'message' => 'Database unavailable.']);
}
