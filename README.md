# 🍽 Dish Dashboard

A full-stack app to manage and display dish information with real-time updates via SSE (Server-Sent Events).

---

## Tech Stack

| Layer     | Technology                   |
|-----------|------------------------------|
| Database  | MongoDB + Mongoose           |
| Backend   | Node.js + Express            |
| Real-time | Server-Sent Events (SSE)     |
| Frontend  | React.js                     |

---

## Project Structure

```
dish-dashboard/
├── backend/
│   ├── server.js        # Express API + SSE + Mongoose
│   └── package.json
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── App.js
    │   ├── App.css
    │   ├── index.js
    │   ├── components/DishCard.js
    │   └── hooks/useSSE.js
    └── package.json
```

---

## Prerequisites

- **Node.js** v16+
- **npm** v8+
- **MongoDB** running locally (or a MongoDB Atlas URI)

Check versions:
```bash
node -v && npm -v && mongod --version
```

---

## 🚀 How to Run

### Step 1 — Start MongoDB

**Option A — Local MongoDB:**
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu / Debian
sudo systemctl start mongod

# Windows
net start MongoDB
```

**Option B — MongoDB Atlas (cloud):**
Set the connection string as an environment variable:
```bash
export MONGO_URI="mongodb+srv://<user>:<password>@cluster.mongodb.net/dish_dashboard"
```

---

### Step 2 — Start the Backend

```bash
cd dish-dashboard/backend
npm install
npm start
```

On first run, the backend will:
- Connect to MongoDB at `mongodb://localhost:27017/dish_dashboard` (or `MONGO_URI`)
- Auto-seed the `dishes` collection with 8 sample dishes
- Start the API + SSE server at **http://localhost:3001**

---

### Step 3 — Start the Frontend (new terminal)

```bash
cd dish-dashboard/frontend
npm install
npm start
```

Opens at **http://localhost:3000**

---

## API Endpoints

| Method | Endpoint                              | Description                              |
|--------|---------------------------------------|------------------------------------------|
| GET    | `/api/dishes`                         | Fetch all dishes                         |
| PATCH  | `/api/dishes/:dishId/toggle`          | Toggle `isPublished` (from dashboard)    |
| PATCH  | `/api/dishes/:dishId/toggle-backend`  | Toggle directly in backend (SSE demo)    |
| GET    | `/api/events`                         | SSE stream for real-time updates         |

---

## ✨ Features

- View all dishes with image, name, ID, and live/draft status
- One-click publish/unpublish toggle — UI and MongoDB stay in sync
- Filter dishes: All / Published / Draft
- Real-time SSE indicator (glowing dot)
- Toast notifications on every change

---

## 🔁 Testing Real-Time Updates (Bonus)

Simulate a backend-only change to test SSE:

```bash
curl -X PATCH http://localhost:3001/api/dishes/d1/toggle-backend
```

The dashboard updates instantly — no page refresh needed!

---

## MongoDB Schema

```js
{
  dishId:      String  (unique, required),
  dishName:    String  (required),
  imageUrl:    String  (required),
  isPublished: Boolean (default: false)
}
```

Collection name: **dishes** | Database: **dish_dashboard**

---

## Environment Variables

| Variable    | Default                                          | Description             |
|-------------|--------------------------------------------------|-------------------------|
| `MONGO_URI` | `mongodb://localhost:27017/dish_dashboard`       | MongoDB connection URI  |
| `PORT`      | `3001`                                           | Backend port            |

To use Atlas, create `backend/.env` and add:
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/dish_dashboard
```
Then install dotenv: `npm install dotenv` and add `require('dotenv').config()` at the top of `server.js`.

---

## Sample Seed Data

| dishId | dishName             | isPublished |
|--------|----------------------|-------------|
| d1     | Margherita Pizza     | true        |
| d2     | Spaghetti Carbonara  | true        |
| d3     | Caesar Salad         | false       |
| d4     | Grilled Salmon       | true        |
| d5     | Beef Burger          | false       |
| d6     | Chicken Tikka Masala | true        |
| d7     | Chocolate Lava Cake  | true        |
| d8     | Tom Yum Soup         | false       |
