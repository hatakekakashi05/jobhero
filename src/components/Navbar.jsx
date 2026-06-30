'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, LayoutDashboard, Settings, History, Menu, X, FileText, CheckCircle2, XCircle } from 'lucide-react';
import useStore from '@/store/useStore';
import { ROUTES } from '@/lib/constants';

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { naukriAuth } = useStore();

  const navLinks = [
    { name: 'Dashboard', path: ROUTES.DASHBOARD, icon: LayoutDashboard },
    { name: 'Tailor', path: ROUTES.TAILOR, icon: FileText },
    { name: 'Jobs', path: ROUTES.JOBS, icon: Briefcase },
    { name: 'History', path: ROUTES.HISTORY, icon: History },
    { name: 'Settings', path: ROUTES.SETTINGS, icon: Settings },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-secondary/80 backdrop-blur-md border-b border-glass shadow-sm py-3'
          : 'bg-transparent py-5'
      }`}
      style={{
        backgroundColor: isScrolled ? 'rgba(13, 18, 38, 0.8)' : 'transparent',
        borderBottom: isScrolled ? '1px solid rgba(255, 255, 255, 0.08)' : 'none'
      }}
    >
      <div className="container flex items-center justify-between">
        {/* Logo */}
        <Link href={ROUTES.DASHBOARD} className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-primary to-accent-tertiary flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform duration-300">
            <Briefcase size={18} className="text-white" />
          </div>
          <span className="font-heading font-bold text-xl tracking-tight text-gradient">
            JobHero
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.path;
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                href={link.path}
                className={`nav-link flex items-center gap-2 ${isActive ? 'active' : ''}`}
              >
                <Icon size={16} />
                <span>{link.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="nav-indicator"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}

          <div className="ml-4 pl-4 border-l border-glass flex items-center gap-2">
            <div className="tooltip-container">
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  naukriAuth.isLoggedIn ? 'bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-danger shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                }`}
              ></div>
              <div className="tooltip">
                Naukri: {naukriAuth.isLoggedIn ? 'Connected' : 'Disconnected'}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden text-text-secondary hover:text-text-primary p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-bg-secondary border-b border-glass p-4 md:hidden shadow-lg"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.path;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    href={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 p-3 rounded-lg ${
                      isActive ? 'bg-white/5 text-accent-primary' : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="font-medium">{link.name}</span>
                  </Link>
                );
              })}
              
              <div className="mt-4 pt-4 border-t border-glass flex items-center gap-3 px-3">
                <div
                  className={`w-3 h-3 rounded-full ${
                    naukriAuth.isLoggedIn ? 'bg-success' : 'bg-danger'
                  }`}
                ></div>
                <span className="text-sm text-text-secondary">
                  Naukri Status: {naukriAuth.isLoggedIn ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
