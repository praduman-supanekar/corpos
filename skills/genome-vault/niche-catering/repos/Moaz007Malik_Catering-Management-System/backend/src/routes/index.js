import { Router } from 'express';
import * as authCtrl from '../controllers/authController.js';
import * as userCtrl from '../controllers/userController.js';
import * as mod from '../controllers/moduleController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  loginValidator, registerValidator, changePasswordValidator,
  forgotPasswordValidator, resetPasswordValidator, updateProfileValidator,
} from '../validators/authValidators.js';

const router = Router();

// Health
router.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Definitions (public)
router.get('/config', mod.getConfig);
router.get('/definitions', mod.getDefinitions);
router.get('/definitions/:file', mod.getDefinitionFileHandler);

// Auth
router.post('/auth/login', loginValidator, validate, authCtrl.login);
router.post('/auth/register', registerValidator, validate, authCtrl.register);
router.post('/auth/forgot-password', forgotPasswordValidator, validate, authCtrl.forgotPassword);
router.post('/auth/reset-password', resetPasswordValidator, validate, authCtrl.resetPassword);
router.post('/auth/logout', authenticate, authCtrl.logout);
router.get('/auth/profile', authenticate, authCtrl.getProfile);
router.put('/auth/profile', authenticate, updateProfileValidator, validate, authCtrl.updateProfile);
router.put('/auth/change-password', authenticate, changePasswordValidator, validate, authCtrl.changePassword);
router.get('/auth/roles', authenticate, authCtrl.getRoles);
router.get('/auth/permissions', authenticate, authorize('permissions.read'), authCtrl.getPermissions);
router.get('/auth/my-permissions', authenticate, authCtrl.getMyPermissions);

// Users
router.get('/users', authenticate, authorize('users.read'), userCtrl.getUsers);
router.get('/users/:id', authenticate, authorize('users.read'), userCtrl.getUser);
router.post('/users', authenticate, authorize('users.create'), userCtrl.createUser);
router.put('/users/:id', authenticate, authorize('users.update'), userCtrl.updateUser);
router.delete('/users/:id', authenticate, authorize('users.delete'), userCtrl.deleteUser);

// Meal Count
router.get('/meal-count/dashboard', authenticate, authorize('meal_count.read'), mod.getMealDashboard);
router.get('/meal-count/trends', authenticate, authorize('meal_count.read'), mod.getMealTrends);
router.get('/meal-count/cards', authenticate, authorize('cards.read'), mod.getCards);
router.post('/meal-count/cards', authenticate, authorize('cards.manage'), mod.createCard);
router.put('/meal-count/cards/:id', authenticate, authorize('cards.manage'), mod.updateCard);
router.delete('/meal-count/cards/:id', authenticate, authorize('cards.manage'), mod.deleteCard);
router.post('/meal-count/scan', authenticate, authorize('meal_count.manage'), mod.recordScan);
router.get('/meal-count/scans', authenticate, authorize('meal_count.read'), mod.getScanLogs);

// Waste (WINNOW)
router.get('/waste', authenticate, authorize('waste.read'), mod.getWasteRecords);
router.get('/waste/dashboard', authenticate, authorize('waste.read'), mod.getWasteDashboard);
router.get('/waste/:id', authenticate, authorize('waste.read'), mod.getWasteRecord);
router.post('/waste', authenticate, authorize('waste.manage'), mod.createWasteRecord);
router.put('/waste/:id', authenticate, authorize('waste.manage'), mod.updateWasteRecord);
router.delete('/waste/:id', authenticate, authorize('waste.manage'), mod.deleteWasteRecord);

// Nutrition (Nutritics)
router.get('/nutrition/standards', authenticate, authorize('nutrition.read'), mod.getNutritionStandards);
router.post('/nutrition/analyze', authenticate, authorize('nutrition.read'), mod.analyzeNutrition);
router.get('/ingredients', authenticate, authorize('ingredients.read'), mod.getIngredients);
router.post('/ingredients', authenticate, authorize('ingredients.manage'), mod.createIngredient);
router.put('/ingredients/:id', authenticate, authorize('ingredients.manage'), mod.updateIngredient);
router.delete('/ingredients/:id', authenticate, authorize('ingredients.manage'), mod.deleteIngredient);
router.get('/recipes', authenticate, authorize('recipes.read'), mod.getRecipes);
router.get('/recipes/:id', authenticate, authorize('recipes.read'), mod.getRecipe);
router.post('/recipes', authenticate, authorize('recipes.manage'), mod.createRecipe);
router.put('/recipes/:id', authenticate, authorize('recipes.manage'), mod.updateRecipe);
router.delete('/recipes/:id', authenticate, authorize('recipes.manage'), mod.deleteRecipe);

// Menus
router.get('/menus', authenticate, authorize('menu.read'), mod.getMenus);
router.get('/menus/daily/:location', mod.getDailyMenu);
router.get('/menus/:id', authenticate, authorize('menu.read'), mod.getMenu);
router.post('/menus', authenticate, authorize('menu.manage'), mod.createMenu);
router.put('/menus/:id', authenticate, authorize('menu.manage'), mod.updateMenu);
router.delete('/menus/:id', authenticate, authorize('menu.manage'), mod.deleteMenu);
router.patch('/menus/:id/archive', authenticate, authorize('menu.manage'), mod.archiveMenu);

