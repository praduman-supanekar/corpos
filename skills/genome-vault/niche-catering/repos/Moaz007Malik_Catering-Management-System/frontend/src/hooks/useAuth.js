import { useSelector } from 'react-redux';

export function useAuth() {
  return useSelector((s) => s.auth);
}

export function usePermissions() {
  const { permissions, user } = useSelector((s) => s.auth);
  const hasPermission = (perm) =>
    permissions.includes('*') || permissions.includes(perm) || user?.role === 'super_admin';
  return { permissions, hasPermission };
}

export function useConfig() {
  return useSelector((s) => s.config);
}
