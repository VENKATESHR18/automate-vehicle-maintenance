
import Navbar from '../components/common/Navbar';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus, Search, Pencil, Trash2, X,
  Wrench, IndianRupee, CarFront,
  SlidersHorizontal, CalendarDays, Gauge,
} from 'lucide-react';

import {
  addServiceLog,
  updateServiceLog,
  deleteServiceLog,
} from '../redux/tempSlice';

const serviceTypes = [
  'General Service',
  'Oil Change',
  'Engine Repair',
  'Brake Service',
  'Tyre Replacement',
  'Battery Service',
  'AC Service',
  'Other',
];

const initialForm = {
  vehicleId: '',
  serviceType: '',
  date: new Date().toISOString().split('T')[0],
  cost: '',
  odometer: '',
  workshop: '',
  notes: '',
};

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const ServicesPage = () => {
  const dispatch = useDispatch();

  const vehicles = useSelector(
    (state) => state.vehicles.vehicles || []
  );

  const serviceLogs = useSelector(
    (state) => state.vehicles.serviceLogs || []
  );

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const totalCost = serviceLogs.reduce(
    (sum, log) => sum + Number(log.cost || 0),
    0
  );

  const servicedVehicles = new Set(
    serviceLogs.map((log) => String(log.vehicleId))
  ).size;

  const getVehicleName = (id) => {
    const vehicle = vehicles.find(
      (v) => String(v.id) === String(id)
    );

    return vehicle?.name || vehicle?.registrationNumber || 'Unknown vehicle';
  };

  const filteredLogs = useMemo(() => {
    return [...serviceLogs]
      .filter((log) => {
        const text = [
          log.serviceType,
          log.workshop,
          getVehicleName(log.vehicleId),
        ].join(' ').toLowerCase();

        return (
          text.includes(search.toLowerCase()) &&
          (filter === 'All' || log.serviceType === filter)
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [serviceLogs, vehicles, search, filter]);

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

  const openEdit = (log) => {
    setEditingId(log.id);

    setForm({
      vehicleId: log.vehicleId || '',
      serviceType: log.serviceType || '',
      date: log.date || '',
      cost: log.cost ?? '',
      odometer: log.odometer ?? '',
      workshop: log.workshop || '',
      notes: log.notes || '',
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

    if (
      !form.vehicleId ||
      !form.serviceType ||
      !form.date ||
      form.cost === ''
    ) {
      return;
    }

    const data = {
      ...form,
      cost: Number(form.cost),
      odometer: Number(form.odometer || 0),
    };

    if (editingId) {
      dispatch(updateServiceLog({ ...data, id: editingId }));
    } else {
      dispatch(addServiceLog(data));
    }

    closeForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this service record?')) {
      dispatch(deleteServiceLog(id));
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DFEAF0] bg-[#F8FBFD] px-4 py-3 text-sm text-[#243B53] outline-none transition placeholder:text-[#A0AFBB] focus:border-[#468FAF] focus:ring-4 focus:ring-[#468FAF]/10';

  const labelClass =
    'mb-2 block text-xs font-bold tracking-wide text-[#526A7E]';

  const stats = [
    {
      label: 'TOTAL SERVICES',
      value: String(serviceLogs.length).padStart(2, '0'),
      suffix: 'records',
      Icon: Wrench,
      percentage: 100,
    },
    {
      label: 'TOTAL SPENT',
      value: money(totalCost),
      suffix: 'maintenance cost',
      Icon: IndianRupee,
      percentage: totalCost ? 100 : 0,
    },
    {
      label: 'VEHICLES SERVICED',
      value: String(servicedVehicles).padStart(2, '0'),
      suffix: 'vehicles',
      Icon: CarFront,
      percentage: vehicles.length
        ? Math.min((servicedVehicles / vehicles.length) * 100, 100)
        : 0,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F9FC]">
      <Navbar />

      <main className="px-5 pb-8 pt-8 md:px-9 lg:px-12">
        <div className="mx-auto max-w-7xl">

          {/* PAGE HEADING */}
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#468FAF]" />
                <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#468FAF]">
                  AUTOMATE / MAINTENANCE
                </p>
              </div>

              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#243B53] md:text-4xl">
                Service history<span className="text-[#468FAF]">.</span>
              </h1>

              <p className="mt-2 text-sm text-[#8293A3]">
                Every service, organised in one place.
              </p>
            </div>

            <button
              onClick={openAdd}
              disabled={!vehicles.length}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#468FAF] px-5 py-3.5 text-sm font-bold text-white shadow-[0_7px_20px_rgba(70,143,175,0.2)] transition hover:-translate-y-0.5 hover:bg-[#357B9B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              Add a service
            </button>
          </div>

          
{/* SERVICES OVERVIEW */}
<div className="mb-8 overflow-hidden rounded-[26px] border border-[#DCE9EF] bg-white">
  <div className="grid grid-cols-1 md:grid-cols-3">

    {/* TOTAL SERVICES */}
    <div className="border-b border-[#E8EFF3] px-7 py-7 md:border-b-0 md:border-r">
      <div className="flex items-center gap-2">
        <Wrench size={17} className="text-[#468FAF]" />
        <p className="text-xs font-bold tracking-[0.12em] text-[#8293A3]">
          TOTAL SERVICES
        </p>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-[38px] font-extrabold leading-none text-[#243B53]">
          {String(serviceLogs.length).padStart(2, '0')}
        </span>
        <span className="text-sm text-[#91A0AD]">
          Service records
        </span>
      </div>

      
    </div>

    {/* TOTAL SPENT */}
    <div className="border-b border-[#E8EFF3] px-7 py-7 md:border-b-0 md:border-r">
      <div className="flex items-center gap-2">
        <IndianRupee size={17} className="" />
        <p className="text-xs font-bold tracking-[0.12em] text-[#8293A3]">
          TOTAL SPENT
        </p>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-[38px] font-extrabold leading-none text-[#243B53]">
          ₹{Number(totalCost).toLocaleString('en-IN')}
        </span>
      </div>
    </div>

    {/* VEHICLES SERVICED */}
    <div className="px-7 py-7">
      <div className="flex items-center gap-2">
        <CarFront size={17} className="text-[#5C9CA5]" />
        <p className="text-xs font-bold tracking-[0.12em] text-[#8293A3]">
          VEHICLES SERVICED
        </p>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-[38px] font-extrabold leading-none text-[#243B53]">
          {String(servicedVehicles).padStart(2, '0')}
        </span>
        <span className="text-sm text-[#91A0AD]">
          Unique vehicles
        </span>
      </div>

    </div>

  </div>
</div>


          {/* COLLECTION CONTROLS */}
          <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-heading text-xl font-extrabold text-[#243B53]">
                Maintenance records
              </h2>

              <p className="mt-1 text-xs text-[#8293A3]">
                {filteredLogs.length} service{filteredLogs.length !== 1 ? 's' : ''} displayed
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91A4B2]"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your services..."
                  className="w-full rounded-xl border border-[#DFEAF0] bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#468FAF] focus:ring-4 focus:ring-[#468FAF]/10 sm:w-64"
                />
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-[#DFEAF0] bg-white p-1">
                <SlidersHorizontal
                  size={15}
                  className="ml-2 mr-1 text-[#8293A3]"
                />

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="max-w-[180px] rounded-lg bg-transparent px-3 py-2 text-xs font-bold text-[#8293A3] outline-none"
                >
                  <option value="All">All services</option>

                  {serviceTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* COMPACT SERVICE RECORD CARDS */}
          {filteredLogs.length > 0 ? (
            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredLogs.map((log, index) => (
                <article
                  key={log.id}
                  className="group relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#DFEAF0] bg-white shadow-[0_3px_16px_rgba(36,59,83,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B9DCE9] hover:shadow-[0_12px_28px_rgba(36,59,83,0.08)]"
                >
                  {/* LEFT ACCENT ONLY */}
                  <div className="absolute left-0 top-0 h-full w-1 bg-[#A9D8E8] transition group-hover:bg-[#468FAF]" />

                  <div className="p-4 pl-5">

                    {/* CARD HEADER */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5FA] text-[#468FAF]">
                          <Wrench size={19} />
                        </div>

                        <div className="min-w-0">
                          <p className="mb-0.5 text-[9px] font-extrabold tracking-[0.14em] text-[#A0AFBB]">
                            SERVICE {String(index + 1).padStart(2, '0')}
                          </p>

                          <h3 className="truncate text-sm font-extrabold text-[#243B53]">
                            {log.serviceType}
                          </h3>

                          <p className="truncate text-xs text-[#8293A3]">
                            {getVehicleName(log.vehicleId)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-1">
                        <button
                          onClick={() => openEdit(log)}
                          title="Edit service"
                          className="rounded-lg p-2 text-[#8293A3] transition hover:bg-[#EAF5FA] hover:text-[#357B9B]"
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          onClick={() => handleDelete(log.id)}
                          title="Delete service"
                          className="rounded-lg p-2 text-[#A0AFBB] transition hover:bg-[#FFF1F1] hover:text-[#D66A6A]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* COST */}
                    <div className="my-4 flex items-center justify-between rounded-xl bg-[#F7FAFC] px-3 py-3">
                      <div>
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          SERVICE COST
                        </p>

                        <p className="text-lg font-extrabold text-[#243B53]">
                          {money(log.cost)}
                        </p>
                      </div>

                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF5FA] text-[#468FAF]">
                        <IndianRupee size={17} />
                      </div>
                    </div>

                    {/* COMPACT DETAILS */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="min-w-0">
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          SERVICE DATE
                        </p>

                        <p className="flex items-center gap-1.5 truncate text-xs font-bold text-[#243B53]">
                          <CalendarDays size={12} className="shrink-0 text-[#8293A3]" />
                          {formatDate(log.date)}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          ODOMETER
                        </p>

                        <p className="flex items-center gap-1.5 truncate text-xs font-bold text-[#243B53]">
                          <Gauge size={12} className="shrink-0 text-[#8293A3]" />
                          {log.odometer
                            ? `${Number(log.odometer).toLocaleString('en-IN')} km`
                            : '—'}
                        </p>
                      </div>
                    </div>

                    {/* WORKSHOP */}
                    <div className="mt-3 border-t border-[#EDF2F5] pt-3">
                      <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                        WORKSHOP
                      </p>

                      <p className="truncate text-xs font-bold text-[#243B53]">
                        {log.workshop || 'Not specified'}
                      </p>
                    </div>

                    {log.notes && (
                      <p className="mt-3 line-clamp-2 border-t border-[#EDF2F5] pt-3 text-xs leading-5 text-[#8293A3]">
                        {log.notes}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#C9DDE7] bg-white px-5 py-16 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF5FA]">
                <Plus size={28} className="text-[#468FAF]" />
              </div>

              <h3 className="font-heading text-xl font-extrabold text-[#243B53]">
                {serviceLogs.length
                  ? 'No matching services.'
                  : 'Your service history starts here.'}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#8293A3]">
                {serviceLogs.length
                  ? 'Try another search term or select a different service type.'
                  : 'Add your first service record and keep your vehicle maintenance organised in one place.'}
              </p>

              {!serviceLogs.length && (
                <button
                  onClick={openAdd}
                  disabled={!vehicles.length}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#468FAF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#357B9B] disabled:opacity-50"
                >
                  <Plus size={17} />
                  Add your first service
                </button>
              )}

              {!vehicles.length && !serviceLogs.length && (
                <p className="mt-3 text-xs text-[#D66A6A]">
                  Add a vehicle first to record a service.
                </p>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ADD / EDIT MODAL */}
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
                  AUTOMATE / MAINTENANCE
                </p>

                <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#243B53]">
                  {editingId ? 'Edit service' : 'Add a service'}
                </h2>

                <p className="mt-1 text-xs text-[#8293A3]">
                  Enter your maintenance details below.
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

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>SERVICE TYPE</label>

                  <select
                    name="serviceType"
                    value={form.serviceType}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Choose service</option>

                    {serviceTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>SERVICE DATE</label>

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>COST (₹)</label>

                  <input
                    type="number"
                    min="0"
                    name="cost"
                    value={form.cost}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 2500"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>ODOMETER (KM)</label>

                  <input
                    type="number"
                    min="0"
                    name="odometer"
                    value={form.odometer}
                    onChange={handleChange}
                    placeholder="e.g. 15000"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>WORKSHOP</label>

                <input
                  name="workshop"
                  value={form.workshop}
                  onChange={handleChange}
                  placeholder="Workshop name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>NOTES</label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Additional service details..."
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
                  {editingId ? 'Save changes' : 'Add service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServicesPage;
