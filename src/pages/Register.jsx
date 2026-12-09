import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    department: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Parolele nu coincid.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await register({
        name: form.name,
        email: form.email,
        department: form.department,
        password: form.password,
      });
      navigate('/', { replace: true });
    } catch (registrationError) {
      setError(registrationError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F9FC] flex items-center justify-center px-4 py-10">
      <section className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-sm p-8">
        <div className="w-12 h-12 rounded-2xl bg-[#1D1464] text-white flex items-center justify-center shadow-sm">
          <BookOpen className="w-6 h-6" />
        </div>
        <p className="mt-7 text-xs font-bold tracking-wider text-[#3729A6] uppercase">
          Campus Cercetare
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Cont student</h1>
        <p className="mt-2 text-sm text-slate-500">
          Creează un cont pentru a rezerva resursele universitare.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="register-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nume complet
            </label>
            <div className="relative">
              <UserRound aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input id="register-name" name="name" autoComplete="name" required minLength={2} maxLength={100} value={form.name} onChange={updateField} className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]" />
            </div>
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              E-mail
            </label>
            <div className="relative">
              <Mail aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input id="register-email" name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={updateField} placeholder="nume@student.usv.ro" pattern=".+@student\.usv\.ro" title="Folosește adresa instituțională @student.usv.ro" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]" />
            </div>
          </div>

          <div>
            <label htmlFor="register-department" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Facultate / departament
            </label>
            <input id="register-department" name="department" required minLength={2} maxLength={120} value={form.department} onChange={updateField} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]" />
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Parolă (minimum 12 caractere)
            </label>
            <div className="relative">
              <LockKeyhole aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input id="register-password" name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={256} value={form.password} onChange={updateField} className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]" />
            </div>
          </div>

          <div>
            <label htmlFor="register-confirm-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Confirmă parola
            </label>
            <input id="register-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={256} value={form.confirmPassword} onChange={updateField} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]" />
          </div>

          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}

          <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D1464] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2A1E85] disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? 'Se creează contul...' : 'Creează cont'}
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Ai deja un cont?{' '}
          <Link to="/login" className="font-semibold text-[#1D1464] hover:underline">
            Autentifică-te
          </Link>
        </p>
      </section>
    </main>
  );
}
