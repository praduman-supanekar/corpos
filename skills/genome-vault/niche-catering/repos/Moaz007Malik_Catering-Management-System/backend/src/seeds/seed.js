import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/database.js';
import User from '../models/User.js';
import EmployeeCard from '../models/EmployeeCard.js';
import CardScanLog from '../models/CardScanLog.js';
import WasteRecord from '../models/WasteRecord.js';
import Ingredient from '../models/Ingredient.js';
import Recipe from '../models/Recipe.js';
import Menu from '../models/Menu.js';
import Order from '../models/Order.js';
import Driver from '../models/Driver.js';
import Survey from '../models/Survey.js';
import Station from '../models/Station.js';
import LoungeScreen from '../models/LoungeScreen.js';
import QRMenu from '../models/QRMenu.js';
import Notification from '../models/Notification.js';

dotenv.config();

const seed = async () => {
  await connectDB();
  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}), EmployeeCard.deleteMany({}), CardScanLog.deleteMany({}),
    WasteRecord.deleteMany({}), Ingredient.deleteMany({}), Recipe.deleteMany({}),
    Menu.deleteMany({}), Order.deleteMany({}), Driver.deleteMany({}),
    Survey.deleteMany({}), Station.deleteMany({}), LoungeScreen.deleteMany({}),
    QRMenu.deleteMany({}), Notification.deleteMany({}),
  ]);

  console.log('Creating users...');
  const users = await User.create([
    { firstName: 'Super', lastName: 'Admin', email: 'admin@fsmp.com', password: 'admin123', role: 'super_admin', department: 'IT' },
    { firstName: 'John', lastName: 'Caterer', email: 'catering@fsmp.com', password: 'admin123', role: 'catering_manager', department: 'Catering' },
    { firstName: 'Sarah', lastName: 'Kitchen', email: 'kitchen@fsmp.com', password: 'admin123', role: 'kitchen_manager', department: 'Kitchen' },
    { firstName: 'Emily', lastName: 'Nutrition', email: 'nutrition@fsmp.com', password: 'admin123', role: 'nutritionist', department: 'Nutrition' },
    { firstName: 'Mike', lastName: 'Driver', email: 'driver@fsmp.com', password: 'admin123', role: 'delivery_staff', department: 'Delivery', phone: '555-0101' },
    { firstName: 'Lisa', lastName: 'Survey', email: 'survey@fsmp.com', password: 'admin123', role: 'survey_manager', department: 'HR' },
    { firstName: 'Tom', lastName: 'Screen', email: 'lounge@fsmp.com', password: 'admin123', role: 'lounge_operator', department: 'Operations' },
    { firstName: 'Alice', lastName: 'Employee', email: 'employee@fsmp.com', password: 'admin123', role: 'employee', department: 'Engineering' },
    { firstName: 'Bob', lastName: 'Worker', email: 'bob@fsmp.com', password: 'admin123', role: 'employee', department: 'Marketing' },
    { firstName: 'Carol', lastName: 'Staff', email: 'carol@fsmp.com', password: 'admin123', role: 'employee', department: 'Sales' },
  ]);

  const [admin, catering, kitchen, nutritionist, driver, employee] = users;

  console.log('Creating employee cards...');
  const cards = await EmployeeCard.create([
    { cardId: 'CARD-001', rfidTag: 'RFID-001', userId: employee._id, department: 'Engineering', location: 'main_cafeteria' },
    { cardId: 'CARD-002', rfidTag: 'RFID-002', userId: users[8]._id, department: 'Marketing', location: 'main_cafeteria' },
    { cardId: 'CARD-003', rfidTag: 'RFID-003', userId: users[9]._id, department: 'Sales', location: 'main_cafeteria' },
  ]);

  const today = new Date();
  const scans = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    for (const card of cards) {
      scans.push({ cardId: card.cardId, userId: card.userId, mealType: 'breakfast', location: 'main_cafeteria', department: card.department, scannedAt: new Date(d.setHours(8, Math.floor(Math.random() * 60))) });
      scans.push({ cardId: card.cardId, userId: card.userId, mealType: 'lunch', location: 'main_cafeteria', department: card.department, scannedAt: new Date(d.setHours(12, Math.floor(Math.random() * 60))) });
    }
  }
  await CardScanLog.insertMany(scans);

  console.log('Creating waste records...');
  const wasteCategories = ['preparation', 'overproduction', 'spoilage', 'plate_waste', 'expired_inventory'];
  const wasteRecords = [];
  for (let i = 0; i < 20; i++) {
    const d = new Date();
    d.setDate(d.getDate() - Math.floor(Math.random() * 14));
    wasteRecords.push({
      category: wasteCategories[i % 5],
      quantity: Math.round(Math.random() * 10 * 10) / 10,
      unit: 'kg',
      cost: Math.round(Math.random() * 100 * 100) / 100,
      location: 'main_cafeteria',
      kitchen: 'north_kitchen',
      recordedBy: kitchen._id,
      recordedAt: d,
    });
  }
  await WasteRecord.insertMany(wasteRecords);

  console.log('Creating ingredients & recipes...');
  const ingredients = await Ingredient.create([
    { name: 'Chicken Breast', category: 'protein', unit: 'g', nutritionPer100g: { calories: 165, protein: 31, carbohydrates: 0, fat: 3.6, fiber: 0, sodium: 74, sugar: 0 }, allergens: [], createdBy: nutritionist._id },
    { name: 'Brown Rice', category: 'grain', unit: 'g', nutritionPer100g: { calories: 112, protein: 2.6, carbohydrates: 24, fat: 0.9, fiber: 1.8, sodium: 5, sugar: 0.4 }, allergens: ['gluten'], createdBy: nutritionist._id },
    { name: 'Broccoli', category: 'vegetable', unit: 'g', nutritionPer100g: { calories: 34, protein: 2.8, carbohydrates: 7, fat: 0.4, fiber: 2.6, sodium: 33, sugar: 1.7 }, allergens: [], createdBy: nutritionist._id },
    { name: 'Olive Oil', category: 'fat', unit: 'ml', nutritionPer100g: { calories: 884, protein: 0, carbohydrates: 0, fat: 100, fiber: 0, sodium: 2, sugar: 0 }, allergens: [], createdBy: nutritionist._id },
    { name: 'Whole Milk', category: 'dairy', unit: 'ml', nutritionPer100g: { calories: 61, protein: 3.2, carbohydrates: 4.8, fat: 3.3, fiber: 0, sodium: 43, sugar: 5.1 }, allergens: ['milk'], createdBy: nutritionist._id },
  ]);

  const recipe = await Recipe.create({
    name: 'Grilled Chicken with Rice',
    description: 'Healthy grilled chicken breast served with brown rice and steamed broccoli',
    servings: 1,
    ingredients: [
      { ingredientId: ingredients[0]._id, quantity: 150, unit: 'g' },
      { ingredientId: ingredients[1]._id, quantity: 100, unit: 'g' },
      { ingredientId: ingredients[2]._id, quantity: 80, unit: 'g' },
      { ingredientId: ingredients[3]._id, quantity: 10, unit: 'ml' },
    ],
    instructions: ['Season and grill chicken', 'Cook rice', 'Steam broccoli', 'Plate and serve'],
    nutrition: { calories: 450, protein: 35, carbohydrates: 42, fat: 12, fiber: 4, sodium: 180, sugar: 2 },
    allergens: [],
    dietaryLabels: ['gluten_free'],
    prepTime: 15,
    cookTime: 25,
    createdBy: nutritionist._id,
  });

  console.log('Creating menus...');
  const menu = await Menu.create({
    name: 'Main Cafeteria Weekly Menu',
    description: 'Daily rotating menu for main cafeteria',
    location: 'main_cafeteria',
    status: 'active',
    items: [
      { name: 'Grilled Chicken Bowl', description: 'Grilled chicken with rice and vegetables', category: 'lunch', recipeId: recipe._id, price: 8.99, allergens: [], dietaryLabels: ['gluten_free'], nutrition: { calories: 450, protein: 35, carbohydrates: 42, fat: 12, fiber: 4, sodium: 180, sugar: 2 }, ingredients: ['Chicken', 'Brown Rice', 'Broccoli'], isAvailable: true },
      { name: 'Avocado Toast', description: 'Whole grain toast with avocado', category: 'breakfast', price: 5.99, allergens: ['gluten'], dietaryLabels: ['vegetarian'], nutrition: { calories: 320, protein: 8, carbohydrates: 35, fat: 18, fiber: 6, sodium: 350, sugar: 3 }, ingredients: ['Bread', 'Avocado'], isAvailable: true },
      { name: 'Garden Salad', description: 'Fresh mixed greens with vinaigrette', category: 'lunch', price: 6.99, allergens: [], dietaryLabels: ['vegan', 'gluten_free'], nutrition: { calories: 180, protein: 4, carbohydrates: 15, fat: 12, fiber: 5, sodium: 120, sugar: 4 }, ingredients: ['Lettuce', 'Tomato', 'Cucumber'], isAvailable: true },
      { name: 'Fresh Orange Juice', description: 'Freshly squeezed orange juice', category: 'beverages', price: 3.49, allergens: [], dietaryLabels: ['vegan'], nutrition: { calories: 110, protein: 2, carbohydrates: 26, fat: 0, fiber: 0, sodium: 2, sugar: 22 }, isAvailable: true },
      { name: 'Protein Smoothie', description: 'Berry protein smoothie', category: 'snacks', price: 4.99, allergens: ['milk'], dietaryLabels: ['vegetarian'], nutrition: { calories: 250, protein: 20, carbohydrates: 30, fat: 5, fiber: 3, sodium: 80, sugar: 18 }, isAvailable: true },
    ],
    schedule: { daysOfWeek: [1, 2, 3, 4, 5] },
    createdBy: catering._id,
  });

  console.log('Creating orders & drivers...');
  const driverProfile = await Driver.create({ userId: driver._id, vehicleType: 'car', vehicleNumber: 'DEL-001', phone: '555-0101', isAvailable: true, rating: 4.8, totalDeliveries: 42 });

  await Order.create([
    { userId: employee._id, items: [{ name: 'Grilled Chicken Bowl', quantity: 1, price: 8.99 }], status: 'delivered', orderType: 'delivery', totalAmount: 8.99, deliveryAddress: 'Building A, Floor 3', location: 'main_cafeteria', statusHistory: [{ status: 'pending' }, { status: 'confirmed' }, { status: 'preparing' }, { status: 'ready' }, { status: 'in_transit' }, { status: 'delivered' }] },
    { userId: employee._id, items: [{ name: 'Garden Salad', quantity: 1, price: 6.99 }], status: 'preparing', orderType: 'pickup', totalAmount: 6.99, location: 'main_cafeteria', pickupTime: new Date(Date.now() + 1800000), statusHistory: [{ status: 'pending' }, { status: 'confirmed' }, { status: 'preparing' }] },
    { userId: users[8]._id, items: [{ name: 'Avocado Toast', quantity: 2, price: 5.99 }], status: 'pending', orderType: 'qr', totalAmount: 11.98, location: 'main_cafeteria', statusHistory: [{ status: 'pending' }] },
  ]);

  console.log('Creating surveys...');
  await Survey.create({
    title: 'Meal Satisfaction Survey',
    description: 'Rate your dining experience this week',
    templateId: 'meal_satisfaction',
    questions: [
      { id: 'q1', type: 'rating', text: 'How would you rate the overall meal quality?', required: true, scale: { min: 1, max: 5 } },
      { id: 'q2', type: 'single_choice', text: 'Which meal did you have?', required: true, options: ['Breakfast', 'Lunch', 'Dinner', 'Snack'] },
      { id: 'q3', type: 'nps', text: 'How likely are you to recommend our cafeteria?', required: true },
    ],
    status: 'active',
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 86400000),
    createdBy: users[5]._id,
  });

  console.log('Creating stations...');
  await Station.create([
    { name: 'Grill Station', location: 'main_cafeteria', description: 'Hot grill items', isActive: true, avgPrepTime: 8, currentQueue: 3, maxQueueSize: 15 },
    { name: 'Salad Bar', location: 'main_cafeteria', description: 'Fresh salads and bowls', isActive: true, avgPrepTime: 5, currentQueue: 1, maxQueueSize: 20 },
    { name: 'Beverage Counter', location: 'main_cafeteria', description: 'Drinks and smoothies', isActive: true, avgPrepTime: 3, currentQueue: 0, maxQueueSize: 25 },
  ]);

  console.log('Creating lounge screens & QR menus...');
  await LoungeScreen.create({
    name: 'Main Cafeteria Display',
    location: 'main_cafeteria',
    isActive: true,
    rotationInterval: 30,
    playlist: [
      { type: 'daily_menu', title: 'Today\'s Menu', content: { menuId: menu._id }, duration: 60, priority: 1, isActive: true },
      { type: 'announcement', title: 'Welcome', content: { text: 'Welcome to Acme Catering!' }, duration: 30, priority: 0, isActive: true },
      { type: 'etiquette', title: 'Cafeteria Etiquette', content: { text: 'Please return trays to designated areas.' }, duration: 20, priority: 0, isActive: true },
    ],
    createdBy: users[6]._id,
  });

  await QRMenu.create({ code: 'QR-MENU01', menuId: menu._id, location: 'main_cafeteria', title: 'Daily Menu - Main Cafeteria', isActive: true, createdBy: catering._id });

  console.log('Creating notifications...');
  await Notification.insertMany([
    { userId: employee._id, title: 'Welcome!', message: 'Welcome to the Catering Management Solution.', type: 'info', channel: 'in_app' },
    { userId: employee._id, title: 'New Survey', message: 'A new meal satisfaction survey is available.', type: 'survey', channel: 'in_app', link: '/surveys' },
    { userId: employee._id, title: 'Order Update', message: 'Your order is being prepared.', type: 'order', channel: 'in_app' },
  ]);

  console.log('\n✅ Seed completed successfully!\n');
  console.log('Test accounts (password: admin123):');
  console.log('  admin@fsmp.com       - Super Admin');
  console.log('  catering@fsmp.com    - Catering Manager');
  console.log('  kitchen@fsmp.com     - Kitchen Manager');
  console.log('  nutrition@fsmp.com   - Nutritionist');
  console.log('  driver@fsmp.com      - Delivery Staff');
  console.log('  employee@fsmp.com    - Employee');
  console.log('  survey@fsmp.com      - Survey Manager');
  console.log('  lounge@fsmp.com      - Lounge Operator\n');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
