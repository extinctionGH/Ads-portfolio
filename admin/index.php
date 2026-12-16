<?php
declare(strict_types=1);
require_once __DIR__ . '/session.php';
startAdminSession();
if (empty($_SESSION['admin_id'])) {
    header('Location: login.php');
    exit;
}
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="<?= adminToken() ?>">
    <title>Portfolio CMS</title>
    <link rel="stylesheet" href="admin.css">
    <script src="admin.js" defer></script>
</head>
<body>
    <header class="topbar">
        <h1>Portfolio CMS</h1>
        <div class="top-actions">
            <a href="../index.html" target="_blank" rel="noopener">View portfolio</a>
            <form method="post" action="logout.php">
                <input type="hidden" name="csrf_token" value="<?= adminToken() ?>">
                <button type="submit" class="plain-button">Sign out</button>
            </form>
        </div>
    </header>
    <main class="layout">
        <p id="notice" role="status" hidden></p>
        <section>
            <h2>Profile and sections</h2>
            <form id="content-form">
                <label>Name <input name="name" maxlength="120" required></label>
                <label>Subtitle <input name="subtitle" maxlength="255"></label>
                <label>Photo path <input name="photo" maxlength="255" placeholder="profileexample.webp"></label>
                <label>About <textarea name="about_text" rows="5"></textarea></label>
                <label>Skills <textarea name="skills_text" rows="4"></textarea></label>
                <label>Contact <textarea name="contact_text" rows="4"></textarea></label>
                <button type="submit">Save sections</button>
            </form>
        </section>
        <section>
            <div class="section-title">
                <h2>Projects</h2>
                <button id="add-project" type="button">Add project</button>
            </div>
            <div id="project-list" aria-live="polite">Loading projects…</div>
        </section>
    </main>
    <dialog id="project-dialog">
        <form id="project-form">
            <h2 id="dialog-title">Add project</h2>
            <input name="id" type="hidden">
            <label>Title <input name="title" maxlength="160" required></label>
            <label>Description <textarea name="description" rows="5"></textarea></label>
            <label>Project URL <input name="project_url" type="url" maxlength="500" placeholder="https://example.com"></label>
            <label>Thumbnail path <input name="thumbnail" maxlength="255" placeholder="images/project.webp"></label>
            <label>Sort order <input name="sort_order" type="number" min="0" value="0" required></label>
            <p class="error" id="project-error" role="alert"></p>
            <div class="dialog-actions">
                <button type="submit">Save project</button>
                <button id="cancel-project" type="button" class="plain-button">Cancel</button>
            </div>
        </form>
    </dialog>
</body>
</html>
