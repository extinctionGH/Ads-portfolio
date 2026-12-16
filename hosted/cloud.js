import { createClient } from '@supabase/supabase-js';

const client = SUPABASE_URL ? createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, detectSessionInUrl: false },
}) : null;

async function result(query) {
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data;
}

function read(endpoint) {
    if (endpoint === 'content') {
        return result(client.from('portfolio_profile').select('*').eq('id', 1).single());
    }
    return result(client.from('portfolio_projects').select('*').order('sort_order').order('id'));
}

if (client) window.portfolioSource = read;

async function editorRequest(url, options) {
    const method = options.method || 'GET';
    const profile = url.includes('content_api');
    if (method === 'GET') return read(profile ? 'content' : 'project');
    if (profile) {
        return result(client.from('portfolio_profile').update(JSON.parse(options.body)).eq('id', 1).select().single());
    }
    const projects = client.from('portfolio_projects');
    if (method === 'DELETE') {
        const id = new URL(url, location.href).searchParams.get('id');
        return result(projects.delete().eq('id', id).select('id').single());
    }
    const { id, ...fields } = JSON.parse(options.body);
    const query = method === 'POST' ? projects.insert(fields) : projects.update(fields).eq('id', id);
    return result(query.select().single());
}

const login = document.querySelector('#login-form');

function loadEditor() {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = '/admin/admin.js';
        script.onload = resolve;
        script.onerror = () => reject(new Error('Unable to load the editor.'));
        document.head.append(script);
    });
}

if (login) {
    const error = document.querySelector('#login-error');
    const submit = login.querySelector('button');
    const signOut = document.querySelector('#sign-out');
    signOut.hidden = true;
    submit.disabled = !client;
    if (!client) {
        error.textContent = 'The hosted CMS needs its Supabase settings in Netlify.';
    }

    login.addEventListener('submit', async event => {
        event.preventDefault();
        submit.disabled = true;
        error.textContent = '';
        const { email, password } = Object.fromEntries(new FormData(login));
        try {
            const { user } = await result(client.auth.signInWithPassword({ email, password }));
            const editor = await result(client.from('portfolio_editors').select('user_id').eq('user_id', user.id).maybeSingle());
            if (!editor) throw new Error('This account does not have editor access.');
            login.reset();
            window.portfolioAdminRequest = editorRequest;
            await loadEditor();
            document.querySelector('#login').hidden = true;
            document.querySelector('#editor').hidden = false;
            signOut.hidden = false;
        } catch (problem) {
            await client.auth.signOut({ scope: 'local' });
            error.textContent = problem.message;
        } finally {
            submit.disabled = false;
        }
    });

    signOut.addEventListener('click', async () => {
        await client.auth.signOut({ scope: 'local' });
        location.reload();
    });
}
