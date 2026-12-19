'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [promptOpen, setPromptOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const isAuthPage = ['/login', '/register'].includes(pathname);
    const findControl = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      return target.closest('a, button, input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])');
    };

    const isAuthLink = (control: Element) => {
      const link = control.closest('a');
      const href = link?.getAttribute('href');
      if (!href) return false;
      try {
        const url = new URL(href, window.location.href);
        return url.origin === window.location.origin && ['/login', '/register'].includes(url.pathname);
      } catch { return false; }
    };

    const handleClick = (event: MouseEvent) => {
      if (isAuthPage) return;
      const control = findControl(event.target);
      if (!control || isAuthLink(control) || localStorage.getItem('wheelspot_token')) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      setPromptOpen(true);
    };

    const handleSubmit = (event: Event) => {
      if (isAuthPage) return;
      if (localStorage.getItem('wheelspot_token')) return;
      event.preventDefault();
      event.stopPropagation();
      setPromptOpen(true);
    };

    const handleFocus = (event: FocusEvent) => {
      if (isAuthPage) return;
      const control = findControl(event.target);
      if (!control || isAuthLink(control) || localStorage.getItem('wheelspot_token')) return;
      if (control.matches('input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])')) {
        setPromptOpen(true);
        (control as HTMLElement).blur?.();
      }
    };

    document.addEventListener('click', handleClick, true);
    document.addEventListener('submit', handleSubmit, true);
    document.addEventListener('focusin', handleFocus, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('submit', handleSubmit, true);
      document.removeEventListener('focusin', handleFocus, true);
    };
  }, [pathname]);

  return <>
    {children}
    {promptOpen && !((typeof window !== 'undefined') && localStorage.getItem('wheelspot_token')) && <div role="presentation" onClick={event => { if (event.target === event.currentTarget) setPromptOpen(false); }} style={{ position: 'fixed', inset: 0, zIndex: 3000, display: 'grid', placeItems: 'center', padding: 20, background: 'rgba(8, 20, 15, 0.48)', backdropFilter: 'blur(4px)' }}>
      <section role="dialog" aria-modal="true" aria-labelledby="account-required-title" className="card" style={{ width: 'min(440px, 100%)', padding: 28, boxShadow: '0 24px 80px rgba(0,0,0,.24)' }}>
        <div className="eyebrow">WheelSpot account</div>
        <h2 id="account-required-title">Sign in to use this feature</h2>
        <p className="muted">You can browse this page without an account. To search, open options, or submit information, please sign in or create an account first.</p>
        <div className="hero-actions" style={{ flexWrap: 'wrap' }}>
          <Link className="btn" href="/login" onClick={() => setPromptOpen(false)}>Login</Link>
          <Link className="btn secondary" href="/register" onClick={() => setPromptOpen(false)}>Create account</Link>
        </div>
      </section>
    </div>}
  </>;
}
