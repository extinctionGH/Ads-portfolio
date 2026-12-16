CREATE DATABASE IF NOT EXISTS portfolio_cms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE portfolio_cms;

CREATE TABLE IF NOT EXISTS portfolio_content (
    id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
    name VARCHAR(120) NOT NULL DEFAULT '',
    subtitle VARCHAR(255) NOT NULL DEFAULT '',
    photo VARCHAR(255) NOT NULL DEFAULT '',
    about_text TEXT NOT NULL,
    skills_text TEXT NOT NULL,
    contact_text TEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    project_url VARCHAR(500) NOT NULL DEFAULT '',
    sort_order INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_projects_order (sort_order, id)
);

CREATE TABLE IF NOT EXISTS admin_users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

ALTER TABLE projects ADD COLUMN IF NOT EXISTS thumbnail VARCHAR(255) NOT NULL DEFAULT '';

INSERT IGNORE INTO portfolio_content (id,name,subtitle,photo,about_text,skills_text,contact_text) VALUES
(1,'Luis Miguel Alfaro','AI enjoyer','profileexample.webp','I am a 3rd year BS Computer Science student at Western Mindanao State University, College of Computing Studies in Zamboanga City.

I started as an intern at ITMonsters Production Co. and continued working with them on web projects. I like building websites, working on Shopify themes and trying out AI tools. I am still improving my JavaScript and software engineering skills.','HTML, CSS and JavaScript
PHP, MySQL and REST APIs
Shopify Liquid and theme customization
AI tools and Framer','GitHub: github.com/extinctionGH');

INSERT IGNORE INTO projects (id,title,description,project_url,sort_order,thumbnail) VALUES
(2,'ITMonsters Production Co. Portfolio Website','A company website I worked on during my internship at ITMonsters Production Co. It showcases the team’s services and work.','https://www.itmonsterszc.com/',0,'itmonsters-logo-square.jpg'),
(3,'The Social Manila Lifestyle','An e-commerce website redesign I worked on for The Social Manila Lifestyle. I used Shopify Liquid and CSS to customize the store.','https://thesocialmanila.com/',1,'tsml.svg'),
(4,'Prime Pool Peninsula','Our group project for ADS133. Customers can book appointments through the website and the team can track each project from the initial booking.','',2,'guisao-pool-1.webp'),
(5,'Employee Management API','A PHP and MySQL activity where I used Postman to test adding, viewing and updating employee records.','',3,'employee-management.png');
