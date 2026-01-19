# MeuPatrimônio - Project Summary

## 📋 Overview
A **Property/Inventory Manager** for a small business, focused on flexibility for managing items, categories, and brands with full audit logging. This is a **private software** where only administrators can create user accounts.

---

## 🎯 Core Requirements

### 1. **Flexible Category & Brand System**
- Many-to-many relationship between **Categories** and **Brands**
- Users can create new categories OR use existing ones
- Users can create new brands OR use existing ones
- Items can belong to multiple categories

### 2. **User Roles & Hierarchy**
| Role | Description | Permissions |
|------|-------------|-------------|
| `super_admin` | System owner (admin@meupatrimonio.com) | Full access, can create admin & gestor users, access logs |
| `admin` | Administrator | Can create only gestor users, access logs |
| `gestor_de_estoque` | Stock manager | Main app functionality only (items, categories, brands) |

### 3. **User Management Rules**
- **No public registration** - Users are created only by admins
- **No account deletion** - Accounts can only be deactivated
- **Hierarchical control**:
  - Super Admin can: create/edit admins and gestores, activate/deactivate anyone (except self)
  - Admin can: create/edit only gestores, activate/deactivate only gestores
  - Gestor: cannot manage users
- **Inactive users cannot login**

### 4. **Audit/Logging System (Admin Dashboard)**
- Track ALL user actions (login, logout, create, update, delete, activate, deactivate)
- Log table with:
  - `action_type` - what happened
  - `action_table` - which entity affected
  - `action_data` - JSON details of the operation
- `created_by` / `updated_by` on all major tables
- Only `super_admin` and `admin` can access logs

### 5. **Soft Delete**
- Use `deleted_at` for logical deletion (data preservation)

---

## 🗃️ SQL Schema

```sql
-- Users table with roles and active status
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'gestor_de_estoque' 
        CHECK (role IN ('super_admin', 'admin', 'gestor_de_estoque')),
    cod_funcionario VARCHAR(20) NULL,
    active BOOLEAN NOT NULL DEFAULT 1,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL
);

-- Centralized action logging
CREATE TABLE logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    action_table VARCHAR(50) NULL,
    action_data TEXT NULL, -- JSON
    action_timestamp TIMESTAMP NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Brands
CREATE TABLE marcas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Categories
CREATE TABLE categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Brand <-> Category many-to-many
CREATE TABLE marca_categoria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    marca_id INTEGER NOT NULL,
    categoria_id INTEGER NOT NULL,
    FOREIGN KEY (marca_id) REFERENCES marcas(id) ON DELETE CASCADE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE
);

-- Inventory items
CREATE TABLE items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT NULL,
    imagem VARCHAR(255) NULL,
    valor DECIMAL(10,2) NOT NULL DEFAULT 0,
    estoque INTEGER NOT NULL DEFAULT 0,
    marca_id INTEGER NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (marca_id) REFERENCES marcas(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Item <-> Category many-to-many
CREATE TABLE item_categoria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL,
    categoria_id INTEGER NOT NULL,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE
);
```

---

## ✅ Implementation Status

### Backend (Laravel 12)
| Component | Status |
|-----------|--------|
| Migrations (7 tables) | ✅ Created |
| Models (5 models) | ✅ Created |
| Controllers (5 controllers) | ✅ Created |
| Routes | ✅ Configured |
| Middleware (Admin) | ✅ Created |
| Database Seeder | ✅ Created |
| Login/Logout Logging | ✅ Implemented |
| Inactive user login block | ✅ Implemented |

### Frontend (React + Inertia)
| Component | Status |
|-----------|--------|
| Dashboard | ✅ Complete |
| Categorias CRUD | ✅ Complete |
| Marcas CRUD | ✅ Complete |
| Items CRUD | ✅ Complete |
| Users CRUD | ✅ Complete |
| Admin Logs | ✅ Complete |
| Profile (no delete) | ✅ Complete |
| Dark Theme | ✅ Default with toggle |

---

## 🔧 Setup Instructions

### 1. Run Migrations and Seeder
```bash
php artisan migrate:fresh --seed
```

### 2. Create Storage Link (for images)
```bash
php artisan storage:link
```

### 3. Build Frontend
```bash
npm run build
```

### 4. Start Server
```bash
php artisan serve
```

---

## 👤 Default Users

| Email | Password | Role |
|-------|----------|------|
| admin@meupatrimonio.com | password | super_admin |
| administrador@meupatrimonio.com | password | admin |
| gestor@meupatrimonio.com | password | gestor_de_estoque |

---

## 📁 Key Files

### Controllers
- `UserController.php` - User management with hierarchy
- `CategoriaController.php` - Categories CRUD
- `MarcaController.php` - Brands CRUD
- `ItemController.php` - Items CRUD
- `AdminLogController.php` - Logs viewing

### Models
- `User.php` - with isSuperAdmin(), isAdmin(), canCreateAdmin(), isActive()
- `Log.php` - with static registrar() method
- `Marca.php`, `Categoria.php`, `Item.php`

### React Pages
- `resources/js/Pages/Users/` - User management
- `resources/js/Pages/Categorias/` - Categories
- `resources/js/Pages/Marcas/` - Brands
- `resources/js/Pages/Items/` - Items
- `resources/js/Pages/Admin/Logs/` - Logs

### Theme
- `resources/js/Contexts/ThemeContext.jsx` - Dark mode context
- `resources/js/Components/ThemeToggle.jsx` - Toggle button

---

*Updated: 2026-01-19*
