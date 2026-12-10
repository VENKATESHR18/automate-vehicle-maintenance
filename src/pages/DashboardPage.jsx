
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock3,
  Fuel,
  IndianRupee,
  Wrench,
} from 'lucide-react';

import useAuth from '../hooks/useAuth';
import Navbar from '../components/common/Navbar';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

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

  const firstName = user?.name?.trim().split(' ')[0] || 'there';

  // Expense calculations
  const totalServiceCost = serviceLogs.reduce(
    (sum, item) => sum + Number(item.cost || 0),
    0
  );

  const totalFuelCost = fuelLogs.reduce(
    (sum, item) => sum + Number(item.totalCost || 0),
    0
  );

  // Reminder calculations
  const pendingReminders = reminders.filter(
    (item) => !item.completed
  );

  const completedReminders = reminders.filter(
    (item) => item.completed
  );

  // Currency formatter
  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

  // Date formatter
  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Get vehicle name safely
  const getVehicleName = (vehicleId) => {
    const vehicle = vehicles.find(
      (item) => String(item.id) === String(vehicleId)
    );

    return (
      vehicle?.name ||
      [vehicle?.brand, vehicle?.model].filter(Boolean).join(' ') ||
      'Your vehicle'
    );
  };

  // Recent activity
  const recentActivities = useMemo(() => {
    const services = serviceLogs.map((item) => ({
      id: `service-${item.id}`,
      title: item.serviceType || 'Vehicle Service',
      subtitle: item.workshop || 'Maintenance record',
      vehicleId: item.vehicleId,
      date: item.date,
      amount: item.cost,
      type: 'service',
    }));

    const fuel = fuelLogs.map((item) => ({
      id: `fuel-${item.id}`,
      title: `${item.fuelType || 'Fuel'} Refill`,
      subtitle: item.station || 'Fuel record',
      vehicleId: item.vehicleId,
      date: item.date,
      amount: item.totalCost,
      type: 'fuel',
    }));

    return [...services, ...fuel]
      .sort((a, b) => {
        const dateA = new Date(a.date || 0).getTime();
        const dateB = new Date(b.date || 0).getTime();

        return dateB - dateA;
      })
      .slice(0, 6);
  }, [serviceLogs, fuelLogs]);

  // Upcoming reminders
  const upcomingReminders = [...pendingReminders]
    .sort((a, b) => {
      const dateA = new Date(a.dueDate || 0).getTime();
      const dateB = new Date(b.dueDate || 0).getTime();

      return dateA - dateB;
    })
    .slice(0, 5);

  // Dashboard statistics
  const stats = [
    {
      label: 'Total Vehicles',
      value: vehicles.length,
      note: 'Registered vehicles',
      icon: CarFront,
      color: 'blue',
      path: '/vehicles',
    },
    {
      label: 'Service Expenses',
      value: formatCurrency(totalServiceCost),
      note: 'Maintenance cost',
      icon: Wrench,
      color: 'purple',
      path: '/services',
    },
    {
      label: 'Fuel Expenses',
      value: formatCurrency(totalFuelCost),
      note: 'Total fuel spending',
      icon: IndianRupee,
      color: 'orange',
      path: '/fuel',
    },
    {
      label: 'Pending Reminders',
      value: pendingReminders.length,
      note: 'Needs your attention',
      icon: Bell,
      color: 'green',
      path: '/reminders',
    },
  ];

  const iconStyles = {
    blue: 'bg-[#EAF5FA] text-[#468FAF]',
    purple: 'bg-[#F1EEFA] text-[#8A79B8]',
    orange: 'bg-[#FFF4E9] text-[#D99A58]',
    green: 'bg-[#EAF6F1] text-[#69A990]',
  };

  const reminderProgress = reminders.length
    ? (completedReminders.length / reminders.length) * 100
    : 0;

  return (
    <div className="min-h-screen bg-[#F1F8FB] text-[#243B53]">
      <Navbar />

      <main className="px-5 pb-8 pt-8 md:px-9 lg:px-12">
        <div className="mx-auto max-w-7xl">

          {/* Welcome */}
          <section className="mb-7 rounded-[22px] border border-[#DFEAF0] bg-white px-6 py-7 shadow-[0_4px_20px_rgba(36,59,83,0.025)] sm:px-8 sm:py-8">
            <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#468FAF]">
              WELCOME BACK
            </p>

            <h1 className="font-heading text-[27px] font-semibold tracking-[-0.045em] text-[#243B53] sm:text-[34px]">
              Good to see you, {firstName}.
            </h1>

            <p className="mt-2 text-[12px] text-[#8293A3] sm:text-[13px]">
              Here's what's happening with your vehicles today.
            </p>
          </section>

          {/* Overview */}
          <section className="mb-7">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="font-heading text-[17px] font-semibold text-[#243B53]">
                  Overview
                </h2>

                <p className="mt-1 text-[11px] text-[#98A7B3]">
                  Your vehicle statistics at a glance
                </p>
              </div>

              <span className="text-[9px] font-semibold tracking-[0.15em] text-[#A0AFBA]">
                SUMMARY
              </span>
            </div>

            {/* Clickable Statistics Card */}
            <div className="overflow-hidden rounded-[22px] border border-[#DFEAF0] bg-white shadow-[0_4px_18px_rgba(36,59,83,0.025)]">
              <div className="grid grid-cols-1 divide-y divide-[#EDF2F5] sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4">
                {stats.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => navigate(item.path)}
                      className={`group relative flex w-full items-center gap-4 px-5 py-6 text-left transition-all duration-200 hover:bg-[#F8FBFD] sm:px-6 ${
                        index === 0
                          ? 'sm:border-r sm:border-[#EDF2F5]'
                          : ''
                      } ${
                        index === 2
                          ? 'sm:border-r sm:border-[#EDF2F5] xl:border-r-0'
                          : ''
                      } ${
                        index !== 3
                          ? 'xl:border-r xl:border-[#EDF2F5]'
                          : ''
                      }`}
                    >
                      <div
                        className={`flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[16px] transition-transform duration-200 group-hover:scale-105 ${iconStyles[item.color]}`}
                      >
                        <Icon size={21} strokeWidth={1.8} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-medium text-[#899AA8]">
                          {item.label}
                        </p>

                        <h3 className="mt-1.5 truncate font-heading text-[25px] font-semibold tracking-[-0.04em] text-[#243B53]">
                          {item.value}
                        </h3>

                        <p className="mt-1 text-[10px] text-[#A0AFBA]">
                          {item.note}
                        </p>
                      </div>

                      <ArrowUpRight
                        size={17}
                        strokeWidth={1.7}
                        className="shrink-0 text-[#B5C5CE] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#468FAF]"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Main Dashboard */}
          <section className="grid items-stretch gap-5 xl:grid-cols-[1.55fr_0.95fr]">

            {/* Recent Activity */}
            <article className="min-w-0 overflow-hidden rounded-[22px] border border-[#DFEAF0] bg-white shadow-[0_4px_20px_rgba(36,59,83,0.025)]">

              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#EDF2F5] px-6 py-5 sm:px-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#EAF5FA] text-[#468FAF]">
                    <Activity size={21} strokeWidth={1.8} />
                  </div>

                  <div>
                    <h2 className="font-heading text-[17px] font-semibold text-[#243B53]">
                      Recent Activity
                    </h2>

                    <p className="mt-1 text-[11px] text-[#98A7B3]">
                      Your latest vehicle updates
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-[#F0F7FA] px-4 py-2 text-[9px] font-bold tracking-[0.08em] text-[#468FAF]">
                  {recentActivities.length} RECORDS
                </span>
              </div>

              {/* Content */}
              <div className="p-6 sm:p-8">
                {recentActivities.length > 0 ? (
                  <div className="relative">
                    <div className="absolute bottom-7 left-[21px] top-7 w-px bg-[#E5EEF3]" />

                    <div className="space-y-5">
                      {recentActivities.map((item) => {
                        const isService = item.type === 'service';
                        const Icon = isService ? Wrench : Fuel;

                        return (
                          <div
                            key={item.id}
                            className="relative flex gap-4"
                          >
                            <div
                              className={`relative z-10 flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[14px] ${
                                isService
                                  ? 'bg-[#EAF5FA] text-[#468FAF]'
                                  : 'bg-[#FFF4E9] text-[#D99A58]'
                              }`}
                            >
                              <Icon size={19} strokeWidth={1.8} />
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col justify-center rounded-[15px] border border-[#EDF2F5] px-4 py-3 transition hover:border-[#D5E7EF] hover:bg-[#FBFDFE] sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="truncate text-[12px] font-semibold text-[#40596E]">
                                    {item.title}
                                  </h3>

                                  <span
                                    className={`rounded-full px-2 py-1 text-[8px] font-bold ${
                                      isService
                                        ? 'bg-[#EDF6FA] text-[#468FAF]'
                                        : 'bg-[#FFF5EA] text-[#C18B50]'
                                    }`}
                                  >
                                    {isService ? 'SERVICE' : 'FUEL'}
                                  </span>
                                </div>

                                <p className="mt-1 truncate text-[10px] text-[#96A6B2]">
                                  {item.subtitle} · {getVehicleName(item.vehicleId)}
                                </p>

                                <p className="mt-2 flex items-center gap-1.5 text-[9px] text-[#A0AFBA]">
                                  <CalendarDays size={12} />
                                  {formatDate(item.date)}
                                </p>
                              </div>

                              <p className="mt-3 shrink-0 text-[13px] font-bold text-[#40596E] sm:mt-0">
                                {formatCurrency(item.amount)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[300px] items-center rounded-[18px] bg-[#F7FAFC] p-6 sm:p-9">
                    <div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-white text-[#468FAF] shadow-sm">
                        <Activity size={23} strokeWidth={1.8} />
                      </div>

                      <p className="mt-6 text-[9px] font-bold tracking-[0.18em] text-[#468FAF]">
                        YOUR ACTIVITY
                      </p>

                      <h3 className="mt-3 max-w-[300px] font-heading text-[25px] font-semibold leading-tight tracking-[-0.04em] text-[#243B53] sm:text-[29px]">
                        Nothing happening yet.
                      </h3>

                      <p className="mt-3 max-w-[310px] text-[12px] leading-6 text-[#8D9EAA]">
                        Start tracking your vehicle expenses and maintenance. Your latest updates will be organised here.
                      </p>

                      <div className="mt-6 flex items-center gap-2 text-[10px] font-medium text-[#8DA2AF]">
                        <span className="h-2 w-2 rounded-full bg-[#80B9CE]" />
                        Your activity feed is ready
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </article>

            {/* Upcoming Reminders */}
            <article className="flex min-w-0 flex-col rounded-[22px] border border-[#DFEAF0] bg-white p-5 shadow-[0_4px_20px_rgba(36,59,83,0.025)] sm:p-7">

              {/* Reminder Header */}
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[#EAF5FA] text-[#468FAF]">
                  <Bell size={21} strokeWidth={1.8} />
                </div>

                <div>
                  <h2 className="font-heading text-[17px] font-semibold text-[#243B53]">
                    Upcoming Reminders
                  </h2>

                  <p className="mt-1 text-[10px] text-[#98A7B3]">
                    Keep your vehicle care on track
                  </p>
                </div>
              </div>

              {/* Reminder Progress */}
              <div className="mt-7 rounded-[16px] bg-[#F7FAFC] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#98A7B3]">
                      Reminder progress
                    </p>

                    <p className="mt-1 font-heading text-[23px] font-semibold text-[#243B53]">
                      {completedReminders.length}

                      <span className="text-[12px] font-medium text-[#9AAAB6]">
                        {' '}/ {reminders.length} completed
                      </span>
                    </p>
                  </div>

                  <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white text-[#69A990]">
                    <CalendarDays size={20} />
                  </div>
                </div>

                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E5EDF1]">
                  <div
                    className="h-full rounded-full bg-[#69B6A1] transition-all"
                    style={{ width: `${reminderProgress}%` }}
                  />
                </div>
              </div>

              {/* Pending Tasks */}
              <div className="mb-4 mt-7 flex items-center justify-between">
                <p className="text-[12px] font-semibold text-[#536C80]">
                  Pending tasks
                </p>

                <span className="text-[10px] text-[#98A7B3]">
                  {pendingReminders.length} remaining
                </span>
              </div>

              <div className="flex-1">
                {upcomingReminders.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingReminders.map((item) => {
                      const dueDate = item.dueDate
                        ? new Date(`${item.dueDate}T00:00:00`)
                        : null;

                      const today = new Date();
                      today.setHours(0, 0, 0, 0);

                      const isOverdue =
                        dueDate &&
                        !Number.isNaN(dueDate.getTime()) &&
                        dueDate < today;

                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-3 rounded-[15px] border border-[#EDF2F5] p-3.5 transition hover:border-[#D7E8EF] hover:bg-[#FBFDFE]"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#EDF6FA] text-[#468FAF]">
                            <CalendarDays size={18} strokeWidth={1.8} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-semibold text-[#536C80]">
                              {item.title || 'Untitled reminder'}
                            </p>

                            <p className="mt-1 truncate text-[10px] text-[#9AAAB6]">
                              {getVehicleName(item.vehicleId)}
                            </p>

                            <p
                              className={`mt-2 text-[10px] font-medium ${
                                isOverdue
                                  ? 'text-[#D47D70]'
                                  : 'text-[#468FAF]'
                              }`}
                            >
                              {isOverdue ? 'Overdue' : 'Due'} · {formatDate(item.dueDate)}
                            </p>
                          </div>

                          <Clock3
                            size={16}
                            className={`mt-1 shrink-0 ${
                              isOverdue
                                ? 'text-[#D47D70]'
                                : 'text-[#A7B8C3]'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex min-h-[190px] flex-col items-center justify-center rounded-[18px] bg-[#F8FAFC] px-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#8DB9CC]">
                      {reminders.length > 0 ? (
                        <CheckCircle2 size={22} strokeWidth={1.8} />
                      ) : (
                        <Bell size={22} strokeWidth={1.8} />
                      )}
                    </div>

                    <p className="mt-4 text-[13px] font-semibold text-[#536C80]">
                      {reminders.length > 0
                        ? 'All tasks completed'
                        : 'All clear for now'}
                    </p>

                    <p className="mt-2 text-[10px] text-[#9AAAB6]">
                      {reminders.length > 0
                        ? 'You have no pending reminders.'
                        : 'No pending reminders.'}
                    </p>
                  </div>
                )}
              </div>
            </article>
          </section>

          {/* Footer */}
          <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#DFEAF0] pt-6 sm:flex-row">
            <p className="text-[10px] text-[#A0AFBA]">
              © {new Date().getFullYear()} AUTOMATE. Vehicle Care, Made Simple.
            </p>

            <p className="text-[10px] text-[#A0AFBA]">
              Designed for simpler vehicle care.
            </p>
          </footer>

        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
