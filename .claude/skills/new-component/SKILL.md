---
name: new-component
description: >
  새 컴포넌트를 생성할 때 사용. 도메인 컴포넌트, 공통 컴포넌트 모두 포함.
  "컴포넌트 만들어줘", "테이블 컴포넌트", "폼 컴포넌트", "카드 추가" 등의
  요청 시 자동 활성화.
---

# 새 컴포넌트 생성 플레이북

---

## ⚠️ 작업 시작 전 필수 체크 (재사용성 우선)

새 컴포넌트를 만들기 전에 **반드시** 아래 순서로 확인한다.
이 단계를 건너뛰면 중복 컴포넌트가 계속 쌓인다.

### 1단계: src/components/shared/ 확인

```bash
# 공통 컴포넌트 목록 먼저 확인
ls src/components/shared/
```

다음 공통 컴포넌트가 이미 있다면 **새로 만들지 않는다**:

```
DataTable        → 모든 테이블 공통 (컬럼 정의만 바꿔 재사용)
StatusBadge      → 모든 상태 배지 공통 (variantMap 주입)
PageHeader       → 모든 페이지 제목 영역
ConfirmDialog    → 확인/취소 다이얼로그
FormField        → Label + Input + 에러 메시지
DetailField      → 상세 "항목: 값" 표시
EmptyState       → 빈 상태
ErrorMessage     → 에러 메시지
Pagination       → 페이지네이션
SearchInput      → 디바운싱 내장 검색창
```

### 2단계: src/components/ui/ (shadcn/ui) 확인

shadcn/ui 기본 컴포넌트로 해결되는지 확인:
Badge, Card, Dialog, Select, Table, Input, Button, Skeleton 등

### 3단계: Props 확장 우선

기존 컴포넌트에 props를 추가해서 해결 가능한지 확인.
**비슷한 컴포넌트를 새로 만드는 건 최후의 선택이다.**

### 4단계: 2번 이상 쓰일 컴포넌트인가?

```
1번만 사용    → 해당 도메인 폴더에 작성
2번 이상 사용 → src/components/shared/ 에 작성
```

재사용성 상세 규칙은 @.claude/rules/reusability.md 참조.

---


## 컴포넌트 종류 판단

```
도메인 컴포넌트   → src/domains/{domain}/components/
  특정 도메인 데이터와 결합된 컴포넌트
  예: MemberTable, OrderForm, DuesStatusBadge

공통 컴포넌트    → src/components/shared/
  도메인 무관하게 재사용 가능한 컴포넌트
  예: DataTable, PageHeader, ConfirmDialog

shadcn/ui 원본  → src/components/ui/
  직접 수정 금지 — 래퍼를 shared/에 생성
```

## shadcn/ui 컴포넌트 우선 사용 (필수)

모든 UI는 shadcn/ui 컴포넌트 기반으로 작성한다.
HTML 기본 태그(table, button, input 등) 직접 사용 금지.

---

## 1. 공통 DataTable (TanStack Table + shadcn/ui Table)

테이블이 필요한 모든 도메인은 공통 DataTable을 재사용한다.
도메인별로 테이블을 따로 만들지 않는다. 컬럼 정의만 작성하면 된다.

```tsx
// src/components/shared/DataTable.tsx
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  isPending?: boolean;
  isError?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: TData) => void;
}

export function DataTable<TData>({
  columns, data,
  isPending, isError,
  emptyMessage = '데이터가 없습니다.',
  onRowClick,
}: DataTableProps<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isPending ? (
            // 로딩: 컬럼 수만큼 스켈레톤 행 생성
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {columns.map((_, j) => (
                  <TableCell key={j}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : isError ? (
            // 에러: 전체 컬럼 span으로 메시지
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="text-center text-destructive py-8 text-sm"
              >
                데이터를 불러오지 못했습니다.
              </TableCell>
            </TableRow>
          ) : !data.length ? (
            // 빈 데이터: 헤더는 유지, Body에서만 안내
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="text-center text-muted-foreground py-12 text-sm"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            // 데이터 렌더링
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={() => onRowClick?.(row.original)}
                className={onRowClick ? 'cursor-pointer' : ''}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
```

### 도메인 테이블 — 컬럼 정의만 작성

```tsx
// src/domains/member/components/MemberTable.tsx
import { type ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/shared/DataTable';
import { MemberStatusBadge } from './MemberStatusBadge';
import { useMemberList } from '../hooks/useMemberList';
import type { MemberListResponse, MemberSearchParams } from '../types/MemberTypes';

const columns: ColumnDef<MemberListResponse>[] = [
  {
    accessorKey: 'name',
    header: '이름',
  },
  {
    accessorKey: 'badmintonLevel',
    header: '레벨',
    cell: ({ row }) => row.original.badmintonLevel ?? '-',
  },
  {
    accessorKey: 'status',
    header: '상태',
    cell: ({ row }) => <MemberStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: 'joinedAt',
    header: '가입일',
    cell: ({ row }) => row.original.joinedAt ?? '-',
  },
];

interface MemberTableProps {
  params: MemberSearchParams;
  onRowClick?: (member: MemberListResponse) => void;
}

export function MemberTable({ params, onRowClick }: MemberTableProps) {
  const { data, isPending, isError } = useMemberList(params);

  return (
    <DataTable
      columns={columns}
      data={data?.content ?? []}
      isPending={isPending}
      isError={isError}
      emptyMessage="등록된 회원이 없습니다."
      onRowClick={onRowClick}
    />
  );
}
```

