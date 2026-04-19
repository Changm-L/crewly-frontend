# 컴포넌트 규칙

> 로드 조건: 컴포넌트·페이지·훅 생성·수정 시

---

## 최우선 원칙: 재사용성

새 컴포넌트를 만들기 **전**에 반드시 아래 순서로 확인한다.
상세 규칙은 @.claude/rules/reusability.md 참조.

```
1. src/components/shared/ 에 비슷한 컴포넌트가 있는가?
   → 있으면 그대로 사용 또는 props 추가로 확장

2. src/components/ui/ (shadcn/ui)에 해결되는 컴포넌트가 있는가?
   → Badge, Card, Dialog 등 우선 활용

3. 기존 컴포넌트에 props를 추가해서 확장 가능한가?
   → 비슷한 컴포넌트를 새로 만들지 않는다

4. 2번 이상 사용될 컴포넌트인가?
   → shared/ 에 작성
```

이 체크를 건너뛰면 MemberStatusBadge / DuesStatusBadge / OrderStatusBadge처럼
거의 같은 컴포넌트가 도메인마다 중복 생성된다.

---

## 공통 컴포넌트 카탈로그 (필수 확인)

아래는 `src/components/shared/`에 반드시 존재하는 공통 컴포넌트다.
새 작업 시작 전 이 목록을 먼저 확인한다.

```
DataTable        테이블 + 로딩/에러/빈 상태 통합 (TanStack Table 기반)
StatusBadge      상태 배지 (variantMap 주입형)
PageHeader       페이지 제목·설명·액션 버튼
ConfirmDialog    확인/취소 다이얼로그
FormField        Label + Input + 에러 메시지 묶음
DetailField      상세 페이지의 "항목: 값" 형태
EmptyState       빈 상태 표시
ErrorMessage     에러 메시지 표시
Pagination       페이지네이션 컨트롤
SearchInput      검색 입력창 (디바운싱 내장)
```

---

## 컴포넌트 계층 구조

```
pages/          라우트 단위. 도메인 컴포넌트 조립만. 비즈니스 로직 금지.
domains/        도메인별 컴포넌트·훅·API·타입 모음.
components/ui/      shadcn/ui 원본 컴포넌트 (직접 수정 금지)
components/shared/  프로젝트 전반에 쓰이는 공통 컴포넌트
```

---

## 파일 구조 규칙

```typescript
// 컴포넌트 파일 구조 순서
// 1. imports
// 2. Props interface
// 3. 컴포넌트 함수
// 4. export

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useMemberList } from '../hooks/useMemberList';
import type { MemberListResponse } from '../types/MemberTypes';

interface MemberCardProps {
  member: MemberListResponse;
  onWithdraw: (publicId: string) => void;
}

export function MemberCard({ member, onWithdraw }: MemberCardProps) {
  return (
    <div>...</div>
  );
}
```

---

## 컴포넌트 작성 규칙

### Props
```typescript
// ✅ interface로 정의 (컴포넌트 바로 위)
interface MemberCardProps {
  member: MemberListResponse;
  onWithdraw: (publicId: string) => void;
  className?: string;
}

// ❌ type alias 사용 금지 (Props는 interface로 통일)
type MemberCardProps = { ... }

// ❌ any 사용 금지
interface Props {
  data: any;  // 금지
}
```

### 컴포넌트 함수
```typescript
// ✅ named export + function 선언식
export function MemberCard({ member, onWithdraw }: MemberCardProps) { }

// ❌ default export (named export 사용)
export default function MemberCard() { }

// ❌ const 화살표 함수 (function 선언식 사용)
export const MemberCard = () => { }
```

---

## 페이지 컴포넌트 규칙 (pages/)

```typescript
// pages/MemberListPage.tsx
// 역할: 라우트 단위 조립만. 로직 없음.

export function MemberListPage() {
  return (
    <div className="p-6">
      <PageHeader title="회원 관리" />
      <MemberListFilter />    // 도메인 컴포넌트
      <MemberTable />         // 도메인 컴포넌트
    </div>
  );
}

// ❌ 페이지에서 직접 API 호출
export function MemberListPage() {
  const { data } = useQuery(...);  // 금지 — 도메인 훅으로 분리
}
```

---

## 훅 작성 규칙 (hooks/)

비즈니스 로직은 커스텀 훅으로 분리한다.

```typescript
// domains/member/hooks/useMemberList.ts
export function useMemberList(params: MemberSearchParams) {
  return useQuery({
    queryKey: ['members', params],
    queryFn: () => memberApi.getList(params),
  });
}

// domains/member/hooks/useMemberWithdraw.ts
export function useMemberWithdraw() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (publicId: string) => memberApi.withdraw(publicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}
```

---

## 타입 정의 규칙 (types/)

```typescript
// domains/member/types/MemberTypes.ts

// 백엔드 Response DTO와 1:1 매핑
export interface MemberDetailResponse {
  publicId: string;       // UUID
  name: string;
  phone: string | null;   // 목록에서는 null
  gender: 'MALE' | 'FEMALE' | null;
  badmintonLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' | null;
  status: 'PENDING_INVITE' | 'ACTIVE' | 'DORMANT' | 'WITHDRAWN';
  uniformTopSize: string | null;
  uniformBottomSize: string | null;
  shoeSize: string | null;
  joinedAt: string | null;   // ISO date string
  withdrawnAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MemberListResponse {
  publicId: string;
  name: string;
  gender: 'MALE' | 'FEMALE' | null;
  badmintonLevel: string | null;
  status: MemberStatus;
  joinedAt: string | null;
}

// 공통 상수 타입
export type MemberStatus = 'PENDING_INVITE' | 'ACTIVE' | 'DORMANT' | 'WITHDRAWN';
export type Gender = 'MALE' | 'FEMALE';
export type BadmintonLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

// Request 타입
export interface MemberCreateRequest {
  name: string;
  phone?: string;
  gender?: Gender;
  level?: BadmintonLevel;
  uniformTopSize?: string;
  uniformBottomSize?: string;
  shoeSize?: string;
  joinedAt?: string;
}
```

---

## 금지 사항

```typescript
// ❌ any 타입
const data: any = response.data;

// ❌ 인라인 스타일
<div style={{ color: 'red' }}>

// ❌ 페이지에서 비즈니스 로직
export function MemberListPage() {
  const [members, setMembers] = useState([]);
  useEffect(() => { fetchMembers().then(setMembers) }, []);
}

// ❌ 컴포넌트에서 axios 직접 호출
const res = await axios.get('/api/members');

// ❌ id(숫자) 사용
router.push(`/members/${member.id}`);   // 금지
router.push(`/members/${member.publicId}`);  // ✅

// ❌ 도메인마다 거의 같은 컴포넌트 중복 생성
MemberStatusBadge.tsx
DuesStatusBadge.tsx
OrderStatusBadge.tsx
// → 공통 StatusBadge + variantMap 주입으로 통합

// ❌ 포맷팅 로직 인라인
<TableCell>{new Intl.NumberFormat('ko-KR').format(amount)}원</TableCell>
// → utils/format.ts의 formatCurrency 사용

// ❌ 목록/상세/폼 페이지마다 PageHeader 다르게 구현
// → 공통 PageHeader 재사용

// ❌ shared/ 확인 없이 새 컴포넌트 생성
// → 작업 시작 전 src/components/shared/ 먼저 확인
```
