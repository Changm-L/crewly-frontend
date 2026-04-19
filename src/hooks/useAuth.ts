export type UserRole = 'CLUB_ADMIN' | 'MEMBER' | 'SUPER_ADMIN';

export interface AuthUser {
  publicId: string;
  name: string;
  role: UserRole;
  clubPublicId: string;
}

// 데모용 mock 사용자
const MOCK_USER: AuthUser = {
  publicId: 'demo-user-001',
  name: '홍길동',
  role: 'CLUB_ADMIN',
  clubPublicId: 'demo-club-001',
};

export function useAuth() {
  const user = MOCK_USER;
  const role = user.role;
  const isAdmin = role === 'CLUB_ADMIN';

  function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  }

  return { user, role, isAdmin, logout };
}
