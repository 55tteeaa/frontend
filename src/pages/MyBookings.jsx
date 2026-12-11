import React, { useState, useEffect } from 'react';
import { Clock, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { apiFetch } from '../api/client';

function getRomanianTime() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Bucharest',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const part = (type) => parts.find((item) => item.type === type).value;
  return {
    date: `${part('year')}-${part('month')}-${part('day')}`,
    hour: Number(part('hour')),
  };
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/bookings/me');
      setBookings(data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiFetch('/bookings/me')
      .then((data) => {
        if (active) setBookings(data);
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

  const handleCancel = async (id) => {
    if (!window.confirm('Sigur dorești să anulezi această rezervare?')) return;
    setCancellingId(id);
    setError('');
    try {
      await apiFetch(`/bookings/${id}`, { method: 'DELETE' });
      await loadBookings();
    } catch (cancelError) {
      setError(cancelError.message);
    } finally {
      setCancellingId('');
    }
  };

  const nowInRomania = getRomanianTime();
  const canCancel = (booking) =>
    ['PENDING', 'APPROVED'].includes(booking.status) &&
    (booking.date > nowInRomania.date ||
      (booking.date === nowInRomania.date && booking.startHour > nowInRomania.hour));
  const formatDate = (date) =>
    new Intl.DateTimeFormat('ro-RO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(`${date}T12:00:00`));

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-xs font-bold tracking-wider text-[#3729A6] uppercase">SPAȚIUL MEU</div>
      <h1 className="text-3xl font-bold text-slate-900 mt-1">Rezervările mele</h1>
      <p className="text-sm text-slate-500 mt-1">
        Gestionează sesiunile programate și statusul cererilor trimise administratorilor.
      </p>

      {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}

      <div className="mt-6 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">Se încarcă rezervările...</div>
        ) : bookings.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nu ai nicio rezervare activă momentan.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase">
                <th className="py-3.5 px-6">Echipament</th>
                <th className="py-3.5 px-6">Data și intervalul</th>
                <th className="py-3.5 px-6">Scopul cercetării</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/60">
                  <td className="py-4 px-6">
                    <div className="font-semibold text-slate-900">{b.resource.name}</div>
                    <div className="text-xs text-slate-400">{b.resource.location}</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-medium text-slate-800">{formatDate(b.date)}</div>
                    <div className="text-xs text-slate-500">
                      {String(b.startHour).padStart(2, '0')}:00–{String(b.endHour).padStart(2, '0')}:00
                    </div>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-600 max-w-xs">{b.purpose}</td>
                  <td className="py-4 px-6">
                    {b.status === 'APPROVED' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Aprobată
                      </span>
                    )}
                    {b.status === 'PENDING' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                        <Clock className="w-3.5 h-3.5" /> În așteptare
                      </span>
                    )}
                    {b.status === 'REJECTED' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                        <XCircle className="w-3.5 h-3.5" /> Respinsă
                      </span>
                    )}
                    {b.status === 'CANCELLED' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                        <XCircle className="w-3.5 h-3.5" /> Anulată
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    {canCancel(b) && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        disabled={cancellingId === b.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {cancellingId === b.id ? 'Se anulează...' : 'Anulează'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}