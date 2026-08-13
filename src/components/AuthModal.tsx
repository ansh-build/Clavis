import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Lock, Shield } from 'lucide-react';
import { useStore } from '../store/useStore';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess?: (isAdmin: boolean) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'admin'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, signup, adminLogin } = useStore();

  const finishAuth = (isAdmin: boolean) => {
    if (onAuthSuccess) {
      onAuthSuccess(isAdmin);
    } else {
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const success = login(email, password);
      if (success) {
        finishAuth(false);
      } else {
        setError('Invalid email or password');
      }
    } else if (mode === 'signup') {
      if (!name.trim()) {
        setError('Name is required');
        return;
      }
      const success = signup(name, email, password);
      if (success) {
        finishAuth(false);
      } else {
        setError('Email already exists');
      }
    } else if (mode === 'admin') {
      const success = adminLogin(email, password);
      if (success) {
        finishAuth(true);
      } else {
        setError('Invalid admin credentials');
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md glass-strong rounded-2xl p-8 border border-gold/20"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold gradient-text">
                {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Join the Vault' : 'Admin Access'}
              </h2>
              <p className="text-white/60 text-sm mt-1">
                {mode === 'login' ? 'Sign in to access your courses' : mode === 'signup' ? 'Create your account' : 'Secure admin login'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none transition-colors"
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none transition-colors"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none transition-colors"
                />
              </div>

              {mode === 'admin' && (
                <div className="rounded-lg border border-gold/20 bg-gold/5 p-3 text-xs text-white/60">
                  <div><span className="text-white/80">Admin ID:</span> admin@clavisvault.com</div>
                  <div><span className="text-white/80">Password:</span> Clavis@123</div>
                </div>
              )}

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-400 text-sm text-center"
                >
                  {error}
                </motion.p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-gold/20 to-cyan/20 border border-gold/30 rounded-lg text-white font-medium hover:border-gold/60 transition-all"
              >
                {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Access Admin'}
              </button>
            </form>

            <div className="mt-6 flex justify-center gap-4 text-sm">
              {mode !== 'login' && (
                <button onClick={() => { setMode('login'); setError(''); }} className="text-cyan hover:underline">
                  Sign In
                </button>
              )}
              {mode !== 'signup' && (
                <button onClick={() => { setMode('signup'); setError(''); }} className="text-gold hover:underline">
                  Sign Up
                </button>
              )}
              <button onClick={() => { setMode('admin'); setError(''); }} className="text-white/40 hover:text-white/60 flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Admin
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
