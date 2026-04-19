# 폼 규칙 (React Hook Form + Zod)

> 로드 조건: 폼 컴포넌트 생성·수정 시

---

## 기본 패턴

모든 폼은 Zod 스키마 → React Hook Form 순서로 작성한다.

```typescript
// 1. Zod 스키마 정의
const memberCreateSchema = z.object({
  name: z.string().min(1, '이름은 필수입니다.').max(50, '이름은 50자 이하입니다.'),
  phone: z
    .string()
    .regex(/^01[0-9]-?[0-9]{4}-?[0-9]{4}$/, '올바른 연락처 형식이 아닙니다.')
    .optional()
    .or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE']).optional(),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
  uniformTopSize: z.string().optional(),
  joinedAt: z.string().optional(),
});

type MemberCreateFormData = z.infer<typeof memberCreateSchema>;

// 2. React Hook Form 적용
export function MemberCreateForm({ onSuccess }: Props) {
  const { mutate: createMember, isPending } = useCreateMember();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<MemberCreateFormData>({
    resolver: zodResolver(memberCreateSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  });

  const onSubmit = (data: MemberCreateFormData) => {
    createMember(data, {
      onSuccess,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="name">이름 *</Label>
        <Input id="name" {...register('name')} />
        {errors.name && (
          <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="phone">연락처</Label>
        <Input id="phone" {...register('phone')} placeholder="010-0000-0000" />
        {errors.phone && (
          <p className="text-sm text-red-500 mt-1">{errors.phone.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? '저장 중...' : '저장'}
      </Button>
    </form>
  );
}
```

---

## Zod 스키마 규칙

```typescript
// 필수 문자열
z.string().min(1, '필수 항목입니다.')

// 선택 문자열 (빈 문자열 허용)
z.string().optional().or(z.literal(''))

// 선택 enum
z.enum(['MALE', 'FEMALE']).optional()

// 날짜 문자열
z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '날짜 형식이 올바르지 않습니다.').optional()

// 숫자 (문자열에서 변환)
z.coerce.number().min(0, '0 이상이어야 합니다.')
```

---

## UpdateForm — 기존 값 초기화

```typescript
// 수정 폼은 defaultValues에 기존 데이터 주입
const { data: member } = useMemberDetail(publicId);

const form = useForm<MemberUpdateFormData>({
  resolver: zodResolver(memberUpdateSchema),
  defaultValues: {
    name: member?.name ?? '',
    phone: member?.phone ?? '',
    gender: member?.gender ?? undefined,
    level: member?.badmintonLevel ?? undefined,
  },
});

// 데이터 로딩 후 reset으로 폼 초기화
useEffect(() => {
  if (member) form.reset({
    name: member.name,
    phone: member.phone ?? '',
    gender: member.gender ?? undefined,
  });
}, [member]);
```

---

## 복잡한 필드 — Controller 사용

shadcn/ui Select, DatePicker 등 register로 연결 안 되는 컴포넌트는 Controller 사용.

```typescript
<Controller
  name="gender"
  control={control}
  render={({ field }) => (
    <Select onValueChange={field.onChange} value={field.value}>
      <SelectTrigger>
        <SelectValue placeholder="성별 선택" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="MALE">남성</SelectItem>
        <SelectItem value="FEMALE">여성</SelectItem>
      </SelectContent>
    </Select>
  )}
/>
```

---

## 에러 메시지 표시 규칙

```typescript
// 필드 에러: 해당 필드 바로 아래
{errors.name && (
  <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
)}

// 서버 에러: toast로 표시 (useMutation onError)
onError: (error) => {
  toast.error(getErrorMessage(error));
}
```

---

## 금지 사항

```typescript
// ❌ useState로 폼 상태 관리
const [name, setName] = useState('');
const [phone, setPhone] = useState('');

// ❌ onSubmit에서 직접 API 호출
const onSubmit = async (data) => {
  await axios.post('/api/members', data);  // 금지 — useMutation 사용
};

// ❌ 스키마 없이 useForm 사용
const form = useForm();  // resolver 없음 — Zod 스키마 필수

// ❌ 한 폼에서 Create/Update 스키마 공유
const schema = createOrUpdateSchema;  // 분리 필수
```
