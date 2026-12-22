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
    <div id="admin" className="admin-login">
      <form onSubmit={handleLogin} className="admin-login__card">
        <Shield className="admin-login__icon" />
        <h2 className="admin-login__title">Vault Access</h2>
        <p className="admin-login__subtitle">Enter master password to access systems.</p>

        <input
          type="password"
          className="form-field admin-login__input"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError('');
          }}
        />

        {error && <div className="admin-login__error">{error}</div>}

        <button type="submit" className="btn-primary admin-login__btn">
          Authenticate
        </button>
      </form>
    </div>
  );
}