// Orders & Delivery
router.get('/orders', authenticate, authorize('orders.read'), mod.getOrders);
router.get('/orders/dashboard', authenticate, authorize('delivery.read'), mod.getDeliveryDashboard);
router.get('/orders/:id', authenticate, authorize('orders.read'), mod.getOrder);
router.get('/orders/:id/tracking', authenticate, authorize('orders.read'), mod.getOrderTracking);
router.post('/orders', authenticate, authorize('orders.create'), mod.createOrder);
router.patch('/orders/:id/status', authenticate, authorize('orders.manage'), mod.updateOrderStatus);
router.patch('/orders/:id/cancel', authenticate, authorize('orders.manage'), mod.cancelOrder);
router.patch('/orders/:id/assign-driver', authenticate, authorize('delivery.manage'), mod.assignDriver);
router.get('/drivers', authenticate, authorize('drivers.read'), mod.getDrivers);
router.post('/drivers', authenticate, authorize('drivers.manage'), mod.createDriver);
router.put('/drivers/:id', authenticate, authorize('drivers.manage'), mod.updateDriver);

// Surveys
router.get('/surveys/templates', authenticate, authorize('survey.read'), mod.getSurveyTemplatesList);
router.get('/surveys', authenticate, authorize('survey.read'), mod.getSurveys);
router.get('/surveys/:id', authenticate, authorize('survey.read'), mod.getSurvey);
router.get('/surveys/:id/analytics', authenticate, authorize('survey.read'), mod.getSurveyAnalytics);
router.get('/surveys/:id/responses', authenticate, authorize('survey.read'), mod.getSurveyResponses);
router.post('/surveys', authenticate, authorize('survey.manage'), mod.createSurvey);
router.post('/surveys/from-template/:templateId', authenticate, authorize('survey.manage'), mod.createSurveyFromTemplate);
router.put('/surveys/:id', authenticate, authorize('survey.manage'), mod.updateSurvey);
router.delete('/surveys/:id', authenticate, authorize('survey.manage'), mod.deleteSurvey);
router.post('/surveys/:id/respond', authenticate, authorize('survey.respond'), mod.submitSurveyResponse);

// Stations
router.get('/stations', authenticate, authorize('station.read'), mod.getStations);
router.get('/stations/:id', authenticate, authorize('station.read'), mod.getStation);
router.get('/stations/:id/queue', authenticate, authorize('station.read'), mod.getStationQueue);
router.get('/stations/:id/analytics', authenticate, authorize('station.read'), mod.getStationAnalytics);
router.post('/stations', authenticate, authorize('station.manage'), mod.createStation);
router.put('/stations/:id', authenticate, authorize('station.manage'), mod.updateStation);
router.delete('/stations/:id', authenticate, authorize('station.manage'), mod.deleteStation);
router.post('/stations/:id/join-queue', authenticate, authorize('orders.create'), mod.joinQueue);
router.patch('/stations/queue/:entryId', authenticate, authorize('station.manage'), mod.updateQueueEntry);

// QR
router.get('/qr/menus', authenticate, authorize('qr_menu.read'), mod.getQRMenus);
router.post('/qr/menus', authenticate, authorize('qr_menu.manage'), mod.generateQRMenu);
router.delete('/qr/menus/:id', authenticate, authorize('qr_menu.manage'), mod.deleteQRMenu);
router.get('/qr/scan/:code', mod.scanQR);
router.get('/qr/display/:location', mod.getQRMenuDisplay);
router.post('/qr/pickup-order', authenticate, authorize('qr_pickup.read'), mod.placePickupOrder);
router.get('/qr/pickup-history', authenticate, authorize('qr_pickup.read'), mod.getPickupHistory);

// Allergy & Nutrition Display
router.get('/allergy/info', mod.getAllergenInfo);
router.get('/allergy/menu/:menuId', mod.getAllergenInfo);

// Lounge Screens
router.get('/lounge/screens', authenticate, authorize('lounge.read'), mod.getLoungeScreens);
router.get('/lounge/screens/:id', authenticate, authorize('lounge.read'), mod.getLoungeScreen);
router.get('/lounge/screens/:id/display', mod.getLoungeDisplay);
router.post('/lounge/screens', authenticate, authorize('lounge.manage'), mod.createLoungeScreen);
router.put('/lounge/screens/:id', authenticate, authorize('lounge.manage'), mod.updateLoungeScreen);
router.delete('/lounge/screens/:id', authenticate, authorize('lounge.manage'), mod.deleteLoungeScreen);
router.post('/lounge/screens/:id/content', authenticate, authorize('lounge.manage'), mod.addLoungeContent);
router.delete('/lounge/screens/:id/content/:contentId', authenticate, authorize('lounge.manage'), mod.removeLoungeContent);

// Notifications
router.get('/notifications', authenticate, authorize('notifications.read'), mod.getNotifications);
router.patch('/notifications/:id/read', authenticate, mod.markNotificationRead);
router.patch('/notifications/read-all', authenticate, mod.markAllNotificationsRead);
router.delete('/notifications/:id', authenticate, mod.deleteNotification);

// Analytics
router.get('/analytics/overview', authenticate, authorize('analytics.read'), mod.getAnalyticsOverview);
router.get('/analytics/meals', authenticate, authorize('analytics.read'), mod.getMealAnalytics);
router.get('/analytics/waste', authenticate, authorize('analytics.read'), mod.getWasteAnalytics);
router.get('/analytics/delivery', authenticate, authorize('analytics.read'), mod.getDeliveryAnalytics);
router.get('/analytics/activity', authenticate, authorize('analytics.read'), mod.getUserActivityAnalytics);
router.get('/analytics/export/:type', authenticate, authorize('analytics.export'), mod.exportAnalytics);

// Audit
router.get('/audit-logs', authenticate, authorize('audit.read'), mod.getAuditLogs);
router.get('/activity-logs', authenticate, authorize('audit.read'), mod.getActivityLogs);

export default router;
