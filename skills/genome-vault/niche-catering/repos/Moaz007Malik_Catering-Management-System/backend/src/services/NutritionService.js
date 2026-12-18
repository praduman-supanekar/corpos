import Ingredient from '../models/Ingredient.js';
import Recipe from '../models/Recipe.js';
import { parsePagination, buildPagination, buildSearchFilter } from '../utils/pagination.js';
import { getNutritionalStandards } from '../config/definitions.js';

class NutritionService {
  // Ingredients
  async getIngredients(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { ...buildSearchFilter(query.search, ['name', 'category']) };
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    const [data, total] = await Promise.all([
      Ingredient.find(filter).skip(skip).limit(limit).sort('name').lean(),
      Ingredient.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async createIngredient(data, userId) {
    return Ingredient.create({ ...data, createdBy: userId });
  }

  async updateIngredient(id, data) {
    return Ingredient.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async deleteIngredient(id) {
    return Ingredient.findByIdAndDelete(id).lean();
  }

  // Recipes
  async getRecipes(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { ...buildSearchFilter(query.search, ['name', 'description']) };
    const [data, total] = await Promise.all([
      Recipe.find(filter).populate('ingredients.ingredientId', 'name unit').skip(skip).limit(limit).sort('name').lean(),
      Recipe.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async getRecipeById(id) {
    const recipe = await Recipe.findById(id).populate('ingredients.ingredientId').lean();
    if (!recipe) throw Object.assign(new Error('Recipe not found'), { statusCode: 404 });
    return recipe;
  }

  async createRecipe(data, userId) {
    const nutrition = await this.calculateRecipeNutrition(data.ingredients);
    return Recipe.create({ ...data, nutrition, createdBy: userId });
  }

  async updateRecipe(id, data) {
    if (data.ingredients) {
      data.nutrition = await this.calculateRecipeNutrition(data.ingredients);
    }
    return Recipe.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async deleteRecipe(id) {
    return Recipe.findByIdAndDelete(id).lean();
  }

  async calculateRecipeNutrition(ingredients) {
    const totals = { calories: 0, protein: 0, carbohydrates: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0 };
    for (const item of ingredients || []) {
      const ing = await Ingredient.findById(item.ingredientId).lean();
      if (!ing?.nutritionPer100g) continue;
      const factor = (item.quantity || 0) / 100;
      Object.keys(totals).forEach((k) => {
        totals[k] += (ing.nutritionPer100g[k] || 0) * factor;
      });
    }
    Object.keys(totals).forEach((k) => { totals[k] = Math.round(totals[k] * 10) / 10; });
    return totals;
  }

  getStandards() {
    return getNutritionalStandards();
  }

  async analyzeMenuNutrition(menuItems) {
    const standards = getNutritionalStandards();
    const analysis = menuItems.map((item) => {
      const warnings = [];
      const n = item.nutrition || {};
      if (n.sodium > standards.warningThresholds.highSodium) warnings.push('High sodium');
      if (n.sugar > standards.warningThresholds.highSugar) warnings.push('High sugar');
      if (n.calories > standards.warningThresholds.highCalories) warnings.push('High calories');
      return { ...item, warnings, dailyValuePercent: {
        calories: Math.round((n.calories / standards.dailyValues.calories.value) * 100),
        protein: Math.round((n.protein / standards.dailyValues.protein.value) * 100),
      }};
    });
    return analysis;
  }
}

export default new NutritionService();
