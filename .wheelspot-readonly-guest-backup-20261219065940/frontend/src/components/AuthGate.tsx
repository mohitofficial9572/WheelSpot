'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const publicPaths = new Set(['/login', '/register']);

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (publicPaths.has(pathname)) {
      setAllowed(true);
      return;
    }
    const savedToken = localStorage.getItem('wheelspot_token');
    if (!savedToken) {
      setAllowed(false);
      router.replace('/register');
      return;
    }
    setAllowed(true);
  }, [pathname, router]);

  if (!allowed && !publicPaths.has(pathname)) {
    return <main className="container section"><div className="card" role="status">Account required. Redirecting you to registration…</div></main>;
  }
  return <>{children}</>;
}
