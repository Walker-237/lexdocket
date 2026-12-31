import { useState, type FormEvent } from 'react';
import { BellRing, CalendarDays, ChartColumn, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Logo } from '../components/Logo';
import loginArt from '../assets/images/login.webp';

/**
 * Écran de connexion — **dev local uniquement**. En production (player Power Apps),
 * l'authentification se fait avec le compte Microsoft de l'utilisateur et cet écran
 * n'est jamais affiché (cf. src/auth.tsx). Ici : seed local, tout mot de passe accepté.
 */
export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('admin');
  const [password, setPassword] = useState('demo');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(identifier, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de connexion');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-split">
      <aside className="login-aside">
        <div className="row">
          <div className="brand-mark"><Logo /></div>
          <div className="brand-title">LexDocket</div>
        </div>
        <div>
          <h1>Ne manquez plus aucune audience ni aucun délai de recours.</h1>
          <ul>
            <li><CalendarDays size={18} /> Suivi des dossiers, audiences et délibérés</li>
            <li><BellRing size={18} /> Alertes automatiques sur les échéances</li>
            <li><ChartColumn size={18} /> Rapports exportables en PDF et Excel</li>
            <li><ShieldCheck size={18} /> Accès par rôle et journal d'audit</li>
          </ul>
        </div>
        <img className="login-art" src={loginArt} alt="" />
        <div className="brand-sub">Application de démonstration · données fictives</div>
      </aside>

      <main className="login-main">
        <form className="login-form" onSubmit={onSubmit}>
          <div className="login-title">Connexion</div>
          <div className="login-sub">Accédez à votre espace juridique.</div>

          <div className="field mb-12">
            <label htmlFor="identifier">Identifiant ou e-mail</label>
            <input id="identifier" type="text" autoComplete="username" required
              value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
          </div>
          <div className="field mb-20">
            <label htmlFor="password">Mot de passe</label>
            <input id="password" type="password" autoComplete="current-password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && <div className="pill red mb-12">{error}</div>}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Connexion…' : 'Se connecter'}
          </button>
          <div className="hint mt-16 text-center">
            Comptes de démo : <code>admin</code> <code>supervisor</code> <code>jurist</code> <code>reader</code>
          </div>
        </form>
      </main>
    </div>
  );
}
