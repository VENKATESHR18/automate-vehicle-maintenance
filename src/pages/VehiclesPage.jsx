
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from '../components/common/Navbar';

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Fuel,
  Hash,
  ArrowUpRight,
  SlidersHorizontal,
  Wrench,
  Bell,
  Gauge,
  Clock3,
  CarFront,
  Bike,
  Car,
  ChevronDown,
} from 'lucide-react';

import {
  addVehicle,
  updateVehicle,
  deleteVehicle,
} from '../redux/tempSlice';

const initialForm = {
  name: '',
  type: 'Car',
  brand: '',
  model: '',
  registrationNumber: '',
  year: '',
  fuelType: 'Petrol',
};

const VehiclesPage = () => {
  const dispatch = useDispatch();

  const vehicles = useSelector(
    (state) => state.vehicles.vehicles || []
  );

  const serviceLogs = useSelector(
    (state) => state.vehicles.serviceLogs || []
  );

  const fuelLogs = useSelector(
    (state) => state.vehicles.fuelLogs || []
  );

  const reminders = useSelector(
    (state) => state.vehicles.reminders || []
  );

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [activeTab, setActiveTab] = useState('services');

  const selectedVehicle = vehicles.find(
    (vehicle) => String(vehicle.id) === String(selectedVehicleId)
  );

  // Overview counts
  const carCount = vehicles.filter(
    (vehicle) => vehicle.type === 'Car'
  ).length;

  const bikeCount = vehicles.filter(
    (vehicle) => vehicle.type === 'Bike'
  ).length;

  const overviewItems = [
    {
      label: 'TOTAL VEHICLES',
      value: vehicles.length,
      description: 'Registered vehicles',
      icon: CarFront,
      iconBg: 'bg-[#EAF5FA]',
      iconColor: 'text-[#468FAF]',
    },
    {
      label: 'CARS',
      value: carCount,
      description: 'Four-wheelers',
      icon: Car,
      iconBg: 'bg-[#EDF5FB]',
      iconColor: 'text-[#5485B0]',
    },
    {
      label: 'BIKES',
      value: bikeCount,
      description: 'Two-wheelers',
      icon: Bike,
      iconBg: 'bg-[#F0F7F8]',
      iconColor: 'text-[#5C9CA5]',
    },
  ];

  // Search and filter
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const searchText = [
        vehicle.name,
        vehicle.brand,
        vehicle.model,
        vehicle.registrationNumber,
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      );

      const matchesFilter =
        filter === 'All' || vehicle.type === filter;

      return matchesSearch && matchesFilter;
    });
  }, [vehicles, search, filter]);

  // Selected vehicle records
  const vehicleServices = selectedVehicle
    ? serviceLogs.filter(
        (record) =>
          String(record.vehicleId) === String(selectedVehicle.id)
      )
    : [];

  const vehicleFuel = selectedVehicle
    ? fuelLogs.filter(
        (record) =>
          String(record.vehicleId) === String(selectedVehicle.id)
      )
    : [];

  const vehicleReminders = selectedVehicle
    ? reminders.filter(
        (record) =>
          String(record.vehicleId) === String(selectedVehicle.id)
      )
    : [];

  const tabs = [
    {
      id: 'services',
      label: 'Services',
      count: vehicleServices.length,
      icon: Wrench,
    },
    {
      id: 'fuel',
      label: 'Fuel',
      count: vehicleFuel.length,
      icon: Fuel,
    },
    {
      id: 'reminders',
      label: 'Reminders',
      count: vehicleReminders.length,
      icon: Bell,
    },
  ];

  const activeRecords =
    activeTab === 'services'
      ? vehicleServices
      : activeTab === 'fuel'
      ? vehicleFuel
      : vehicleReminders;

  // Form handlers
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const handleEdit = (vehicle) => {
    setEditingId(vehicle.id);

    setForm({
      name: vehicle.name || '',
      type: vehicle.type || 'Car',
      brand: vehicle.brand || '',
      model: vehicle.model || '',
      registrationNumber: vehicle.registrationNumber || '',
      year: vehicle.year || '',
      fuelType: vehicle.fuelType || 'Petrol',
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

    const vehicleData = {
      ...form,
      name: form.name.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      registrationNumber: form.registrationNumber
        .trim()
        .toUpperCase(),
      year: Number(form.year),
    };

    if (editingId) {
      dispatch(
        updateVehicle({
          ...vehicleData,
          id: editingId,
        })
      );
    } else {
      dispatch(addVehicle(vehicleData));
    }

    closeForm();
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this vehicle?'
    );

    if (!confirmed) return;

    dispatch(deleteVehicle(id));

    if (String(selectedVehicleId) === String(id)) {
      setSelectedVehicleId(null);
    }
  };

  const openDetails = (vehicle) => {
    setSelectedVehicleId(vehicle.id);
    setActiveTab('services');
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

  const inputClass =
    'w-full rounded-xl border border-[#DFEAF0] bg-[#F8FBFD] px-4 py-3 text-sm text-[#243B53] outline-none transition placeholder:text-[#A0AFBB] focus:border-[#468FAF] focus:ring-4 focus:ring-[#468FAF]/10';

  const labelClass =
    'mb-2 block text-[10px] font-extrabold tracking-[0.12em] text-[#8293A3]';

  return (
    <div className="min-h-screen bg-[#F4F9FC]">
      <Navbar />

      <main className="px-5 pb-10 pt-7 md:px-9 lg:px-12">
        <div className="mx-auto max-w-7xl">

          {/* PAGE HEADER */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#468FAF]" />
                <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#468FAF]">
                  AUTOMATE / GARAGE
                </p>
              </div>

              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#243B53] md:text-4xl">
                Your vehicles<span className="text-[#468FAF]">.</span>
              </h1>

              <p className="mt-1.5 text-sm text-[#8293A3]">
                Everything you own, organised in one place.
              </p>
            </div>

            <button
              onClick={openAddForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#468FAF] px-5 py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(70,143,175,0.18)] transition hover:-translate-y-0.5 hover:bg-[#357B9B]"
            >
              <Plus size={17} />
              Add a vehicle
            </button>
          </div>

          {/* OVERVIEW */}
<div className="mb-8 overflow-hidden rounded-[26px] border border-[#DCE9EF] bg-white">
  <div className="grid grid-cols-1 md:grid-cols-3">

    {/* TOTAL VEHICLES */}
    <div className="border-b border-[#E8EFF3] px-7 py-7 md:border-b-0 md:border-r">
      <div className="flex items-center gap-2">
        <CarFront size={17} className="text-[#468FAF]" />
        <p className="text-xs font-bold tracking-[0.12em] text-[#8293A3]">
          TOTAL VEHICLES
        </p>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-[38px] font-extrabold leading-none text-[#243B53]">
          {String(vehicles.length).padStart(2, '0')}
        </span>
        <span className="text-sm text-[#91A0AD]">
          Registered vehicles
        </span>
      </div>

     
    </div>

    {/* CARS */}
    <div className="border-b border-[#E8EFF3] px-7 py-7 md:border-b-0 md:border-r">
      <div className="flex items-center gap-2">
        <Car size={17} className="text-[#5485B0]" />
        <p className="text-xs font-bold tracking-[0.12em] text-[#8293A3]">
          CARS
        </p>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-[38px] font-extrabold leading-none text-[#243B53]">
          {String(carCount).padStart(2, '0')}
        </span>
        <span className="text-sm text-[#91A0AD]">
          Four-wheelers
        </span>
      </div>

      
    </div>

    {/* BIKES */}
    <div className="px-7 py-7">
      <div className="flex items-center gap-2">
        <Bike size={17} className="text-[#5C9CA5]" />
        <p className="text-xs font-bold tracking-[0.12em] text-[#8293A3]">
          BIKES
        </p>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-[38px] font-extrabold leading-none text-[#243B53]">
          {String(bikeCount).padStart(2, '0')}
        </span>
        <span className="text-sm text-[#91A0AD]">
          Two-wheelers
        </span>
      </div>

      
    </div>

  </div>
</div>

{/* SEARCH & FILTER */}
<div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

  {/* SEARCH INPUT */}
  {/* SEARCH INPUT */}
<div className="relative w-full sm:max-w-[340px]">
  <Search
    size={16}
    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91A0AD]"
  />

  <input
    type="text"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search your garage..."
    className="h-11 w-full rounded-xl border border-[#DFEAF0] bg-white pl-10 pr-4 text-[13px] text-[#243B53] outline-none transition placeholder:text-[#A0AFBB] focus:border-[#A9D8E8] focus:ring-2 focus:ring-[#468FAF]/10"
  />

  <p className="mt-2 pl-1 text-[11px] text-[#91A0AD]">
    Search by vehicle name, brand, model or registration number.
  </p>
</div>

  {/* VEHICLE FILTER */}
  <div className="flex w-fit items-center gap-1 rounded-xl border border-[#DFEAF0] bg-white p-1">
    {[
      { label: 'All', value: 'All' },
      { label: 'Cars', value: 'Car' },
      { label: 'Bikes', value: 'Bike' },
    ].map((item) => (
      <button
        key={item.value}
        type="button"
        onClick={() => setFilter(item.value)}
        className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
          filter === item.value
            ? 'bg-[#EAF5FA] text-[#357B9B]'
            : 'text-[#8293A3] hover:bg-[#F7FAFC] hover:text-[#243B53]'
        }`}
      >
        {item.label}
      </button>
    ))}
  </div>

</div>

          {/* VEHICLE CARDS */}
          {filteredVehicles.length > 0 ? (
            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredVehicles.map((vehicle, index) => (
                <article
                  key={vehicle.id}
                  className="group relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#DFEAF0] bg-white shadow-[0_3px_16px_rgba(36,59,83,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B9DCE9] hover:shadow-[0_12px_28px_rgba(36,59,83,0.08)]"
                >
                  <div className="absolute left-0 top-0 h-full w-1 bg-[#A9D8E8] transition group-hover:bg-[#468FAF]" />

                  <div className="p-4 pl-5">

                    {/* CARD HEADER */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5FA] text-[#468FAF]">
                          {vehicle.type === 'Bike' ? (
                            <Bike size={19} />
                          ) : (
                            <CarFront size={19} />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="mb-0.5 flex items-center gap-2">
                            <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#A0AFBB]">
                              VEHICLE {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="h-1 w-1 rounded-full bg-[#C6D6DF]" />
                            <span className="text-[9px] font-bold uppercase tracking-wider text-[#468FAF]">
                              {vehicle.type}
                            </span>
                          </div>

                          <h3 className="truncate text-base font-extrabold text-[#243B53]">
                            {vehicle.name}
                          </h3>

                          <p className="truncate text-xs text-[#8293A3]">
                            {vehicle.brand} {vehicle.model}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-1">
                        <button
                          onClick={() => handleEdit(vehicle)}
                          title="Edit vehicle"
                          className="rounded-lg p-2 text-[#8293A3] transition hover:bg-[#EAF5FA] hover:text-[#357B9B]"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => handleDelete(vehicle.id)}
                          title="Delete vehicle"
                          className="rounded-lg p-2 text-[#A0AFBB] transition hover:bg-[#FFF1F1] hover:text-[#D66A6A]"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    

                    {/* COMPACT INFORMATION */}
                    <div className="my-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F7FAFC] px-3 py-3">
                      <div className="min-w-0">
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          REGISTRATION
                        </p>
                        <p className="truncate text-xs font-extrabold tracking-wide text-[#243B53]">
                          {vehicle.registrationNumber}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          YEAR
                        </p>
                        <p className="text-xs font-bold text-[#243B53]">
                          {vehicle.year || '—'}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[9px] font-bold tracking-wide text-[#A0AFBB]">
                          FUEL TYPE
                        </p>
                        <p className="text-xs font-bold text-[#243B53]">
                          {vehicle.fuelType || '—'}
                        </p>
                      </div>
                    </div>

                    {/* CARD FOOTER */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-[#A0AFBB]">
                        AUTOMATE garage
                      </span>

                      <button
                        type="button"
                        onClick={() => openDetails(vehicle)}
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#468FAF] transition hover:text-[#357B9B]"
                      >
                        Vehicle details
                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#C9DDE7] bg-white px-5 py-14 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF5FA] text-[#468FAF]">
                <CarFront size={25} />
              </div>

              <h3 className="text-lg font-extrabold text-[#243B53]">
                {vehicles.length === 0
                  ? 'Your garage starts here.'
                  : 'No matching vehicles.'}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#8293A3]">
                {vehicles.length === 0
                  ? 'Add your first vehicle and keep all its details organised in one place.'
                  : 'Try another search term or select a different vehicle type.'}
              </p>

              {vehicles.length === 0 && (
                <button
                  onClick={openAddForm}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#468FAF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#357B9B]"
                >
                  <Plus size={16} />
                  Add your first vehicle
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      {/* VEHICLE DETAILS MODAL */}
      {selectedVehicle && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#172F43]/45 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedVehicleId(null);
            }
          }}
        >
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">

            {/* DETAILS HEADER */}
            <div className="flex items-start justify-between border-b border-[#EDF2F5] px-6 py-5 sm:px-8">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#468FAF]">
                  AUTOMATE / VEHICLE PROFILE
                </p>

                <h2 className="mt-2 text-xl font-extrabold text-[#243B53]">
                  {selectedVehicle.name}
                </h2>

                <p className="mt-1 text-xs text-[#8293A3]">
                  {selectedVehicle.brand} {selectedVehicle.model}
                  {' · '}
                  {selectedVehicle.registrationNumber}
                </p>
              </div>

              <button
                onClick={() => setSelectedVehicleId(null)}
                className="rounded-xl bg-[#F2F7FA] p-2.5 text-[#8293A3] transition hover:bg-[#E5F0F5]"
              >
                <X size={18} />
              </button>
            </div>

            {/* VEHICLE SUMMARY */}
            <div className="grid grid-cols-3 gap-3 border-b border-[#EDF2F5] bg-[#F8FBFD] px-6 py-4 sm:px-8">
              <div>
                <p className="text-[9px] font-bold tracking-wider text-[#A0AFBB]">
                  REGISTRATION
                </p>
                <p className="mt-1 text-xs font-bold text-[#243B53]">
                  {selectedVehicle.registrationNumber}
                </p>
              </div>

              <div>
                <p className="text-[9px] font-bold tracking-wider text-[#A0AFBB]">
                  YEAR
                </p>
                <p className="mt-1 text-xs font-bold text-[#243B53]">
                  {selectedVehicle.year || '—'}
                </p>
              </div>

              <div>
                <p className="text-[9px] font-bold tracking-wider text-[#A0AFBB]">
                  FUEL TYPE
                </p>
                <p className="mt-1 text-xs font-bold text-[#243B53]">
                  {selectedVehicle.fuelType || '—'}
                </p>
              </div>
            </div>

            {/* RECORD TABS */}
            <div className="flex gap-2 overflow-x-auto border-b border-[#EDF2F5] px-6 py-4 sm:px-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                      activeTab === tab.id
                        ? 'bg-[#E7F3F8] text-[#357B9B]'
                        : 'text-[#8293A3] hover:bg-[#F5F9FB]'
                    }`}
                  >
                    <Icon size={15} />
                    {tab.label}
                    <span className="rounded-md bg-white/80 px-2 py-0.5 text-[10px]">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* RECORD CONTENT */}
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-6 sm:p-8">

              {activeRecords.length > 0 ? (
                activeRecords.map((record) => (
                  <div
                    key={record.id}
                    className="rounded-2xl border border-[#DFEAF0] bg-[#FBFDFE] p-4"
                  >

                    {/* SERVICE RECORD */}
                    {activeTab === 'services' && (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-[#EAF5FA] p-2.5 text-[#468FAF]">
                              <Wrench size={17} />
                            </div>

                            <div>
                              <h3 className="text-sm font-bold text-[#243B53]">
                                {record.serviceType || 'Service'}
                              </h3>
                              <p className="mt-1 text-xs text-[#8293A3]">
                                {record.workshop || 'Workshop not specified'}
                              </p>
                            </div>
                          </div>

                          <span className="text-sm font-extrabold text-[#357B9B]">
                            {formatCurrency(record.cost)}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-4 border-t border-[#EDF2F5] pt-3 text-xs text-[#8293A3]">
                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={13} />
                            {record.date || 'Date not specified'}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Gauge size={13} />
                            {record.odometer || 0} km
                          </span>
                        </div>

                        {record.notes && (
                          <p className="mt-2 text-xs text-[#526A7E]">
                            {record.notes}
                          </p>
                        )}
                      </>
                    )}

                    {/* FUEL RECORD */}
                    {activeTab === 'fuel' && (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-[#EAF5FA] p-2.5 text-[#468FAF]">
                              <Fuel size={17} />
                            </div>

                            <div>
                              <h3 className="text-sm font-bold text-[#243B53]">
                                {record.fuelType || 'Fuel'}
                              </h3>
                              <p className="mt-1 text-xs text-[#8293A3]">
                                {record.station || 'Station not specified'}
                              </p>
                            </div>
                          </div>

                          <span className="text-sm font-extrabold text-[#357B9B]">
                            {formatCurrency(record.totalCost)}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-4 border-t border-[#EDF2F5] pt-3 text-xs text-[#8293A3]">
                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={13} />
                            {record.date || 'Date not specified'}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Fuel size={13} />
                            {record.litres || 0} litres
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Gauge size={13} />
                            {record.odometer || 0} km
                          </span>
                        </div>

                        {record.pricePerLitre && (
                          <p className="mt-2 text-xs text-[#8293A3]">
                            Price per litre: {formatCurrency(record.pricePerLitre)}
                          </p>
                        )}
                      </>
                    )}

                    {/* REMINDER RECORD */}
                    {activeTab === 'reminders' && (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-[#EAF5FA] p-2.5 text-[#468FAF]">
                              <Bell size={17} />
                            </div>

                            <div>
                              <h3 className="text-sm font-bold text-[#243B53]">
                                {record.title || 'Reminder'}
                              </h3>
                              <p className="mt-1 text-xs text-[#8293A3]">
                                {record.category || 'General'}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                              record.completed
                                ? 'bg-[#EAF7EF] text-[#43865A]'
                                : 'bg-[#FFF5E8] text-[#B77B32]'
                            }`}
                          >
                            {record.completed ? 'Completed' : 'Pending'}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-4 border-t border-[#EDF2F5] pt-3 text-xs text-[#8293A3]">
                          <span className="flex items-center gap-1.5">
                            <Clock3 size={13} />
                            Due: {record.dueDate || 'Not specified'}
                          </span>

                          {record.odometer && (
                            <span className="flex items-center gap-1.5">
                              <Gauge size={13} />
                              {record.odometer} km
                            </span>
                          )}
                        </div>

                        {record.notes && (
                          <p className="mt-2 text-xs text-[#526A7E]">
                            {record.notes}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                ))
              ) : (
                <div className="py-12 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF5FA] text-[#468FAF]">
                    {activeTab === 'services' ? (
                      <Wrench size={23} />
                    ) : activeTab === 'fuel' ? (
                      <Fuel size={23} />
                    ) : (
                      <Bell size={23} />
                    )}
                  </div>

                  <h3 className="font-bold text-[#243B53]">
                    {activeTab === 'services'
                      ? 'No service records yet'
                      : activeTab === 'fuel'
                      ? 'No fuel records yet'
                      : 'No reminders yet'}
                  </h3>

                  <p className="mt-2 text-xs text-[#8293A3]">
                    Records for this vehicle will appear here.
                  </p>
                </div>
              )}
            </div>

            {/* DETAILS FOOTER */}
            <div className="flex items-center justify-between border-t border-[#EDF2F5] px-6 py-4 sm:px-8">
              <p className="text-xs text-[#8293A3]">
                {activeRecords.length} record
                {activeRecords.length !== 1 ? 's' : ''}
              </p>

              <button
                onClick={() => setSelectedVehicleId(null)}
                className="rounded-xl bg-[#468FAF] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#357B9B]"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT VEHICLE MODAL */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#172F43]/40 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">

            <div className="flex items-start justify-between border-b border-[#EDF2F5] px-6 py-5 sm:px-8">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#468FAF]">
                  AUTOMATE / GARAGE
                </p>

                <h2 className="mt-2 text-xl font-extrabold text-[#243B53]">
                  {editingId ? 'Edit vehicle' : 'Add a vehicle'}
                </h2>

                <p className="mt-1 text-xs text-[#8293A3]">
                  Enter your vehicle information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl bg-[#F2F7FA] p-2.5 text-[#8293A3] hover:bg-[#E5F0F5]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 px-6 py-6 sm:px-8"
            >
              <div>
                <label className={labelClass}>VEHICLE NAME</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. My daily drive"
                  required
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>VEHICLE TYPE</label>
                  <div className="relative">
                    <select
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="Car">Car</option>
                      <option value="Bike">Bike</option>
                    </select>
                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8293A3]"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>BRAND</label>
                  <input
                    type="text"
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                    placeholder="e.g. Honda"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>MODEL</label>
                  <input
                    type="text"
                    name="model"
                    value={form.model}
                    onChange={handleChange}
                    placeholder="e.g. City"
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>REGISTRATION NUMBER</label>
                  <input
                    type="text"
                    name="registrationNumber"
                    value={form.registrationNumber}
                    onChange={handleChange}
                    placeholder="e.g. TN 01 AB 1234"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>MANUFACTURING YEAR</label>
                  <input
                    type="number"
                    name="year"
                    value={form.year}
                    onChange={handleChange}
                    placeholder="e.g. 2024"
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>FUEL TYPE</label>
                  <div className="relative">
                    <select
                      name="fuelType"
                      value={form.fuelType}
                      onChange={handleChange}
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Electric">Electric</option>
                      <option value="CNG">CNG</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8293A3]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#EDF2F5] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-[#DFEAF0] px-6 py-3 text-sm font-bold text-[#718597] transition hover:bg-[#F5F9FB]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[#468FAF] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#357B9B]"
                >
                  {editingId ? 'Save changes' : 'Add vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehiclesPage;
