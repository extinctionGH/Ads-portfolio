const token = document.querySelector('meta[name="csrf-token"]')?.content;
const contentForm = document.querySelector('#content-form');
const projectForm = document.querySelector('#project-form');
const projectDialog = document.querySelector('#project-dialog');
const projectList = document.querySelector('#project-list');
const notice = document.querySelector('#notice');
let projects = [];

async function request(url, options = {}) {
    if (window.portfolioAdminRequest) return window.portfolioAdminRequest(url, options);
    const response = await fetch(url, options);
    const result = await response.json();
    if (!response.ok || result.status !== 'success') {
        throw new Error(result.message || 'Request failed.');
    }
    return result.data;
}

function showNotice(message, error = false) {
    notice.textContent = message;
    notice.classList.toggle('error', error);
    notice.hidden = false;
}

async function loadContent() {
    const data = await request('../api/content_api.php');
    for (const key of ['name', 'subtitle', 'photo', 'about_text', 'skills_text', 'contact_text']) {
        contentForm.elements[key].value = data[key] || '';
    }
}

function renderProjects() {
    projectList.replaceChildren();
    if (!projects.length) {
        projectList.textContent = 'No projects yet. Add your first project.';
        return;
    }
    for (const project of projects) {
        const row = document.createElement('div');
        row.className = 'project-row';
        const details = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = project.title;
        const description = document.createElement('p');
        description.textContent = project.description || 'No description';
        details.append(title, description);
        const actions = document.createElement('div');
        for (const action of ['Edit', 'Delete']) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = action;
            button.dataset.action = action.toLowerCase();
            button.dataset.id = project.id;
            actions.append(button);
        }
        row.append(details, actions);
        projectList.append(row);
    }
}

async function loadProjects() {
    projects = await request('../api/project_api.php');
    renderProjects();
}

function openProject(project = null) {
    projectForm.reset();
    projectForm.elements.id.value = project?.id || '';
    document.querySelector('#project-error').textContent = '';
    for (const key of ['title', 'description', 'project_url', 'thumbnail', 'sort_order']) {
        projectForm.elements[key].value = project?.[key] ?? (key === 'sort_order' ? 0 : '');
    }
    document.querySelector('#dialog-title').textContent = project ? 'Edit project' : 'Add project';
    projectDialog.showModal();
}

contentForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(contentForm));
    try {
        await request('../api/content_api.php', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
            body: JSON.stringify(body),
        });
        showNotice('Portfolio sections saved.');
    } catch (error) {
        showNotice(error.message, true);
    }
});

document.querySelector('#add-project').addEventListener('click', () => openProject());
document.querySelector('#cancel-project').addEventListener('click', () => projectDialog.close());
projectList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const project = projects.find((item) => Number(item.id) === Number(button.dataset.id));
    if (!project) return;
    if (button.dataset.action === 'edit') {
        openProject(project);
        return;
    }
    if (!confirm('Delete this project?')) return;
    try {
        await request('../api/project_api.php?id=' + project.id, {
            method: 'DELETE',
            headers: { 'X-CSRF-Token': token },
        });
        await loadProjects();
        showNotice('Project deleted.');
    } catch (error) {
        showNotice(error.message, true);
    }
});

projectForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(projectForm));
    body.sort_order = Number(body.sort_order);
    const editing = Boolean(body.id);
    if (editing) body.id = Number(body.id);
    else delete body.id;
    try {
        await request('../api/project_api.php', {
            method: editing ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
            body: JSON.stringify(body),
        });
        projectDialog.close();
        await loadProjects();
        showNotice(editing ? 'Project updated.' : 'Project added.');
    } catch (error) {
        if (projectDialog.open) document.querySelector('#project-error').textContent = error.message;
        else showNotice(error.message, true);
    }
});

Promise.all([loadContent(), loadProjects()]).catch((error) => showNotice(error.message, true));
