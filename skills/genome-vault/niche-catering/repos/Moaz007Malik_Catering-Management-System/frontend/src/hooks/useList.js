import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export function useList(endpoint, initialParams = {}) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useState({ page: 1, limit: 20, ...initialParams });

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(endpoint, { params });
      setItems(data.data || []);
      if (data.pagination) setPagination(data.pagination);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint, params]);

  useEffect(() => { refresh(); }, [refresh]);

  const setPage = (page) => setParams((p) => ({ ...p, page }));
  const setSearch = (search) => setParams((p) => ({ ...p, search, page: 1 }));
  const setFilter = (key, value) => setParams((p) => ({ ...p, [key]: value, page: 1 }));

  return { items, pagination, loading, params, setParams, setPage, setSearch, setFilter, refresh };
}

export async function createItem(endpoint, body) {
  const { data } = await api.post(endpoint, body);
  return data.data;
}

export async function updateItem(endpoint, id, body) {
  const { data } = await api.put(`${endpoint}/${id}`, body);
  return data.data;
}

export async function patchItem(endpoint, id, body) {
  const { data } = await api.patch(`${endpoint}/${id}`, body);
  return data.data;
}

export async function deleteItem(endpoint, id) {
  await api.delete(`${endpoint}/${id}`);
}
