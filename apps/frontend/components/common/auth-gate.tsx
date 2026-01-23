'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const AUTH_ROLE_KEY = 'auth_role';
const ROLE_MATCHER = 'matcher';
const ROLE_SCREENER = 'screener';

type AuthRole = typeof ROLE_MATCHER | typeof ROLE_SCREENER;

function getStoredRole(): AuthRole | null {
  if (typeof window === 'undefined') return null;
  const role = window.localStorage.getItem(AUTH_ROLE_KEY);
  return role === ROLE_MATCHER || role === ROLE_SCREENER ? role : null;
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const role = getStoredRole();
    if (!role) {
      router.replace('/login');
      return;
    }

    const isScreenerRoute = pathname.startsWith('/screener');
    if (role === ROLE_SCREENER && !isScreenerRoute) {
      router.replace('/screener');
      return;
    }

    if (role === ROLE_MATCHER && isScreenerRoute) {
      router.replace('/dashboard');
      return;
    }

    setIsReady(true);
  }, [pathname, router]);

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0F0E8]">
        <p className="font-mono text-xs uppercase tracking-wide text-blue-700">Checking access...</p>
      </div>
    );
  }

  return <>{children}</>;
}
