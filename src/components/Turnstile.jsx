import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

// Cloudflare Turnstile "are you human" check.
// Calls onToken(token) when passed, onToken('') when it expires or errors.
// Parent can call ref.current.reset() after each submission (tokens are single-use).

const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading;

function loadScript() {
  if (window.turnstile) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SRC;
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => { loading = null; reject(new Error('Turnstile failed to load')); };
      document.head.appendChild(s);
    });
  }
  return loading;
}

const Turnstile = forwardRef(function Turnstile({ siteKey, onToken }, ref) {
  const box = useRef(null);
  const widgetId = useRef(null);
  const cb = useRef(onToken);
  cb.current = onToken;

  useImperativeHandle(ref, () => ({
    reset() {
      cb.current('');
      if (widgetId.current != null && window.turnstile) window.turnstile.reset(widgetId.current);
    },
  }), []);

  useEffect(() => {
    let alive = true;
    loadScript()
      .then(() => {
        if (!alive || !box.current) return;
        widgetId.current = window.turnstile.render(box.current, {
          sitekey: siteKey,
          theme: 'dark',
          callback: (t) => cb.current(t),
          'expired-callback': () => cb.current(''),
          'error-callback': () => cb.current(''),
        });
      })
      .catch((err) => console.error(err));
    return () => {
      alive = false;
      if (widgetId.current != null && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  return <div ref={box} className="turnstile" />;
});

export default Turnstile;
