const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = 3001;
const MONGO_URI = 'mongodb://localhost:27017/dish_dashboard';

app.use(cors());
app.use(express.json());

const dishSchema = new mongoose.Schema({
  dishId:      { type: String, required: true, unique: true },
  dishName:    { type: String, required: true },
  imageUrl:    { type: String, required: true },
  isPublished: { type: Boolean, default: false }
});

const Dish = mongoose.model('Dish', dishSchema); 

const SEED_DISHES = [
  {
    "dishId": "d1",
    "dishName": "Dosa",
    "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400",
    "isPublished": true
  },
  {
    "dishId": "d2",
    "dishName": "Double Cheese Burger",
    "imageUrl": "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400",
    "isPublished": true
  },
  {
    "dishId": "d3",
    "dishName": "Margherita Pizza",
    "imageUrl": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400",
    "isPublished": true
  },
  {
    "dishId": "d4",
    "dishName": "Chicken Butter Masala",
    "imageUrl": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400",
    "isPublished": false
  },
  {
    "dishId": "d5",
    "dishName": "Chocolate Pastries",
    "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400",
    "isPublished": true
  },
  {
    "dishId": "d6",
    "dishName": "Tomato Bread Crumbs Soup",
    "imageUrl": "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400",
    "isPublished": false
  }
];

async function seedDatabase() {
  const count = await Dish.countDocuments();
  if (count === 0) {
    await Dish.insertMany(SEED_DISHES);
    console.log('✅ Database seeded with 8 dishes');
  }
}

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`✅ MongoDB connected: ${MONGO_URI}`);
    await seedDatabase();
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

let sseClients = [];

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.flushHeaders();

  const clientId = Date.now();
  sseClients.push({ id: clientId, res });
  console.log(`SSE client connected: ${clientId} (total: ${sseClients.length})`);

  res.write(`data: ${JSON.stringify({ type: 'connected', clientId })}\n\n`);

  const heartbeat = setInterval(() => res.write(`: heartbeat\n\n`), 30000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients = sseClients.filter(c => c.id !== clientId);
    console.log(`SSE client disconnected: ${clientId} (total: ${sseClients.length})`);
  });
});

function broadcast(data) {
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach(client => {
    try { client.res.write(payload); } catch (_) {}
  });
}

// GET all dishes
app.get('/api/dishes', async (req, res) => {
  try {
    const dishes = await Dish.find({}, { _id: 0, __v: 0 }).lean();
    res.json({ success: true, data: dishes });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH toggle isPublished (from dashboard)
app.patch('/api/dishes/:dishId/toggle', async (req, res) => {
  const { dishId } = req.params;
  try {
    const dish = await Dish.findOne({ dishId });
    if (!dish) return res.status(404).json({ success: false, error: 'Dish not found' });

    dish.isPublished = !dish.isPublished;
    await dish.save();

    const result = dish.toObject({ versionKey: false });
    delete result._id;

    broadcast({ type: 'dish_updated', dish: result });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH toggle directly from backend
app.patch('/api/dishes/:dishId/toggle-backend', async (req, res) => {
  const { dishId } = req.params;
  try {
    const dish = await Dish.findOne({ dishId });
    if (!dish) return res.status(404).json({ success: false, error: 'Dish not found' });

    dish.isPublished = !dish.isPublished;
    await dish.save();

    const result = dish.toObject({ versionKey: false });
    delete result._id;

    broadcast({ type: 'dish_updated', dish: result });
    res.json({ success: true, data: result, message: 'Changed directly in backend — SSE broadcasted to all clients' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📡 SSE endpoint: http://localhost:${PORT}/api/events`);
  });
});
