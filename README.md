# Dine Mind — Full Project Repository

Cafe ordering website: mobile site for customers, desktop dashboard for cafe managers.
Full stack: HTML/CSS/JS frontend + Node.js/Express backend + SQL database.

## Complete folder structure

```
dine-mind/
├── frontend/
│   ├── assets/                # images, icons, fonts shared across both sites
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   ├── shared/                # code/styles reused by BOTH customer + manager sides
│   │   ├── styles/            # variables.css
│   │   ├── components/        # reusable nav bar, modal shell, buttons
│   │   └── js/                # api.js (calls to backend), utils.js
│   ├── customer/               # MOBILE site — one folder per page
│   │   ├── quick-join/
│   │   ├── menu/
│   │   ├── eldercare-quiz/
│   │   ├── cart/
│   │   ├── game/
│   │   ├── bill-split/
│   │   └── checkout/
│   └── manager/                 # DESKTOP dashboard — one folder per page
│       ├── login/
│       ├── menu-editor/
│       ├── eldercare-settings/
│       ├── table-rooms/
│       ├── gamification-studio/
│       └── payments/
│
├── backend/
│   ├── server.js               # main entry point — starts the API
│   ├── config/
│   │   └── db.js               # database connection setup
│   ├── routes/                 # one file per feature — defines the URLs (endpoints)
│   │   ├── menu.routes.js
│   │   ├── order.routes.js
│   │   ├── auth.routes.js
│   │   ├── eldercare.routes.js
│   │   ├── payment.routes.js
│   │   ├── table.routes.js
│   │   └── game.routes.js
│   ├── controllers/            # the actual logic behind each route
│   │   ├── menu.controller.js
│   │   ├── order.controller.js
│   │   ├── auth.controller.js
│   │   ├── eldercare.controller.js
│   │   ├── payment.controller.js
│   │   ├── table.controller.js
│   │   └── game.controller.js
│   ├── models/                 # shape of your data
│   │   ├── Dish.js
│   │   ├── Order.js
│   │   ├── User.js
│   │   ├── Table.js
│   │   └── Invoice.js
│   ├── middleware/
│   │   └── auth.middleware.js  # checks manager/staff login before allowing access
│   └── utils/
│       ├── gstCalculator.js    # 10% GST math
│       └── dateTime.js         # decides breakfast/lunch/dinner by current time
│
├── database/
│   ├── migrations/
│   │   └── 001_initial_schema.sql   # creates all your tables
│   └── seed/
│       └── sample_data.sql          # sample dishes/tables to test with
│
├── docs/                       # for your report, not the live site
│   ├── wireframes/
│   └── report-assets/
│
├── .env.example                # copy this to .env and fill in real values
├── .gitignore
├── package.json
└── README.md
```

## How frontend talks to backend

Every frontend page calls the backend through `frontend/shared/js/api.js`, which hits your Express routes (e.g. `GET /api/menu`, `POST /api/orders`). The backend then reads/writes the database and sends data back as JSON.

## Who owns what (suggested split)

- **Person A (Manager side):** `frontend/manager/*`, `backend/routes/menu.routes.js` + `order.routes.js`, `backend/controllers/menu.controller.js` + `order.controller.js`
- **Person B (Customer core flow):** `frontend/customer/quick-join`, `menu`, `cart`, `checkout`, `backend/routes/table.routes.js` + `payment.routes.js`
- **Person C (Interactive features):** `frontend/customer/eldercare-quiz`, `game`, `bill-split`, `backend/routes/eldercare.routes.js` + `game.routes.js`

Everyone can touch `frontend/shared/` and `backend/utils/` — pull latest before editing shared files, since those are the most likely place for conflicts.

## Getting started

1. `npm install` in the root folder (installs Express, etc.)
2. Copy `.env.example` to `.env` and fill in your real database/PayPal values
3. Run `database/migrations/001_initial_schema.sql` then `database/seed/sample_data.sql` on your database
4. `npm run dev` to start the backend
5. Open any `frontend/.../index.html` in your browser (or use a Live Server extension) to view a page

## Tech stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js + Express
- **Database:** PostgreSQL/MySQL (schema provided) — or swap for Firebase/Supabase if you'd rather skip writing your own backend
- **Payment:** PayPal JavaScript SDK (Sandbox)
