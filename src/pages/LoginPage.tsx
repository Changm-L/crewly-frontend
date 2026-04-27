// [공개] 로그인 페이지
import { LoginForm } from '@/domains/auth/components/LoginForm';

export function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40">
      <div className="w-full max-w-sm space-y-6 bg-background rounded-xl border p-8 shadow-sm">
        <div className="space-y-1 text-center">
          <div className="text-3xl mb-2">🏸</div>
          <h1 className="text-2xl font-semibold tracking-tight">Crewly</h1>
          <p className="text-sm text-muted-foreground">동호회 관리 서비스</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
