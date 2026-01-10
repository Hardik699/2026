# CostCalc Pro - Database Setup Guide

## Overview
CostCalc Pro automatically detects and configures your database based on environment variables. You have three options:

1. **LocalStorage** (Default) - Data stored in browser only
2. **Supabase** - Cloud PostgreSQL with REST API
3. **Neon** - Serverless PostgreSQL

## Getting Started

The app works perfectly fine with **LocalStorage** by default. Your data will be saved in the browser's local storage.

To use a **cloud database**, follow the steps below.

---

## Option 1: Supabase (Recommended) ⭐

Supabase is recommended because it offers:
- Easy REST API setup
- Real-time features
- Free tier with generous limits
- Perfect for small to medium projects

### Steps:

1. **Create a Supabase account**
   - Go to https://supabase.com
   - Sign up (free tier available)

2. **Create a new project**
   - Create a new PostgreSQL project
   - Choose a region closest to you

3. **Create database tables**
   - Use SQL Editor in Supabase dashboard
   - Run the SQL script below:

```sql
-- Categories Table
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Raw Materials Table
CREATE TABLE raw_materials (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  unit TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id),
  hsn_code TEXT,
  short_code TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recipes Table
CREATE TABLE recipes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  base_quantity DECIMAL(10, 2),
  base_quantity_unit TEXT,
  profit DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recipe Items (ingredients) Table
CREATE TABLE recipe_items (
  id TEXT PRIMARY KEY,
  recipe_id TEXT NOT NULL REFERENCES recipes(id),
  material_id TEXT NOT NULL REFERENCES raw_materials(id),
  quantity DECIMAL(10, 2),
  unit TEXT
);

-- Productions Table
CREATE TABLE productions (
  id TEXT PRIMARY KEY,
  recipe_id TEXT NOT NULL REFERENCES recipes(id),
  production_quantity DECIMAL(10, 2),
  scale_factor DECIMAL(10, 2),
  raw_cost DECIMAL(10, 2),
  profit DECIMAL(10, 2),
  final_cost DECIMAL(10, 2),
  batch_no TEXT,
  date TIMESTAMP,
  material_prices JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

4. **Get your API credentials**
   - Go to Settings → API
   - Copy your **Project URL** and **Anon Key**

5. **Configure environment variables**
   - Create `.env` file in project root (copy from `.env.example`)
   - Add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

6. **Restart your app**
   - The app will automatically detect and use Supabase!
   - Data will now sync with your database

---

## Option 2: Neon

Neon is a serverless PostgreSQL service that's lightweight and scalable.

### Steps:

1. **Create a Neon account**
   - Go to https://console.neon.tech
   - Sign up (free tier available)

2. **Create a new project**
   - Create a new database project
   - Copy your connection string

3. **Create database tables** (same SQL as Supabase above)
   - Use Neon's SQL editor
   - Run the database creation script

4. **Configure environment variables**

```env
VITE_NEON_DB_URL=postgresql://user:password@host:5432/database
```

5. **Restart your app**
   - The app will automatically detect and use Neon!

---

## Option 3: LocalStorage (Default)

No setup needed! Your data is stored in the browser.

**Pros:**
- No external dependencies
- Zero cost
- Works offline
- Perfect for testing

**Cons:**
- Data only on current device
- Data lost if browser cache is cleared
- Not shareable between devices

---

## Switching Databases

The app automatically detects your database based on environment variables:

1. **If Supabase env vars are set** → Uses Supabase
2. **Else if Neon env vars are set** → Uses Neon  
3. **Else** → Uses LocalStorage (fallback)

To switch, simply:
- Update or remove environment variables
- Restart the app
- The app will auto-detect and reconfigure!

---

## Database Schema

### Categories
```
- id: string (primary key)
- name: string
- description?: string
- createdAt: timestamp
```

### Raw Materials
```
- id: string
- name: string
- price: number
- unit: string
- categoryId: string (foreign key)
- hsnCode: string
- shortCode: string
- createdAt: timestamp
```

### Recipes
```
- id: string
- name: string
- code: string
- baseQuantity: number
- baseQuantityUnit: string
- profit: number
- items: array of recipe items
- createdAt: timestamp
```

### Productions
```
- id: string
- recipeId: string (foreign key)
- productionQuantity: number
- scaleFactor: number
- rawCost: number
- profit: number
- finalCost: number
- batchNo: string
- date: timestamp
- materialPrices: object (for price history)
- createdAt: timestamp
```

---

## Troubleshooting

**Q: The app is still using LocalStorage even after I set env vars**
- A: Make sure you restarted the dev server (`npm run dev`)
- Check console logs - should say `[CostCalc] Using database: supabase`

**Q: I get authentication errors**
- A: Verify your API credentials are correct
- Check Supabase/Neon dashboard for valid keys

**Q: Data isn't syncing to the database**
- A: The app currently uses localStorage for fast local access
- Full database sync will be implemented in the next phase

**Q: Can I migrate data from LocalStorage to a database?**
- A: Yes! Your browser's localStorage is still used as a cache
- Data will sync when we implement the full backend integration

---

## Next Steps

1. **Start with LocalStorage** - Test the app fully
2. **Choose a database** - Supabase or Neon
3. **Configure environment variables** - Copy credentials
4. **Test with cloud database** - Verify it works
5. **Share data** - Access from multiple devices!

---

## Support

For issues or questions:
- Check the console logs: `[CostCalc] Using database: ...`
- Verify environment variables are set correctly
- Make sure database tables are created
- Check your API credentials

Happy cooking and costing! 🍳📊
