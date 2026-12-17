import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2, Globe, HeartHandshake, Building2 } from 'lucide-react';
import { collection, addDoc, doc, updateDoc, deleteDoc, serverTimestamp } from '../../lib/pgstore';
import { auth, db } from '../../lib/firebase';
import { useAuth } from '../../hooks/useAuth';
import { callApi } from '../../lib/api';
import { audiencesFor, canManageEvent } from '../../content/audiences';
import { Modal, Field, Input, Select, Textarea, Button, CropPicker } from '../ui';
import { cn } from '../../lib/utils';

const CATEGORIES = ['Weekly Program', 'Retreats', 'Kirtans', 'Festivals', 'Yatras', 'Seminars', 'Other'];

const AUDIENCE_ICONS = { all: Globe, mine: HeartHandshake, residents: Building2, residency: Building2 };

/** 'YYYY-MM-DDTHH:mm' in IST, for <input type="datetime-local">. */
const toLocalInput = (value) => {
  const d = value instanceof Date ? value : new Date(value);
  if (!d || Number.isNaN(d.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(d).reduce((o, p) => ({ ...o, [p.type]: p.value }), {});
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour === '24' ? '00' : parts.hour}:${parts.minute}`;
};

const emptyForm = (role) => ({
  title: '',
  date: '',
  location: '',
  category: 'Weekly Program',
  description: '',
  duration: '',
  img: '',
  audience: role === 'admin' ? 'all' : 'mine',
  residencyId: '',
});

/** Shrinks a chosen photo so the event document stays small. */
const readImage = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error('Could not read that file.'));
  reader.onload = (ev) => {
    const img = new Image();
    img.onerror = () => reject(new Error('That image could not be opened.'));
    img.onload = () => {
      const scale = Math.min(1, 1000 / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

/**
 * Create or edit an event. Used by the Events page and the FOLK calendar.
 *
 * `event` = null creates (optionally pre-filled with `defaultDate`, the
 * 'YYYY-MM-DD' the guide tapped in the calendar); otherwise it edits.
 */
const EventModal = ({ open, onClose, event = null, defaultDate = '', onSaved }) => {
  const { user } = useAuth();
  const editing = !!event;
  const choices = audiencesFor(user?.role);
  const [form, setForm] = useState(() => emptyForm(user?.role));
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState('');
  const [residencies, setResidencies] = useState([]);
  // The residencies this person can host an event for: all of them for an admin, the ones they run for a guide.
  useEffect(() => {
    if (!open || !user) return undefined;
    let live = true;
    callApi(user.role === 'admin' ? 'listResidencies' : 'listMyResidencies')
      .then((r) => { if (live && Array.isArray(r)) setResidencies(r); }).catch(() => {});
    return () => { live = false; };
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (event) {
      setForm({
        title: event.title || '',
        date: toLocalInput(event.dateISO || event.date),
        location: event.location || '',
        category: event.category || 'Weekly Program',
        description: event.description || '',
        duration: event.duration ? String(event.duration) : '',
        img: event.img || '',
        audience: event.audience || 'all',
        residencyId: event.residencyId || '',
      });
    } else {
      const base = emptyForm(user?.role);
      // A day tapped in the calendar opens the form on that day at 6.30pm,
      // when most FOLK programs start.
      setForm({ ...base, date: defaultDate ? `${defaultDate}T18:30` : '' });
    }
  }, [open, event, defaultDate, user?.role]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Receives the picture already cut to 16:9 by the crop dialog.
  const onImage = async (file) => {
    try {
      set('img', await readImage(file));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const when = new Date(form.date);
    if (!form.title.trim()) { setError('Give the program a title.'); return; }
    if (Number.isNaN(when.getTime())) { setError('Pick a date and time.'); return; }
    const hours = Number(form.duration);
    if (!form.location.trim()) { setError('Add the location. It is shown in the app.'); return; }
    if (!form.description.trim()) { setError('Add a short description. It is shown in the app.'); return; }
    if (!(hours >= 0.5 && hours <= 24)) { setError('Say how long it lasts, in hours (for example 1.5).'); return; }
    if (form.audience === 'residency' && !form.residencyId) { setError('Choose the residency this event is for.'); return; }
    setSaving(true);
    setError('');
    try {
      const label = when.toLocaleString('en-IN', {
        weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
      });
      const payload = {
        title: form.title.trim(),
        category: form.category,
        location: form.location.trim(),
        description: form.description.trim(),
        duration: hours,
        img: form.img || '',
        date: label,
        dateISO: when.toISOString(),
        audience: form.audience,
        ...(form.audience === 'residency' ? { residencyId: form.residencyId } : {}),
        updatedAt: serverTimestamp(),
      };

      if (editing) {
        await updateDoc(doc(db, 'events', event.id), payload);
      } else {
        const created = await addDoc(collection(db, 'events'), {
          ...payload,
          attendingCount: 0,
          declinedCount: 0,
          ownerId: user?.uid || auth.currentUser?.uid || null,
          ownerName: user?.name || user?.displayName || 'FOLK team',
          groupId: auth.currentUser?.uid || 'system',
          createdAt: serverTimestamp(),
        });
        // Tell the right members' phones (the Vaikuntham app): only FOLK members who have a guide, chosen by the server.
        callApi('notifyEvent', { eventId: created.id }).catch(() => {});
        // Public events and a residency's own events go to the bell. Notices are readable by everyone
        // signed in unless they carry a residencyId, so a guide's private ('mine') program stays off it:
        // its title would show to the whole club. Scoped events appear
        // in the right people's calendar instead (and on WhatsApp if the
        // guide broadcasts it).
        // An event for one residency notifies that residency only: the server hides a notice that carries a
        // residencyId from everyone outside it.
        if (form.audience === 'all' || (form.audience === 'residency' && form.residencyId)) {
          await addDoc(collection(db, 'notifications'), {
            type: 'new_event',
            title: `New event: ${form.title.trim()}`,
            message: `${form.category}${form.location ? ` at ${form.location.trim()}` : ''} on ${label}.`,
            link: '/events',
            ...(form.audience === 'residency' ? { residencyId: form.residencyId } : {}),
            createdAt: serverTimestamp(),
            createdBy: auth.currentUser?.uid || 'system',
          });
        }
      }
      onSaved?.();
      onClose();
    } catch (err) {
      console.error('Save event failed:', err);
      setError(
        err.code === 'permission-denied'
          ? 'You can only create events for your own members or the residency. Ask an admin for a public event.'
          : 'Could not save the event. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!event) return;
    setRemoving(true);
    setError('');
    try {
      await deleteDoc(doc(db, 'events', event.id));
      onSaved?.();
      onClose();
    } catch (err) {
      console.error('Delete event failed:', err);
      setError(err.code === 'permission-denied' ? 'Only the guide who created this event (or an admin) can delete it.' : 'Could not delete the event.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit program' : 'New program'}
      footer={<>
        {editing && canManageEvent(user, event) && (
          <Button type="button" variant="ghost" onClick={remove} loading={removing} disabled={saving} className="mr-auto text-red-700 hover:bg-red-50 hover:text-red-700">
            <Trash2 size={16} aria-hidden="true" /> Delete
          </Button>
        )}
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="event-form" loading={saving} disabled={removing}>
          {editing ? 'Save changes' : 'Create program'}
        </Button>
      </>}
    >
      <form id="event-form" onSubmit={save} className="space-y-5">
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}

        <Field label="Title">
          <Input required maxLength={100} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Gita circle at the hostel" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date & time" hint="Shown in the app as the start time.">
            <Input required type="datetime-local" value={form.date} onChange={(e) => set('date', e.target.value)} />
          </Field>
          <Field label="How long (hours)" hint="Shown in the app, for example 1.5.">
            <Input required type="number" inputMode="decimal" min="0.5" max="24" step="0.5" value={form.duration} onChange={(e) => set('duration', e.target.value)} placeholder="e.g. 2" />
          </Field>
          <Field label="Category">
            <Select value={form.category} onChange={(e) => set('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
        </div>

        <fieldset>
          <legend className="mb-1.5 block text-[14px] font-semibold text-ink">Who is it for?</legend>
          <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
            {choices.map((a) => {
              const Icon = AUDIENCE_ICONS[a.id] || Globe;
              const on = form.audience === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set('audience', a.id)}
                  className={cn(
                    'min-h-[44px] rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron',
                    on ? 'border-saffron bg-saffron-50 ring-1 ring-saffron/30' : 'border-line hover:bg-paper',
                  )}
                >
                  <span className={cn('inline-flex items-center gap-2 text-[14px] font-semibold', on ? 'text-saffron-dark' : 'text-ink')}>
                    <Icon size={16} aria-hidden="true" /> {a.label}
                  </span>
                  <span className="mt-1 block text-[12px] leading-snug text-ink-muted">{a.desc}</span>
                </button>
              );
            })}
          </div>
          {form.audience === 'residency' && (
            <div className="mt-3">
              <Field label="Which residency?">
                <Select value={form.residencyId} onChange={(e) => set('residencyId', e.target.value)}>
                  <option value="">Choose a residency</option>
                  {residencies.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </Select>
              </Field>
              {residencies.length === 0 && <p className="mt-1.5 text-[13px] text-ink-muted">You do not run any residency yet. An admin assigns them.</p>}
            </div>
          )}
          {user?.role !== 'admin' && (
            <p className="mt-2 text-[13px] text-ink-muted">Public events go on the website, so an admin creates those.</p>
          )}
        </fieldset>

        <Field label="Location" hint="Shown in the app with a map button.">
          <Input required maxLength={150} value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Temple hall" />
        </Field>

        <Field label="Description" hint="Shown in the app. The first few lines show on the card, so put the key details first.">
          <Textarea required maxLength={2000} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="What will happen, who it's for, what to bring" />
        </Field>

        <div>
          <p className="mb-1.5 text-[14px] font-semibold text-ink">Photo <span className="font-normal text-ink-muted">(shown at the top of the event in the app)</span></p>
          <div className="flex flex-wrap items-center gap-3">
            <CropPicker aspect={16 / 9} label="The event photo" outWidth={1280} onCropped={onImage}>
              {({ open }) => <Button type="button" variant="secondary" size="sm" onClick={open}><ImagePlus size={17} aria-hidden="true" /> {form.img ? 'Change photo' : 'Choose photo'}</Button>}
            </CropPicker>
            {form.img && <img src={form.img} alt="Selected" className="aspect-video h-14 rounded-lg object-cover" />}
            {form.img && <Button type="button" variant="ghost" size="sm" onClick={() => set('img', '')}>Remove</Button>}
          </div>
          <p className="mt-1 text-[13px] text-ink-muted">Wide, 16:9 (1280 × 720). Crop it so the faces are in the middle. A real photo from a past program works best.</p>
        </div>
      </form>
    </Modal>
  );
};

export default EventModal;
