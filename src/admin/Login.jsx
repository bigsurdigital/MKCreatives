import { useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setError('Wrong email or password.');
  }

  return (
    <div className="adm-center">
      <form className="adm-card adm-login" onSubmit={onSubmit}>
        <h1 className="adm-title">DJ Login</h1>
        <div className="field">
          <label htmlFor="adm-email">Email</label>
          <input id="adm-email" type="email" autoComplete="username" required
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="adm-pass">Password</label>
          <input id="adm-pass" type="password" autoComplete="current-password" required
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn btn-gold adm-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        {error && <p className="form-note" role="alert">{error}</p>}
        <a className="adm-link" href="#">← Back to site</a>
      </form>
    </div>
  );
}
