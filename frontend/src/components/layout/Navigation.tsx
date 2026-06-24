'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { logout } from '../../store/slices/authSlice';
import { ShoppingCart, User, LogOut, Menu, X, GraduationCap } from 'lucide-react';

export const Navigation: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartItems = useSelector((state: RootState) => state.cart.items);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/');
  };

  const navLinks = [
    { name: 'Shop Catalog', path: '/shop' },
    { name: 'Book Trial Counter', path: '/booking' },
    { name: 'Track Order', path: '/orders' }
  ];

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm font-sans">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Left Side: logo branding */}
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-cmsBlue text-cmsGold p-2 rounded-xl border border-cmsBlue-light">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-outfit text-lg font-bold text-cmsBlue leading-none tracking-tight">CMS STORE</h1>
            <p className="text-[10px] text-cmsGold font-extrabold uppercase mt-0.5 tracking-wider">LUCKNOW</p>
          </div>
        </Link>

        {/* Center: Desktop links */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              className={`text-sm font-bold transition ${
                pathname === link.path 
                  ? 'text-cmsBlue border-b-2 border-cmsGold pb-0.5' 
                  : 'text-gray-500 hover:text-cmsBlue'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Right Side: Account and Cart triggers */}
        <div className="hidden md:flex items-center gap-4">
          
          {/* Cart counter */}
          <Link href="/cart" className="p-2 text-gray-500 hover:text-cmsBlue relative transition">
            <ShoppingCart className="h-5.5 w-5.5" />
            {mounted && totalCartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-cmsGold text-cmsBlue font-black text-[9px] h-4.5 w-4.5 rounded-full flex items-center justify-center border-2 border-white">
                {totalCartCount}
              </span>
            )}
          </Link>

          <div className="h-6 w-px bg-gray-200"></div>

          {/* Login / Profile status */}
          {mounted && isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link 
                href="/profile" 
                className="flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-cmsBlue transition"
              >
                <div className="h-7 w-7 bg-cmsBlue text-cmsGold font-bold font-outfit rounded-full flex items-center justify-center text-xs">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                title="Sign Out"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/profile"
              className="flex items-center gap-1 px-4 py-2 bg-cmsBlue text-white hover:bg-cmsBlue-hover text-xs font-bold rounded-xl transition shadow"
            >
              <User className="h-4 w-4" /> Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="md:hidden flex items-center gap-4">
          <Link href="/cart" className="p-2 text-gray-500 relative">
            <ShoppingCart className="h-5.5 w-5.5" />
            {mounted && totalCartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-cmsGold text-cmsBlue font-bold text-[9px] h-4.5 w-4.5 rounded-full flex items-center justify-center border-2 border-white">
                {totalCartCount}
              </span>
            )}
          </Link>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-1 text-gray-600">
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer list */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white py-4 px-6 space-y-3 font-semibold text-sm">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-600 hover:text-cmsBlue transition"
            >
              {link.name}
            </Link>
          ))}
          <div className="border-t border-gray-100 pt-3">
            {mounted && isAuthenticated && user ? (
              <div className="space-y-3">
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-gray-700 hover:text-cmsBlue font-bold"
                >
                  My Profile ({user.name})
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left text-red-500 font-bold"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-cmsBlue font-bold"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
export default Navigation;
