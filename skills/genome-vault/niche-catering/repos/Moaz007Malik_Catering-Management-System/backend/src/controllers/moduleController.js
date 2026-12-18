import { asyncHandler } from '../utils/asyncHandler.js';
import { success, paginated } from '../utils/apiResponse.js';
import mealCountService from '../services/MealCountService.js';
import wasteService from '../services/WasteService.js';
import nutritionService from '../services/NutritionService.js';
import menuService from '../services/MenuService.js';
import orderService from '../services/OrderService.js';
import surveyService from '../services/SurveyService.js';
import stationService from '../services/StationService.js';
import qrService from '../services/QRService.js';
import loungeService from '../services/LoungeService.js';
import notificationService from '../services/NotificationService.js';
import analyticsService from '../services/AnalyticsService.js';
import {
  getProjectConfig, getUserRoles, getPermissions, getMenuTypes,
  getFoodAllergens, getNutritionalStandards, getSurveyTemplates, getSystemSettings,
  getDefinitionFile,
} from '../config/definitions.js';
import AuditLog from '../models/AuditLog.js';
import ActivityLog from '../models/ActivityLog.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

// Definitions
export const getConfig = asyncHandler(async (req, res) => success(res, getProjectConfig()));
export const getDefinitions = asyncHandler(async (req, res) => {
  success(res, {
    roles: getUserRoles(),
    permissions: getPermissions(),
    menuTypes: getMenuTypes(),
    allergens: getFoodAllergens(),
    nutritionalStandards: getNutritionalStandards(),
    surveyTemplates: getSurveyTemplates(),
    systemSettings: getSystemSettings(),
  });
});

export const getDefinitionFileHandler = asyncHandler(async (req, res) => {
  success(res, getDefinitionFile(req.params.file));
});

// Meal Count
export const getMealDashboard = asyncHandler(async (req, res) => success(res, await mealCountService.getDashboardStats()));
export const getMealTrends = asyncHandler(async (req, res) => success(res, await mealCountService.getTrends(req.query.period)));
export const getCards = asyncHandler(async (req, res) => { const r = await mealCountService.getCards(req.query); paginated(res, r.data, r.pagination); });
export const createCard = asyncHandler(async (req, res) => success(res, await mealCountService.createCard(req.body), 'Card created', 201));
export const updateCard = asyncHandler(async (req, res) => success(res, await mealCountService.updateCard(req.params.id, req.body)));
export const deleteCard = asyncHandler(async (req, res) => { await mealCountService.deleteCard(req.params.id); success(res, null, 'Card deleted'); });
export const recordScan = asyncHandler(async (req, res) => success(res, await mealCountService.recordScan(req.body), 'Scan recorded', 201));
export const getScanLogs = asyncHandler(async (req, res) => { const r = await mealCountService.getScanLogs(req.query); paginated(res, r.data, r.pagination); });

// Waste
export const getWasteRecords = asyncHandler(async (req, res) => { const r = await wasteService.getAll(req.query); paginated(res, r.data, r.pagination); });
export const getWasteRecord = asyncHandler(async (req, res) => success(res, await wasteService.getById(req.params.id)));
export const createWasteRecord = asyncHandler(async (req, res) => success(res, await wasteService.create(req.body, req.user._id), 'Waste recorded', 201));
export const updateWasteRecord = asyncHandler(async (req, res) => success(res, await wasteService.update(req.params.id, req.body)));
export const deleteWasteRecord = asyncHandler(async (req, res) => { await wasteService.delete(req.params.id); success(res, null, 'Deleted'); });
export const getWasteDashboard = asyncHandler(async (req, res) => success(res, await wasteService.getDashboard(req.query.period)));

// Nutrition
export const getIngredients = asyncHandler(async (req, res) => { const r = await nutritionService.getIngredients(req.query); paginated(res, r.data, r.pagination); });
export const createIngredient = asyncHandler(async (req, res) => success(res, await nutritionService.createIngredient(req.body, req.user._id), 'Created', 201));
export const updateIngredient = asyncHandler(async (req, res) => success(res, await nutritionService.updateIngredient(req.params.id, req.body)));
export const deleteIngredient = asyncHandler(async (req, res) => { await nutritionService.deleteIngredient(req.params.id); success(res, null, 'Deleted'); });
export const getRecipes = asyncHandler(async (req, res) => { const r = await nutritionService.getRecipes(req.query); paginated(res, r.data, r.pagination); });
export const getRecipe = asyncHandler(async (req, res) => success(res, await nutritionService.getRecipeById(req.params.id)));
export const createRecipe = asyncHandler(async (req, res) => success(res, await nutritionService.createRecipe(req.body, req.user._id), 'Created', 201));
export const updateRecipe = asyncHandler(async (req, res) => success(res, await nutritionService.updateRecipe(req.params.id, req.body)));
export const deleteRecipe = asyncHandler(async (req, res) => { await nutritionService.deleteRecipe(req.params.id); success(res, null, 'Deleted'); });
export const getNutritionStandards = asyncHandler(async (req, res) => success(res, nutritionService.getStandards()));
export const analyzeNutrition = asyncHandler(async (req, res) => success(res, await nutritionService.analyzeMenuNutrition(req.body.items)));

