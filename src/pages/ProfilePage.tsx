import React, { useEffect, useState } from 'react';
import {
  User, Package, MapPin, Heart, Settings, Camera, Edit2, Phone, Mail,
  Calendar, ChevronRight, Save, X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice } from '../utils/helpers';
import { supabase } from '../lib/supabase';

interface ProfilePageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export default function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, profile, updateProfile, signOut } = useAuth();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [orderCount, setOrderCount] = useState(0);
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    gender: '',
    date_of_birth: '',
  });

  useEffect(() => {
    if (!user) { onNavigate('login'); return; }
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        gender: profile.gender || '',
        date_of_birth: profile.date_of_birth || '',
      });
    }
    supabase.from('orders').select('id', { count: 'exact' }).eq('user_id', user.id).then(({ count }) => setOrderCount(count || 0));
  }, [user, profile]);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await updateProfile(form);
    if (error) showToast('Failed to update profile', 'error');
    else { showToast('Profile updated!'); setEditing(false); }
    setSaving(false);
  };

  const menuItems = [
    { icon: <Package size={18} />, label: 'My Orders', count: orderCount, page: 'orders', color: 'text-blue-600 bg-blue-50' },
    { icon: <Heart size={18} />, label: 'Wishlist', page: 'wishlist', color: 'text-red-600 bg-red-50' },
    { icon: <MapPin size={18} />, label: 'Saved Addresses', page: 'addresses', color: 'text-green-600 bg-green-50' },
    { icon: <Settings size={18} />, label: 'Account Settings', page: 'profile', color: 'text-gray-600 bg-gray-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Account</h1>

        {/* Profile Card */}
        <div className="card p-6 mb-5">
          <div className="flex items-start gap-5">
            <div className="relative">
              <div className="w-20 h-20 bg-secondary-100 rounded-2xl flex items-center justify-center shadow-sm">
                {profile?.full_name ? (
                  <span className="text-2xl font-bold text-secondary-600">
                    {profile.full_name.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <User size={32} className="text-secondary-400" />
                )}
              </div>
            </div>
            <div className="flex-1">
              {editing ? (
                <div className="space-y-3">
                  <input
                    value={form.full_name}
                    onChange={e => setForm(p => ({...p, full_name: e.target.value}))}
                    placeholder="Full Name"
                    className="input-field text-sm py-2.5"
                  />
                  <input
                    value={form.phone}
                    onChange={e => setForm(p => ({...p, phone: e.target.value}))}
                    placeholder="Phone Number"
                    className="input-field text-sm py-2.5"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={form.gender}
                      onChange={e => setForm(p => ({...p, gender: e.target.value}))}
                      className="input-field text-sm py-2.5"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      type="date"
                      value={form.date_of_birth}
                      onChange={e => setForm(p => ({...p, date_of_birth: e.target.value}))}
                      className="input-field text-sm py-2.5"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-2 flex items-center gap-2">
                      <Save size={14} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button onClick={() => setEditing(false)} className="btn-ghost text-sm py-2 flex items-center gap-2">
                      <X size={14} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">{profile?.full_name || 'Update your name'}</h2>
                    <button onClick={() => setEditing(true)} className="btn-ghost text-sm flex items-center gap-1.5 py-1.5">
                      <Edit2 size={14} /> Edit
                    </button>
                  </div>
                  <div className="space-y-1.5 mt-2">
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <Mail size={14} className="text-gray-400" /> {user?.email}
                    </p>
                    {profile?.phone && (
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Phone size={14} className="text-gray-400" /> {profile.phone}
                      </p>
                    )}
                    {profile?.gender && (
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <User size={14} className="text-gray-400" /> {profile.gender}
                      </p>
                    )}
                    {profile?.date_of_birth && (
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Calendar size={14} className="text-gray-400" />
                        {new Date(profile.date_of_birth).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {menuItems.map(item => (
            <button
              key={item.label}
              onClick={() => onNavigate(item.page)}
              className="card p-4 flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-all text-center"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                {item.icon}
              </div>
              <p className="text-xs font-semibold text-gray-700">{item.label}</p>
              {item.count !== undefined && item.count > 0 && (
                <span className="badge-primary text-xs">{item.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Account Info */}
        <div className="card p-5 mb-5">
          <h3 className="font-bold text-sm text-gray-900 mb-3">Account Information</h3>
          <div className="space-y-3">
            {[
              { label: 'Member Since', value: user ? new Date(user.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '' },
              { label: 'Email Verified', value: '✓ Verified' },
              { label: 'Account Type', value: profile?.is_admin ? 'Administrator' : 'Customer' },
            ].map(item => (
              <div key={item.label} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-500">{item.label}</span>
                <span className="text-sm font-semibold text-gray-800">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sign Out */}
        <button
          onClick={async () => { await signOut(); onNavigate('home'); showToast('Signed out successfully', 'info'); }}
          className="w-full py-3 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl border border-red-200 transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
