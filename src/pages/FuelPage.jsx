
import Navbar from '../components/common/Navbar';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus, Search, Pencil, Trash2, X,
  Fuel, Wallet, Gauge, SlidersHorizontal,
  CalendarDays,
} from 'lucide-react';

import {
  addFuelLog,
  updateFuelLog,
  deleteFuelLog,
} from '../redux/tempSlice';

const initialForm = {
  vehicleId: '',
  date: new Date().toISOString().split('T')[0],
  fuelType: 'Petrol',
  litres: '',
  pricePerLitre: '',
  totalCost: '',
  odometer: '',
  station: '',
};

const fuelTypes = ['Petrol', 'Diesel', 'CNG', 'Electric'];

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const FuelPage = () => {
  const dispatch = useDispatch();

  const vehicles = useSelector(
    (state) => state.vehicles.vehicles || []
  );

  const fuelLogs = useSelector(
    (state) => state.vehicles.fuelLogs || []
  );

  const [search, setSearch] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const totalExpenses = fuelLogs.reduce(
    (sum, log) => sum + Number(log.totalCost || 0),
    0
  );

  const totalLitres = fuelLogs.reduce(
    (sum, log) => sum + Number(log.litres || 0),
    0
  );

  const averagePrice = totalLitres
    ? totalExpenses / totalLitres
    : 0;

  const getVehicleName = (id) => {
    const vehicle = vehicles.find(
      (v) => String(v.id) === String(id)
    );

    return vehicle?.name || vehicle?.registrationNumber || 'Unknown vehicle';
  };

  const filteredLogs = useMemo(() => {
    return [...fuelLogs]
      .filter((log) => {
        const text = [
          log.fuelType,
          log.station,
          log.date,
          getVehicleName(log.vehicleId),
        ].join(' ').toLowerCase();

        const matchesSearch = text.includes(search.toLowerCase());

        const matchesVehicle =
          vehicleFilter === 'All' ||
          String(log.vehicleId) === String(vehicleFilter);

        return matchesSearch && matchesVehicle;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [fuelLogs, vehicles, search, vehicleFilter]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const next = { ...prev, [name]: value };

      if (name === 'litres' || name === 'pricePerLitre') {
        const litres = Number(
          name === 'litres' ? value : prev.litres
        );

        const price = Number(
          name === 'pricePerLitre' ? value : prev.pricePerLitre
        );

        next.totalCost =
          litres > 0 && price > 0
            ? (litres * price).toFixed(2)
            : '';
      }

      return next;
    });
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
      date: log.date || '',
      fuelType: log.fuelType || 'Petrol',
      litres: log.litres ?? '',
      pricePerLitre: log.pricePerLitre ?? '',
      totalCost: log.totalCost ?? '',
      odometer: log.odometer ?? '',
      station: log.station || '',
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

    const litres = Number(form.litres);
    const totalCost = Number(form.totalCost);

    if (!form.vehicleId || !form.date || litres <= 0 || totalCost <= 0) {
      return;
    }

    const data = {
      ...form,
      litres,
      totalCost,
      pricePerLitre: Number(
        form.pricePerLitre || totalCost / litres
      ),
      odometer: Number(form.odometer || 0),
    };

    if (editingId) {
      dispatch(updateFuelLog({ ...data, id: editingId }));
    } else {
      dispatch(addFuelLog(data));
    }

    closeForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this fuel record?')) {
      dispatch(deleteFuelLog(id));
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DFEAF0] bg-[#F8FBFD] px-4 py-3 text-sm text-[#243B53] outline-none transition placeholder:text-[#A0AFBB] focus:border-[#468FAF] focus:ring-4 focus:ring-[#468FAF]/10';

  const labelClass =
    'mb-2 block text-xs font-bold tracking-wide text-[#526A7E]';

  const stats = [
    {
      label: 'TOTAL FUEL EXPENSES',
      value: money(totalExpenses),
      suffix: 'overall spending',
      Icon: Wallet,
    },
    {
      label: 'TOTAL FUEL FILLED',
      value: `${totalLitres.toLocaleString('en-IN', {
        maximumFractionDigits: 2,
      })} L`,
      suffix: 'litres recorded',
      Icon: Fuel,
    },
    {
      label: 'AVERAGE PRICE / LITRE',
      value: money(averagePrice),
      suffix: 'weighted average',
      Icon: Gauge,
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
                  AUTOMATE / FUEL LOG
                </p>
              </div>

              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#243B53] md:text-4xl">
                Fuel records<span className="text-[#468FAF]">.</span>
              </h1>

              <p className="mt-2 text-sm text-[#8293A3]">
                Every litre and expense, organised in one place.
              </p>
            </div>

            <button
              onClick={openAdd}
              disabled={!vehicles.length}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#468FAF] px-5 py-3.5 text-sm font-bold text-white shadow-[0_7px_20px_rgba(70,143,175,0.2)] transition hover:-translate-y-0.5 hover:bg-[#357B9B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              Add fuel entry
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
                    <span className="text-[30px] font-extrabold leading-tight text-[#243B53]">
                      {value}
                    </span>
                    <span className="text-xs text-[#91A0AD]">
                      {suffix}
                    </span>
                  </div>

                  
                </div>
              ))}
            </div>
          </section>

          {/* SEARCH & FILTER */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-xl font-extrabold text-[#243B53]">
                Fuel collection
              </h2>
              <p className="mt-1 text-xs text-[#8293A3]">
                {filteredLogs.length} fuel entr{filteredLogs.length === 1 ? 'y' : 'ies'} displayed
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
                  placeholder="Search fuel records..."
                  className="h-11 w-full rounded-xl border border-[#DFEAF0] bg-white pl-10 pr-4 text-[13px] text-[#243B53] outline-none transition placeholder:text-[#A0AFBB] focus:border-[#A9D8E8] focus:ring-2 focus:ring-[#468FAF]/10"
                />
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-[#DFEAF0] bg-white p-1">
                <SlidersHorizontal
                  size={14}
                  className="ml-2 text-[#8293A3]"
                />
                <select
                  value={vehicleFilter}
                  onChange={(e) => setVehicleFilter(e.target.value)}
                  className="max-w-[190px] rounded-lg bg-transparent px-3 py-2 text-xs font-bold text-[#8293A3] outline-none"
                >
                  <option value="All">All vehicles</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} — {v.registrationNumber}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* FUEL CARDS */}
          {filteredLogs.length > 0 ? (
            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredLogs.map((log, index) => (
                <article
                  key={log.id}
                  className="group relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#DFEAF0] bg-white shadow-[0_3px_16px_rgba(36,59,83,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B9DCE9] hover:shadow-[0_12px_28px_rgba(36,59,83,0.08)]"
                >
                  <div className="absolute left-0 top-0 h-full w-1 bg-[#A9D8E8] transition group-hover:bg-[#468FAF]" />

                  <div className="p-4 pl-5">

                    {/* CARD HEADER */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5FA] text-[#468FAF]">
                          <Fuel size={19} />
                        </div>

                        <div className="min-w-0">
                          <div className="mb-0.5 flex items-center gap-2">
                            <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#A0AFBB]">
                              FUEL {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="h-1 w-1 rounded-full bg-[#C6D6DF]" />
                            <span className="text-[9px] font-bold uppercase tracking-wider text-[#468FAF]">
                              {log.fuelType}
                            </span>
                          </div>

                          <h3 className="truncate text-base font-extrabold text-[#243B53]">
                            {log.fuelType} refuelling
                          </h3>

                          <p className="truncate text-xs text-[#8293A3]">
                            {getVehicleName(log.vehicleId)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-1">
                        <button
                          onClick={() => openEdit(log)}
                          title="Edit fuel entry"
                          className="rounded-lg p-2 text-[#8293A3] transition hover:bg-[#EAF5FA] hover:text-[#357B9B]"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => handleDelete(log.id)}
                          title="Delete fuel entry"
                          className="rounded-lg p-2 text-[#A0AFBB] transition hover:bg-[#FFF1F1] hover:text-[#D66A6A]"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* COST */}
                    <div className="my-4 flex items-center justify-between rounded-xl bg-[#F7FAFC] px-3 py-3">
                      <div>
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          TOTAL FUEL COST
                        </p>
                        <p className="text-lg font-extrabold text-[#243B53]">
                          {money(log.totalCost)}
                        </p>
                      </div>

                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF5FA] text-[#468FAF]">
                        <Wallet size={17} />
                      </div>
                    </div>

                    {/* FUEL DETAILS */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                      <div>
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          DATE
                        </p>
                        <p className="flex items-center gap-1.5 text-xs font-bold text-[#243B53]">
                          <CalendarDays size={12} className="shrink-0 text-[#8293A3]" />
                          {formatDate(log.date)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          QUANTITY
                        </p>
                        <p className="text-xs font-bold text-[#243B53]">
                          {log.litres || 0} L
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          PRICE / LITRE
                        </p>
                        <p className="text-xs font-bold text-[#243B53]">
                          {money(log.pricePerLitre)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          ODOMETER
                        </p>
                        <p className="flex items-center gap-1 text-xs font-bold text-[#243B53]">
                          <Gauge size={12} className="text-[#8293A3]" />
                          {log.odometer
                            ? `${Number(log.odometer).toLocaleString('en-IN')} km`
                            : '—'}
                        </p>
                      </div>
                    </div>

                    {/* FOOTER */}
                    <div className="mt-4 border-t border-[#EDF2F5] pt-3">
                      <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                        FUEL STATION
                      </p>
                      <p className="truncate text-xs font-semibold text-[#526A7E]">
                        {log.station || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#C9DDE7] bg-white px-5 py-16 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF5FA] text-[#468FAF]">
                <Fuel size={25} />
              </div>

              <h3 className="font-heading text-lg font-extrabold text-[#243B53]">
                {fuelLogs.length
                  ? 'No matching fuel entries.'
                  : 'Your fuel records start here.'}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#8293A3]">
                {fuelLogs.length
                  ? 'Try another search term or select a different vehicle.'
                  : 'Add your first fuel entry and keep track of your vehicle fuel expenses in one place.'}
              </p>

              {!fuelLogs.length && (
                <button
                  onClick={openAdd}
                  disabled={!vehicles.length}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#468FAF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#357B9B] disabled:opacity-50"
                >
                  <Plus size={16} />
                  Add your first entry
                </button>
              )}

              {!vehicles.length && !fuelLogs.length && (
                <p className="mt-3 text-xs text-[#D66A6A]">
                  Add a vehicle first to record fuel details.
                </p>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ADD / EDIT FUEL MODAL */}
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
                  AUTOMATE / FUEL LOG
                </p>

                <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#243B53]">
                  {editingId ? 'Edit fuel entry' : 'Add fuel entry'}
                </h2>

                <p className="mt-1 text-xs text-[#8293A3]">
                  Enter your refuelling details below.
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

            <form onSubmit={handleSubmit} className="space-y-5 px-6 py-7 sm:px-8">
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
                  <label className={labelClass}>FUEL TYPE</label>
                  <select
                    name="fuelType"
                    value={form.fuelType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {fuelTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>DATE</label>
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
                  <label className={labelClass}>LITRES</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    name="litres"
                    value={form.litres}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 10"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>PRICE PER LITRE (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="pricePerLitre"
                    value={form.pricePerLitre}
                    onChange={handleChange}
                    placeholder="e.g. 102"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>TOTAL COST (₹)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  name="totalCost"
                  value={form.totalCost}
                  onChange={handleChange}
                  required
                  placeholder="Calculated from litres × price"
                  className={inputClass}
                />
                <p className="mt-1.5 text-[10px] text-[#91A0AD]">
                  Automatically calculated when litres and price per litre are entered. You can also edit it.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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

                <div>
                  <label className={labelClass}>FUEL STATION</label>
                  <input
                    name="station"
                    value={form.station}
                    onChange={handleChange}
                    placeholder="Station name"
                    className={inputClass}
                  />
                </div>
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
                  {editingId ? 'Save changes' : 'Add fuel entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FuelPage;