// Menu
export const getMenus = asyncHandler(async (req, res) => { const r = await menuService.getAll(req.query); paginated(res, r.data, r.pagination); });
export const getMenu = asyncHandler(async (req, res) => success(res, await menuService.getById(req.params.id)));
export const createMenu = asyncHandler(async (req, res) => success(res, await menuService.create(req.body, req.user?._id), 'Created', 201));
export const updateMenu = asyncHandler(async (req, res) => success(res, await menuService.update(req.params.id, req.body)));
export const deleteMenu = asyncHandler(async (req, res) => { await menuService.delete(req.params.id); success(res, null, 'Deleted'); });
export const archiveMenu = asyncHandler(async (req, res) => success(res, await menuService.archive(req.params.id)));
export const getDailyMenu = asyncHandler(async (req, res) => success(res, await menuService.getDailyMenu(req.params.location)));

// Orders & Delivery
export const getOrders = asyncHandler(async (req, res) => { const r = await orderService.getAll(req.query); paginated(res, r.data, r.pagination); });
export const getOrder = asyncHandler(async (req, res) => success(res, await orderService.getById(req.params.id)));
export const createOrder = asyncHandler(async (req, res) => success(res, await orderService.create(req.body, req.user._id), 'Order placed', 201));
export const updateOrderStatus = asyncHandler(async (req, res) => success(res, await orderService.updateStatus(req.params.id, req.body.status, req.user._id, req.body.note)));
export const getOrderTracking = asyncHandler(async (req, res) => success(res, await orderService.getTracking(req.params.id)));
export const cancelOrder = asyncHandler(async (req, res) => success(res, await orderService.cancel(req.params.id, req.user._id)));
export const assignDriver = asyncHandler(async (req, res) => success(res, await orderService.assignDriver(req.params.id, req.body.driverId)));
export const getDrivers = asyncHandler(async (req, res) => { const r = await orderService.getDrivers(req.query); paginated(res, r.data, r.pagination); });
export const createDriver = asyncHandler(async (req, res) => success(res, await orderService.createDriver(req.body), 'Created', 201));
export const updateDriver = asyncHandler(async (req, res) => success(res, await orderService.updateDriver(req.params.id, req.body)));
export const getDeliveryDashboard = asyncHandler(async (req, res) => success(res, await orderService.getDeliveryDashboard()));

// Survey
export const getSurveys = asyncHandler(async (req, res) => { const r = await surveyService.getAll(req.query); paginated(res, r.data, r.pagination); });
export const getSurvey = asyncHandler(async (req, res) => success(res, await surveyService.getById(req.params.id)));
export const createSurvey = asyncHandler(async (req, res) => success(res, await surveyService.create(req.body, req.user._id), 'Created', 201));
export const createSurveyFromTemplate = asyncHandler(async (req, res) => success(res, await surveyService.createFromTemplate(req.params.templateId, req.body, req.user._id), 'Created', 201));
export const updateSurvey = asyncHandler(async (req, res) => success(res, await surveyService.update(req.params.id, req.body)));
export const deleteSurvey = asyncHandler(async (req, res) => { await surveyService.delete(req.params.id); success(res, null, 'Deleted'); });
export const submitSurveyResponse = asyncHandler(async (req, res) => success(res, await surveyService.submitResponse(req.params.id, req.user._id, req.body.answers), 'Submitted', 201));
export const getSurveyResponses = asyncHandler(async (req, res) => { const r = await surveyService.getResponses(req.params.id, req.query); paginated(res, r.data, r.pagination); });
export const getSurveyAnalytics = asyncHandler(async (req, res) => success(res, await surveyService.getAnalytics(req.params.id)));
export const getSurveyTemplatesList = asyncHandler(async (req, res) => success(res, surveyService.getTemplates()));

// Station
export const getStations = asyncHandler(async (req, res) => { const r = await stationService.getAll(req.query); paginated(res, r.data, r.pagination); });
export const getStation = asyncHandler(async (req, res) => success(res, await stationService.getById(req.params.id)));
export const createStation = asyncHandler(async (req, res) => success(res, await stationService.create(req.body), 'Created', 201));
export const updateStation = asyncHandler(async (req, res) => success(res, await stationService.update(req.params.id, req.body)));
export const deleteStation = asyncHandler(async (req, res) => { await stationService.delete(req.params.id); success(res, null, 'Deleted'); });
export const joinQueue = asyncHandler(async (req, res) => success(res, await stationService.joinQueue(req.params.id, req.user._id, req.body), 'Joined queue', 201));
export const getStationQueue = asyncHandler(async (req, res) => success(res, await stationService.getQueue(req.params.id)));
export const updateQueueEntry = asyncHandler(async (req, res) => success(res, await stationService.updateQueueEntry(req.params.entryId, req.body.status)));
export const getStationAnalytics = asyncHandler(async (req, res) => success(res, await stationService.getQueueAnalytics(req.params.id)));

