import React, { useEffect, useState } from 'react';
import {
  MapPin, Plus, Edit2, Trash2, Check, ChevronRight,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Address } from '../types';
import { indianStates } from '../utils/helpers';

interface AddressesPageProps {
  onNavigate: (page: string) => void;
}

const emptyForm = {
  label: 'Home', full_name: '', phone: '', line1: '', line2: '', city: '', state: 'Gujarat', pincode: '', is_default: false,
};

export default function AddressesPage({ onNavigate }: AddressesPageProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  const fetchAddresses = async () => {
    if (!user) return;
    const { data } = await supabase.from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false });
    setAddresses(data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (!user) { onNavigate('login'); return; }
    fetchAddresses();
  }, [user]);

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.full_name || !form.phone || !form.line1 || !form.city || !form.pincode) {
      showToast('Please fill all required fields', 'error');
      return;
    }
    setSaving(true);
    if (form.is_default) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', user!.id);
    }
    if (editId) {
      await supabase.from('addresses').update({ ...form }).eq('id', editId);
    } else {
      await supabase.from('addresses').insert({ ...form, user_id: user!.id, is_default: addresses.length === 0 || form.is_default });
    }
    await fetchAddresses();
    setShowForm(false);
    setEditId(null);
    setForm({ ...emptyForm });
    showToast(editId ? 'Address updated!' : 'Address added!');
    setSaving(false);
  };

  const handleEdit = (addr: Address) => {
    setForm({ label: addr.label, full_name: addr.full_name, phone: addr.phone, line1: addr.line1, line2: addr.line2 || '', city: addr.city, state: addr.state, pincode: addr.pincode, is_default: addr.is_default });
    setEditId(addr.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('addresses').delete().eq('id', id);
    setAddresses(prev => prev.filter(a => a.id !== id));
    showToast('Address deleted', 'info');
  };

  const setDefault = async (id: string) => {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', user!.id);
    await supabase.from('addresses').update({ is_default: true }).eq('id', id);
    await fetchAddresses();
    showToast('Default address updated!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-5">
          <button onClick={() => onNavigate('profile')} className="hover:text-secondary-600">My Account</button>
          <ChevronRight size={12} />
          <span className="font-medium text-gray-800">Saved Addresses</span>
        </div>
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-2xl font-bold text-gray-900">Saved Addresses</h1>
          <button onClick={() => { setShowForm(true); setEditId(null); setForm({ ...emptyForm }); }} className="btn-primary text-sm py-2 flex items-center gap-2">
            <Plus size={16} /> Add Address
          </button>
        </div>

        {showForm && (
          <div className="card p-6 mb-5 border-2 border-secondary-200">
            <h3 className="font-bold text-gray-900 mb-4">{editId ? 'Edit Address' : 'Add New Address'}</h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                {['Home', 'Work', 'Other'].map(label => (
                  <button key={label} onClick={() => set('label', label)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${form.label === label ? 'bg-secondary-600 text-white border-secondary-600' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input value={form.full_name} onChange={e => set('full_name', e.target.value)} placeholder="Full Name *" className="input-field text-sm py-2.5" />
                <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="Phone Number *" className="input-field text-sm py-2.5" />
              </div>
              <input value={form.line1} onChange={e => set('line1', e.target.value)} placeholder="Address Line 1 *" className="input-field text-sm py-2.5" />
              <input value={form.line2} onChange={e => set('line2', e.target.value)} placeholder="Address Line 2 (optional)" className="input-field text-sm py-2.5" />
              <div className="grid grid-cols-3 gap-3">
                <input value={form.city} onChange={e => set('city', e.target.value)} placeholder="City *" className="input-field text-sm py-2.5" />
                <select value={form.state} onChange={e => set('state', e.target.value)} className="input-field text-sm py-2.5">
                  {indianStates.map(s => <option key={s}>{s}</option>)}
                </select>
                <input value={form.pincode} onChange={e => set('pincode', e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="Pincode *" className="input-field text-sm py-2.5" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_default} onChange={e => set('is_default', e.target.checked)} className="accent-secondary-600" />
                <span className="text-sm text-gray-700">Set as default address</span>
              </label>
              <div className="flex gap-3">
                <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-2.5 flex-1">{saving ? 'Saving...' : editId ? 'Update' : 'Save Address'}</button>
                <button onClick={() => { setShowForm(false); setEditId(null); }} className="btn-secondary text-sm py-2.5">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map(i => <div key={i} className="card p-4 h-28 shimmer-bg" />)}
          </div>
        ) : addresses.length === 0 ? (
          <div className="card p-12 text-center">
            <MapPin size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-sm mb-4">No addresses saved yet.</p>
            <button onClick={() => setShowForm(true)} className="btn-primary text-sm">Add Address</button>
          </div>
        ) : (
          <div className="space-y-3">
            {addresses.map(addr => (
              <div key={addr.id} className={`card p-4 border-2 transition-all ${addr.is_default ? 'border-secondary-400 bg-secondary-50' : 'border-transparent'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{addr.label}</span>
                    {addr.is_default && (
                      <span className="text-xs font-bold bg-secondary-100 text-secondary-700 px-2 py-0.5 rounded flex items-center gap-1">
                        <Check size={10} /> Default
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!addr.is_default && (
                      <button onClick={() => setDefault(addr.id)} className="text-xs text-secondary-600 hover:text-secondary-800 font-semibold">
                        Set Default
                      </button>
                    )}
                    <button onClick={() => handleEdit(addr)} className="p-1.5 text-gray-400 hover:text-secondary-600 hover:bg-secondary-50 rounded-lg transition-colors">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(addr.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="font-semibold text-sm text-gray-900">{addr.full_name}</p>
                <p className="text-sm text-gray-600">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                <p className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                <p className="text-sm text-gray-500 mt-1">{addr.phone}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
