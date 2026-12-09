import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_EMAIL = 'andrei.popescu@student.usv.ro';
const DEMO_PASSWORD = 'CampusDemo2026!';
const DEMO_ADMIN_EMAIL = 'elena.rusu@usv.ro';
const DEMO_ADMIN_PASSWORD = 'CampusAdmin2026!';

export default function Login() {
  const { authError, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fillDemoCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const user = await login(email.trim(), password);
      const requestedPath = location.state?.from?.pathname;
      const destination =
        requestedPath?.startsWith('/') &&
        !requestedPath.startsWith('//') &&
        requestedPath !== '/login' &&
        requestedPath !== '/register'
          ? requestedPath
          : user.role === 'ADMIN'
            ? '/admin/cereri'
            : '/';
      navigate(destination, { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F9FC] flex items-center justify-center px-4 py-10">
      <section className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-sm p-8">
        <div className="w-12 h-12 rounded-2xl bg-[#1D1464] text-white flex items-center justify-center shadow-sm">
          <BookOpen className="w-6 h-6" />
        </div>

        <p className="mt-7 text-xs font-bold tracking-wider text-[#3729A6] uppercase">
          Campus Cercetare
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Bine ai venit</h1>
        <p className="mt-2 text-sm text-slate-500">
          Autentifică-te cu adresa de e-mail și parola contului tău.
        </p>

        <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
          <p className="text-xs font-semibold text-slate-700">Cont demo pentru student</p>
          <p className="mt-1 text-xs text-slate-600">
            {DEMO_EMAIL} · {DEMO_PASSWORD}
          </p>
          <button
            type="button"
            onClick={() => fillDemoCredentials(DEMO_EMAIL, DEMO_PASSWORD)}
            className="mt-3 text-xs font-semibold text-[#1D1464] hover:underline"
          >
            Completează datele demo
          </button>
        </div>

        <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50/60 p-4">
          <p className="text-xs font-semibold text-slate-700">Cont demo administrator</p>
          <p className="mt-1 text-xs text-slate-600">
            {DEMO_ADMIN_EMAIL} · {DEMO_ADMIN_PASSWORD}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Parola trebuie schimbată la prima autentificare.
          </p>
          <button
            type="button"
            onClick={() => fillDemoCredentials(DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD)}
            className="mt-2 text-xs font-semibold text-[#1D1464] hover:underline"
          >
            Completează datele demo admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              E-mail instituțional
            </label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
              />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nume@usv.ro"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Parolă
            </label>
            <div className="relative">
              <LockKeyhole
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
              />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]"
              />
            </div>
          </div>

          {(error || authError) && (
            <p role="alert" className="text-sm text-rose-700">
              {error || authError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !email.trim() || !password}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D1464] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2A1E85] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Se autentifică...' : 'Autentificare'}
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Nu ai cont?{' '}
          <Link to="/register" className="font-semibold text-[#1D1464] hover:underline">
            Creează cont de student
          </Link>
        </p>
      </section>
    </main>
  );
}
