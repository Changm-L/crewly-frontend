export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUserInfo;
}

export interface AuthUserInfo {
  publicId: string;
  name: string;
  role: 'CLUB_ADMIN' | 'MEMBER' | 'SUPER_ADMIN';
  clubPublicId: string;
}
