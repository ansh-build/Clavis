import { useState } from 'react';
import { Shield } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

/**
 * AdminLogin — Gate screen for the Vault admin panel.
 * 
 * NOTE: This is a client-side demo gate. For production, 
 * replace with proper JWT-based authentication via Supabase Auth.
 */
export default function AdminLogin() {
  const { loginAdmin } = useAuthStore();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginAdmin(password)) {
      setError('Invalid master password');
    }
  };

  return (
    <div id="admin" className="min-h-screen flex items-center justify-center bg-black px-4">
      <form onSubmit={handleLogin} className="w-full max-w-sm p-8 bg-[#0a0a0c] border border-white/10 rounded-2xl text-center">
        <Shield className="w-12 h-12 text-gold mx-auto mb-6" />
        <h2 className="text-xl text-white font-medium mb-2">Vault Access</h2>
        <p className="text-sm text-white/40 mb-8">Enter master password to access systems.</p>
        
        <input
          type="password"
          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mb-4 focus:border-gold/50 outline-none transition-colors"
          placeholder="Password"
          value={password}
          onChange={e => { setPassword(e.target.value); setError(''); }}
        />
        
        {error && <div className="text-red-400 text-sm mb-4">{error}</div>}
        
        <button type="submit" className="w-full btn-primary justify-center">
          Authenticate
        </button>
      </form>
    </div>
  );
}
