
import Navbar from '../components/common/Navbar';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertCircle,
  SlidersHorizontal,
  CircleCheck,
  Gauge,
} from 'lucide-react';

import {
  addReminder,
  updateReminder,
  deleteReminder,
  toggleReminder,
} from '../redux/tempSlice';

const categories = [
  'General Maintenance',
  'Oil Change',
  'Insurance',
  'Pollution Certificate',
  'Tyre Check',
  'Battery Check',
  'Registration',
  'Other',
];

const initialForm = {
  vehicleId: '',
  title: '',
  category: 'General Maintenance',
  dueDate: '',
  odometer: '',
  notes: '',
};

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const RemindersPage = () => {
  const dispatch = useDispatch();

  const vehicles = useSelector(
    (state) => state.vehicles.vehicles || []
  );

  const reminders = useSelector(
    (state) => state.vehicles.reminders || []
  );

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const today = new Date().toISOString().split('T')[0];

  const getVehicleName = (id) => {
    const vehicle = vehicles.find(
      (v) => String(v.id) === String(id)
    );

    return vehicle?.name || vehicle?.registrationNumber || 'Unknown vehicle';
  };

  const getStatus = (reminder) => {
    if (reminder.completed) return 'Completed';
    if (reminder.dueDate < today) return 'Overdue';
    return 'Upcoming';
  };

  const pendingCount = reminders.filter(
    (r) => !r.completed
  ).length;

  const completedCount = reminders.filter(
    (r) => r.completed
  ).length;

  const overdueCount = reminders.filter(
    (r) => !r.completed && r.dueDate < today
  ).length;

  const completionPercentage = reminders.length
    ? Math.round((completedCount / reminders.length) * 100)
    : 0;

  const filteredReminders = useMemo(() => {
    return [...reminders]
      .filter((reminder) => {
        const text = [
          reminder.title,
          reminder.category,
          getVehicleName(reminder.vehicleId),
        ].join(' ').toLowerCase();

        const matchesSearch = text.includes(search.toLowerCase());
        const status = getStatus(reminder);
        const matchesFilter = filter === 'All' || status === filter;

        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return Number(a.completed) - Number(b.completed);
        }

        return new Date(a.dueDate) - new Date(b.dueDate);
      });
  }, [reminders, vehicles, search, filter]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openAdd = () => {
    setEditingId(null);

    setForm({
      ...initialForm,
      vehicleId: vehicles[0]?.id || '',
    });

    setShowForm(true);
  };

  const openEdit = (reminder) => {
    setEditingId(reminder.id);

    setForm({
      vehicleId: reminder.vehicleId || '',
      title: reminder.title || '',
      category: reminder.category || 'General Maintenance',
      dueDate: reminder.dueDate || '',
      odometer: reminder.odometer ?? '',
      notes: reminder.notes || '',
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.vehicleId || !form.title.trim() || !form.dueDate) {
      return;
    }

    const data = {
      ...form,
      title: form.title.trim(),
      odometer: Number(form.odometer || 0),
    };

    if (editingId) {
      const existing = reminders.find(
        (r) => r.id === editingId
      );

      dispatch(
        updateReminder({
          ...data,
          id: editingId,
          completed: existing?.completed || false,
        })
      );
    } else {
      dispatch(addReminder(data));
    }

    closeForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this reminder?')) {
      dispatch(deleteReminder(id));
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DFEAF0] bg-[#F8FBFD] px-4 py-3 text-sm text-[#243B53] outline-none transition placeholder:text-[#A0AFBB] focus:border-[#468FAF] focus:ring-4 focus:ring-[#468FAF]/10';

  const labelClass =
    'mb-2 block text-xs font-bold tracking-wide text-[#526A7E]';

  const stats = [
    {
      label: 'TOTAL REMINDERS',
      value: String(reminders.length).padStart(2, '0'),
      suffix: 'scheduled tasks',
      Icon: Bell,
    },
    {
      label: 'PENDING',
      value: String(pendingCount).padStart(2, '0'),
      suffix: 'to be completed',
      Icon: Clock3,
    },
    {
      label: 'OVERDUE',
      value: String(overdueCount).padStart(2, '0'),
      suffix: 'need attention',
      Icon: AlertCircle,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F9FC]">
      <Navbar />

      <main className="px-5 pb-8 pt-8 md:px-9 lg:px-12">
        <div className="mx-auto max-w-7xl">

          {/* PAGE HEADER */}
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#468FAF]" />
                <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#468FAF]">
                  AUTOMATE / REMINDERS
                </p>
              </div>

              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#243B53] md:text-4xl">
                Stay on track<span className="text-[#468FAF]">.</span>
              </h1>

              <p className="mt-2 text-sm text-[#8293A3]">
                Never miss an important vehicle maintenance task.
              </p>
            </div>

            <button
              onClick={openAdd}
              disabled={!vehicles.length}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#468FAF] px-5 py-3.5 text-sm font-bold text-white shadow-[0_7px_20px_rgba(70,143,175,0.2)] transition hover:-translate-y-0.5 hover:bg-[#357B9B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              Add reminder
            </button>
          </div>

          {/* OVERVIEW */}
          <section className="mb-8 overflow-hidden rounded-[26px] border border-[#DCE9EF] bg-white">
            <div className="grid grid-cols-1 md:grid-cols-3">
              {stats.map(({ label, value, suffix, Icon }, index) => (
                <div
                  key={label}
                  className={`px-7 py-7 ${
                    index !== 2
                      ? 'border-b border-[#E8EFF3] md:border-b-0 md:border-r'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon size={17} className="text-[#468FAF]" />
                    <p className="text-xs font-bold tracking-[0.12em] text-[#8293A3]">
                      {label}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-baseline gap-2">
                    <span className="text-[38px] font-extrabold leading-none text-[#243B53]">
                      {value}
                    </span>
                    <span className="text-sm text-[#91A0AD]">
                      {suffix}
                    </span>
                  </div>

                  
                </div>
              ))}
            </div>
          </section>

          {/* PROGRESS OVERVIEW */}
          <div className="mb-8 flex items-center justify-between gap-4 rounded-2xl border border-[#DCE9EF] bg-[#EAF5FA] px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#468FAF]">
                <CheckCircle2 size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#243B53]">
                  Progress overview
                </p>
                <p className="mt-0.5 text-xs text-[#71899A]">
                  {completedCount} of {reminders.length} reminders completed
                </p>
              </div>
            </div>

            <p className="shrink-0 text-xl font-extrabold text-[#357B9B]">
              {completionPercentage}%
            </p>
          </div>

          {/* SEARCH & FILTER */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-xl font-extrabold text-[#243B53]">
                Your reminders
              </h2>
              <p className="mt-1 text-xs text-[#8293A3]">
                {filteredReminders.length} reminder
                {filteredReminders.length !== 1 ? 's' : ''} displayed
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative w-full sm:max-w-[300px]">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91A0AD]"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search reminders..."
                  className="h-11 w-full rounded-xl border border-[#DFEAF0] bg-white pl-10 pr-4 text-[13px] text-[#243B53] outline-none transition placeholder:text-[#A0AFBB] focus:border-[#A9D8E8] focus:ring-2 focus:ring-[#468FAF]/10"
                />
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-[#DFEAF0] bg-white p-1">
                <SlidersHorizontal
                  size={14}
                  className="ml-2 text-[#8293A3]"
                />

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="rounded-lg bg-transparent px-3 py-2 text-xs font-bold text-[#8293A3] outline-none"
                >
                  <option value="All">All reminders</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          {/* REMINDER CARDS */}
          {filteredReminders.length > 0 ? (
            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredReminders.map((reminder, index) => {
                const status = getStatus(reminder);

                const statusStyle = {
                  Completed: 'bg-[#EAF7F0] text-[#43865A]',
                  Overdue: 'bg-[#FFF0F0] text-[#D66A6A]',
                  Upcoming: 'bg-[#EAF5FA] text-[#468FAF]',
                };

                const borderStyle = {
                  Completed: 'bg-[#8ACBAA]',
                  Overdue: 'bg-[#E9A0A0]',
                  Upcoming: 'bg-[#A9D8E8]',
                };

                return (
                  <article
                    key={reminder.id}
                    className="group relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#DFEAF0] bg-white shadow-[0_3px_16px_rgba(36,59,83,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B9DCE9] hover:shadow-[0_12px_28px_rgba(36,59,83,0.08)]"
                  >
                    <div
                      className={`absolute left-0 top-0 h-full w-1 transition ${borderStyle[status]}`}
                    />

                    <div className="p-4 pl-5">

                      {/* CARD HEADER */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5FA] text-[#468FAF]">
                            <Bell size={19} />
                          </div>

                          <div className="min-w-0">
                            <div className="mb-0.5 flex items-center gap-2">
                              <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#A0AFBB]">
                                TASK {String(index + 1).padStart(2, '0')}
                              </span>

                              <span className="h-1 w-1 rounded-full bg-[#C6D6DF]" />

                              <span
                                className={`text-[9px] font-bold uppercase tracking-wider ${
                                  status === 'Completed'
                                    ? 'text-[#43865A]'
                                    : status === 'Overdue'
                                      ? 'text-[#D66A6A]'
                                      : 'text-[#468FAF]'
                                }`}
                              >
                                {status}
                              </span>
                            </div>

                            <h3 className="truncate text-base font-extrabold text-[#243B53]">
                              {reminder.title}
                            </h3>

                            <p className="truncate text-xs text-[#8293A3]">
                              {getVehicleName(reminder.vehicleId)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 gap-1">
                          <button
                            onClick={() => openEdit(reminder)}
                            title="Edit reminder"
                            className="rounded-lg p-2 text-[#8293A3] transition hover:bg-[#EAF5FA] hover:text-[#357B9B]"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            onClick={() => handleDelete(reminder.id)}
                            title="Delete reminder"
                            className="rounded-lg p-2 text-[#A0AFBB] transition hover:bg-[#FFF1F1] hover:text-[#D66A6A]"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      {/* DUE DATE */}
                      <div className="my-4 flex items-center justify-between gap-2 rounded-xl bg-[#F7FAFC] px-3 py-3">
                        <div>
                          <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                            DUE DATE
                          </p>

                          <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#243B53]">
                            <CalendarDays size={13} className="text-[#8293A3]" />
                            {formatDate(reminder.dueDate)}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[9px] font-extrabold ${statusStyle[status]}`}
                        >
                          {status.toUpperCase()}
                        </span>
                      </div>

                      {/* REMINDER DETAILS */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="min-w-0">
                          <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                            CATEGORY
                          </p>

                          <p className="truncate text-xs font-bold text-[#243B53]">
                            {reminder.category || 'General'}
                          </p>
                        </div>

                        <div>
                          <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                            ODOMETER
                          </p>

                          <p className="flex items-center gap-1 text-xs font-bold text-[#243B53]">
                            <Gauge size={12} className="text-[#8293A3]" />
                            {reminder.odometer
                              ? `${Number(reminder.odometer).toLocaleString('en-IN')} km`
                              : '—'}
                          </p>
                        </div>
                      </div>

                      {/* NOTES */}
                      {reminder.notes && (
                        <p className="mt-3 border-t border-[#EDF2F5] pt-3 text-xs leading-5 text-[#718597] line-clamp-2">
                          {reminder.notes}
                        </p>
                      )}

                      {/* COMPLETE ACTION */}
                      <div className="mt-4 border-t border-[#EDF2F5] pt-3">
                        <button
                          onClick={() => dispatch(toggleReminder(reminder.id))}
                          className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-[11px] font-bold transition ${
                            reminder.completed
                              ? 'border border-[#DFEAF0] bg-white text-[#718597] hover:bg-[#F5F9FB]'
                              : 'bg-[#EAF5FA] text-[#357B9B] hover:bg-[#DCEEF5]'
                          }`}
                        >
                          <CircleCheck size={14} />
                          {reminder.completed
                            ? 'Mark as pending'
                            : 'Mark as completed'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#C9DDE7] bg-white px-5 py-14 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF5FA] text-[#468FAF]">
                <CalendarDays size={25} />
              </div>

              <h3 className="font-heading text-lg font-extrabold text-[#243B53]">
                {reminders.length
                  ? 'No matching reminders.'
                  : 'Nothing to remind you yet.'}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#8293A3]">
                {reminders.length
                  ? 'Try another search term or select a different status.'
                  : 'Create your first reminder and stay ahead of your vehicle maintenance.'}
              </p>

              {!reminders.length && (
                <button
                  onClick={openAdd}
                  disabled={!vehicles.length}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#468FAF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#357B9B] disabled:opacity-50"
                >
                  <Plus size={16} />
                  Add your first reminder
                </button>
              )}

              {!vehicles.length && !reminders.length && (
                <p className="mt-3 text-xs text-[#D66A6A]">
                  Add a vehicle first to create a reminder.
                </p>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ADD / EDIT REMINDER MODAL */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#172F43]/40 p-4 backdrop-blur-[5px]"
          onMouseDown={(e) =>
            e.target === e.currentTarget && closeForm()
          }
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-[0_25px_80px_rgba(20,45,65,0.2)]">
            <div className="flex items-start justify-between border-b border-[#EDF2F5] px-6 py-6 sm:px-8">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#468FAF]">
                  AUTOMATE / REMINDERS
                </p>

                <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#243B53]">
                  {editingId ? 'Edit reminder' : 'Create reminder'}
                </h2>

                <p className="mt-1 text-xs text-[#8293A3]">
                  Keep track of your next vehicle maintenance task.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl bg-[#F2F7FA] p-2.5 text-[#8293A3] hover:bg-[#E5F0F5]"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 px-6 py-7 sm:px-8"
            >
              <div>
                <label className={labelClass}>VEHICLE</label>
                <select
                  name="vehicleId"
                  value={form.vehicleId}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Choose vehicle</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} — {v.registrationNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>REMINDER TITLE</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Renew vehicle insurance"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>CATEGORY</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>DUE DATE</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>ODOMETER (KM)</label>
                  <input
                    type="number"
                    min="0"
                    name="odometer"
                    value={form.odometer}
                    onChange={handleChange}
                    placeholder="e.g. 20000"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>NOTES</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Additional reminder details..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#EDF2F5] pt-6 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-[#DFEAF0] px-6 py-3 text-sm font-bold text-[#718597] hover:bg-[#F5F9FB]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[#468FAF] px-7 py-3 text-sm font-bold text-white hover:bg-[#357B9B]"
                >
                  {editingId ? 'Save changes' : 'Create reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RemindersPage;
