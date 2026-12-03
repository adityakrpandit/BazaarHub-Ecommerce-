import React, { useState, useEffect } from 'react';
import {
  MapPin, CreditCard, Truck, ChevronRight, Plus, Check,
  ShieldCheck, Tag, Phone, User, AlertCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Address, Coupon } from '../types';
import { formatPrice, generateOrderNumber, getDeliveryDate, indianStates } from '../utils/helpers';

interface CheckoutPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

const paymentMethods = [
  { id: 'upi', label: 'UPI (Google Pay / PhonePe / Paytm)', icon: '📱' },
  { id: 'card', label: 'Debit / Credit Card', icon: '💳' },
  { id: 'netbanking', label: 'Net Banking', icon: '🏦' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵' },
];

export default function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const { showToast } = useToast();
  const [step, setStep] = useState<'address' | 'payment' | 'review'>(user ? 'address' : 'address');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [placing, setPlacing] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home', full_name: '', phone: '', line1: '', line2: '', city: '', state: 'Gujarat', pincode: '',
  });

  useEffect(() => {
    if (!user) { onNavigate('login'); return; }
    if (items.length === 0) { onNavigate('cart'); return; }
    fetchAddresses();
  }, [user]);

  const fetchAddresses = async () => {
    const { data } = await supabase.from('addresses').select('*').eq('user_id', user!.id).order('is_default', { ascending: false });
    setAddresses(data || []);
    const def = data?.find(a => a.is_default);
    if (def) setSelectedAddress(def.id);
    else if (data?.length) setSelectedAddress(data[0].id);
  };

  const saveAddress = async () => {
    if (!newAddress.full_name || !newAddress.phone || !newAddress.line1 || !newAddress.city || !newAddress.pincode) {
      showToast('Please fill all required fields', 'error');
      return;
    }
    const { data, error } = await supabase.from('addresses').insert({ ...newAddress, user_id: user!.id, is_default: addresses.length === 0 }).select().maybeSingle();
    if (error) { showToast('Failed to save address', 'error'); return; }
    await fetchAddresses();
    if (data) setSelectedAddress(data.id);
    setShowAddressForm(false);
    showToast('Address saved!');
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    const { data } = await supabase.from('coupons').select('*').eq('code', couponCode.toUpperCase()).eq('is_active', true).maybeSingle();
    if (!data) { setCouponError('Invalid coupon code.'); return; }
    if (data.min_order_amount > total) { setCouponError(`Min order ${formatPrice(data.min_order_amount)} required.`); return; }
    setAppliedCoupon(data);
    setCouponError('');
    showToast(`Coupon "${data.code}" applied!`);
  };

  const calcDiscount = () => {
    if (!appliedCoupon) return 0;
    const disc = appliedCoupon.discount_type === 'percent' ? (total * appliedCoupon.discount_value) / 100 : appliedCoupon.discount_value;
    return appliedCoupon.max_discount ? Math.min(disc, appliedCoupon.max_discount) : disc;
  };

  const shipping = total >= 499 ? 0 : 49;
  const discount = calcDiscount();
  const mrpTotal = items.reduce((sum, item) => sum + (item.products?.mrp || 0) * item.quantity, 0);
  const finalTotal = total - discount + shipping;

  const placeOrder = async () => {
    if (!selectedAddress) { showToast('Please select a delivery address', 'error'); return; }
    setPlacing(true);
    try {
      const orderNumber = generateOrderNumber();
      const estimatedDelivery = new Date();
      estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

      const { data: order, error: orderError } = await supabase.from('orders').insert({
        order_number: orderNumber,
        user_id: user!.id,
        address_id: selectedAddress,
        coupon_id: appliedCoupon?.id || null,
        subtotal: total,
        discount_amount: discount,
        gst_amount: Math.round(finalTotal * 0.18 / 1.18),
        shipping_amount: shipping,
        total_amount: finalTotal,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'cod' ? 'pending' : 'paid',
        status: 'confirmed',
        estimated_delivery: estimatedDelivery.toISOString(),
      }).select().maybeSingle();

      if (orderError || !order) throw new Error(orderError?.message || 'Order failed');

      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.products?.name || '',
        product_image: item.products?.image_url,
        quantity: item.quantity,
        mrp: item.products?.mrp || 0,
        selling_price: item.products?.selling_price || 0,
        total_price: (item.products?.selling_price || 0) * item.quantity,
      }));

      await supabase.from('order_items').insert(orderItems);
      await supabase.from('payments').insert({
        order_id: order.id,
        user_id: user!.id,
        amount: finalTotal,
        method: paymentMethod,
        status: paymentMethod === 'cod' ? 'pending' : 'success',
        transaction_id: `TXN${Date.now()}`,
      });

      await clearCart();
      onNavigate('order-success', { orderId: order.id, orderNumber });
    } catch (err) {
      showToast('Failed to place order. Please try again.', 'error');
    }
    setPlacing(false);
  };

  const selectedAddr = addresses.find(a => a.id === selectedAddress);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-5">
          <button onClick={() => onNavigate('cart')} className="hover:text-secondary-600">Cart</button>
          <ChevronRight size={12} />
          <span className="text-gray-800 font-medium">Checkout</span>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {(['address', 'payment', 'review'] as const).map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 text-sm font-semibold ${step === s ? 'text-secondary-600' : i < ['address', 'payment', 'review'].indexOf(step) ? 'text-success-600' : 'text-gray-400'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step === s ? 'bg-secondary-600 text-white' : i < ['address', 'payment', 'review'].indexOf(step) ? 'bg-success-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                  {i < ['address', 'payment', 'review'].indexOf(step) ? <Check size={14} /> : i + 1}
                </div>
                <span className="hidden sm:block capitalize">{s === 'review' ? 'Review & Pay' : s}</span>
              </div>
              {i < 2 && <div className={`flex-1 h-0.5 max-w-16 ${i < ['address', 'payment', 'review'].indexOf(step) ? 'bg-success-500' : 'bg-gray-200'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Address Step */}
            {step === 'address' && (
              <div className="card p-6">
                <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin size={18} className="text-secondary-600" /> Delivery Address
                </h2>
                <div className="space-y-3 mb-4">
                  {addresses.map(addr => (
                    <label key={addr.id} className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer border-2 transition-all ${selectedAddress === addr.id ? 'border-secondary-500 bg-secondary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="address" value={addr.id} checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} className="mt-1 accent-secondary-600" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-gray-800">{addr.full_name}</p>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">{addr.label}</span>
                          {addr.is_default && <span className="text-xs bg-secondary-100 text-secondary-700 px-2 py-0.5 rounded font-medium">Default</span>}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                        <p className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                        <p className="text-sm text-gray-500 mt-0.5"><Phone size={12} className="inline mr-1" />{addr.phone}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {showAddressForm ? (
                  <div className="border border-gray-200 rounded-2xl p-4 space-y-3">
                    <h4 className="font-semibold text-sm text-gray-800">Add New Address</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <input value={newAddress.full_name} onChange={e => setNewAddress(p => ({...p, full_name: e.target.value}))} placeholder="Full Name *" className="input-field text-sm py-2.5" />
                      <input value={newAddress.phone} onChange={e => setNewAddress(p => ({...p, phone: e.target.value}))} placeholder="Phone *" className="input-field text-sm py-2.5" />
                    </div>
                    <input value={newAddress.line1} onChange={e => setNewAddress(p => ({...p, line1: e.target.value}))} placeholder="Address Line 1 *" className="input-field text-sm py-2.5" />
                    <input value={newAddress.line2} onChange={e => setNewAddress(p => ({...p, line2: e.target.value}))} placeholder="Address Line 2 (optional)" className="input-field text-sm py-2.5" />
                    <div className="grid grid-cols-3 gap-3">
                      <input value={newAddress.city} onChange={e => setNewAddress(p => ({...p, city: e.target.value}))} placeholder="City *" className="input-field text-sm py-2.5" />
                      <select value={newAddress.state} onChange={e => setNewAddress(p => ({...p, state: e.target.value}))} className="input-field text-sm py-2.5">
                        {indianStates.map(s => <option key={s}>{s}</option>)}
                      </select>
                      <input value={newAddress.pincode} onChange={e => setNewAddress(p => ({...p, pincode: e.target.value.replace(/\D/g,'').slice(0,6)}))} placeholder="Pincode *" className="input-field text-sm py-2.5" />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={saveAddress} className="btn-primary text-sm py-2">Save Address</button>
                      <button onClick={() => setShowAddressForm(false)} className="btn-ghost text-sm py-2">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setShowAddressForm(true)} className="flex items-center gap-2 text-sm text-secondary-600 hover:text-secondary-800 font-semibold py-2">
                    <Plus size={16} /> Add New Address
                  </button>
                )}

                <button
                  onClick={() => selectedAddress && setStep('payment')}
                  disabled={!selectedAddress}
                  className="w-full btn-primary mt-4 py-3.5 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  Continue to Payment <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* Payment Step */}
            {step === 'payment' && (
              <div className="card p-6">
                <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard size={18} className="text-secondary-600" /> Payment Method
                </h2>
                <div className="space-y-3 mb-6">
                  {paymentMethods.map(pm => (
                    <label key={pm.id} className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer border-2 transition-all ${paymentMethod === pm.id ? 'border-secondary-500 bg-secondary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} className="accent-secondary-600" />
                      <span className="text-lg">{pm.icon}</span>
                      <span className="font-medium text-sm text-gray-800">{pm.label}</span>
                    </label>
                  ))}
                </div>

                {/* Coupon */}
                <div className="border border-gray-200 rounded-xl p-4 mb-4">
                  <h4 className="font-semibold text-sm text-gray-800 mb-3 flex items-center gap-2"><Tag size={14} /> Apply Coupon</h4>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between bg-success-50 p-3 rounded-xl">
                      <p className="font-bold text-success-700 text-sm">{appliedCoupon.code}</p>
                      <button onClick={() => setAppliedCoupon(null)} className="text-xs text-red-500 font-semibold">Remove</button>
                    </div>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        <input type="text" value={couponCode} onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); }} placeholder="Enter coupon code" className="input-field py-2 text-sm" />
                        <button onClick={applyCoupon} className="btn-secondary text-sm py-2 px-4">Apply</button>
                      </div>
                      {couponError && <p className="text-xs text-error-600 mt-1 flex items-center gap-1"><AlertCircle size={12} /> {couponError}</p>}
                    </>
                  )}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep('address')} className="btn-ghost flex-1 py-3">Back</button>
                  <button onClick={() => setStep('review')} className="btn-primary flex-1 py-3">Review Order</button>
                </div>
              </div>
            )}

            {/* Review Step */}
            {step === 'review' && (
              <div className="card p-6">
                <h2 className="font-bold text-gray-900 mb-4">Review Your Order</h2>
                {/* Delivery summary */}
                {selectedAddr && (
                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-sm text-gray-800 flex items-center gap-2"><MapPin size={14} className="text-secondary-600" /> Delivering to</p>
                      <button onClick={() => setStep('address')} className="text-xs text-secondary-600 font-semibold hover:text-secondary-800">Change</button>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{selectedAddr.full_name}</p>
                    <p className="text-sm text-gray-600">{selectedAddr.line1}, {selectedAddr.city}, {selectedAddr.state} - {selectedAddr.pincode}</p>
                    <p className="text-sm text-gray-500">{selectedAddr.phone}</p>
                  </div>
                )}
                {/* Payment summary */}
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm text-gray-800 flex items-center gap-2"><CreditCard size={14} className="text-secondary-600" /> Payment</p>
                    <button onClick={() => setStep('payment')} className="text-xs text-secondary-600 font-semibold hover:text-secondary-800">Change</button>
                  </div>
                  <p className="text-sm text-gray-700">{paymentMethods.find(pm => pm.id === paymentMethod)?.label}</p>
                </div>
                {/* Items */}
                <div className="space-y-3 mb-4">
                  {items.map(item => (
                    <div key={item.id} className="flex gap-3 py-2 border-b border-gray-100 last:border-0">
                      <img src={item.products?.image_url} alt={item.products?.name} className="w-14 h-14 rounded-xl object-cover bg-gray-50" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800 line-clamp-1">{item.products?.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-gray-900">{formatPrice((item.products?.selling_price || 0) * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mb-4 flex items-center gap-1">
                  <Truck size={12} /> Estimated delivery by <strong>{getDeliveryDate()}</strong>
                </p>
                <button
                  onClick={placeOrder}
                  disabled={placing}
                  className="w-full btn-accent py-4 text-base font-bold flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  <ShieldCheck size={18} />
                  {placing ? 'Placing Order...' : `Place Order · ${formatPrice(finalTotal)}`}
                </button>
                <p className="text-xs text-center text-gray-500 mt-2">By placing order, you agree to our Terms & Conditions</p>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="card p-5 h-fit sticky top-24">
            <h3 className="font-bold text-gray-900 mb-4">Price Details</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>MRP ({items.length} items)</span>
                <span>{formatPrice(mrpTotal)}</span>
              </div>
              <div className="flex justify-between text-success-600">
                <span>Discount</span>
                <span>-{formatPrice(mrpTotal - total)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-success-600">
                  <span>Coupon discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Delivery charges</span>
                <span className={shipping === 0 ? 'text-success-600 font-semibold' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
              </div>
              <div className="border-t border-gray-200 pt-2.5 flex justify-between font-bold text-gray-900 text-base">
                <span>Total Amount</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-success-600 font-semibold text-center">
                You will save {formatPrice(mrpTotal - total + discount)} on this order
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
