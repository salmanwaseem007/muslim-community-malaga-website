import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Menu, X, Languages } from 'lucide-react';
import { Button } from './ui/button';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useGetCallerUserRole } from '../hooks/useQueries';
import { UserRole } from '../backend';
import { toast } from 'sonner';
import { useLanguage } from '../contexts/LanguageContext';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userRole } = useGetCallerUserRole();
  const { language, toggleLanguage, t } = useLanguage();

  const isAuthenticated = !!identity;
  const isAdmin = isAuthenticated && userRole === UserRole.admin;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    setMobileMenuOpen(false);
    toast.success(t('toast.loggedOut'));
  };

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/faqs', label: t('nav.faqs') },
    { to: '/contact', label: t('nav.contact') },
    { to: '/news-updates', label: t('nav.news') },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-[oklch(0.25_0.05_240)] shadow-md">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img
            src="/assets/generated/mcm-logo-transparent.dim_200x200.png"
            alt="Muslim Community Malaga Logo"
            className="h-10 w-10"
          />
          <span className="text-lg font-bold text-white">Muslim Community Malaga</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-medium text-white transition-colors hover:text-gray-300"
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              className="text-sm font-medium text-white transition-colors hover:text-gray-300"
            >
              {t('nav.adminDashboard')}
            </Link>
          )}
          <Button
            onClick={toggleLanguage}
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/10 hover:text-white"
            title={`Switch to ${language === 'en' ? 'Spanish' : 'English'}`}
          >
            <Languages className="mr-2 h-4 w-4" />
            {language.toUpperCase()}
          </Button>
          {isAuthenticated && (
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="border-white bg-transparent text-white hover:bg-white/10"
            >
              {t('nav.logout')}
            </Button>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-white md:hidden"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[oklch(0.25_0.05_240)] md:hidden">
          <nav className="container flex flex-col gap-4 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-white transition-colors hover:text-gray-300"
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-white transition-colors hover:text-gray-300"
              >
                {t('nav.adminDashboard')}
              </Link>
            )}
            <Button
              onClick={() => {
                toggleLanguage();
                setMobileMenuOpen(false);
              }}
              variant="ghost"
              size="sm"
              className="w-full justify-start text-white hover:bg-white/10 hover:text-white"
            >
              <Languages className="mr-2 h-4 w-4" />
              {language.toUpperCase()} - Switch to {language === 'en' ? 'Español' : 'English'}
            </Button>
            {isAuthenticated && (
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="w-full border-white bg-transparent text-white hover:bg-white/10"
              >
                {t('nav.logout')}
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
