# Catering Management Solution - API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require: `Authorization: Bearer <token>`

### POST /auth/login
```json
{ "email": "admin@fsmp.com", "password": "admin123" }
```

### POST /auth/register
```json
{ "firstName": "John", "lastName": "Doe", "email": "john@example.com", "password": "password123", "role": "employee" }
```

### POST /auth/forgot-password
```json
{ "email": "admin@fsmp.com" }
```

### POST /auth/reset-password
```json
{ "token": "<reset-token>", "password": "newpassword123" }
```

### GET /auth/profile | PUT /auth/profile | PUT /auth/change-password
### GET /auth/roles | GET /auth/permissions | GET /auth/my-permissions

---

## Users
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /users | users.read |
| GET | /users/:id | users.read |
| POST | /users | users.create |
| PUT | /users/:id | users.update |
| DELETE | /users/:id | users.delete |

Query params: `page`, `limit`, `search`, `role`, `department`, `sortBy`, `sortOrder`

---

## Module 1: Meal Count
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /meal-count/dashboard | meal_count.read |
| GET | /meal-count/trends?period=weekly | meal_count.read |
| GET/POST | /meal-count/cards | cards.read/manage |
| PUT/DELETE | /meal-count/cards/:id | cards.manage |
| POST | /meal-count/scan | meal_count.manage |
| GET | /meal-count/scans | meal_count.read |

---

## Module 2: WINNOW Waste
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /waste | waste.read |
| GET | /waste/dashboard | waste.read |
| POST | /waste | waste.manage |
| PUT/DELETE | /waste/:id | waste.manage |

---

## Module 3: Nutritics
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /ingredients | ingredients.read |
| POST/PUT/DELETE | /ingredients/:id | ingredients.manage |
| GET | /recipes | recipes.read |
| POST/PUT/DELETE | /recipes/:id | recipes.manage |
| GET | /nutrition/standards | nutrition.read |
| POST | /nutrition/analyze | nutrition.read |

---

## Module 4: Delivery
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /orders | orders.read |
| GET | /orders/:id/tracking | orders.read (poll every 5s) |
| POST | /orders | orders.create |
| PATCH | /orders/:id/status | orders.manage |
| GET | /orders/dashboard | delivery.read |
| GET/POST | /drivers | drivers.read/manage |

---

## Module 5: Menu Management
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /menus | menu.read |
| GET | /menus/daily/:location | public |
| POST/PUT/DELETE | /menus/:id | menu.manage |
| PATCH | /menus/:id/archive | menu.manage |

---

## Module 6: Surveys
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /surveys | survey.read |
| GET | /surveys/templates | survey.read |
| POST | /surveys/from-template/:templateId | survey.manage |
| POST | /surveys/:id/respond | survey.respond |
| GET | /surveys/:id/analytics | survey.read |

---

## Module 7: Station Ordering
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /stations/:id/queue | station.read (poll every 5s) |
| POST | /stations/:id/join-queue | orders.create |
| PATCH | /stations/queue/:entryId | station.manage |

---

## Module 8-9: QR
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /qr/scan/:code | public |
| GET | /qr/display/:location | public |
| POST | /qr/pickup-order | qr_pickup.read |
| GET | /qr/pickup-history | qr_pickup.read |

---

## Module 10: Allergy Display
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /allergy/info | public |
| GET | /allergy/menu/:menuId | public |

---

## Module 11: Lounge Screens
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | /lounge/screens/:id/display | public (poll every 30s) |
| GET/POST/PUT/DELETE | /lounge/screens | lounge.read/manage |

---

## Analytics & Notifications
| Method | Endpoint |
|--------|----------|
| GET | /analytics/overview |
| GET | /analytics/meals?days=7 |
| GET | /analytics/waste?days=7 |
| GET | /analytics/delivery?days=7 |
| GET | /analytics/export/:type?format=csv |
| GET | /notifications (poll every 15s) |
| PATCH | /notifications/:id/read |

---

## Definitions (Public)
- GET /config
- GET /definitions
- GET /definitions/:file — e.g. `/definitions/permissions.json`

---

## Response Format
```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "pagination": { "total": 100, "page": 1, "limit": 20, "totalPages": 5 }
}
```

## Error Format
```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```
