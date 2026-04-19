# 재사용성 규칙 (프론트엔드 최우선 원칙)

> 로드 조건: 컴포넌트·훅·유틸 생성·수정 시 반드시 먼저 확인

---

## 핵심 원칙: 만들기 전에 찾아라

프론트엔드는 백엔드와 달리 **재사용성이 품질의 핵심**이다.
새로운 컴포넌트를 만들기 전에 반드시 아래 순서로 확인한다.

```
1. src/components/shared/ 에 비슷한 컴포넌트가 있는가?
2. src/components/ui/ (shadcn/ui)에 해결되는 컴포넌트가 있는가?
3. 기존 컴포넌트에 props를 추가해서 확장 가능한가?
4. 그래도 새로 만들어야 한다면 → 재사용 가능한 형태로 설계
```

---

## 공통 추출 기준 (Rule of Three 변형)

```
1번 사용  → 해당 도메인에 인라인으로 작성
2번 사용  → 해당 도메인 폴더 내부에서 추출
3번 사용  → src/components/shared/ 로 승격
```

단, 아래는 처음부터 공통 컴포넌트로 작성한다:
- 데이터 테이블 (DataTable)
- 상태 배지 (StatusBadge)
- 페이지 헤더 (PageHeader)
- 확인 다이얼로그 (ConfirmDialog)
- 로딩 스피너 / 스켈레톤
- 빈 상태 표시 (EmptyState)
- 에러 표시 (ErrorMessage)

---

## 컴포넌트 합성 패턴

도메인별로 비슷한 화면 구조가 반복된다.
아래 합성 패턴을 먼저 고려한다.

### 목록 페이지 패턴

```tsx
<PageHeader title="..." action={<Button>등록</Button>} />
<Filter ... />              // 공통 Filter 컴포넌트
<DataTable ... />           // 공통 DataTable
<Pagination ... />          // 공통 Pagination
```

Member, Dues, Order 목록 페이지 모두 이 패턴을 따른다.

### 상세 페이지 패턴

```tsx
<PageHeader title="..." action={<EditButton />} />
<Card>
  <CardHeader>...</CardHeader>
  <CardContent>
    <DetailField label="..." value={...} />   // 공통 DetailField
  </CardContent>
</Card>
```

### 폼 페이지 패턴

```tsx
<PageHeader title="..." />
<Card>
  <CardContent>
    <Form onSubmit={...}>
      <FormField label="..." error={errors.xxx}>
        <Input {...register(...)} />
      </FormField>
    </Form>
  </CardContent>
</Card>
```

---

## Props 확장 우선 원칙

기존 컴포넌트가 있다면 **props 추가로 확장**하고 새 컴포넌트를 만들지 않는다.

```tsx
// ❌ 비슷한 컴포넌트 2개 만들기
<MemberStatusBadge status={...} />
<DuesStatusBadge status={...} />
<OrderStatusBadge status={...} />

// ✅ 공통 StatusBadge + variant map 주입
<StatusBadge
  status={member.status}
  variantMap={memberStatusVariant}
  labelMap={MemberStatusLabel}
/>
```

### 공통 StatusBadge 설계

```tsx
// src/components/shared/StatusBadge.tsx
import { Badge } from '@/components/ui/badge';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive';

interface StatusBadgeProps<T extends string> {
  status: T;
  variantMap: Record<T, BadgeVariant>;
  labelMap: Record<T, string>;
}

export function StatusBadge<T extends string>({
  status, variantMap, labelMap,
}: StatusBadgeProps<T>) {
  return <Badge variant={variantMap[status]}>{labelMap[status]}</Badge>;
}

// 도메인에서 사용
const memberVariant: Record<MemberStatus, BadgeVariant> = {
  ACTIVE: 'default', PENDING_INVITE: 'secondary',
  DORMANT: 'outline', WITHDRAWN: 'destructive',
};

<StatusBadge
  status={member.status}
  variantMap={memberVariant}
  labelMap={MemberStatusLabel}
/>
```

