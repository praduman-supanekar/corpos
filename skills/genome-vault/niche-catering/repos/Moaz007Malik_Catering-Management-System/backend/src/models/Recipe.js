import mongoose from 'mongoose';

const recipeIngredientSchema = new mongoose.Schema(
  {
    ingredientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient', required: true },
    quantity: { type: Number, required: true },
    unit: { type: String, default: 'g' },
  },
  { _id: false }
);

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

const recipeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    servings: { type: Number, default: 1 },
    ingredients: [recipeIngredientSchema],
    instructions: [{ type: String }],
    nutrition: nutritionSchema,
    allergens: [{ type: String }],
    dietaryLabels: [{ type: String }],
    prepTime: { type: Number, default: 0 },
    cookTime: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Recipe', recipeSchema);
