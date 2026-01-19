
i'm planing to develop a property manager to a small business, i'm starting modeling data, it must be very flexible to registry new categories and brand associated to it so it is many to many relationship, so user can choose create new category or use the existent ones, when registring a new item to the database also to registry new brand or use the existing ones
the software must have admin dashboard so everything an user do must be registered, logins, logout, also who created any category, any brand, created and or added any item to the stock

Thanks for sharing the additional requirements! To support auditability and have a robust logging system for tracking every significant action by admins and users (e.g., logins, logouts, creating or modifying entities), you need to include logging capabilities in your schema.

I'll suggest a modified schema that introduces:
1. **Log Table**: A generic `log` table that stores records of all important actions performed by users.
2. **Created By/Updated By Tracking**: Add `created_by` and `updated_by` to tables like `category`, `brand`, and `item` to associate actions with user creators or modifiers.
3. **Timestamps**: Add `created_at` and `updated_at` fields for tracking when each action occurs.
4. **User Actions (Login/Logout)**: Extend the `log` table to track logins, logouts, and other user activities.
5. **Soft Delete**: Use a `deleted_at` column for logical deletion of records as opposed to permanently removing them, while still tracking the original data.

Here's an updated schema supporting these requirements:

```sql
-- Define users
CREATE TABLE usuario (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  cpf VARCHAR(14) UNIQUE NOT NULL, -- CPF as a unique identifier
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP DEFAULT NULL -- For soft deletion
);

-- Define a log table to register all actions
CREATE TABLE log (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL, -- The user who performed the action
  action_type VARCHAR(255) NOT NULL, -- e.g., login, logout, create, update, delete
  action_table VARCHAR(255), -- Table affected (e.g., item, category, brand)
  action_data JSONB, -- Stores parameters/data of the operation
  action_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);

-- Define stock managers
CREATE TABLE gestor_de_estoque (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL UNIQUE, -- Linked to the user ID
  cod_funcionario VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);

-- Define admin roots
CREATE TABLE admin_root (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);

-- Define brands
CREATE TABLE marca (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP DEFAULT NULL, -- For soft deletion
  created_by INTEGER NOT NULL, -- User who created this record
  updated_by INTEGER DEFAULT NULL, -- User who last updated this record
  FOREIGN KEY (created_by) REFERENCES usuario(id),
  FOREIGN KEY (updated_by) REFERENCES usuario(id)
);

-- Define items
CREATE TABLE item (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL, -- User who owns the item
  nome VARCHAR(255),
  valor DECIMAL(10, 2),
  estoque INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP DEFAULT NULL, -- For soft deletion
  created_by INTEGER NOT NULL, -- User who created this record
  updated_by INTEGER DEFAULT NULL, -- User who last updated this record
  FOREIGN KEY (usuario_id) REFERENCES usuario(id),
  FOREIGN KEY (created_by) REFERENCES usuario(id),
  FOREIGN KEY (updated_by) REFERENCES usuario(id)
);

-- Define categories
CREATE TABLE categoria (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP DEFAULT NULL, -- For soft deletion
  created_by INTEGER NOT NULL, -- User who created this record
  updated_by INTEGER DEFAULT NULL, -- User who last updated this record
  FOREIGN KEY (created_by) REFERENCES usuario(id),
  FOREIGN KEY (updated_by) REFERENCES usuario(id)
);

-- Many-to-many relationship between marca and categoria
CREATE TABLE marca_categoria (
  marca_id INTEGER NOT NULL,
  categoria_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (marca_id) REFERENCES marca(id),
  FOREIGN KEY (categoria_id) REFERENCES categoria(id),
  PRIMARY KEY (marca_id, categoria_id)
);

-- Many-to-many relationship between item and categoria
CREATE TABLE item_categoria (
  item_id INTEGER NOT NULL,
  categoria_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES item(id),
  FOREIGN KEY (categoria_id) REFERENCES categoria(id),
  PRIMARY KEY (item_id, categoria_id)
);
```

---

### Key Features of the Updated Schema

1. **Log Table**:
   - The `log` table works as a centralized repository for all tracked actions (e.g., login, logout, create, update, delete). Each action can store:
     - `action_type` (Type of activity: login, logout, create, update, delete).
     - `action_table` (Table affected: e.g., `item`, `categoria`, etc.).
     - `action_data` (Stores details of the operation in JSON format for flexibility).
   - This makes it easy to audit who did what action, when, and any data relevant to the action.

2. **Created/Updated By**:
   - Add `created_by` and `updated_by` columns to all major tables like `marca`, `item`, and `categoria` to track the user responsible for creating or last updating the record.

3. **Timestamps**:
   - `created_at` records when a record is created.
   - `updated_at` records the last modification time.
   - `deleted_at` allows implementing logical deletion, where records are marked as deleted but not physically removed from the database.

4. **Login/Logout Tracking**:
   - Log these events with `action_type` set to `login` or `logout` in the `log` table.

5. **Many-to-Many Relationships**:
   - Define the relationships as separate join tables:
     - `marca_categoria` for attaching brands to categories.
     - `item_categoria` for attaching items to categories.

6. **Soft Deletion**:
   - The `deleted_at` column allows for non-destructive deletion, making it easier to track and potentially restore deleted entities.

---

### Example Queries for Auditing

Here's how the admin dashboard could use the `log` table to present audit trails:

1. **View All Actions Performed by a User**:
   ```sql
   SELECT * FROM log WHERE usuario_id = :user_id ORDER BY action_timestamp DESC;
   ```

2. **Retrieve Logins/Logouts**:
   ```sql
   SELECT * FROM log WHERE action_type IN ('login', 'logout') ORDER BY action_timestamp DESC;
   ```

3. **Retrieve All Actions on a Specific Table**:
   ```sql
   SELECT * FROM log WHERE action_table = 'categoria' ORDER BY action_timestamp DESC;
   ```

4. **Track Who Created/Modified a Record**:
   For example, to view who created a specific `categoria`:
   ```sql
   SELECT created_by, created_at FROM categoria WHERE id = :categoria_id;
   ```

---

### Next Steps
1. Review the schema and let me know if it matches your requirements.
2. If you'd like, I can help you define specific queries, triggers, or stored procedures for automatically logging actions.
3. Consider how you want to structure your admin dashboard! I can guide you in designing queries or APIs to retrieve this data for the frontend.  

Let me know how you'd like to proceed!
