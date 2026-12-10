
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CarFront,
  Wrench,
  Fuel,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';

import useAuth from '../../hooks/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [accountMenu, setAccountMenu] = useState(false);

  const initials =
    user?.name
      ?.trim()
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U';

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Vehicles', path: '/vehicles', icon: CarFront },
    { name: 'Services', path: '/services', icon: Wrench },
    { name: 'Fuel', path: '/fuel', icon: Fuel },
    { name: 'Reminders', path: '/reminders', icon: Bell },
  ];

  const handleLogout = () => {
    setAccountMenu(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-8">
      <nav className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between rounded-[20px] bg-white/90 px-5 shadow-[0_8px_30px_rgba(36,59,83,0.07)] backdrop-blur-2xl sm:px-8 lg:px-10">

        {/* Brand */}
        <button
          onClick={() => navigate('/dashboard')}
          className="shrink-0 font-heading text-[21px] font-extrabold tracking-[0.14em] text-[#243B53]"
        >
          AUTOMATE<span className="text-[#468FAF]">.</span>
        </button>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-[12px] font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-[#EAF5FA] text-[#357B9B]'
                      : 'text-[#8495A3] hover:bg-[#F5F9FB] hover:text-[#243B53]'
                  }`
                }
              >
                <Icon size={16} strokeWidth={1.9} />
                {item.name}
              </NavLink>
            );
          })}
        </div>

        {/* Account Dropdown */}
        <div
          className="relative flex items-center"
          onMouseEnter={() => setAccountMenu(true)}
          onMouseLeave={() => setAccountMenu(false)}
        >
          <button
            onClick={() => setAccountMenu((prev) => !prev)}
            onFocus={() => setAccountMenu(true)}
            className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition hover:bg-[#F4F9FC]"
            aria-expanded={accountMenu}
            aria-label="Account menu"
          >
            <span className="hidden text-right text-[14px] font-bold text-[#344F68] sm:block">
              {user?.name || 'User'}
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF5FA] text-[12px] font-extrabold text-[#468FAF]">
              {initials}
            </div>

            <ChevronDown
              size={15}
              className={`text-[#91A1AE] transition-transform duration-200 ${
                accountMenu ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown */}
          {accountMenu && (
            <div className="absolute right-0 top-full z-50 w-[190px] pt-2">
              <div className="rounded-2xl bg-white p-2 shadow-[0_12px_35px_rgba(36,59,83,0.13)]">

                <div className="px-3 py-2.5">
                  <p className="truncate text-[13px] font-bold text-[#344F68]">
                    {user?.name || 'User'}
                  </p>
                </div>

                <div className="my-1 h-px bg-[#F0F4F6]" />

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[12px] font-semibold text-[#D45F5F] transition hover:bg-[#FFF3F3]"
                >
                  <LogOut size={15} />
                  Logout
                </button>

              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F8FB] text-[#468FAF] lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X size={18} /> : <Menu size={18} />}
        </button>

      </nav>

      {/* Mobile Navigation */}
      {mobileMenu && (
        <div className="mx-auto mt-2 max-w-[1440px] rounded-[20px] bg-white p-4 shadow-[0_8px_30px_rgba(36,59,83,0.07)] lg:hidden">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={() => setMobileMenu(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3 py-3 text-[12px] font-semibold transition ${
                      isActive
                        ? 'bg-[#EAF5FA] text-[#357B9B]'
                        : 'text-[#8495A3] hover:bg-[#F5F9FB]'
                    }`
                  }
                >
                  <Icon size={16} />
                  {item.name}
                </NavLink>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
