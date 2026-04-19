# API 통신 규칙

> 로드 조건: API 호출, React Query 훅, fetchClient 관련 작업 시

---

## 기본 구조

```
fetchClient (src/lib/fetchClient.ts)
  → 토큰 주입, 401 재발급, 에러 파싱, baseURL 처리
  → Axios 없이 native fetch 래핑

React Query (TanStack Query)
  → 캐싱, 상태 관리, deduplication, background refetch
  → queryFn 내부에서 fetchClient 호출

도메인 API 함수 (domains/{domain}/api/{domain}Api.ts)
  → fetchClient를 감싸는 도메인별 함수 모음
  → React Query queryFn에서 사용
```

Axios 사용 금지 — native fetch + fetchClient 래퍼로 대체

---

## fetchClient 구현 (src/lib/fetchClient.ts)

```typescript
const BASE_URL = import.meta.env.VITE_API_URL;

let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return null;

  const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) return null;

  const data = await res.json();
  const newToken = data.data?.accessToken;
  if (newToken) localStorage.setItem('accessToken', newToken);
  return newToken;
}

export async function fetchClient<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const token = localStorage.getItem('accessToken');

  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  // 401 → Refresh Token으로 재발급 후 재시도
  if (res.status === 401) {
    if (isRefreshing) {
      // 이미 갱신 중이면 대기열에 추가 (동시 401 방지)
      return new Promise((resolve) => {
        refreshQueue.push((newToken) => {
          resolve(fetchClient(url, options));
        });
      });
    }

    isRefreshing = true;
    const newToken = await refreshAccessToken();
    isRefreshing = false;

    if (newToken) {
      refreshQueue.forEach((cb) => cb(newToken));
      refreshQueue = [];
      return fetchClient(url, options);  // 재시도
    }

    // refresh 실패 → 로그인으로
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
    throw new Error('인증이 만료되었습니다.');
  }

  const data = await res.json();

  if (!res.ok) {
    // 백엔드 에러 메시지 추출
    // { success: false, data: null, message: "오류 메시지" }
    throw new Error(data.message ?? '서버 오류가 발생했습니다.');
  }

  return data.data as T;
}

// GET / POST / PUT / DELETE 편의 함수
export const http = {
  get: <T>(url: string) =>
    fetchClient<T>(url, { method: 'GET' }),

  post: <T>(url: string, body: unknown) =>
    fetchClient<T>(url, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: <T>(url: string, body: unknown) =>
    fetchClient<T>(url, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  delete: <T>(url: string) =>
    fetchClient<T>(url, { method: 'DELETE' }),

  upload: <T>(url: string, formData: FormData) =>
    fetchClient<T>(url, {
      method: 'POST',
      body: formData,
      headers: {},  // Content-Type 제거 → fetch가 multipart 자동 설정
    }),
};
```

---

## 도메인별 API 함수 (domains/{domain}/api/)

```typescript
// domains/member/api/memberApi.ts
import { http } from '@/lib/fetchClient';
import type {
  MemberDetailResponse,
  MemberListResponse,
  MemberCreateRequest,
  MemberUpdateRequest,
  CsvUploadResultResponse,
} from '../types/MemberTypes';
import type { PageResponse } from '@/types/api';

export const memberApi = {

  getList: (params: {
    keyword?: string;
    status?: string;
    page?: number;
    size?: number;
  }) => {
    const query = new URLSearchParams(
      Object.entries(params)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, String(v)])
    ).toString();
    return http.get<PageResponse<MemberListResponse>>(
      `/api/members${query ? `?${query}` : ''}`
    );
  },

  getDetail: (publicId: string) =>
    http.get<MemberDetailResponse>(`/api/members/${publicId}`),

  create: (req: MemberCreateRequest) =>
    http.post<MemberDetailResponse>('/api/members', req),

  update: (publicId: string, req: MemberUpdateRequest) =>
    http.put<MemberDetailResponse>(`/api/members/${publicId}`, req),

  withdraw: (publicId: string) =>
    http.delete<void>(`/api/members/${publicId}`),

  uploadCsv: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return http.upload<CsvUploadResultResponse>('/api/members/upload', formData);
  },
};
```

---

## React Query 훅 패턴

### Query Key 규칙

```typescript
['members']                  // 목록 무효화 단위
['members', params]          // 목록 (필터 포함)
['members', publicId]        // 단건
['dues', { year, month }]
['orders']
['orders', publicId]
['clubs', 'me']
```

### useQuery — 조회

```typescript
// domains/member/hooks/useMemberList.ts
export function useMemberList(params: MemberSearchParams) {
  return useQuery({
    queryKey: ['members', params],
    queryFn: () => memberApi.getList(params),
    staleTime: 1000 * 60,         // 1분간 fresh 유지 → 재요청 없음
    placeholderData: keepPreviousData,  // 페이지 전환 시 깜빡임 방지
  });
}

export function useMemberDetail(publicId: string) {
  return useQuery({
    queryKey: ['members', publicId],
    queryFn: () => memberApi.getDetail(publicId),
    enabled: !!publicId,
  });
}
```

### useMutation — 변경

```typescript
export function useCreateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: memberApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
```

---

## 에러 처리

```typescript
// fetchClient가 throw한 Error를 useMutation onError에서 처리
onError: (error: Error) => {
  toast.error(error.message);  // 백엔드 message 그대로 표시
}

// useQuery는 React Query ErrorBoundary 또는 isError로 처리
const { data, isError, error } = useMemberList(params);
if (isError) return <ErrorMessage message={(error as Error).message} />;
```

---

## React Query 성능 이점

```
캐싱          동일 queryKey → 서버 재호출 없이 캐시 반환
staleTime     지정 시간 내 재요청 시 fetch 자체를 안 함
deduplication 동시에 같은 쿼리 여러 컴포넌트 요청 → fetch는 1번만
background refetch  포커스 복귀 시 자동 갱신 (사용자는 캐시 즉시 봄)
keepPreviousData    페이지 전환 시 이전 데이터 유지 → 깜빡임 없음
```

---

## 금지 사항

```typescript
// ❌ Axios 사용
import axios from 'axios';

// ❌ 컴포넌트에서 직접 fetch 호출
const res = await fetch('/api/members');

// ❌ useEffect로 데이터 패칭 (React Query 사용)
useEffect(() => {
  memberApi.getList({}).then(setMembers);
}, []);

// ❌ fetchClient 없이 raw fetch
const res = await fetch(`${BASE_URL}/api/members`, {
  headers: { Authorization: `Bearer ${token}` }  // 중복 작업
});
```
