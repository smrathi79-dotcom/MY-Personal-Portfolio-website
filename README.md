# Muthu Rathi S — Personal Developer Portfolio

A dynamic, full-stack personal portfolio web application built with **React (Vite)**, **Node.js**, **Express**, and **MySQL**, featuring a JWT-protected admin editor, dark/light theme switcher, static asset support for profile photo and resume, and direct contact/Gmail actions.

## Key Features

- **Dynamic Portfolio Sections:** Displays Hero, About Me (with key metrics including **MERN** core), categorized Technical Skills, Internship Experience (including **Remote** and **Onsite** work modes), Education, Certificates, Featured Projects, and Contact.
- **JWT Admin CRUD:** Authenticated admin controls to create, edit, and delete portfolio items with smooth auto-scrolling to active editors and real-time UI refresh from MySQL.
- **Dark & Light Mode:** Persistent theme toggle (`localStorage`) with high-contrast styling across sections, pills, buttons, and resume links.
- **Static Assets & Branding:** Hosts `profile.jpg` and `Resume.pdf` under `client/public/` with a compact navbar avatar icon next to the brand name.
- **Direct Contact & Links:** Quick access to email (`muthurathi2005@gmail.com`), phone (`+91 9361937957`), GitHub, LinkedIn (`https://www.linkedin.com/in/muthurathi-shanmugavel/`), and Gmail compose modal.

## Tech Stack

- **Frontend:** React, Vite, Axios, CSS (`App.jsx`, `App.css`)
- **Backend:** Node.js, Express.js, MySQL2, JWT (`jsonwebtoken`), `dotenv`, `cors`
- **Database:** MySQL (`personal_portfolio_db`)

## Project Structure

```text
├── client/
│   ├── public/
│   │   ├── profile.jpg
│   │   └── Resume.pdf
│   └── src/
│       ├── App.jsx
│       └── App.css
├── server/
│   ├── index.js
│   └── .env
├── .gitignore
└── README.md
