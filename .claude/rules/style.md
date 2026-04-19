# 스타일 규칙 (Tailwind CSS + shadcn/ui)

> 로드 조건: 컴포넌트 UI 작업 시

---

## 기본 원칙

```
Tailwind CSS 유틸리티 클래스 우선 사용
shadcn/ui 컴포넌트를 기반으로 확장
인라인 스타일(style={{}}) 금지
CSS 파일 직접 작성 최소화
```

---

## shadcn/ui 사용 규칙

```typescript
// ✅ shadcn/ui 컴포넌트 우선 사용
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';   // toast 알림

// ❌ components/ui/ 파일 직접 수정 금지 (shadcn 원본)
// → 커스텀이 필요하면 components/shared/에 래퍼 컴포넌트 생성
```

---

## Tailwind 클래스 규칙

### 레이아웃

```tsx
// 페이지 기본 레이아웃
<div className="p-6 space-y-6">

// 카드형 섹션
<div className="rounded-lg border bg-card p-6">

// 플렉스 정렬
<div className="flex items-center justify-between">
<div className="flex items-center gap-2">

// 그리드
<div className="grid grid-cols-2 gap-4">
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
```

### 반응형 규칙

```
모바일 우선 (sm: 640px, md: 768px, lg: 1024px)
테이블은 모바일에서 가로 스크롤: overflow-x-auto
```

### 상태별 색상 (Crewly 컨벤션)

```typescript
// 회원 상태 배지
const statusVariant = {
  ACTIVE:         'default',    // 기본 (파란색 계열)
  PENDING_INVITE: 'secondary',  // 회색
  DORMANT:        'outline',    // 테두리만
  WITHDRAWN:      'destructive', // 빨간색
} as const;

// 회비 상태 배지
const duesStatusVariant = {
  PAID:    'default',       // 파란색
  PARTIAL: 'secondary',     // 회색
  UNPAID:  'destructive',   // 빨간색
} as const;

// 사용 예
<Badge variant={statusVariant[member.status]}>
  {statusLabel[member.status]}
</Badge>
```

### 한국어 레이블 상수

```typescript
// src/constants/labels.ts
export const MemberStatusLabel = {
  ACTIVE:         '활성',
  PENDING_INVITE: '초대 대기',
  DORMANT:        '휴면',
  WITHDRAWN:      '탈퇴',
} as const;

export const GenderLabel = {
  MALE:   '남성',
  FEMALE: '여성',
} as const;

export const BadmintonLevelLabel = {
  BEGINNER:     '입문',
  INTERMEDIATE: '중급',
  ADVANCED:     '고급',
  EXPERT:       '전문가',
} as const;

export const DuesStatusLabel = {
  PAID:    '완납',
  PARTIAL: '부분납부',
  UNPAID:  '미납',
} as const;
```

---

## 공통 컴포넌트 패턴

### 로딩 상태

```tsx
// React Query isPending 활용
if (isPending) return <div className="flex justify-center p-8"><Spinner /></div>;
```

### 빈 상태

```tsx
if (!data || data.length === 0) {
  return (
    <div className="text-center text-muted-foreground py-12">
      등록된 회원이 없습니다.
    </div>
  );
}
```

### 확인 다이얼로그

```tsx
// components/shared/ConfirmDialog.tsx 재사용
<ConfirmDialog
  open={open}
  title="회원 탈퇴 처리"
  description="탈퇴 처리 시 개인정보가 즉시 삭제됩니다. 계속하시겠습니까?"
  onConfirm={handleWithdraw}
  onCancel={() => setOpen(false)}
  confirmLabel="탈퇴 처리"
  variant="destructive"
/>
```

---

## 금지 사항

```tsx
// ❌ 인라인 스타일
<div style={{ color: 'red', marginTop: 16 }}>

// ❌ 임의의 색상값 (Tailwind 팔레트 벗어남)
<div className="text-[#FF0000]">

// ❌ components/ui/ 직접 수정
// → components/shared/에 래퍼 생성

// ❌ CSS 파일에 스타일 직접 작성 (불가피한 경우 제외)
```
