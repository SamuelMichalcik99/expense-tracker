# Simple Expense Tracker (SET)

Jednoduchá full-stack webová aplikácia na sledovanie osobných financií.  
Používateľ sa zaregistruje, prihlási, vytvára vlastné kategórie príjmov/výdavkov, pridáva transakcie a vidí prehľad na dashboarde vrátane základných grafov.

## Live verzia

- Frontend (Vercel): **https://expense-tracker-khaki-chi-83.vercel.app/**
- Backend API (Render): **https://expense-tracker-y6g7.onrender.com/**
  - Healthcheck: `GET /api/health` → `{ "status": "ok" }`

----------

## Funkcie

- Registrácia a prihlásenie používateľa (email + heslo)
- Bezpečné ukladanie hesiel (`bcrypt`)
- JWT autentifikácia (Bearer token v `Authorization` hlavičke, token sa ukladá v `localStorage`)
- CRUD nad kategóriami:
  - vlastné kategórie pre každého používateľa
  - typ kategórie: príjem / výdavok
  - mazanie kategórie blokované, ak má priradené transakcie
- CRUD nad transakciami:
  - suma, typ (INCOME/EXPENSE), dátum, poznámka, kategória
- Dashboard:
  - základný prehľad príjmov vs. výdavkov
  - grafy a štatistiky podľa kategórií (React + Recharts)
- Jednoduchá responzívna UI (React + CSS)
- Základné unit a integračné testy backendu (Jest + Supertest)
- Základné testy frontendu (Vitest + React Testing Library)

----------

## Technologický stack

### Frontend

- **React** (Vite)
- **React Router DOM** – routing (login, register, dashboard, transakcie, kategórie)
- **Recharts** – grafy na dashboarde
- Čisté **CSS / inline štýly**
- **Vite** – dev server a build
- **Vitest** + **@testing-library/react** – testovanie komponentov

### Backend

- **Node.js** + **Express**
- **Prisma ORM** (`@prisma/client`, `prisma`)
- **PostgreSQL** ako databáza
- **JWT** (`jsonwebtoken`) – autentifikácia
- **bcrypt** – hashovanie hesiel

### Testovanie backendu

- **Jest** – test runner
- **Supertest** – HTTP integračné testy nad Express aplikáciou
- Testy pokrývajú:
  - Auth API (`/api/auth/register`, `/api/auth/login`)
  - Middleware na kontrolu JWT
  - Základné scenáre pre kategórie a transakcie

### Deployment

- **Backend + PostgreSQL** – Render
- **Frontend** – Vercel

--------------------

## Vypracovali:

- Jakub Mucha
- Martin Dzurko
- Matej Jančík
- Patrik Vinčur
- Samuel Michalčík
