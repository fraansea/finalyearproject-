import { ResumePreviewProvider } from '@/components/common/resume_previewer_context';
import { StatusCacheProvider } from '@/lib/context/status-cache';
import { LanguageProvider } from '@/lib/context/language-context';
import { ErrorBoundary } from '@/components/common/error-boundary';
import { AuthGate } from '@/components/common/auth-gate';

export default function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <StatusCacheProvider>
      <LanguageProvider>
        <ResumePreviewProvider>
          <ErrorBoundary>
            <AuthGate>
              <main className="min-h-screen flex flex-col">{children}</main>
            </AuthGate>
          </ErrorBoundary>
        </ResumePreviewProvider>
      </LanguageProvider>
    </StatusCacheProvider>
  );
}
