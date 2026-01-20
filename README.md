# MeuPatrimônio

A **Multi-Tenant Property/Inventory Management Platform** where users can self-register, create their own workspaces, and manage team members with hierarchical roles. All data is isolated per workspace with complete audit logging.

## 📋 Overview

MeuPatrimônio is a modern inventory management system designed for organizations that need to track assets, manage brands and categories, and maintain complete audit trails. Built with a multi-tenant architecture, each workspace operates independently with its own users, items, and configurations.

### Key Features

- **Multi-tenant workspaces** with complete data isolation
- **Hierarchical role system** (Owner → Admin → Gestor de Estoque)
- **Invitation-based team management** with realtime user search
- **Flexible item categorization** with many-to-many relationships
- **Complete audit logging** of all user actions
- **Dark/Light theme** support
- **Soft delete** for data preservation

---

## 🏗️ Architecture

### Multi-Tenancy Model

```
┌─────────────────────────────────────────────────────────┐
│                      Platform                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │ Workspace A │  │ Workspace B │  │ Workspace C │     │
│  │ ┌─────────┐ │  │ ┌─────────┐ │  │ ┌─────────┐ │     │
│  │ │ Users   │ │  │ │ Users   │ │  │ │ Users   │ │     │
│  │ │ Items   │ │  │ │ Items   │ │  │ │ Items   │ │     │
│  │ │ Brands  │ │  │ │ Brands  │ │  │ │ Brands  │ │     │
│  │ │ Logs    │ │  │ │ Logs    │ │  │ │ Logs    │ │     │
│  │ └─────────┘ │  │ └─────────┘ │  │ └─────────┘ │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
```

### Role Hierarchy

| Role | Permissions |
|------|-------------|
| `owner` | Full access, invite admin & gestor, access logs, delete workspace |
| `admin` | Invite only gestor users, access logs, cannot manage admins |
| `gestor_de_estoque` | Items, categories, brands CRUD only |

---

## 🛠️ Tech Stack

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| PHP | 8.4+ | Runtime |
| Laravel | 12.x | Web framework |
| Inertia.js | 2.x | Server-side rendering adapter |
| Laravel Sanctum | 4.x | Authentication |
| SQLite | 3.x | Database (default) |

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2.x | UI library |
| Tailwind CSS | 4.x | Styling |
| Headless UI | 2.x | Accessible components |
| Chart.js | 4.5.x | Data visualization |
| Vite | 7.x | Build tool |
| Ziggy | 2.x | Laravel routes in JS |

### Infrastructure

| Technology | Version | Purpose |
|------------|---------|---------|
| Docker | 20.x+ | Containerization |
| Apache | 2.4.x | Web server |
| Node.js | 18.x+ | Build tooling |
| Composer | 2.x | PHP dependencies |

---

## 🚀 Getting Started

### Option 1: Docker (Recommended)

```bash
# Build and run the container
docker compose up -d --build

# Access the application
open http://localhost:8080

# Seed demo data (optional)
docker compose exec app php artisan db:seed
```

### Option 2: Local Development

```bash
# Install PHP dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Create SQLite database
touch database/database.sqlite

# Run migrations and seed demo data
php artisan migrate:fresh --seed

# Create storage link
php artisan storage:link

# Install Node.js dependencies
npm install

# Build frontend assets
npm run build

# Start development server
composer dev
# Or manually: php artisan serve & npm run dev
```

---

## 🔧 Build & Run Commands

### Development

```bash
# Start all dev services (server, queue, logs, vite)
composer dev

# Run tests
composer test

# Build frontend for production
npm run build
```

### Docker

```bash
# Build image
docker compose build

# Start container
docker compose up -d

# View logs
docker compose logs -f app

# Stop container
docker compose down

# Reset database
docker compose exec app php artisan migrate:fresh --seed
```

---

## 👤 Demo Users

After seeding, use these credentials:

| Email | Password | Role |
|-------|----------|------|
| demo@meupatrimonio.com | password | Owner |
| admin@meupatrimonio.com | password | Admin |
| gestor@meupatrimonio.com | password | Gestor de Estoque |

---

## 📁 Project Structure

```
├── app/
│   ├── Http/Controllers/       # API & Web controllers
│   ├── Models/                 # Eloquent models
│   └── Http/Middleware/        # WorkspaceMiddleware, AdminMiddleware
├── database/
│   ├── migrations/             # 11 migration files
│   └── seeders/                # Demo data seeders
├── resources/js/
│   ├── Pages/                  # React page components
│   ├── Components/             # Reusable React components
│   └── Contexts/               # Theme context
├── routes/
│   └── web.php                 # All application routes
├── Dockerfile                  # PHP 8.2 Apache container
├── docker-compose.yml          # Docker orchestration
└── projectModel/               # Design documentation
```

---

## ⚠️ Potential Issues & Troubleshooting

### Docker

| Issue | Solution |
|-------|----------|
| Port 8080 already in use | Change port in `docker-compose.yml` |
| Permission denied on storage | Run `chmod -R 755 storage bootstrap/cache` |
| Database locked | Restart container: `docker compose restart` |

### Local Development

| Issue | Solution |
|-------|----------|
| `APP_KEY` not set | Run `php artisan key:generate` |
| SQLite not found | Run `touch database/database.sqlite` |
| Vite assets not loading | Run `npm run build` or `npm run dev` |
| Session errors | Ensure `SESSION_DRIVER=database` and run migrations |

### General

| Issue | Solution |
|-------|----------|
| Blank page after login | Clear cache: `php artisan optimize:clear` |
| Storage link error | Run `php artisan storage:link` |
| 419 Page Expired | Clear browser cookies or regenerate CSRF token |

---

## 📊 Database Schema

The application uses 11 tables:

- `users` - Global user accounts
- `workspaces` - Tenant containers
- `workspace_user` - Membership with roles
- `workspace_invitations` - Pending team invites
- `logs` - Centralized audit logging
- `marcas` - Brands (per workspace)
- `categorias` - Categories (per workspace)
- `marca_categoria` - Brand ↔ Category relationship
- `items` - Inventory items (per workspace)
- `item_categoria` - Item ↔ Category relationship
- `sessions` - Laravel sessions

---

## 📄 License

This project is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