### 다른 도메인도 컬럼만 다르게

```tsx
// 회비 테이블
const duesColumns: ColumnDef<MemberDuesStatus>[] = [
  { accessorKey: 'memberName', header: '회원명' },
  { accessorKey: 'amount',     header: '금액' },
  {
    accessorKey: 'status',
    header: '납부 상태',
    cell: ({ row }) => <DuesStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: 'paidAt',
    header: '납부일',
    cell: ({ row }) => row.original.paidAt ?? '미납',
  },
];

// 발주 테이블
const orderColumns: ColumnDef<OrderGroupSummaryResponse>[] = [
  { accessorKey: 'name',      header: '발주명' },
  { accessorKey: 'orderDate', header: '발주일' },
  {
    accessorKey: 'status',
    header: '상태',
    cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
  },
  { accessorKey: 'itemCount', header: '인원 수' },
];
```

### 정렬·페이지네이션 확장 (필요 시)

```tsx
// 정렬 추가
import { getSortedRowModel } from '@tanstack/react-table';

const table = useReactTable({
  data, columns,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),  // 추가
});

// 페이지네이션 추가
import { getPaginationRowModel } from '@tanstack/react-table';

const table = useReactTable({
  data, columns,
  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),  // 추가
});
```

---

## 2. 상태 배지 컴포넌트 — shadcn/ui Badge

```tsx
// src/domains/member/components/MemberStatusBadge.tsx
import { Badge } from '@/components/ui/badge';
import { MemberStatusLabel } from '@/constants/labels';
import type { MemberStatus } from '../types/MemberTypes';

const variantMap: Record<
  MemberStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  ACTIVE:         'default',
  PENDING_INVITE: 'secondary',
  DORMANT:        'outline',
  WITHDRAWN:      'destructive',
};

interface MemberStatusBadgeProps {
  status: MemberStatus;
}

export function MemberStatusBadge({ status }: MemberStatusBadgeProps) {
  return (
    <Badge variant={variantMap[status]}>
      {MemberStatusLabel[status]}
    </Badge>
  );
}
```

---

## 3. 폼 컴포넌트 — shadcn/ui Input + Select + Button

```tsx
// src/domains/member/components/MemberCreateForm.tsx
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useCreateMember } from '../hooks/useMemberMutations';

const schema = z.object({
  name:   z.string().min(1, '이름은 필수입니다.').max(50),
  phone:  z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE']).optional(),
});

type FormData = z.infer<typeof schema>;

interface MemberCreateFormProps {
  onSuccess?: () => void;
}

export function MemberCreateForm({ onSuccess }: MemberCreateFormProps) {
  const { mutate, isPending } = useCreateMember();
  const {
    register, handleSubmit, control,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  return (
    <form
      onSubmit={handleSubmit((data) => mutate(data, { onSuccess }))}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <Label htmlFor="name">이름 *</Label>
        <Input id="name" {...register('name')} />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone">연락처</Label>
        <Input id="phone" {...register('phone')} placeholder="010-0000-0000" />
      </div>

      <div className="space-y-1.5">
        <Label>성별</Label>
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
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? '저장 중...' : '회원 등록'}
      </Button>
    </form>
  );
}
```

---

## 4. 공통 컴포넌트

```tsx
// src/components/shared/PageHeader.tsx
interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// src/components/shared/ConfirmDialog.tsx
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: 'default' | 'destructive';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open, title, description,
  confirmLabel = '확인',
  variant = 'default',
  onConfirm, onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">{description}</p>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>취소</Button>
          <Button variant={variant} onClick={onConfirm}>{confirmLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## 5. 생성 체크리스트

```
[ ] 테이블은 공통 DataTable 재사용 — 도메인별 테이블 새로 만들지 않음
[ ] shadcn/ui 컴포넌트 사용 (HTML 기본 태그 직접 사용 금지)
[ ] Props interface 정의 (컴포넌트 바로 위)
[ ] named export (default export 금지)
[ ] 로딩·빈 상태·에러는 DataTable 내부에서 처리 (헤더는 항상 렌더링)
[ ] 컴포넌트에서 API 직접 호출 금지 → 도메인 훅 사용
[ ] any 타입 금지
[ ] 인라인 스타일 금지 → Tailwind 클래스
[ ] Select 등 shadcn 컴포넌트는 Controller로 연결
[ ] 한국어 레이블은 constants/labels.ts 상수 참조
```

---

## 6. 훅 함께 생성

```tsx
// src/domains/member/hooks/useMemberList.ts
export function useMemberList(params: MemberSearchParams) {
  return useQuery({
    queryKey: ['members', params],
    queryFn: () => memberApi.getList(params),
    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,
  });
}
```
