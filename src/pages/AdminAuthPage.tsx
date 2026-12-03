import React, { useState } from 'react';
import {
  Eye, EyeOff, Mail, Lock, User, Shield, ArrowRight,
  KeyRound, CheckCircle2, Info,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';

interface AdminAuthPageProps {
  onNavigate: (page: string) => void;
}

export default function AdminAuthPage({ onNavigate }: AdminAuthPageProps) {
  const { signIn, signUp, user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    confirmPassword: '',
    adminCode: '',
  });

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(form.email, form.password);
    if (error) {
      showToast(error.includes('Invalid') ? 'Incorrect email or password.' : error, 'error');
    } else {
      await refreshProfile();
      showToast('Welcome back, Admin!');
      onNavigate('admin');
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.adminCode) {
      showToast('Admin invitation code is required', 'error');
      return;
    }
    if (form.password !== form.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    if (form.password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    setLoading(true);

    const { error } = await signUp(form.email, form.password, form.fullName);
    if (error) {
      showToast(error.includes('already') ? 'An account with this email already exists.' : error, 'error');
      setLoading(false);
      return;
    }

    const { data: session } = await supabase.auth.getSession();
    const promoteRes = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/promote-admin`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.session?.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ adminCode: form.adminCode }),
      },
    );
    const promoteData = await promoteRes.json();

    if (!promoteRes.ok || !promoteData.success) {
      showToast('Account created but the admin code was invalid. Contact the super admin.', 'error');
      onNavigate('login');
      setLoading(false);
      return;
    }

    await refreshProfile();
    showToast('Admin account created successfully! Welcome to BazaarHub Admin.');
    onNavigate('admin');
    setLoading(false);
  };

  if (user && profile?.is_admin) {
    onNavigate('admin');
    return null;
  }

  return (
    <div className="min-h-screen bg-primary-900 flex items-center justify-center py-10 px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-72 h-72 bg-secondary-500 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-500 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-secondary-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            <Shield size={28} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">
            BazaarHub <span className="text-accent-400">Admin</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">Management Console Access</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${mode === 'login' ? 'bg-white text-secondary-700 shadow-sm' : 'text-gray-500'}`}
            >
              Admin Login
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${mode === 'register' ? 'bg-white text-secondary-700 shadow-sm' : 'text-gray-500'}`}
            >
              Register Admin
            </button>
          </div>

          <h2 className="text-lg font-bold text-gray-900 mb-1">
            {mode === 'login' ? 'Sign in to Admin' : 'Create Admin Account'}
          </h2>
          <p className="text-sm text-gray-500 mb-5">
            {mode === 'login'
              ? 'Access the BazaarHub management dashboard'
              : 'Requires a valid admin invitation code'}
          </p>

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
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
            {mode === 'register' && (
              <>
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
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-500" />
                  <input
                    type="text"
                    placeholder="Admin Invitation Code *"
                    value={form.adminCode}
                    onChange={e => set('adminCode', e.target.value.toUpperCase())}
                    required
                    className="input-field pl-10 border-secondary-200 focus:border-secondary-500 focus:ring-secondary-100"
                  />
                </div>
                <div className="flex items-start gap-2 bg-secondary-50 border border-secondary-100 rounded-xl p-3">
                  <Info size={14} className="text-secondary-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-secondary-700">
                    The admin invitation code is provided by the BazaarHub super admin.
                    Contact <strong>info@bazaarhub.in</strong> if you need access.
                  </p>
                </div>
              </>
            )}
            <button type="submit" disabled={loading}
              className="w-full bg-secondary-600 hover:bg-secondary-700 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 active:scale-95">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Shield size={16} />
                  {mode === 'login' ? 'Sign In to Dashboard' : 'Create Admin Account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 text-center text-sm">
            {mode === 'login' ? (
              <p className="text-gray-600">
                Don't have an admin account?{' '}
                <button onClick={() => setMode('register')} className="text-secondary-600 font-semibold hover:text-secondary-800">
                  Register
                </button>
              </p>
            ) : (
              <p className="text-gray-600">
                Already have an admin account?{' '}
                <button onClick={() => setMode('login')} className="text-secondary-600 font-semibold hover:text-secondary-800">
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>

        <div className="text-center mt-5">
          <button onClick={() => onNavigate('home')} className="text-xs text-gray-400 hover:text-white transition-colors">
            Back to BazaarHub Store
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
          <CheckCircle2 size={12} className="text-success-500" />
          <span>Secured with 256-bit SSL encryption</span>
        </div>
      </div>
    </div>
  );
}
