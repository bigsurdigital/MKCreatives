import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import './admin.css';

export default function Admin() {
  const [session, setSession] = useState(undefined); // undefined = still checking
  const [isAdmin, setIsAdmin] = useState(null);
  const userId = session?.user?.id;

  useEffect(() => {
    document.title = 'MK Bookings';
    window.scrollTo(0, 0);
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) { setIsAdmin(null); return; }
    let alive = true;
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (alive) setIsAdmin(!error && data === true);
    });
    return () => { alive = false; };
  }, [userId]);

  if (!supabase) {
    return (
      <div className="adm-center">
        <div className="adm-card">
          <h1 className="adm-title">Not connected</h1>
          <p>Supabase isn't configured yet. Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> (see SUPABASE_SETUP.md).</p>
          <a className="adm-link" href="#">← Back to site</a>
        </div>
      </div>
    );
  }

  if (session === undefined || (session && isAdmin === null)) {
    return <div className="adm-center">Loading…</div>;
  }

  if (!session) return <Login />;

  if (!isAdmin) {
    return (
      <div className="adm-center">
        <div className="adm-card">
          <h1 className="adm-title">No access</h1>
          <p>This account isn't allowed to manage bookings.</p>
          <button className="adm-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </div>
    );
  }

  return <Dashboard user={session.user} />;
}
