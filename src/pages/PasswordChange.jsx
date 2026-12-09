import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PasswordChange({ forced = false }) {
  const { user, changePassword } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setError('Parolele noi nu coincid.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await changePassword(form.currentPassword, form.newPassword);
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      if (forced) {
        navigate(user.role === 'ADMIN' ? '/admin/cereri' : '/', { replace: true });
      } else {
        setSuccess('Parola a fost schimbată.');
      }
    } catch (changeError) {
      setError(changeError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={forced ? 'min-h-screen flex items-center justify-center bg-[#F8F9FC] px-4 py-10' : 'max-w-xl mx-auto space-y-4'}>
      {!forced && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Setări cont</h1>
          <p className="mt-2 text-sm text-slate-600">Nume: {user.name}</p>
          <p className="text-sm text-slate-600">E-mail instituțional: {user.email}</p>
          <p className="text-sm text-slate-600">Departament: {user.department}</p>
        </section>
      )}
      <section className={`${forced ? 'w-full max-w-md' : 'max-w-xl'} bg-white border border-slate-200 rounded-2xl shadow-sm p-6`}>
        <div className="w-10 h-10 rounded-xl bg-[#EEF0FF] text-[#1D1464] flex items-center justify-center">
          <KeyRound className="w-5 h-5" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          {forced ? 'Setează o parolă nouă' : 'Schimbă parola'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {forced
            ? 'Parola temporară trebuie înlocuită înainte de a folosi platforma.'
            : `Actualizează parola pentru contul ${user.email}.`}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="current-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {forced ? 'Parolă temporară' : 'Parola actuală'}
            </label>
            <input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required value={form.currentPassword} onChange={updateField} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]" />
          </div>
          <div>
            <label htmlFor="new-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Parolă nouă (minimum 12 caractere)
            </label>
            <input id="new-password" name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={256} required value={form.newPassword} onChange={updateField} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]" />
          </div>
          <div>
            <label htmlFor="confirm-new-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Confirmă parola nouă
            </label>
            <input id="confirm-new-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={256} required value={form.confirmPassword} onChange={updateField} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]" />
          </div>

          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          {success && <p role="status" className="text-sm text-emerald-700">{success}</p>}

          <button type="submit" disabled={submitting} className="w-full rounded-xl bg-[#1D1464] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2A1E85] disabled:opacity-50">
            {submitting ? 'Se actualizează...' : 'Salvează parola'}
          </button>
        </form>
      </section>
    </main>
  );
}
