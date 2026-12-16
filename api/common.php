<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function respond(int $code, array $body): never
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function requestId(mixed $value): int
{
    $id = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false || $id === null) {
        respond(400, ['status' => 'error', 'message' => 'A valid ID is required.']);
    }
    return $id;
}

function requestBody(): array
{
    if (!str_contains(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
        respond(415, ['status' => 'error', 'message' => 'Content-Type must be application/json.']);
    }
    try {
        $body = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        respond(400, ['status' => 'error', 'message' => 'Request body must contain valid JSON.']);
    }
    if (!is_array($body) || array_is_list($body)) {
        respond(400, ['status' => 'error', 'message' => 'Request body must be a JSON object.']);
    }
    return $body;
}

function field(array $body, string $name, int $maxLength, bool $required = false): string
{
    $value = $body[$name] ?? null;
    if (!is_string($value) || mb_strlen(trim($value)) > $maxLength || ($required && trim($value) === '')) {
        respond(422, ['status' => 'error', 'message' => "Invalid {$name}."]);
    }
    return trim($value);
}

function requireEditor(): void
{
    require_once __DIR__ . '/../admin/session.php';
    startAdminSession();
    if (empty($_SESSION['admin_id'])) {
        respond(401, ['status' => 'error', 'message' => 'Please sign in first.']);
    }
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($token) || !hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
        respond(403, ['status' => 'error', 'message' => 'Invalid security token. Reload the admin page.']);
    }
}