// QR
export const getQRMenus = asyncHandler(async (req, res) => { const r = await qrService.getQRMenus(req.query); paginated(res, r.data, r.pagination); });
export const generateQRMenu = asyncHandler(async (req, res) => success(res, await qrService.generateQRMenu(req.body, req.user._id), 'Generated', 201));
export const scanQR = asyncHandler(async (req, res) => success(res, await qrService.scanQR(req.params.code)));
export const placePickupOrder = asyncHandler(async (req, res) => success(res, await qrService.placePickupOrder(req.body, req.user._id), 'Order placed', 201));
export const getPickupHistory = asyncHandler(async (req, res) => { const r = await qrService.getOrderHistory(req.user._id, req.query); paginated(res, r.data, r.pagination); });
export const getQRMenuDisplay = asyncHandler(async (req, res) => success(res, await qrService.getDailyMenuDisplay(req.params.location, req.query.lang)));
export const deleteQRMenu = asyncHandler(async (req, res) => { await qrService.deleteQRMenu(req.params.id); success(res, null, 'Deleted'); });

// Lounge
export const getLoungeScreens = asyncHandler(async (req, res) => { const r = await loungeService.getAll(req.query); paginated(res, r.data, r.pagination); });
export const getLoungeScreen = asyncHandler(async (req, res) => success(res, await loungeService.getById(req.params.id)));
export const createLoungeScreen = asyncHandler(async (req, res) => success(res, await loungeService.create(req.body, req.user._id), 'Created', 201));
export const updateLoungeScreen = asyncHandler(async (req, res) => success(res, await loungeService.update(req.params.id, req.body)));
export const deleteLoungeScreen = asyncHandler(async (req, res) => { await loungeService.delete(req.params.id); success(res, null, 'Deleted'); });
export const getLoungeDisplay = asyncHandler(async (req, res) => success(res, await loungeService.getDisplayContent(req.params.id)));
export const addLoungeContent = asyncHandler(async (req, res) => success(res, await loungeService.addContent(req.params.id, req.body)));
export const removeLoungeContent = asyncHandler(async (req, res) => success(res, await loungeService.removeContent(req.params.id, req.params.contentId)));

// Allergy display
export const getAllergenInfo = asyncHandler(async (req, res) => {
  const allergens = getFoodAllergens();
  const menu = req.params.menuId ? await menuService.getById(req.params.menuId) : null;
  success(res, { allergens: allergens.allergens, menu, standards: getNutritionalStandards() });
});

// Notifications
export const getNotifications = asyncHandler(async (req, res) => { const r = await notificationService.getForUser(req.user._id, req.query); success(res, r); });
export const markNotificationRead = asyncHandler(async (req, res) => success(res, await notificationService.markAsRead(req.params.id, req.user._id)));
export const markAllNotificationsRead = asyncHandler(async (req, res) => success(res, await notificationService.markAllAsRead(req.user._id)));
export const deleteNotification = asyncHandler(async (req, res) => { await notificationService.delete(req.params.id, req.user._id); success(res, null, 'Deleted'); });

// Analytics
export const getAnalyticsOverview = asyncHandler(async (req, res) => success(res, await analyticsService.getOverview()));
export const getMealAnalytics = asyncHandler(async (req, res) => success(res, await analyticsService.getMealTrends(req.query.days)));
export const getWasteAnalytics = asyncHandler(async (req, res) => success(res, await analyticsService.getWasteTrends(req.query.days)));
export const getDeliveryAnalytics = asyncHandler(async (req, res) => success(res, await analyticsService.getDeliveryPerformance(req.query.days)));
export const getUserActivityAnalytics = asyncHandler(async (req, res) => success(res, await analyticsService.getUserActivity(req.query.days)));
export const exportAnalytics = asyncHandler(async (req, res) => success(res, await analyticsService.exportData(req.params.type, req.query.format, req.query)));

// Audit logs
export const getAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.userId) filter.userId = req.query.userId;
  if (req.query.resource) filter.resource = req.query.resource;
  const [data, total] = await Promise.all([
    AuditLog.find(filter).populate('userId', 'firstName lastName email').skip(skip).limit(limit).sort('-createdAt').lean(),
    AuditLog.countDocuments(filter),
  ]);
  paginated(res, data, buildPagination(total, page, limit));
});

export const getActivityLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.module) filter.module = req.query.module;
  const [data, total] = await Promise.all([
    ActivityLog.find(filter).populate('userId', 'firstName lastName').skip(skip).limit(limit).sort('-createdAt').lean(),
    ActivityLog.countDocuments(filter),
  ]);
  paginated(res, data, buildPagination(total, page, limit));
});
