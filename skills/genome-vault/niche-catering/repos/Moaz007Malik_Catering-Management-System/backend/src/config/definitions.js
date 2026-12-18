import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const definitionsPath = process.env.DEFINITIONS_PATH
  ? path.resolve(process.cwd(), process.env.DEFINITIONS_PATH)
  : path.resolve(__dirname, '../../definitions'); // backend/definitions

const cache = {};

function loadJson(filename) {
  if (!cache[filename]) {
    const filePath = path.join(definitionsPath, filename);
    cache[filename] = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  }
  return cache[filename];
}

export const getProjectConfig = () => loadJson('project.config.json');
export const getUserRoles = () => loadJson('user-roles.json');
export const getPermissions = () => loadJson('permissions.json');
export const getMenuTypes = () => loadJson('menu-types.json');
export const getFoodAllergens = () => loadJson('food-allergens.json');
export const getNutritionalStandards = () => loadJson('nutritional-standards.json');
export const getSurveyTemplates = () => loadJson('survey-templates.json');
export const getSystemSettings = () => loadJson('system-settings.json');

export function getRolePermissions(roleId) {
  const { rolePermissions } = getPermissions();
  return rolePermissions[roleId] || [];
}

export function hasPermission(roleId, permission) {
  const perms = getRolePermissions(roleId);
  return perms.includes('*') || perms.includes(permission);
}

export function clearDefinitionsCache() {
  Object.keys(cache).forEach((k) => delete cache[k]);
}

const DEFINITION_FILES = [
  'project.config.json',
  'user-roles.json',
  'permissions.json',
  'menu-types.json',
  'food-allergens.json',
  'nutritional-standards.json',
  'survey-templates.json',
  'system-settings.json',
];

export function listDefinitionFiles() {
  return DEFINITION_FILES;
}

export function getDefinitionFile(filename) {
  if (!DEFINITION_FILES.includes(filename)) {
    const err = new Error('Definition file not found');
    err.statusCode = 404;
    throw err;
  }
  return loadJson(filename);
}
