import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { memberApi } from '../api/memberApi';
import type { ProfileUpdateRequest, UniformSizeUpdateRequest } from '../types/MemberTypes';

const PROFILE_KEY = ['member', 'my-profile'];

export function useMyProfile() {
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: memberApi.getMyProfile,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: ProfileUpdateRequest) => memberApi.updateProfile(req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      toast.success('프로필이 저장되었습니다.');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateUniformSize() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: UniformSizeUpdateRequest) => memberApi.updateUniformSize(req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      toast.success('유니폼 사이즈가 저장되었습니다.');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
