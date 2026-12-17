import React, { useState } from 'react';
import { UserProfile } from '../types';

interface SignInViewProps {
  onAuthenticate: (user: Partial<UserProfile>, remember: boolean, initialAddress?: string) => void;
}

type AuthMode = 'signin' | 'signup' | 'otp' | 'forgot';

const OVERVIEW_FEATURES = [
  {
    icon: 'handyman',
    iconColor: 'text-light-primary',
    title: '6 Verified Trades',
    description: 'Plumbers, electricians, AC repairers, carpenters, painters, and appliance techs.',
  },
  {
    icon: 'location_on',
    iconColor: 'text-light-secondary',
    title: 'Live Location & ETA',
    description: 'Pin your home address for instant pro matching and real-time arrival updates.',
  },
  {
    icon: 'chat',
    iconColor: 'text-light-secondary',
    title: 'Direct Pro Chat',
    description: 'Message your assigned repairer with gate codes, photos, and quick updates.',
  },
  {
    icon: 'credit_card',
    iconColor: 'text-light-primary',
    title: 'Flexible Payments',
    description: 'Upfront flat-rate quotes via card, wallet, or pay after resolution.',
  },
  {
    icon: 'task_alt',
    iconColor: 'text-light-secondary',
    title: 'Problem Resolution',
    description: 'Follow 4-step repair milestones and access 30-day warranty records.',
  },
  {
    icon: 'support_agent',
    iconColor: 'text-light-primary',
    title: '24/7 Support & Reviews',
    description: 'Read verified homeowner ratings and open support tickets anytime.',
  },
];

