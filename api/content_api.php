<?php
declare(strict_types=1);
require_once __DIR__ . '/common.php';
require_once __DIR__ . '/database.php';
require_once __DIR__ . '/../class/Content.php';

try {
    $content = new Content((new Database())->getConnection());
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method === 'GET') {
        respond(200, ['status' => 'success', 'data' => $content->get()]);
    }
    if ($method === 'PUT') {
        requireEditor();
        $body = requestBody();
        $data = [
            'name' => field($body, 'name', 120, true),
            'subtitle' => field($body, 'subtitle', 255),
            'photo' => field($body, 'photo', 255),
            'about_text' => field($body, 'about_text', 10000),
            'skills_text' => field($body, 'skills_text', 10000),
            'contact_text' => field($body, 'contact_text', 10000),
        ];
        // A local image path keeps the public page from loading arbitrary remote media.
        if ($data['photo'] !== '' && !preg_match('~^(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|gif)$~i', $data['photo'])) {
            respond(422, ['status' => 'error', 'message' => 'Photo must be a local image path.']);
        }
        respond(200, ['status' => 'success', 'data' => $content->update($data)]);
    }
    header('Allow: GET, PUT');
    respond(405, ['status' => 'error', 'message' => 'Method not allowed.']);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    respond(500, ['status' => 'error', 'message' => 'Database operation failed.']);
}
