async function getData(endpoint) {
    if (window.portfolioSource) return window.portfolioSource(endpoint);
    const response = await fetch('api/' + endpoint + '_api.php');
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    return result.data;
}

function link(label, url) {
    const a = document.createElement('a');
    a.textContent = label;
    a.href = url;
    return a;
}

function showContent(data) {
    document.title = document.querySelector('h1').textContent = data.name;
    document.querySelector('#subtitle').textContent = data.subtitle;
    const photo = document.querySelector('#photo');
    photo.hidden = !data.photo;
    if (data.photo) photo.src = data.photo;
    photo.alt = data.name;
    document.querySelector('#about p').textContent = data.about_text;

    for (const line of data.skills_text.split('\n')) {
        if (!line.trim()) continue;
        const item = document.createElement('li');
        item.textContent = line;
        document.querySelector('#skills ul').append(item);
    }

    const contact = document.querySelector('#contact p');
    for (const line of data.contact_text.split('\n')) {
        const github = line.match(/^(?:github:\s*)?(?:https?:\/\/)?github\.com\/([\w-]+)\/?$/i);
        if (github) {
            const url = 'https://github.com/' + github[1];
            const icon = document.querySelector('#github');
            icon.href = url;
            icon.hidden = false;
            contact.append(link(line, url));
        } else if (/^\+?[\d ()-]{7,}$/.test(line)) {
            contact.append(link(line, 'tel:' + line.replace(/[ ()-]/g, '')));
        } else if (/^[\w.!#$%&'*+/=?^\x60{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(line)) {
            contact.append(link(line, 'mailto:' + line));
        } else {
            contact.append(line);
        }
        contact.append('\n');
    }
}

function showProjects(projects) {
    const list = document.querySelector('#project-list');
    if (!projects.length) list.textContent = 'No projects yet.';
    for (const project of projects) {
        const row = document.createElement('article');
        if (project.thumbnail) {
            const image = document.createElement('img');
            image.src = project.thumbnail;
            image.alt = '';
            image.loading = 'lazy';
            row.append(image);
        }
        const text = document.createElement('div');
        const title = document.createElement('h3');
        title.className = 'project-title';
        title.append(project.project_url ? link(project.title, project.project_url) : project.title);
        text.append(title);
        if (project.description) {
            const description = document.createElement('p');
            description.textContent = project.description;
            text.append(description);
        }
        row.append(text);
        list.append(row);
    }
}

getData('content').then(showContent).catch(() => {
    document.querySelector('#about p').textContent = 'Unable to load the profile.';
});
getData('project').then(showProjects).catch(() => {
    document.querySelector('#project-list').textContent = 'Unable to load projects.';
});
