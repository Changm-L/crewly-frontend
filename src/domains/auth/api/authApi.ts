import { http } from '@/lib/fetchClient';
import type { LoginRequest, LoginResponse } from '../types/AuthTypes';

export const authApi = {
  login: (req: LoginRequest) =>
    http.post<LoginResponse>('/api/auth/login', req),
};
