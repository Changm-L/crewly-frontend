import { useState, useEffect } from 'react';
import { useForm, Controller, type Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Pencil, X, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMyProfile, useUpdateUniformSize } from '../hooks/useProfile';

const TOP_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
const BOTTOM_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
const SHOE_SIZES = ['220', '225', '230', '235', '240', '245', '250', '255', '260', '265', '270', '275', '280', '285', '290'];

const uniformSchema = z.object({
  uniformTopSize: z.string().optional(),
  uniformBottomSize: z.string().optional(),
  shoeSize: z.string().optional(),
});

type UniformFormData = z.infer<typeof uniformSchema>;

export function UniformSizeCard() {
  const [isEditing, setIsEditing] = useState(false);
  const { data: profile, isPending } = useMyProfile();
  const { mutate: updateUniformSize, isPending: isSaving } = useUpdateUniformSize();

  const { handleSubmit, control, reset } = useForm<UniformFormData>({
    resolver: zodResolver(uniformSchema),
  });

  useEffect(() => {
    if (profile) {
      reset({
        uniformTopSize: profile.uniformTopSize ?? undefined,
        uniformBottomSize: profile.uniformBottomSize ?? undefined,
        shoeSize: profile.shoeSize ?? undefined,
      });
    }
  }, [profile, reset]);

  function onSubmit(data: UniformFormData) {
    updateUniformSize(data, { onSuccess: () => setIsEditing(false) });
  }

  function handleCancel() {
    if (profile) {
      reset({
        uniformTopSize: profile.uniformTopSize ?? undefined,
        uniformBottomSize: profile.uniformBottomSize ?? undefined,
        shoeSize: profile.shoeSize ?? undefined,
      });
    }
    setIsEditing(false);
  }

  if (isPending) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-28" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-base">유니폼 사이즈</CardTitle>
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
            <SizeSelectField
              name="uniformTopSize"
              label="상의"
              control={control}
              options={TOP_SIZES}
              placeholder="사이즈 선택"
            />
            <SizeSelectField
              name="uniformBottomSize"
              label="하의"
              control={control}
              options={BOTTOM_SIZES}
              placeholder="사이즈 선택"
            />
            <SizeSelectField
              name="shoeSize"
              label="신발 (mm)"
              control={control}
              options={SHOE_SIZES}
              placeholder="사이즈 선택"
            />
          </form>
        ) : (
          <dl className="space-y-3 text-sm">
            <Row label="상의" value={profile?.uniformTopSize} />
            <Row label="하의" value={profile?.uniformBottomSize} />
            <Row
              label="신발"
              value={profile?.shoeSize ? `${profile.shoeSize}mm` : null}
            />
          </dl>
        )}
      </CardContent>
    </Card>
  );
}

interface SizeSelectFieldProps {
  name: keyof UniformFormData;
  label: string;
  control: Control<UniformFormData>;
  options: string[];
  placeholder: string;
}

function SizeSelectField({ name, label, control, options, placeholder }: SizeSelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Select value={field.value ?? ''} onValueChange={field.onChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </div>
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