export const SignInView: React.FC<SignInViewProps> = ({ onAuthenticate }) => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('priya.nair@austinhome.org');
  const [password, setPassword] = useState('SwiftFix2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create account fields
  const [fullName, setFullName] = useState('');
  const [homeAddress, setHomeAddress] = useState('');

  // Phone OTP fields
  const [phone, setPhone] = useState('(512) 555-0194');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('482910');

  // Forgot password field
  const [resetSent, setResetSent] = useState(false);

  const completeLogin = (profile: Partial<UserProfile>, address?: string, message?: string) => {
    setErrorMsg(null);
    setFeedback(message ?? 'Signed in! Redirecting to your SwiftFix Local dispatch dashboard...');
    window.setTimeout(() => {
      onAuthenticate(profile, rememberMe, address);
    }, 450);
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }
    const derivedName =
      email.toLowerCase().includes('priya')
        ? 'Priya Nair'
        : email
            .split('@')[0]
            .replace(/[._-]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());
    completeLogin({ name: derivedName, email: email.trim() });
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Please fill out your name, email, and password.');
      return;
    }
    completeLogin(
      { name: fullName.trim(), email: email.trim() },
      homeAddress.trim() || undefined,
      'Homeowner account created! Opening your SwiftFix Local dispatch dashboard...'
    );
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      setErrorMsg(null);
      setOtpSent(true);
      return;
    }
    if (otpCode.trim().length < 4) {
      setErrorMsg('Enter the 6-digit verification code sent to your phone.');
      return;
    }
    completeLogin({ phone: phone.trim() }, undefined, 'Phone verified! Redirecting to your SwiftFix Local dashboard...');
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetSent(true);
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col justify-center items-center px-gutter-lg lg:px-page-margin py-section">
      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Left 7 Columns: Overview of Dashboard */}
        <section aria-labelledby="overview-heading" className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <div className="w-11 h-11 rounded-sm bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                home_repair_service
              </span>
            </div>
            <div>
              <span className="font-headline text-title-lg text-light-on-surface block">SwiftFix Local</span>
              <span className="font-body text-body-sm text-light-on-surface-variant block">
                On-Demand Home Dispatch
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h1 id="overview-heading" className="font-headline text-display-lg text-light-on-surface text-balance">
              Your home repair dashboard, ready in minutes.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-xl">
              Sign in to book vetted neighborhood pros, track live arrival times, chat directly with your technician,
              and manage payments in one place.
            </p>
          </div>

          {/* 6-Feature Dashboard Overview Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {OVERVIEW_FEATURES.map((item) => (
              <div
                key={item.title}
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-start gap-gutter-sm"
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${item.iconColor} shrink-0`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <div>
                  <span className="font-title text-title-md text-light-on-surface block">{item.title}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant block">
                    {item.description}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Trust Metrics Strip */}
          <div className="rounded-sm bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined material-symbols-filled text-[18px] text-light-secondary"
                aria-hidden="true"
              >
                verified
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">18 Pros Nearby</span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">Avg. Arrival: 14 min</span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">4.9 ★ (1,420 reviews)</span>
          </div>
        </section>

        {/* Right 5 Columns: Auth Card */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <section
            aria-label="Account authentication"
            className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg"
          >
            {mode === 'signin' && (
              <>
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">Sign in to your account</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                    Access your active dispatches and saved address.
                  </p>
                </div>

                <form onSubmit={handleSignInSubmit} className="flex flex-col gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">Email address</span>
                    <div className="relative flex items-center">
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                      >
                        mail
                      </span>
                      <input
                        id="login-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                    </div>
                  </label>

                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <label htmlFor="login-password" className="font-label text-label-md text-light-on-surface">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setResetSent(false);
                          setMode('forgot');
                        }}
                        className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                      >
                        lock
                      </span>
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-10 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 p-gutter-xs text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded-xs border-light-outline-variant accent-light-primary w-4 h-4"
                    />
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Keep me signed in on this device
                    </span>
                  </label>

                  {errorMsg && (
                    <p className="font-body text-body-sm text-light-on-error-container bg-light-error-container px-gutter-sm py-gutter-xs rounded-sm text-center">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <span className="font-label text-label-lg">Sign In to Dashboard</span>
                  </button>

                  {feedback && (
                    <p className="font-body text-body-sm text-on-success-container bg-success-container px-gutter-sm py-gutter-xs rounded-sm text-center">
                      {feedback}
                    </p>
                  )}
                </form>

                {/* Divider */}
                <div className="flex items-center gap-gutter-sm">
                  <div className="flex-1 h-px bg-light-outline-variant" />
                  <span className="font-label text-label-sm text-light-on-surface-variant">or continue with</span>
                  <div className="flex-1 h-px bg-light-outline-variant" />
                </div>

                {/* Social Alternatives */}
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() =>
                      completeLogin(
                        { name: 'Priya Nair', email: 'priya.nair@austinhome.org' },
                        undefined,
                        'Google account verified! Redirecting to your dispatch dashboard...'
                      )
                    }
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                      account_circle
                    </span>
                    <span className="font-label text-label-lg">Google</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setFeedback(null);
                      setOtpSent(false);
                      setMode('otp');
                    }}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[18px] text-light-on-surface" aria-hidden="true">
                      phone_iphone
                    </span>
                    <span className="font-label text-label-lg">Phone OTP</span>
                  </button>
                </div>
              </>
            )}

            {mode === 'signup' && (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">Create homeowner account</h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                      Save your home address for faster neighborhood dispatch.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setMode('signin');
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline shrink-0 cursor-pointer"
                  >
                    Back
                  </button>
                </div>

                <form onSubmit={handleSignupSubmit} className="flex flex-col gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">Full name</span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Priya Nair"
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">Email address</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">Primary home address</span>
                    <input
                      type="text"
                      value={homeAddress}
                      onChange={(e) => setHomeAddress(e.target.value)}
                      placeholder="1408 S Congress Ave, Austin, TX"
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">Create password</span>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  {errorMsg && (
                    <p className="font-body text-body-sm text-light-on-error-container bg-light-error-container px-gutter-sm py-gutter-xs rounded-sm text-center">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                  >
                    <span className="font-label text-label-lg">Create Account & Open Dashboard</span>
                  </button>

                  {feedback && (
                    <p className="font-body text-body-sm text-on-success-container bg-success-container px-gutter-sm py-gutter-xs rounded-sm text-center">
                      {feedback}
                    </p>
                  )}
                </form>
              </>
            )}

            {mode === 'otp' && (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">Sign in with Phone OTP</h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                      Receive a one-time 6-digit SMS code on your mobile.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setMode('signin');
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline shrink-0 cursor-pointer"
                  >
                    Back
                  </button>
                </div>

                <form onSubmit={handleOtpSubmit} className="flex flex-col gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">Mobile phone number</span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  {otpSent && (
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface">6-digit verification code</span>
                      <input
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md tracking-widest text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                      <span className="font-body text-body-sm text-light-secondary">
                        Demo code pre-filled for instant verification.
                      </span>
                    </label>
                  )}

                  {errorMsg && (
                    <p className="font-body text-body-sm text-light-on-error-container bg-light-error-container px-gutter-sm py-gutter-xs rounded-sm text-center">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                  >
                    <span className="font-label text-label-lg">
                      {otpSent ? 'Verify & Sign In' : 'Send 6-Digit Code'}
                    </span>
                  </button>

                  {feedback && (
                    <p className="font-body text-body-sm text-on-success-container bg-success-container px-gutter-sm py-gutter-xs rounded-sm text-center">
                      {feedback}
                    </p>
                  )}
                </form>
              </>
            )}

            {mode === 'forgot' && (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">Reset password</h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
                      We will send a password reset link to your homeowner email.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(false);
                      setMode('signin');
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline shrink-0 cursor-pointer"
                  >
                    Back
                  </button>
                </div>

                <form onSubmit={handleForgotSubmit} className="flex flex-col gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">Email address</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                  >
                    <span className="font-label text-label-lg">Send Reset Link</span>
                  </button>

                  {resetSent && (
                    <p className="font-body text-body-sm text-on-success-container bg-success-container px-gutter-sm py-gutter-xs rounded-sm text-center">
                      Reset link queued for {email}. Return to sign in with your credentials.
                    </p>
                  )}
                </form>
              </>
            )}
          </section>

          {/* Footer Prompt */}
          <p className="text-center">
            {mode === 'signup' ? (
              <>
                <span className="font-body text-body-sm text-light-on-surface-variant">Already have an account?</span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setMode('signin');
                  }}
                  className="font-label text-label-md text-light-primary hover:underline ml-gutter-xs cursor-pointer"
                >
                  Sign in instead
                </button>
              </>
            ) : (
              <>
                <span className="font-body text-body-sm text-light-on-surface-variant">New to SwiftFix Local?</span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setFeedback(null);
                    setMode('signup');
                  }}
                  className="font-label text-label-md text-light-primary hover:underline ml-gutter-xs cursor-pointer"
                >
                  Create homeowner account
                </button>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
};
