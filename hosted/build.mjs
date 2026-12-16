import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_PUBLISHABLE_KEY || '';
if (url || key) {
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/i.test(url) || !/^sb_publishable_[\w-]+$/.test(key)) {
        throw new Error('Set SUPABASE_URL and a Supabase publishable key in Netlify.');
    }
}

const output = '.netlify-public';
await cp('dist', output, { recursive: true });
await cp('style.css', output + '/style.css');
await mkdir(output + '/admin', { recursive: true });
for (const file of ['admin.js', 'admin.css']) {
    await cp('admin/' + file, output + '/admin/' + file);
}

const template = await readFile('admin/index.php', 'utf8');
const admin = template.slice(template.indexOf('<!doctype html>'))
    .replace(/    <meta name="csrf-token"[^\n]*\n/, '')
    .replace('href="admin.css"', 'href="/admin/admin.css"')
    .replace('    <script src="admin.js" defer></script>', '    <script src="../cloud.js" defer></script>')
    .replace(/<form method="post" action="logout.php">[\s\S]*?<\/form>/, '<button type="button" id="sign-out" class="plain-button" hidden>Sign out</button>')
    .replace('<main class="layout">', `<main class="layout" id="login">
        <form id="login-form" class="auth-card" method="post">
            <h2>Sign in</h2>
            <label>Email <input name="email" type="email" autocomplete="username" required></label>
            <label>Password <input name="password" type="password" autocomplete="current-password" required></label>
            <button type="submit" disabled>Sign in</button>
            <p id="login-error" class="error" role="alert"></p>
        </form>
    </main>
    <main class="layout" id="editor" hidden>`);
await writeFile(output + '/admin/index.html', admin);

const html = await readFile('index.html', 'utf8');
await writeFile(output + '/index.html', html.replace('<script src="portfolio.js"', '<script src="cloud.js" defer></script>\n    <script src="portfolio.js"'));
const portfolio = await readFile('portfolio.js', 'utf8');
await writeFile(output + '/portfolio.js', portfolio.replaceAll('_api.php', '_api.json'));

await build({
    entryPoints: ['hosted/cloud.js'],
    outfile: output + '/cloud.js',
    bundle: true,
    minify: true,
    define: {
        SUPABASE_URL: JSON.stringify(url),
        SUPABASE_KEY: JSON.stringify(key),
    },
});
