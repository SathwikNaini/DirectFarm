import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CartToast } from '../components/CartToast';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';

export function MainLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1A1D1A] dark:bg-[#111512] dark:text-[#F3F1EB]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartToast />
    </div>
  );
}
