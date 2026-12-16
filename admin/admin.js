const token = document.querySelector('meta[name="csrf-token"]')?.content;
const contentForm = document.querySelector('#content-form');
const projectForm = document.querySelector('#project-form');
const projectDialog = document.querySelector('#project-dialog');
const projectList = document.querySelector('#project-list');
const notice = document.querySelector('#notice');
const search = document.querySelector('#project-search');
const addProject = document.querySelector('#add-project');
const profileStatus = document.querySelector('#profile-status');
const profileSave = contentForm.querySelector('button[type="submit"]');
const projectSave = projectForm.querySelector('button[type="submit"]');
const cancelProject = document.querySelector('#cancel-project');
let savedProfile = '';
let projects = [];

function previewImage(input, id) {
    const image = document.getElementById(id);
    const path = input.value.trim();
    const valid = /^(?:[\w-]+\/)*[\w-]+\.(?:png|jpe?g|webp|gif|svg)$/i.test(path);
    image.hidden = !valid;
    if (!valid) {
        image.removeAttribute('src');
        return;
    }
    image.onerror = () => { image.hidden = true; };
    image.src = '../' + path;
}

function readProfile() {
    return Object.fromEntries(new FormData(contentForm));
}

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
    savedProfile = JSON.stringify(readProfile());
    previewImage(contentForm.elements.photo, 'photo-preview');
}

function renderProjects() {
    projectList.replaceChildren();
    if (!projects.length) {
        projectList.textContent = 'No projects yet. Add your first project.';
        return;
    }
    const term = search.value.trim().toLowerCase();
    const matches = projects.filter(project => [project.title, project.description]
        .some(value => value.toLowerCase().includes(term)));
    if (!matches.length) {
        projectList.textContent = 'No matching projects.';
        return;
    }
    for (const project of matches) {
        const row = document.createElement('div');
        row.className = 'project-row';
        const details = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = project.title;
        const description = document.createElement('p');
        description.textContent = project.description || 'No description';
        details.append(title, description);
        const actions = document.createElement('div');
        actions.className = 'row-actions';
        for (const action of ['Edit', 'Delete']) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = action;
            button.dataset.action = action.toLowerCase();
            button.dataset.id = project.id;
            button.className = action === 'Delete' ? 'plain-button danger-button' : 'plain-button';
            button.setAttribute('aria-label', action + ' ' + project.title);
            actions.append(button);
        }
        row.append(details, actions);
        projectList.append(row);
    }
}

async function loadProjects() {
    projects = await request('../api/project_api.php');
    renderProjects();
    addProject.disabled = false;
}

function openProject(project = null) {
    projectForm.reset();
    projectForm.elements.id.value = project?.id || '';
    document.querySelector('#project-error').textContent = '';
    for (const key of ['title', 'description', 'project_url', 'thumbnail', 'sort_order']) {
        projectForm.elements[key].value = project?.[key] ?? (key === 'sort_order' ? 0 : '');
    }
    document.querySelector('#dialog-title').textContent = project ? 'Edit project' : 'Add project';
    previewImage(projectForm.elements.thumbnail, 'thumbnail-preview');
    projectDialog.showModal();
}

contentForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (profileSave.disabled) return;
    const body = readProfile();
    profileSave.disabled = true;
    profileStatus.classList.remove('error');
    profileStatus.textContent = 'Saving…';
    try {
        const updated = await request('../api/content_api.php', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
            body: JSON.stringify(body),
        });
        for (const key of Object.keys(body)) {
            if (contentForm.elements[key].value === body[key]) {
                contentForm.elements[key].value = updated[key];
            }
        }
        savedProfile = JSON.stringify(Object.fromEntries(Object.keys(body).map(key => [key, updated[key]])));
        previewImage(contentForm.elements.photo, 'photo-preview');
        profileStatus.textContent = JSON.stringify(readProfile()) === savedProfile ? 'Profile saved.' : 'Unsaved changes.';
    } catch (error) {
        profileStatus.classList.add('error');
        profileStatus.textContent = error.message;
    } finally {
        profileSave.disabled = JSON.stringify(readProfile()) === savedProfile;
    }
});

contentForm.addEventListener('input', () => {
    if (!savedProfile || profileStatus.textContent === 'Saving…') return;
    const changed = JSON.stringify(readProfile()) !== savedProfile;
    profileSave.disabled = !changed;
    profileStatus.classList.remove('error');
    profileStatus.textContent = changed ? 'Unsaved changes.' : '';
});
contentForm.elements.photo.addEventListener('change', () => previewImage(contentForm.elements.photo, 'photo-preview'));
projectForm.elements.thumbnail.addEventListener('change', () => previewImage(projectForm.elements.thumbnail, 'thumbnail-preview'));
search.addEventListener('input', renderProjects);
addProject.addEventListener('click', () => openProject());
cancelProject.addEventListener('click', () => projectDialog.close());
projectDialog.addEventListener('cancel', event => { if (projectSave.disabled) event.preventDefault(); });
projectList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const project = projects.find((item) => Number(item.id) === Number(button.dataset.id));
    if (!project) return;
    if (button.dataset.action === 'edit') {
        openProject(project);
        return;
    }
    if (!confirm('Delete “' + project.title + '”?')) return;
    button.disabled = true;
    try {
        await request('../api/project_api.php?id=' + project.id, {
            method: 'DELETE',
            headers: { 'X-CSRF-Token': token },
        });
        projects = projects.filter(item => item.id !== project.id);
        renderProjects();
        showNotice('Project deleted.');
    } catch (error) {
        showNotice(error.message, true);
    } finally {
        button.disabled = false;
    }
});

projectForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (projectSave.disabled) return;
    const body = Object.fromEntries(new FormData(projectForm));
    body.sort_order = Number(body.sort_order);
    const editing = Boolean(body.id);
    if (editing) body.id = Number(body.id);
    else delete body.id;
    const errorMessage = document.querySelector('#project-error');
    errorMessage.textContent = '';
    projectSave.disabled = true;
    cancelProject.disabled = true;
    projectSave.textContent = 'Saving…';
    try {
        const saved = await request('../api/project_api.php', {
            method: editing ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
            body: JSON.stringify(body),
        });
        projectDialog.close();
        projects = [...projects.filter(item => item.id !== saved.id), saved]
            .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
        search.value = '';
        renderProjects();
        showNotice(editing ? 'Project updated.' : 'Project added.');
    } catch (error) {
        errorMessage.textContent = error.message;
    } finally {
        projectSave.disabled = false;
        cancelProject.disabled = false;
        projectSave.textContent = 'Save project';
    }
});

Promise.all([loadContent(), loadProjects()]).catch((error) => showNotice(error.message, true));
