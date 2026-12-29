require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const EXPECTED_COUNT = 10; // P = (97 mod 5) + 8 = 10 for FA24-BCS-097

const products = [
  {
    name: 'Santos Brazil Estate',
    price: 1800,
    category: 'Medium Roast',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Notes of milk chocolate, caramel, and subtle roasted nuts.',
    stock: 10
  },
  {
    name: 'Sidamo Ethiopia',
    price: 2000,
    category: 'Light Roast',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Floral aroma with bright notes of bergamot and ripe peach.',
    stock: 8
  },
  {
    name: 'Antigua Guatemala',
    price: 1900,
    category: 'Dark Roast',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Full-bodied cup with rich cocoa and spicy undertones.',
    stock: 9
  },
  {
    name: 'Tarrazu Costa Rica',
    price: 2150,
    category: 'Medium Roast',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Bright acidity featuring clean citrus and honey sweetness.',
    stock: 7
  },
  {
    name: 'Sumatra Mandheling',
    price: 1950,
    category: 'Dark Roast',
    image: 'https://images.unsplash.com/photo-1504630083234-14187a9df0f5?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Earthy, syrupy body with herbal and cedar aromatic notes.',
    stock: 6
  },
  {
    name: 'Kenya Nyeri Hill',
    price: 2200,
    category: 'Light Roast',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Juicy black currant flavor with wine-like complex acidity.',
    stock: 5
  },
  {
    name: 'Colombia Huila',
    price: 1850,
    category: 'Medium Roast',
    image: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Balanced profile with red apple fruitiness and brown sugar.',
    stock: 10
  },
  {
    name: 'Grao Signature Espresso',
    price: 1700,
    category: 'Espresso Roast',
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Velvety crema with rich dark chocolate and toasted almond.',
    stock: 12
  },
  {
    name: 'Velvet Crema Reserve',
    price: 2350,
    category: 'Espresso Roast',
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Syrupy pull with roasted hazelnut and dark cacao.',
    stock: 4
  },
  {
    name: 'Huila Pink Bourbon',
    price: 2500,
    category: 'Light Roast',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&h=534&fit=crop&auto=format&q=82',
    description: 'Delicate floral sweetness with red berry clarity.',
    stock: 0
  }
];

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error('MongoDB connection failed: MONGO_URI is missing in .env');
    process.exit(1);
  }

  if (products.length !== EXPECTED_COUNT) {
    console.error(`Seed aborted: expected ${EXPECTED_COUNT} products, got ${products.length}`);
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Product.deleteMany({});
    const inserted = await Product.insertMany(products, { ordered: true });
    console.log(`Seeded ${inserted.length} products successfully.`);
  } catch (err) {
    console.error('MongoDB seed error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
