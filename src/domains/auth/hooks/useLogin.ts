import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { authApi } from '../api/authApi';
import { ROUTES } from '@/constants/routes';
import type { LoginRequest } from '../types/AuthTypes';

export function useLogin() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (req: LoginRequest) => authApi.login(req),
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate(ROUTES.DASHBOARD);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
