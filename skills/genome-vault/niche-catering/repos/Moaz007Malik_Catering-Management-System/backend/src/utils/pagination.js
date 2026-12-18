export function parsePagination(query, defaultLimit = 20) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function buildPagination(total, page, limit) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
    hasNext: page * limit < total,
    hasPrev: page > 1,
  };
}

export function parseSort(query, defaultSort = '-createdAt') {
  const sortBy = query.sortBy || defaultSort.replace('-', '');
  const sortOrder = query.sortOrder === 'asc' ? 1 : query.sortOrder === 'desc' ? -1 : defaultSort.startsWith('-') ? -1 : 1;
  return { [sortBy]: sortOrder };
}

export function buildSearchFilter(search, fields) {
  if (!search) return {};
  const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return { $or: fields.map((f) => ({ [f]: regex })) };
}
