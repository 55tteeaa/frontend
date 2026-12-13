import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, Calendar, ChevronLeft, ChevronRight, Info, MapPin, X } from 'lucide-react';
import { apiFetch } from '../api/client';

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
const MAX_BOOKING_HOURS = 4;

function dateToIso(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date, count) {
  const result = new Date(date);
  result.setDate(result.getDate() + count);
  return result;
}

function getWeekStart(date) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - daysSinceMonday);
  return result;
}

function formatRoDate(dateStr, options) {
  return new Intl.DateTimeFormat('ro-RO', options).format(new Date(`${dateStr}T12:00:00`));
}

function getCurrentTimeInRomania() {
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

export default function ResourceBooking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resource, setResource] = useState(null);
  const [occupiedSlots, setOccupiedSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedRange, setLoadedRange] = useState('');
  const [loadedResourceId, setLoadedResourceId] = useState('');
  const [currentTimeInRomania, setCurrentTimeInRomania] = useState(
    getCurrentTimeInRomania
  );
  const [purpose, setPurpose] = useState(
    'Antrenarea unui model de învățare automată pentru proiectul de disertație.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const range = `${dateToIso(weekStart)}:${dateToIso(addDays(weekStart, 6))}`;
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(weekStart, index);
    return {
      date: dateToIso(date),
      label: formatRoDate(dateToIso(date), { weekday: 'long' }),
      dayNum: String(date.getDate()),
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
    };
  });
  const currentWeekStart = getWeekStart(
    new Date(`${currentTimeInRomania.date}T12:00:00`)
  );

  useEffect(() => {
    const timer = setInterval(
      () => setCurrentTimeInRomania(getCurrentTimeInRomania()),
      60_000
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const [startDate, endDate] = range.split(':');
    Promise.all([
      apiFetch(`/resources/${id}`),
      apiFetch(`/bookings/resource/${id}?startDate=${startDate}&endDate=${endDate}`),
    ])
      .then(([resourceData, slotsData]) => {
        if (!active) return;
        setResource(resourceData);
        setOccupiedSlots(slotsData);
        setSelectedSlot(null);
        setLoadedRange(range);
        setLoadedResourceId(id);
      })
      .catch((error) => {
        if (active) setFeedback({ message: error.message, isError: true });
      });
    return () => {
      active = false;
    };
  }, [id, range, refreshKey]);

  const isOccupied = (date, hour) => {
    return occupiedSlots.some(
      (b) => b.date === date && hour >= b.startHour && hour < b.endHour
    );
  };

  const availableDurations = selectedSlot
    ? Array.from(
        {
          length: Math.min(
            MAX_BOOKING_HOURS,
            resource.maxHours,
            HOURS.length - HOURS.indexOf(selectedSlot.hour)
          ),
        },
        (_, index) => index + 1
      ).filter((duration) =>
        Array.from({ length: duration }, (_, index) => selectedSlot.hour + index).every(
          (hour) => !isOccupied(selectedSlot.date, hour)
        )
      )
    : [];

  const handleConfirm = async () => {
    if (!selectedSlot || !availableDurations.includes(selectedSlot.duration)) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          resourceId: id,
          date: selectedSlot.date,
          startHour: selectedSlot.hour,
          endHour: selectedSlot.hour + selectedSlot.duration,
          purpose,
        }),
      });
      setSelectedSlot(null);
      setLoadedRange('');
      setRefreshKey((current) => current + 1);
      setFeedback(
        {
          message:
            created.status === 'PENDING'
              ? 'Cererea a fost trimisă spre aprobarea administratorului.'
              : 'Rezervarea a fost confirmată cu succes!',
          isError: false,
        }
      );
    } catch (err) {
      setFeedback({ message: err.message, isError: true });
    } finally {
      setSubmitting(false);
    }
  };

  if (!resource) {
    return (
      <div role={feedback?.isError ? 'alert' : undefined} className="text-sm text-slate-500">
        {feedback?.message || 'Se încarcă detaliile resursei...'}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-xs font-bold tracking-wider text-[#3729A6] uppercase">
        RESURSE / {resource.name.toUpperCase()}
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mt-1">
        Planifică timpul pentru cercetare.
      </h1>
      <p className="text-sm text-slate-500 mt-1">
        Verifică disponibilitatea echipamentului și confirmă intervalul potrivit proiectului tău.
      </p>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                {resource.department}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                <Check className="w-3 h-3" /> Disponibil
              </span>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mt-2">{resource.name}</h2>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">{resource.description}</p>

            <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {resource.location} • {resource.code}
              </span>
            </div>

            <hr className="my-5 border-slate-100" />

            <h3 className="text-xs font-bold text-slate-900">Reguli de utilizare</h3>
            <ul className="mt-3 space-y-2">
              {resource.rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                  <Check className="w-3.5 h-3.5 text-[#3729A6] shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {selectedSlot && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Calendar className="w-4 h-4 text-[#1D1464]" />
                  <span>Confirmă rezervarea</span>
                </div>
                <button
                  onClick={() => setSelectedSlot(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                Confirmă rezervarea pentru data{' '}
                <strong className="text-slate-900">
                  {formatRoDate(selectedSlot.date, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </strong>
                , ora{' '}
                <strong className="text-slate-900">
                  {String(selectedSlot.hour).padStart(2, '0')}:00–
                  {String(selectedSlot.hour + selectedSlot.duration).padStart(2, '0')}:00
                </strong>
                {' '}({selectedSlot.duration} {selectedSlot.duration === 1 ? 'oră' : 'ore'}).
              </p>

              <div className="mt-4">
                <label
                  htmlFor="booking-duration"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Durata rezervării
                </label>
                <select
                  id="booking-duration"
                  value={selectedSlot.duration}
                  onChange={(event) =>
                    setSelectedSlot((current) => ({
                      ...current,
                      duration: Number(event.target.value),
                    }))
                  }
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]"
                >
                  {availableDurations.map((duration) => (
                    <option key={duration} value={duration}>
                      {duration} {duration === 1 ? 'oră' : 'ore'}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Maximum {Math.min(MAX_BOOKING_HOURS, resource.maxHours)} ore per rezervare.
                </p>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Scopul cercetării
                </label>
                <textarea
                  rows={3}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D1464]/20 focus:border-[#1D1464]"
                />
              </div>

              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={handleConfirm}
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#1D1464] hover:bg-[#2A1E85] text-white text-xs font-semibold transition disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  {submitting ? 'Se salvează...' : 'Confirmă'}
                </button>
                <button
                  onClick={() => setSelectedSlot(null)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Anulează
                </button>
              </div>
            </div>
          )}

          {feedback && (
            <div
              role={feedback.isError ? 'alert' : 'status'}
              className={`p-4 rounded-xl border text-xs flex items-center justify-between ${
                feedback.isError
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <span>{feedback.message}</span>
              {!feedback.isError && (
                <button
                  onClick={() => navigate('/rezervarile-mele')}
                  className="font-bold underline ml-2"
                >
                  Vezi rezervări
                </button>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {formatRoDate(weekDays[0].date, { day: 'numeric', month: 'long' })} –{' '}
                {formatRoDate(weekDays[6].date, { day: 'numeric', month: 'long', year: 'numeric' })}
              </h2>
              <p className="text-xs text-slate-400">
                Program de rezervare • ora locală a României
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Săptămâna precedentă"
                disabled={weekStart <= currentWeekStart}
                onClick={() => {
                  setWeekStart((current) => addDays(current, -7));
                  setSelectedSlot(null);
                  setLoadedRange('');
                }}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Săptămâna următoare"
                onClick={() => {
                  setWeekStart((current) => addDays(current, 7));
                  setSelectedSlot(null);
                  setLoadedRange('');
                }}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" />
              <span>Liber</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-200 inline-block" />
              <span>Ocupat</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#1D1464] inline-block" />
              <span>Selectat</span>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <div className="min-w-[600px]">
              <div className="grid grid-cols-8 gap-2 mb-3 text-center">
                <div />
                {weekDays.map((day) => {
                  const isActiveDay = selectedSlot?.date === day.date;
                  return (
                    <div key={day.date} className="flex flex-col items-center">
                      <span className="text-[11px] text-slate-400">{day.label}</span>
                      <span
                        className={`mt-1 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          isActiveDay
                            ? 'bg-[#EEF0FF] text-[#1D1464]'
                            : 'text-slate-700'
                        }`}
                      >
                        {day.dayNum}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                {HOURS.map((hour) => (
                  <div key={hour} className="grid grid-cols-8 gap-2 items-center">
                    <div className="text-[11px] text-slate-400 text-right pr-2">
                      {hour}:00
                    </div>

                    {weekDays.map((day) => {
                      const occupied = isOccupied(day.date, hour);
                      const selected =
                        selectedSlot?.date === day.date &&
                        hour >= selectedSlot.hour &&
                        hour < selectedSlot.hour + selectedSlot.duration;

                      if (day.isWeekend) {
                        return (
                          <div
                            key={day.date}
                            className="h-9 rounded-lg bg-slate-100 border border-slate-200/50"
                          />
                        );
                      }

                      if (loadedRange !== range || loadedResourceId !== id) {
                        return (
                          <div
                            key={day.date}
                            className="h-9 rounded-lg bg-slate-100 animate-pulse"
                            aria-label="Se încarcă disponibilitatea"
                          />
                        );
                      }

                      const inPast =
                        day.date < currentTimeInRomania.date ||
                        (day.date === currentTimeInRomania.date &&
                          hour <= currentTimeInRomania.hour);
                      if (inPast) {
                        return (
                          <div
                            key={day.date}
                            className="h-9 rounded-lg bg-slate-100 text-slate-400 text-[10px] flex items-center justify-center select-none"
                          >
                            Trecut
                          </div>
                        );
                      }

                      if (occupied) {
                        return (
                          <div
                            key={day.date}
                            className="h-9 rounded-lg bg-slate-200/80 text-slate-500 text-[10px] font-medium flex items-center justify-center select-none"
                          >
                            Ocupat
                          </div>
                        );
                      }

                      if (selected) {
                        return (
                          <button
                            key={day.date}
                            onClick={() => setSelectedSlot(null)}
                            className="h-9 rounded-lg bg-[#1D1464] text-white text-[10px] font-semibold flex flex-col items-center justify-center leading-tight shadow-sm"
                          >
                            <span>
                              {hour === selectedSlot.hour
                                ? `${String(selectedSlot.hour).padStart(2, '0')}:00–${String(selectedSlot.hour + selectedSlot.duration).padStart(2, '0')}:00`
                                : `${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00`}
                            </span>
                            <span className="text-[9px] text-indigo-200">Selectat</span>
                          </button>
                        );
                      }

                      return (
                        <button
                          key={day.date}
                          onClick={() => setSelectedSlot({ date: day.date, hour, duration: 1 })}
                          className="h-9 rounded-lg bg-white border border-slate-200 hover:border-[#1D1464] hover:bg-[#EEF0FF]/40 transition"
                          title={`Rezervă ${day.label}, ${hour}:00`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
            <Info className="w-3.5 h-3.5" />
            <span>Intervalele albe sunt libere. Rezervările se fac în sesiuni de minimum o oră.</span>
          </div>
        </div>
      </div>
    </div>
  );
}