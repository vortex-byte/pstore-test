# PStore Test

A modern full-stack e-commerce / payment checkout web application built with Nuxt 4, Drizzle ORM, MySQL, Redis, and TriPay payment gateway integration.

---

## Author
- **Name:** M. Zimam Atho Illah
- **Email:** mzimam.ath@gmail.com
- **Phone:** 0895358575613

## Tech Stack

### **Frontend & Framework**
- **Framework:** [Nuxt 4](https://nuxt.com/) (Vue 3, TypeScript)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components:** [shadcn-vue](https://www.shadcn-vue.com/) & [shadcn-nuxt](https://github.com/radix-vue/shadcn-nuxt) (built on [Reka UI](https://reka-ui.com/))
- **Icons:** [Tabler Icons Vue](https://tabler.io/icons) (`@tabler/icons-vue`)
- **Utilities:** [VueUse](https://vueuse.org/) (`@vueuse/core`)

### **Backend & Database**
- **Database:** MySQL
- **ORM:** [Drizzle ORM](https://orm.drizzle.team/) & `drizzle-kit`
- **Cache & Rate Limiting:** [Redis](https://redis.io/) (`ioredis`)
- **Validation:** [Zod](https://zod.dev/)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`
- **Payment Gateway:** TriPay API Integration
- **Logging:** [Winston](https://github.com/winstonjs/winston) with daily rotate file log retention

---

## Prerequisites

Ensure you have the following installed on your system before proceeding:
- **Node.js** (v18.x or higher recommended)
- **npm** (v9.x or higher)
- **MySQL** (v8.0+ or MariaDB equivalent)
- **Redis** server

---

## Installation Guide

### 1. Clone the Repository
```bash
git clone <repository-url>
cd pstore-test
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Copy `.env.example` to create your `.env` configuration file:
```bash
cp .env.example .env
```

### 4. Database Setup & Migration
Generate and push the database schema using Drizzle Kit:
```bash
# Generate SQL migration files
npm run db:generate

# Push schema directly to the database
npm run db:push
```

### 5. Run Development Server
Start the Nuxt development server:
```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

---

## Configuration

The application is configured using environment variables in the `.env` file.

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| **Database Configuration** | | |
| `DB_HOST` | MySQL host address | `127.0.0.1` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL database user | `root` |
| `DB_PASSWORD` | MySQL database password | `secret` |
| `DB_NAME` | MySQL database name | `pstore_test` |
| **Redis Configuration** | | |
| `REDIS_HOST` | Redis server host | `127.0.0.1` |
| `REDIS_PORT` | Redis server port | `6379` |
| `REDIS_PASSWORD` | Redis server password (if required) | `""` |
| **TriPay Payment Gateway** | | |
| `TRIPAY_API_KEY` | TriPay API Merchant Key | `your_tripay_api_key` |
| `TRIPAY_PRIVATE_KEY` | TriPay Private Key | `your_tripay_private_key` |
| `TRIPAY_MERCHANT_CODE` | TriPay Merchant Code | `your_merchant_code` |
| `TRIPAY_IS_SANDBOX` | Toggle Sandbox mode (`true`/`false`) | `true` |
| **Admin & Auth** | | |
| `ADMIN_EMAIL` | Default administrator email | `admin@store.com` |
| `ADMIN_PASSWORD` | Default administrator password | `admin123` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `your_jwt_secret_key` |
| **Application** | | |
| `NUXT_PUBLIC_SITE_URL` | Public application URL | `http://localhost:3000` |

---

## Available NPM Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server on `http://localhost:3000` |
| `npm run build` | Build application for production |
| `npm run generate` | Generate static site output |
| `npm run preview` | Preview production build locally |
| `npm run db:generate` | Generate migration files from Drizzle schema |
| `npm run db:push` | Sync Drizzle schema changes directly to MySQL |
| `npm run db:studio` | Open Drizzle Studio visual DB browser |

---

## Screenshots

![Screenshot 1](./images/1.jpg)
![Screenshot 2](./images/2.jpg)
![Screenshot 3](./images/3.jpg)
![Screenshot 4](./images/4.jpg)
![Screenshot 5](./images/5.jpg)
![Screenshot 6](./images/6.jpg)

---

## License

This project is proprietary software. All rights reserved.
