<?php
declare(strict_types=1);
require_once __DIR__ . '/common.php';
require_once __DIR__ . '/database.php';
require_once __DIR__ . '/../class/Project.php';

function projectFields(array $body): array
{
    $url = field($body, 'project_url', 500);
    $thumbnail = field($body + ['thumbnail' => ''], 'thumbnail', 255);
    if ($thumbnail !== '' && !preg_match('~^(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|gif|svg)$~i', $thumbnail)) {
        respond(422, ['status' => 'error', 'message' => 'Enter a local image path.']);
    }
    if ($url !== '' && (!filter_var($url, FILTER_VALIDATE_URL) || !in_array(strtolower(parse_url($url, PHP_URL_SCHEME) ?: ''), ['http', 'https'], true))) {
        respond(422, ['status' => 'error', 'message' => 'Project URL must begin with http:// or https://.']);
    }
    $order = filter_var($body['sort_order'] ?? 0, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0]]);
    if ($order === false) {
        respond(422, ['status' => 'error', 'message' => 'Sort order must be a nonnegative integer.']);
    }
    return [
        'title' => field($body, 'title', 160, true),
        'description' => field($body, 'description', 10000),
        'project_url' => $url,
        'thumbnail' => $thumbnail,
        'sort_order' => $order,
    ];
}

try {
    $projects = new Project((new Database())->getConnection());
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method === 'GET') {
        if (isset($_GET['id'])) {
            $project = $projects->getById(requestId($_GET['id']));
            if ($project === null) {
                respond(404, ['status' => 'error', 'message' => 'Project not found.']);
            }
            respond(200, ['status' => 'success', 'data' => $project]);
        }
        respond(200, ['status' => 'success', 'data' => $projects->getAll()]);
    }
    requireEditor();
    if ($method === 'POST') {
        respond(201, ['status' => 'success', 'data' => $projects->create(projectFields(requestBody()))]);
    }
    if ($method === 'PUT') {
        $body = requestBody();
        $id = requestId($body['id'] ?? $_GET['id'] ?? null);
        $existing = $projects->getById($id);
        if ($existing === null) {
            respond(404, ['status' => 'error', 'message' => 'Project not found.']);
        }
        respond(200, ['status' => 'success', 'data' => $projects->update($id, projectFields($body + $existing))]);
    }
    if ($method === 'DELETE') {
        $id = requestId($_GET['id'] ?? null);
        if (!$projects->delete($id)) {
            respond(404, ['status' => 'error', 'message' => 'Project not found.']);
        }
        respond(200, ['status' => 'success', 'message' => 'Project deleted.', 'id' => $id]);
    }
    header('Allow: GET, POST, PUT, DELETE');
    respond(405, ['status' => 'error', 'message' => 'Method not allowed.']);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    respond(500, ['status' => 'error', 'message' => 'Database operation failed.']);
}
