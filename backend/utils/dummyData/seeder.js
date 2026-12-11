const fs = require('fs');
const path = require('path');
require('colors');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../../config.env') });

const Category = require('../../models/categoryModel');
const Product = require('../../models/productModel');
const dbConnection = require('../../config/database');

// connect to DB
dbConnection();

// Read data (categories first: products reference them by _id)
const readJson = (file) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'));
const categories = readJson('categories.json');
const products = readJson('products.json');

// Insert data into DB
const insertData = async () => {
  try {
    await Category.create(categories);
    await Product.create(products);

    console.log('Data Inserted'.green.inverse);
    process.exit();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

// Delete data from DB
const destroyData = async () => {
  try {
    await Product.deleteMany();
    await Category.deleteMany({ _id: { $in: categories.map((c) => c._id) } });
    console.log('Data Destroyed'.red.inverse);
    process.exit();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

// node seeder.js -i  (insert)   |   node seeder.js -d  (destroy)
if (process.argv[2] === '-i') {
  insertData();
} else if (process.argv[2] === '-d') {
  destroyData();
} else {
  console.log('Usage: node seeder.js -i | -d');
  process.exit();
}
