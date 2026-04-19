import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Pencil, X, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMyProfile, useUpdateProfile } from '../hooks/useProfile';
import { formatPhone, formatDate } from '@/utils/format';
import type { Gender, BadmintonLevel } from '../types/MemberTypes';

const STATUS_LABEL = {
  ACTIVE: '활성',
  PENDING_INVITE: '초대 대기',
  DORMANT: '휴면',
  WITHDRAWN: '탈퇴',
} as const;

const STATUS_VARIANT = {
  ACTIVE: 'default',
  PENDING_INVITE: 'secondary',
  DORMANT: 'outline',
  WITHDRAWN: 'destructive',
} as const;

const GENDER_LABEL: Record<Gender, string> = { MALE: '남성', FEMALE: '여성' };
const LEVEL_LABEL: Record<BadmintonLevel, string> = {
  E: 'E조',
  D: 'D조',
  C: 'C조',
  B: 'B조',
  A: 'A조',
  S: 'S조',
};

const profileSchema = z.object({
  name: z.string().min(1, '이름은 필수입니다.').max(50),
  phone: z
    .string()
    .regex(/^01[0-9]{8,9}$/, '올바른 연락처 형식이 아닙니다. (숫자만 입력)')
    .optional()
    .or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE']).optional(),
  badmintonLevel: z.enum(['E', 'D', 'C', 'B', 'A', 'S']).optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export function ProfileCard() {
  const [isEditing, setIsEditing] = useState(false);
  const { data: profile, isPending } = useMyProfile();
  const { mutate: updateProfile, isPending: isSaving } = useUpdateProfile();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        phone: profile.phone ?? '',
        gender: profile.gender ?? undefined,
        badmintonLevel: profile.badmintonLevel ?? undefined,
      });
    }
  }, [profile, reset]);

  function onSubmit(data: ProfileFormData) {
    updateProfile(
      {
        name: data.name,
        phone: data.phone || undefined,
        gender: data.gender,
        badmintonLevel: data.badmintonLevel,
      },
      { onSuccess: () => setIsEditing(false) },
    );
  }

  function handleCancel() {
    if (profile) {
      reset({
        name: profile.name,
        phone: profile.phone ?? '',
        gender: profile.gender ?? undefined,
        badmintonLevel: profile.badmintonLevel ?? undefined,
      });
    }
    setIsEditing(false);
  }

  if (isPending) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-24" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-base">프로필 정보</CardTitle>
        {!isEditing ? (
          <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
            <Pencil className="size-3.5 mr-1.5" />
            수정
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCancel} disabled={isSaving}>
              <X className="size-3.5 mr-1.5" />
              취소
            </Button>
            <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={isSaving}>
              <Check className="size-3.5 mr-1.5" />
              {isSaving ? '저장 중...' : '저장'}
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent>
        {isEditing ? (
          <form className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">이름 *</Label>
              <Input id="name" {...register('name')} />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">연락처</Label>
              <Input id="phone" {...register('phone')} placeholder="01012345678" />
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>성별</Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value ?? ''}
                    onValueChange={(v) => field.onChange(v as Gender)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="선택 안 함" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MALE">남성</SelectItem>
                      <SelectItem value="FEMALE">여성</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label>배드민턴 레벨</Label>
              <Controller
                name="badmintonLevel"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value ?? ''}
                    onValueChange={(v) => field.onChange(v as BadmintonLevel)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="선택 안 함" />
                    </SelectTrigger>
                    <SelectContent>
                      {(
                        Object.entries(LEVEL_LABEL) as [BadmintonLevel, string][]
                      ).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </form>
        ) : (
          <dl className="space-y-3 text-sm">
            <Row label="이름" value={profile?.name} />
            <Row label="연락처" value={formatPhone(profile?.phone)} />
            <Row
              label="성별"
              value={profile?.gender ? GENDER_LABEL[profile.gender] : '-'}
            />
            <Row
              label="배드민턴 레벨"
              value={
                profile?.badmintonLevel
                  ? LEVEL_LABEL[profile.badmintonLevel]
                  : '-'
              }
            />
            <div className="flex items-center justify-between py-1 border-b last:border-0">
              <dt className="text-muted-foreground w-32 shrink-0">상태</dt>
              <dd className="font-medium">
                {profile?.status && (
                  <Badge variant={STATUS_VARIANT[profile.status] as 'default' | 'secondary' | 'outline' | 'destructive'}>
                    {STATUS_LABEL[profile.status]}
                  </Badge>
                )}
              </dd>
            </div>
            <Row label="가입일" value={formatDate(profile?.joinedAt)} />
          </dl>
        )}
      </CardContent>
    </Card>
  );
}

interface RowProps {
  label: string;
  value: string | null | undefined;
}

function Row({ label, value }: RowProps) {
  return (
    <div className="flex items-center justify-between py-1 border-b last:border-0">
      <dt className="text-muted-foreground w-32 shrink-0">{label}</dt>
      <dd className="font-medium">{value ?? '-'}</dd>
    </div>
  );
}
