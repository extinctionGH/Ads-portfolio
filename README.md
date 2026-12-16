# Portfolio CMS

## Netlify

Import the private GitHub repository in Netlify and choose the main branch. Leave the build command blank. The included netlify.toml publishes only the dist folder. The PHP editor and MySQL database run locally in XAMPP.

After editing the CMS, run `node export.mjs` with Node 18+ and XAMPP running. Review and commit the updated dist folder and push it to main. The export keeps only GitHub profile links in the contact section. Remove obsolete images from dist before publishing if you replace them.

A small PHP, MySQL, HTML, CSS, and vanilla JavaScript portfolio CMS. Its structure follows the ADS Postman activity: a PDO connection, classes for SQL, PHP JSON endpoints, and browser pages that call the API.

## Run locally

1. Start Apache and MySQL in XAMPP.
2. Import `database.sql` in phpMyAdmin, or run `Get-Content database.sql -Raw | C:\xampp\mysql\bin\mysql.exe -u root` in PowerShell.
3. Open `http://localhost/ADS_Activity_Portfolio/` to view the public portfolio.
4. Open `http://localhost/ADS_Activity_Portfolio/admin/`. The first visit opens setup so you can create an editor account. Setup works only from the local computer and closes after the first account is created.
5. Sign in and edit the profile sections or add projects. The public page loads the saved content from the API.

The MariaDB script includes Luis’s public bio and four projects. Existing IDs are skipped. Photo and thumbnail paths are relative to the portfolio folder. Place the image file there before saving. Use one line per skill group or contact. A GitHub profile URL in Contact also sets the header icon.

The database connection uses XAMPP's default root user and empty password. If yours differs, set `PORTFOLIO_DB_HOST`, `PORTFOLIO_DB_NAME`, `PORTFOLIO_DB_USER`, and `PORTFOLIO_DB_PASSWORD` in Apache's environment.

## API

Base URL: `http://localhost/ADS_Activity_Portfolio/api/`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `test_connection.php` | Check the database |
| GET | `content_api.php` | Read profile and section text |
| PUT | `content_api.php` | Edit profile and section text |
| GET | `project_api.php` | List projects |
| GET | `project_api.php?id=1` | Read one project |
| POST | `project_api.php` | Add a project |
| PUT | `project_api.php` | Update a project; include `id` in JSON |
| DELETE | `project_api.php?id=1` | Delete a project |
| POST | `auth_api.php` | Sign in from Postman and receive a CSRF token |

The read endpoints are public. Write endpoints require a signed-in session cookie and an `X-CSRF-Token` header. This prevents anonymous visitors from changing the portfolio. All request bodies are JSON with `Content-Type: application/json`. Responses use the same `status` / `data` shape as the Postman activity.

### Postman demonstration

1. Create the editor account in `admin/`.
2. POST to `auth_api.php` with `{"username":"YOUR_USERNAME","password":"YOUR_PASSWORD"}`. Postman keeps the session cookie for localhost. Copy the returned `csrf_token`.
3. Set `X-CSRF-Token` to that token on POST, PUT, and DELETE requests.
4. POST a project with this JSON:

   ```json
   {
     "title": "Example project",
     "description": "A short summary",
     "project_url": "https://example.com",
     "sort_order": 0
   }
   ```

5. Use the returned project ID for GET one, PUT, and DELETE. Reload the public page after each change to show that it uses live database data.

For `content_api.php` PUT, send all six fields: `name`, `subtitle`, `photo`, `about_text`, `skills_text`, and `contact_text`. Empty strings are allowed except for `name`.

## File map

- `api/database.php`: PDO connection
- `class/Content.php`, `class/Project.php`: prepared SQL queries
- `api/*_api.php`: HTTP routes, validation, and JSON responses
- `admin/`: account setup, login, and editing interface
- `index.html`, `portfolio.js`, `style.css`: public portfolio

The `projects` table has an index on `(sort_order, id)` for its public list order. Queries select only the columns the page needs, and values in SQL statements are parameterized.
