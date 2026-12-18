import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    category: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snacks', 'beverages'], required: true },
    recipeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' },
    price: { type: Number, default: 0 },
    image: { type: String, default: '' },
    allergens: [{ type: String }],
    dietaryLabels: [{ type: String }],
    nutrition: {
      calories: Number,
      protein: Number,
      carbohydrates: Number,
      fat: Number,
      fiber: Number,
      sodium: Number,
      sugar: Number,
    },
    ingredients: [{ type: String }],
    isAvailable: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: true }
);

const menuSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    location: { type: String, required: true },
    items: [menuItemSchema],
    schedule: {
      startDate: { type: Date },
      endDate: { type: Date },
      daysOfWeek: [{ type: Number, min: 0, max: 6 }],
    },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft' },
    languages: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Menu', menuSchema);
