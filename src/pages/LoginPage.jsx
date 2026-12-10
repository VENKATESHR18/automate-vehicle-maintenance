
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [mode, setMode] = useState('signin');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const isSignUp = mode === 'signup';

  const switchMode = (newMode) => {
    setMode(newMode);
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (isSignUp) {
      if (
        !name.trim() ||
        !email.trim() ||
        !password ||
        !confirmPassword
      ) {
        setError('Please fill in all the fields.');
        return;
      }

      if (password.length < 8) {
        setError('Password must contain at least 8 characters.');
        return;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setLoading(true);

      const result = register(name, email, password);

      if (result.success) {
        setMode('signin');
        setSuccess('Account created successfully! Please sign in.');
        setName('');
        setPassword('');
        setConfirmPassword('');
        setEmail(email.trim().toLowerCase());
      } else {
        setError(result.message || 'Unable to create account.');
      }

      setLoading(false);
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);

    const result = login(email, password);

    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setError(result.message || 'Invalid email or password.');
      setLoading(false);
    }
  };

  const inputClass =
    'h-[55px] w-full rounded-[11px] border border-[#DDE8EE] bg-[#F8FBFD] px-4 text-sm text-[#243B53] outline-none transition-all duration-300 placeholder:text-[#A5B2BE] hover:border-[#A9D8E8] focus:border-[#468FAF] focus:bg-white focus:shadow-[0_0_0_4px_rgba(70,143,175,0.09)]';

  const labelClass =
    'mb-2.5 block text-[12px] font-semibold text-[#344F68]';

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-white">

      {/* Background */}
      <div className="pointer-events-none absolute -right-48 -top-48 h-[650px] w-[650px] rounded-full bg-[#EAF5FA] opacity-80 blur-[110px]" />

      <div className="pointer-events-none absolute -bottom-64 -left-48 h-[550px] w-[550px] rounded-full bg-[#F1F8FC] blur-[100px]" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-7 sm:px-12 lg:px-20">
        <a
          href="/login"
          className="font-heading text-[23px] font-extrabold tracking-[0.17em] text-[#243B53]"
        >
          AUTOMATE<span className="text-[#468FAF]">.</span>
        </a>

        <p className="hidden text-[11px] font-semibold tracking-[0.18em] text-[#91A5B5] sm:block">
          VEHICLE CARE, MADE SIMPLE.
        </p>
      </header>

      {/* Main Section */}
      <section className="relative z-10 flex flex-1 items-start justify-center px-6 py-12 lg:items-start lg:pt-16">

        <div className="grid w-full max-w-[1060px] items-start gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24">

          {/* LEFT CONTENT - FIXED POSITION */}
          <div className="mx-auto w-full max-w-[470px] lg:mt-0">

            <div className="mb-8 flex items-center gap-3">
              <span className="h-[2px] w-9 bg-[#468FAF]" />

              <p className="text-[11px] font-bold tracking-[0.2em] text-[#468FAF]">
                A BETTER WAY TO CARE
              </p>
            </div>

            <h1 className="font-heading text-[42px] font-semibold leading-[1.15] tracking-[-0.055em] text-[#243B53] sm:text-[52px] lg:text-[58px]">
              Your vehicle.
              <br />
              Your records.
              <br />
              <span className="text-[#468FAF]">
                All together.
              </span>
            </h1>

            <p className="mt-7 max-w-[370px] text-[15px] leading-7 text-[#8293A3]">
              A simpler way to manage maintenance, fuel expenses and
              everything your vehicle needs.
            </p>

            <div className="mt-12 hidden border-t border-[#E7EFF3] pt-6 sm:block">
              <p className="text-[11px] font-medium tracking-[0.15em] text-[#A1AFBA]">
                ONE PLACE FOR YOUR VEHICLE CARE.
              </p>
            </div>

          </div>

          {/* RIGHT FORM - INDEPENDENT EXPANSION */}
          <div className="mx-auto w-full max-w-[390px] lg:mt-0">

            {/* Form Heading */}
            <div className="mb-9">
              <p className="mb-3 text-[11px] font-bold tracking-[0.18em] text-[#468FAF]">
                YOUR ACCOUNT
              </p>

              <h2
                key={mode}
                className="animate-form-heading font-heading text-[30px] font-semibold tracking-[-0.04em] text-[#243B53]"
              >
                {isSignUp ? 'Create account' : 'Sign in'}
              </h2>

              <p className="mt-2 text-sm text-[#91A0AD]">
                {isSignUp
                  ? 'Create your account to get started.'
                  : "Welcome back. Let's get you started."}
              </p>
            </div>

            {/* Animated Form Container */}
            <div
              key={mode}
              className="animate-form-expand"
            >
              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Name */}
                {isSignUp && (
                  <div className="animate-field">
                    <label htmlFor="name" className={labelClass}>
                      Full name
                    </label>

                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setError('');
                      }}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      className={inputClass}
                    />
                  </div>
                )}

                {/* Email */}
                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email address
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                      setSuccess('');
                    }}
                    placeholder="Enter your email"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className={labelClass}>
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
                      placeholder="Enter your password"
                      autoComplete={
                        isSignUp ? 'new-password' : 'current-password'
                      }
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#91A5B5] transition-colors hover:text-[#468FAF]"
                    >
                      {showPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                {isSignUp && (
                  <div className="animate-field">
                    <label htmlFor="confirmPassword" className={labelClass}>
                      Confirm password
                    </label>

                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={
                          showConfirmPassword ? 'text' : 'password'
                        }
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          setError('');
                        }}
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label={
                          showConfirmPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#91A5B5] transition-colors hover:text-[#468FAF]"
                      >
                        {showConfirmPassword
                          ? <EyeOff size={18} />
                          : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600"
                  >
                    {error}
                  </p>
                )}

                {/* Success */}
                {success && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-lg bg-[#EFF8F4] px-3 py-3 text-sm text-[#368365]"
                  >
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                    <span>{success}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex h-[55px] w-full items-center justify-between rounded-[11px] bg-[#468FAF] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(70,143,175,0.15)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#357B9B] hover:shadow-[0_12px_25px_rgba(70,143,175,0.22)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>
                    {loading
                      ? 'Please wait...'
                      : isSignUp
                        ? 'Create your account'
                        : 'Continue to AUTOMATE'}
                  </span>

                  {!loading && (
                    <ArrowUpRight
                      size={19}
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  )}
                </button>

              </form>
            </div>

            {/* Switch Link */}
            <p className="mt-7 text-center text-[12px] text-[#91A0AD]">
              {isSignUp
                ? 'Already have an account?'
                : "Don't have an account?"}{' '}

              <button
                type="button"
                onClick={() => switchMode(isSignUp ? 'signin' : 'signup')}
                className="font-semibold text-[#468FAF] transition-colors hover:text-[#357B9B]"
              >
                {isSignUp ? 'Sign in' : 'Sign up'}
              </button>
            </p>

            {/* Footer Text */}
            <p className="mt-5 text-center text-[11px] leading-5 text-[#A0ADB8]">
              {isSignUp
                ? 'Create your personal space to manage your vehicle care.'
                : 'By continuing, you are accessing your personal vehicle management space.'}
            </p>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 flex flex-col items-center justify-between gap-3 border-t border-[#EDF2F5] px-6 py-6 sm:flex-row sm:px-12 lg:px-20">
        <p className="text-[11px] text-[#9AA9B6]">
          © {new Date().getFullYear()} AUTOMATE
        </p>

        <p className="text-[11px] tracking-wide text-[#9AA9B6]">
          VEHICLE CARE, MADE SIMPLE.
        </p>
      </footer>

      {/* Form-only animation */}
      <style>{`
        @keyframes formExpand {
          from {
            opacity: 0;
            transform: translateY(9px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fieldAppear {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes headingAppear {
          from {
            opacity: 0.4;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-form-expand {
          animation: formExpand 350ms ease-out both;
        }

        .animate-field {
          animation: fieldAppear 400ms ease-out both;
        }

        .animate-form-heading {
          animation: headingAppear 300ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-form-expand,
          .animate-field,
          .animate-form-heading {
            animation: none;
          }
        }
      `}</style>

    </main>
  );
};

export default LoginPage;
