import type { AuthUserInfo } from '@/domains/auth/types/AuthTypes';

export type UserRole = 'CLUB_ADMIN' | 'MEMBER' | 'SUPER_ADMIN';
export type AuthUser = AuthUserInfo;

function getStoredUser(): AuthUserInfo | null {
  try {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as AuthUserInfo) : null;
  } catch {
    return null;
  }
}

export function useAuth() {
  const user = getStoredUser();
  const role = user?.role ?? null;
  const isAdmin = role === 'CLUB_ADMIN';

  function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  return { user, role, isAdmin, logout };
}
