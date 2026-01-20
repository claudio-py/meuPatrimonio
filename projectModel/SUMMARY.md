# MeuPatrimônio - Project Summary

## 📋 Overview
A **Multi-Tenant Property/Inventory Management Platform** where users can self-register, create their own workspaces, and manage team members with hierarchical roles. All data is isolated per workspace with complete audit logging.

---

## 🏗️ Architecture

### Multi-Tenancy Model
- **Self-registration**: Users register and automatically create their own workspace
- **Workspace isolation**: All data (items, categories, brands, logs) is scoped per workspace
- **User can belong to multiple workspaces** with different roles in each
- **Workspace owner** is the super admin of that workspace

---

## 🎯 Core Requirements

### 1. **Flexible Category & Brand System**
- Many-to-many relationship between **Categories** and **Brands**
- Users can create new categories OR use existing ones (within workspace)
- Users can create new brands OR use existing ones (within workspace)
- Items can belong to multiple categories

### 2. **Workspace-Based User Roles & Hierarchy**
| Role | Description | Permissions |
|------|-------------|-------------|
| `owner` | Workspace creator | Full access, can create admin & gestor users, access logs, delete workspace |
| `admin` | Administrator | Can create only gestor users, access logs, cannot manage admins |
| `gestor_de_estoque` | Stock manager | Main app functionality only (items, categories, brands) |

### 3. **User & Workspace Management Rules**
- **Public registration enabled** - Creates user + workspace
- **No account deletion** - Accounts can only be deactivated
- **Hierarchical control per workspace**:
  - Owner can: create/edit admins and gestores, activate/deactivate anyone (except self)
  - Admin can: create/edit only gestores, activate/deactivate only gestores
  - Gestor: cannot manage users
- **Inactive workspace members cannot access that workspace**
- **Users can be invited to existing workspaces by email**

### 4. **Audit/Logging System**
- Track ALL user actions (login, logout, create, update, delete, activate, deactivate)
- Logs are scoped per workspace
- Log table with:
  - `action_type` - what happened
  - `action_table` - which entity affected
  - `action_data` - JSON details of the operation
- `created_by` / `updated_by` on all major tables
- Only `owner` and `admin` can access logs

### 5. **Soft Delete**
- Use `deleted_at` for logical deletion (data preservation)

---

## 🗃️ SQL Schema

```sql
-- Users table (global accounts)
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    cpf VARCHAR(14) NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    cod_funcionario VARCHAR(20) NULL,
    active BOOLEAN NOT NULL DEFAULT 1,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL
);

-- Workspaces (tenant containers)
CREATE TABLE workspaces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    descricao TEXT NULL,
    owner_id INTEGER NOT NULL,
    active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- Workspace membership (many-to-many with role)
CREATE TABLE workspace_user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'gestor_de_estoque'
        CHECK (role IN ('admin', 'gestor_de_estoque')),
    active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    UNIQUE (workspace_id, user_id),
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Centralized action logging (per workspace)
CREATE TABLE logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NULL,
    user_id INTEGER NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    action_table VARCHAR(50) NULL,
    action_data TEXT NULL, -- JSON
    action_timestamp TIMESTAMP NOT NULL,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Brands (per workspace)
CREATE TABLE marcas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NOT NULL,
    nome VARCHAR(255) NOT NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Categories (per workspace)
CREATE TABLE categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NOT NULL,
    nome VARCHAR(255) NOT NULL,
    created_by INTEGER NULL,
    updated_by INTEGER NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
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

-- Inventory items (per workspace)
CREATE TABLE items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NOT NULL,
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
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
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
| Migrations (10 tables) | ✅ Created |
| Models (6 models) | ✅ Created |
| Controllers (6 controllers) | ✅ Created |
| Routes with workspace context | ✅ Configured |
| WorkspaceMiddleware | ✅ Created |
| AdminMiddleware | ✅ Updated |
| Database Seeder | ✅ Updated |
| Login/Logout Logging | ✅ Implemented |
| Inactive user login block | ✅ Implemented |
| HandleInertiaRequests (workspace sharing) | ✅ Updated |

### Frontend (React + Inertia)
| Component | Status |
|-----------|--------|
| Dashboard | ✅ Complete |
| Workspaces CRUD | ✅ Complete |
| Workspace Switcher (nav) | ✅ Complete |
| Categorias CRUD | ✅ Complete |
| Marcas CRUD | ✅ Complete |
| Items CRUD | ✅ Complete |
| Users/Members CRUD | ✅ Complete |
| Admin Logs | ✅ Complete |
| Profile (no delete) | ✅ Complete |
| Dark Theme | ✅ Default with toggle |
| Registration with workspace | ✅ Complete |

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

## 👤 Default Users (Demo Workspace)

| Email | Password | Role in "Empresa Demo" |
|-------|----------|------------------------|
| demo@meupatrimonio.com | password | owner |
| admin@meupatrimonio.com | password | admin |
| gestor@meupatrimonio.com | password | gestor_de_estoque |

---

## 📁 Key Files

### Controllers
- `WorkspaceController.php` - Workspace management and switching
- `UserController.php` - Workspace member management
- `CategoriaController.php` - Categories CRUD (workspace-scoped)
- `MarcaController.php` - Brands CRUD (workspace-scoped)
- `ItemController.php` - Items CRUD (workspace-scoped)
- `AdminLogController.php` - Logs viewing (workspace-scoped)

### Models
- `Workspace.php` - owner(), members(), hasMember(), getMemberRole()
- `User.php` - allWorkspaces(), getRoleInWorkspace(), isOwnerOf(), canManageUsers()
- `Log.php` - with static registrar() method (workspace-aware)
- `Marca.php`, `Categoria.php`, `Item.php` - with workspace relationship

### Middleware
- `WorkspaceMiddleware.php` - Sets workspace context from session
- `AdminMiddleware.php` - Checks workspace-based permissions

### React Pages
- `resources/js/Pages/Workspaces/` - Workspace management
- `resources/js/Pages/Users/` - Workspace member management
- `resources/js/Pages/Categorias/` - Categories
- `resources/js/Pages/Marcas/` - Brands
- `resources/js/Pages/Items/` - Items
- `resources/js/Pages/Admin/Logs/` - Logs

### Theme
- `resources/js/Contexts/ThemeContext.jsx` - Dark mode context
- `resources/js/Components/ThemeToggle.jsx` - Toggle button

---

## 🔄 Key Flows

### Registration Flow
1. User fills: nome, email, password, workspace_nome
2. System creates User record
3. System creates Workspace with user as owner_id
4. Session stores current_workspace_id
5. User redirected to dashboard

### Workspace Switching Flow
1. User clicks workspace in nav dropdown
2. POST to /workspaces/{id}/switch
3. Session updated with new current_workspace_id
4. User redirected to dashboard

### Adding Workspace Member Flow
1. Owner/Admin goes to Users page
2. Chooses "Create new" or "Invite existing"
3. For new: creates user + adds to workspace
4. For existing: looks up by email + adds to workspace

---

*Updated: 2026-01-20*