---

## 전역 공통 훅

도메인 무관하게 쓰이는 훅은 `src/hooks/` 에 둔다.

```typescript
// src/hooks/useAuth.ts
export function useAuth() {
  // 현재 로그인 사용자·역할 반환
  return { user, role, isAdmin, logout };
}

// src/hooks/useClubId.ts
export function useClubId() {
  // 현재 사용자의 clubId 반환 (API 호출 시 공통으로 사용)
  return useAuth().user?.clubPublicId;
}

// src/hooks/useConfirm.ts
export function useConfirm() {
  // 확인 다이얼로그를 훅으로 호출
  const [state, setState] = useState(...);
  const confirm = (options) => new Promise(resolve => ...);
  return { confirm, ConfirmDialog: <Dialog ... /> };
}

// src/hooks/useDebouncedValue.ts
export function useDebouncedValue<T>(value: T, delay = 300): T {
  // 검색 입력 디바운싱 등에 사용
}
```

사용 예:
```tsx
// 검색어 디바운싱
const [keyword, setKeyword] = useState('');
const debouncedKeyword = useDebouncedValue(keyword, 300);
const { data } = useMemberList({ keyword: debouncedKeyword });
```

---

## 공통 유틸 함수

반복되는 포맷팅·변환은 `src/utils/` 에 모은다.

```typescript
// src/utils/format.ts
export function formatDate(date: string | null): string {
  if (!date) return '-';
  return format(new Date(date), 'yyyy-MM-dd');
}

export function formatPhone(phone: string | null): string {
  if (!phone) return '-';
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount) + '원';
}
```

컴포넌트 안에서 포맷팅 로직을 인라인으로 작성하지 않는다.

---

## 필수 공통 컴포넌트 카탈로그

아래 컴포넌트는 반드시 `src/components/shared/`에 존재한다.
새 작업 시작 전 해당 컴포넌트 유무를 먼저 확인한다.

```
DataTable        테이블 + 로딩/에러/빈 상태 통합 (TanStack Table 기반)
StatusBadge      상태 배지 (variantMap 주입형)
PageHeader       페이지 제목·설명·액션 버튼
ConfirmDialog    확인/취소 다이얼로그
FormField        Label + Input + 에러 메시지 묶음
DetailField      상세 페이지의 "항목: 값" 형태
EmptyState       빈 상태 표시 (아이콘 + 메시지)
ErrorMessage     에러 메시지 표시
LoadingSpinner   로딩 스피너 (인라인 용도)
Pagination       페이지네이션 컨트롤
SearchInput      검색 입력창 (디바운싱 내장)
```

---

## 체크리스트 (새 컴포넌트 생성 전)

```
[ ] src/components/shared/ 에 유사한 컴포넌트가 있는지 확인했는가?
[ ] src/components/ui/ 에 해결되는 컴포넌트가 있는지 확인했는가?
[ ] 기존 컴포넌트에 props 추가로 해결 가능한가?
[ ] 이 컴포넌트가 2번 이상 사용될 예정인가? → shared/로 작성
[ ] 포맷팅 로직이 있다면 utils/로 분리 가능한가?
[ ] 상태 관리 로직이 있다면 hooks/로 분리 가능한가?
```

---

## 금지 사항

```typescript
// ❌ 도메인마다 거의 같은 컴포넌트 중복 생성
MemberStatusBadge.tsx
DuesStatusBadge.tsx
OrderStatusBadge.tsx

// ❌ 포맷팅 로직 인라인
<TableCell>
  {new Intl.NumberFormat('ko-KR').format(amount)}원
</TableCell>
// → utils/format.ts의 formatCurrency 사용

// ❌ 목록/상세/폼 페이지마다 PageHeader 다르게 구현
// → 공통 PageHeader 재사용

// ❌ 같은 로직을 여러 컴포넌트에서 useState로 반복
const [confirmOpen, setConfirmOpen] = useState(false);
// → useConfirm 훅으로 통합
```
