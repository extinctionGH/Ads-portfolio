import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

// Run locally with XAMPP active. Netlify serves only the exported files.
async function readApi(endpoint) {
    const response = await fetch('http://localhost/ADS_Activity_Portfolio/api/' + endpoint + '_api.php');
    const result = await response.json();
    if (!response.ok || result.status !== 'success') throw new Error(endpoint + ' export failed');
    return result.data;
}

const [profile, projects] = await Promise.all([readApi('content'), readApi('project')]);
profile.contact_text = profile.contact_text.split('\n')
    .filter(line => /^(github:\s*)?(https?:\/\/)?github\.com\/[\w-]+\/?$/i.test(line.trim()))
    .join('\n');

await mkdir('dist/api', { recursive: true });
for (const path of [profile.photo, ...projects.map(p => p.thumbnail)].filter(Boolean)) {
    if (!/^(?:[\w-]+\/)*[\w-]+\.(png|jpe?g|gif|webp|svg)$/i.test(path)) throw new Error('Invalid image path');
    if (path.includes('/')) await mkdir('dist/' + path.slice(0, path.lastIndexOf('/')), { recursive: true });
    await copyFile(path, 'dist/' + path);
}
for (const path of ['index.html', 'style.css']) await copyFile(path, 'dist/' + path);
const script = await readFile('portfolio.js', 'utf8');
if (!script.includes('_api.php')) throw new Error('Check API paths before exporting');
await writeFile('dist/portfolio.js', script.replaceAll('_api.php', '_api.json'));
for (const [endpoint, data] of Object.entries({ content: profile, project: projects })) {
    await writeFile('dist/api/' + endpoint + '_api.json', JSON.stringify({ status: 'success', data }, null, 2));
}
