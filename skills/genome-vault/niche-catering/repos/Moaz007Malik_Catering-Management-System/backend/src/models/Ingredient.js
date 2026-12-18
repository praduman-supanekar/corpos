import mongoose from 'mongoose';

const nutritionSchema = new mongoose.Schema(
  {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbohydrates: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
    sodium: { type: Number, default: 0 },
    sugar: { type: Number, default: 0 },
    vitamins: { type: Map, of: Number, default: {} },
    minerals: { type: Map, of: Number, default: {} },
  },
  { _id: false }
);

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'general' },
    unit: { type: String, default: 'g' },
    nutritionPer100g: nutritionSchema,
    allergens: [{ type: String }],
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Ingredient', ingredientSchema);
