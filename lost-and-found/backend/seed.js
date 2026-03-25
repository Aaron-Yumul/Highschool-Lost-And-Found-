require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  await Category.insertMany([
    { name: 'Bags', icon: '🎒' },
    { name: 'Electronics', icon: '📱' },
    { name: 'Books & Supplies', icon: '📚' },
    { name: 'Clothing', icon: '👕' },
    { name: 'Jewelry', icon: '💍' },
    { name: 'IDs & Cards', icon: '🪪' },
    { name: 'Accessories', icon: '👓' },
    { name: 'Other', icon: '📦' }
  ]);
  console.log('Categories seeded ✅');
  process.exit();
});