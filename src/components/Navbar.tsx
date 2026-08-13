import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { Shield, User, LogOut, Crown, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  onAuthClick: () => void;
  onDashboardClick: () => void;
  onAdminClick: () => void;
}

export default function Navbar({ onAuthClick, onDashboardClick, onAdminClick }: NavbarProps) {
  const { currentUser, logout } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [mobileOpen]);

  return (
    <>
      {/* Fluid Island Navbar */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
        className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[90%] md:w-max"
      >
        <div className="bg-white/5 p-1.5 rounded-full border border-white/10 shadow-lg backdrop-blur-md">
          <div className="bg-black/60 rounded-[calc(9999px-0.375rem)] shadow-inner-glow px-4 md:px-6 h-14 flex items-center justify-between gap-8 md:gap-16">
            
            <div className="flex items-center gap-3">
              <Shield strokeWidth={1.25} className="w-5 h-5 text-gold" />
              <span className="text-sm font-medium tracking-[0.2em] uppercase">
                <span className="text-white">Clavis</span>
              </span>
            </div>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-6">
              {currentUser ? (
                <>
                  {currentUser.isPremium && (
                    <div className="flex items-center gap-2 text-gold text-xs uppercase tracking-widest">
                      <Crown strokeWidth={1.25} className="w-3.5 h-3.5" />
                      <span>Pro</span>
                    </div>
                  )}
                  <button
                    onClick={onDashboardClick}
                    className="group flex items-center gap-2 text-xs uppercase tracking-widest text-white/60 hover:text-white transition-colors"
                  >
                    <LayoutDashboard strokeWidth={1.25} className="w-3.5 h-3.5" />
                    <span className="group-hover:translate-x-0.5 transition-transform">Dashboard</span>
                  </button>
                  {currentUser.isAdmin && (
                    <button
                      onClick={onAdminClick}
                      className="group flex items-center gap-2 text-xs uppercase tracking-widest text-gold/60 hover:text-gold transition-colors"
                    >
                      <Shield strokeWidth={1.25} className="w-3.5 h-3.5" />
                      <span className="group-hover:translate-x-0.5 transition-transform">Admin</span>
                    </button>
                  )}
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/60">
                    <User strokeWidth={1.25} className="w-3.5 h-3.5" />
                    <span>{currentUser.name}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1 text-white/40 hover:text-red-400 transition-colors"
                  >
                    <LogOut strokeWidth={1.25} className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={onAuthClick}
                  className="group relative px-6 py-2 rounded-full bg-white text-black text-xs uppercase tracking-widest font-medium overflow-hidden"
                >
                  <span className="relative z-10">Sign In</span>
                  <div className="absolute inset-0 bg-gold opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </button>
              )}
            </div>

            {/* Mobile Hamburger (Morphing) */}
            <button
              className="md:hidden relative w-6 h-6 flex flex-col justify-center items-center"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <span className={`block w-5 h-[1.5px] bg-white transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${mobileOpen ? 'rotate-45 translate-y-[1.5px]' : '-translate-y-1'}`} />
              <span className={`block w-5 h-[1.5px] bg-white transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] absolute ${mobileOpen ? '-rotate-45' : 'translate-y-1'}`} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Full-Screen Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 glass-ethereal flex flex-col justify-center items-center px-6"
          >
            <div className="flex flex-col items-center gap-8 text-center w-full max-w-sm">
              {currentUser ? (
                <>
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="text-sm tracking-widest uppercase text-white/50">{currentUser.name}</motion.div>
                  <motion.button initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} onClick={() => { setMobileOpen(false); onDashboardClick(); }} className="text-2xl font-light tracking-wide text-white">Dashboard</motion.button>
                  {currentUser.isAdmin && (
                    <motion.button initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} onClick={() => { setMobileOpen(false); onAdminClick(); }} className="text-2xl font-light tracking-wide text-gold">Admin Panel</motion.button>
                  )}
                  <motion.button initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} onClick={() => { setMobileOpen(false); logout(); }} className="text-lg font-light tracking-wide text-red-400 mt-8">Logout</motion.button>
                </>
              ) : (
                <motion.button initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} onClick={() => { setMobileOpen(false); onAuthClick(); }} className="text-3xl font-light tracking-wide text-white">Sign In</motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
