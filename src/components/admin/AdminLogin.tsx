import { useState } from 'react';
import { Shield, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

/**
 * AdminLogin — Gate screen for the Vault admin panel.
 */
export default function AdminLogin() {
  const { loginAdmin } = useAuthStore();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginAdmin(password)) {
      setError('Invalid master password');
    }
  };

  return (
    <div id="admin" className="admin-login">
      <form onSubmit={handleLogin} className="admin-login__card">
        <Shield className="admin-login__icon" />
        <h2 className="admin-login__title">Vault Access</h2>
        <p className="admin-login__subtitle">Enter master password to access systems.</p>

        <div className="relative w-full">
          <input
            type={showPassword ? 'text' : 'password'}
            className="form-field admin-login__input pr-10"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && <div className="admin-login__error">{error}</div>}

        <button type="submit" className="btn-primary admin-login__btn">
          Authenticate
        </button>
      </form>
    </div>
  );
}
