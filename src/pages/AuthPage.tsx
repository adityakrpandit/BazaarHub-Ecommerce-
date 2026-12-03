import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

interface AuthPageProps {
  onNavigate: (page: string) => void;
  mode: 'login' | 'register' | 'forgot';
}

export default function AuthPage({ onNavigate, mode }: AuthPageProps) {
  const { signIn, signUp } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', fullName: '', phone: '', confirmPassword: '' });
  const [resetSent, setResetSent] = useState(false);

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(form.email, form.password);
    if (error) {
      showToast(error.includes('Invalid') ? 'Incorrect email or password.' : error, 'error');
    } else {
      showToast('Welcome back to BazaarHub!');
      onNavigate('home');
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { showToast('Passwords do not match', 'error'); return; }
    if (form.password.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }
    setLoading(true);
    const { error } = await signUp(form.email, form.password, form.fullName);
    if (error) {
      showToast(error.includes('already') ? 'An account with this email already exists.' : error, 'error');
    } else {
      showToast('Account created! Welcome to BazaarHub!');
      onNavigate('home');
    }
    setLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate password reset
    await new Promise(resolve => setTimeout(resolve, 1000));
    setResetSent(true);
    showToast('Password reset link sent to your email!');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-secondary-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            <span className="text-white text-2xl font-bold">B</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">
            <span className="text-primary-900">Bazaar</span><span className="text-secondary-600">Hub</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">Smart Shopping. Trusted Quality.</p>
        </div>

        <div className="card p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {mode === 'login' ? 'Welcome back!' : mode === 'register' ? 'Create account' : 'Reset password'}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            {mode === 'login' ? 'Sign in to your BazaarHub account' : mode === 'register' ? 'Join BazaarHub for exclusive deals' : 'Enter your email to reset your password'}
          </p>

          {mode === 'forgot' && resetSent ? (
            <div className="text-center py-6">
              <ShieldCheck size={48} className="mx-auto text-success-500 mb-3" />
              <p className="font-semibold text-gray-800 mb-1">Reset link sent!</p>
              <p className="text-sm text-gray-500 mb-4">Check your email for the password reset link.</p>
              <button onClick={() => onNavigate('login')} className="btn-primary w-full">Back to Login</button>
            </div>
          ) : (
            <form onSubmit={mode === 'login' ? handleLogin : mode === 'register' ? handleRegister : handleForgotPassword} className="space-y-4">
              {mode === 'register' && (
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={form.fullName}
                    onChange={e => set('fullName', e.target.value)}
                    required
                    className="input-field pl-10"
                  />
                </div>
              )}
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  placeholder="Email address *"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                  required
                  className="input-field pl-10"
                />
              </div>
              {mode !== 'forgot' && (
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password *"
                    value={form.password}
                    onChange={e => set('password', e.target.value)}
                    required
                    className="input-field pl-10 pr-10"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              )}
              {mode === 'register' && (
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Confirm Password *"
                    value={form.confirmPassword}
                    onChange={e => set('confirmPassword', e.target.value)}
                    required
                    className="input-field pl-10"
                  />
                </div>
              )}
              {mode === 'login' && (
                <div className="flex justify-end">
                  <button type="button" onClick={() => onNavigate('forgot')} className="text-xs text-secondary-600 hover:text-secondary-800 font-medium">
                    Forgot password?
                  </button>
                </div>
              )}
              <button type="submit" disabled={loading}
                className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 font-semibold text-base disabled:opacity-70">
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              {mode === 'login' && (
                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
                  <div className="relative text-center"><span className="bg-white px-3 text-xs text-gray-400">or</span></div>
                </div>
              )}
            </form>
          )}

          {!resetSent && (
            <div className="mt-5 text-center text-sm">
              {mode === 'login' ? (
                <p className="text-gray-600">
                  Don't have an account?{' '}
                  <button onClick={() => onNavigate('register')} className="text-secondary-600 font-semibold hover:text-secondary-800">
                    Create one
                  </button>
                </p>
              ) : mode === 'register' ? (
                <p className="text-gray-600">
                  Already have an account?{' '}
                  <button onClick={() => onNavigate('login')} className="text-secondary-600 font-semibold hover:text-secondary-800">
                    Sign in
                  </button>
                </p>
              ) : (
                <button onClick={() => onNavigate('login')} className="text-secondary-600 font-semibold hover:text-secondary-800">
                  Back to Sign In
                </button>
              )}
            </div>
          )}
        </div>

        {mode === 'register' && (
          <p className="text-center text-xs text-gray-400 mt-4">
            By registering, you agree to BazaarHub's{' '}
            <button className="text-secondary-600 hover:underline">Terms of Service</button> and{' '}
            <button className="text-secondary-600 hover:underline">Privacy Policy</button>
          </p>
        )}
      </div>
    </div>
  );
}
