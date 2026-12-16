-- Run once after schema.sql. This snapshot contains only public portfolio data.
begin;
insert into public.portfolio_profile (id, name, subtitle, photo, about_text, skills_text, contact_text)
values (1, 'Luis Miguel Alfaro', 'AI enjoyer', 'profileexample.webp', 'I am a 3rd year BS Computer Science student at Western Mindanao State University, College of Computing Studies in Zamboanga City.

I started as an intern at ITMonsters Production Co. and continued working with them on web projects. I like building websites, working on Shopify themes and trying out AI tools. I am still improving my JavaScript and software engineering skills.', 'HTML, CSS and JavaScript
PHP, MySQL and REST APIs
Shopify Liquid and theme customization
AI tools and Framer', 'GitHub: github.com/extinctionGH')
on conflict (id) do nothing;

insert into public.portfolio_projects (id, title, description, project_url, thumbnail, sort_order)
overriding system value values
    (2, 'ITMonsters Production Co. Portfolio Website', 'A company website I worked on during my internship at ITMonsters Production Co. It showcases the team’s services and work.', 'https://www.itmonsterszc.com/', 'itmonsters-logo-square.jpg', 0),
    (3, 'The Social Manila Lifestyle E-commerce Website Redesign', 'An e-commerce website redesign I worked on for The Social Manila Lifestyle. I used Shopify Liquid and CSS to customize the store.', 'https://thesocialmanila.com/', 'tsml.svg', 1),
    (4, 'Prime Pool Peninsula', 'Our group project for ADS133. Customers can book appointments through the website and the team can track each project from the initial booking.', '', 'guisao-pool-1.webp', 2),
    (5, 'Employee Management API', 'A PHP and MySQL activity where I used Postman to test adding, viewing and updating employee records.', '', 'employee-management.png', 3)
on conflict (id) do nothing;

select setval(pg_get_serial_sequence('public.portfolio_projects', 'id'),
    greatest((select max(id) from public.portfolio_projects), nextval('public.portfolio_projects_id_seq')));
commit;
