import React, { useEffect, useState } from 'react';
import { KeyRound, UsersRound } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/auth/users')
      .then((data) => {
        if (active) setUsers(data);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const resetPassword = async (targetUser) => {
    if (
      !window.confirm(
        `Generezi o parolă temporară nouă pentru ${targetUser.name}? Parola existentă nu va mai funcționa.`
      )
    ) {
      return;
    }
    setWorkingId(targetUser.id);
    setTemporaryPassword(null);
    setError('');
    try {
      const result = await apiFetch(`/auth/users/${targetUser.id}/reset-password`, {
        method: 'POST',
      });
      setUsers((current) =>
        current.map((item) => (item.id === targetUser.id ? result.user : item))
      );
      setTemporaryPassword({ name: result.user.name, value: result.temporaryPassword });
    } catch (resetError) {
      setError(resetError.message);
    } finally {
      setWorkingId('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-xs font-bold tracking-wider text-[#3729A6] uppercase">ADMINISTRARE</div>
      <h1 className="mt-1 text-3xl font-bold text-slate-900">Conturi utilizator</h1>
      <p className="mt-1 text-sm text-slate-500">
        Gestionează accesul și generează parole temporare pentru conturile existente.
      </p>

      {temporaryPassword && (
        <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-sm font-bold text-amber-900">
            Parolă temporară pentru {temporaryPassword.name}
          </h2>
          <code className="mt-2 block break-all rounded-lg bg-white px-3 py-2 font-mono text-sm text-slate-900">
            {temporaryPassword.value}
          </code>
          <p className="mt-2 text-xs text-amber-800">
            Arată această parolă utilizatorului printr-un canal sigur. Va trebui să o schimbe la prima autentificare; nu va mai fi afișată după ce părăsești pagina.
          </p>
        </section>
      )}

      {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Se încarcă utilizatorii...</p>
        ) : users.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">Nu există utilizatori.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {users.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[#1D1464]">
                    <UsersRound className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">{item.name}</div>
                    <div className="truncate text-xs text-slate-500">{item.email}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {item.role === 'ADMIN' ? 'Administrator' : `Student · ${item.department}`}
                      {item.mustChangePassword ? ' · schimbare parolă necesară' : ''}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={item.id === currentUser.id || workingId === item.id}
                  onClick={() => resetPassword(item)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  title={item.id === currentUser.id ? 'Schimbă-ți parola din Setări cont' : undefined}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {workingId === item.id ? 'Se generează...' : 'Resetează parola'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
