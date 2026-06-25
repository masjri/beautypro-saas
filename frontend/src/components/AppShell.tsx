'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/store';
import { Sidebar } from '@/components/Sidebar';

const publicPaths = ['/login', '/register', '/book/', '/portfolio/'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, loadUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => { loadUser(); }, []);

  const isPublic = publicPaths.some(p => pathname.startsWith(p));

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600" />
      </div>
    );
  }

  if (!user && !isPublic) {
    router.push('/login');
    return null;
  }

  if (isPublic || !user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <main className="ml-64 p-6 transition-all duration-300">
        {children}
      </main>
    </div>
  );
}
