import React, { useState } from 'react';
import {
  ShoppingCart, Trash2, Plus, Minus, ArrowRight, Tag, ChevronRight,
  Truck, Shield, Package, AlertCircle,
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice } from '../utils/helpers';
import { supabase } from '../lib/supabase';
import { Coupon } from '../types';

interface CartPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export default function CartPage({ onNavigate }: CartPageProps) {
  const { items, updateQuantity, removeFromCart, total, itemCount } = useCart();
  const { showToast } = useToast();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    setCouponError('');
    const { data } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', couponCode.toUpperCase())
      .eq('is_active', true)
      .maybeSingle();

    if (!data) {
      setCouponError('Invalid or expired coupon code.');
    } else if (data.min_order_amount > total) {
      setCouponError(`Minimum order of ${formatPrice(data.min_order_amount)} required for this coupon.`);
    } else {
      setAppliedCoupon(data);
      showToast(`Coupon "${data.code}" applied! ${data.description}`);
    }
    setApplyingCoupon(false);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    showToast('Coupon removed', 'info');
  };

  const calcDiscount = () => {
    if (!appliedCoupon) return 0;
    const disc = appliedCoupon.discount_type === 'percent'
      ? (total * appliedCoupon.discount_value) / 100
      : appliedCoupon.discount_value;
    return appliedCoupon.max_discount ? Math.min(disc, appliedCoupon.max_discount) : disc;
  };

  const shipping = total >= 499 ? 0 : 49;
  const discount = calcDiscount();
  const subtotal = total - discount + shipping;
  const gst = Math.round(subtotal * 0.18 / 1.18);
  const finalTotal = subtotal;

  const mrpTotal = items.reduce((sum, item) => sum + (item.products?.mrp || 0) * item.quantity, 0);
  const totalSavings = mrpTotal - total;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center py-16">
          <ShoppingCart size={64} className="mx-auto text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
          <button onClick={() => onNavigate('shop')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-5">
          <button onClick={() => onNavigate('home')} className="hover:text-secondary-600">Home</button>
          <ChevronRight size={12} />
          <span className="text-gray-800 font-medium">Shopping Cart</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart ({itemCount} items)</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            {/* Savings Banner */}
            {totalSavings > 0 && (
              <div className="bg-success-50 border border-success-200 rounded-xl p-3 flex items-center gap-2">
                <Tag size={16} className="text-success-600" />
                <p className="text-sm font-semibold text-success-700">
                  You are saving {formatPrice(totalSavings)} on this order!
                </p>
              </div>
            )}

            {items.map(item => (
              <div key={item.id} className="card p-4 flex gap-4">
                <div className="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden shrink-0 cursor-pointer"
                  onClick={() => onNavigate('product', { slug: item.products?.slug || '' })}>
                  <img
                    src={item.products?.image_url}
                    alt={item.products?.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-secondary-600 mb-0.5">{item.products?.brands?.name}</p>
                  <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 cursor-pointer hover:text-secondary-600"
                    onClick={() => onNavigate('product', { slug: item.products?.slug || '' })}>
                    {item.products?.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-base font-bold text-gray-900">{formatPrice(item.products?.selling_price || 0)}</span>
                    {(item.products?.mrp || 0) > (item.products?.selling_price || 0) && (
                      <span className="text-xs text-gray-400 line-through">{formatPrice(item.products?.mrp || 0)}</span>
                    )}
                    {(item.products?.discount_percent || 0) > 0 && (
                      <span className="discount-badge">{item.products?.discount_percent}% off</span>
                    )}
                  </div>
                  <p className="text-xs text-success-600 font-medium mt-0.5">
                    <Truck size={10} className="inline mr-1" />
                    {(item.products?.selling_price || 0) >= 499 ? 'Free Delivery' : 'Delivery ₹49'}
                  </p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => { removeFromCart(item.product_id); showToast('Item removed from cart', 'info'); }}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center hover:bg-gray-50"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-7 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center hover:bg-gray-50"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-gray-900">
                    {formatPrice((item.products?.selling_price || 0) * item.quantity)}
                  </p>
                </div>
              </div>
            ))}

            {/* Coupon */}
            <div className="card p-4">
              <h3 className="font-semibold text-sm text-gray-800 mb-3 flex items-center gap-2">
                <Tag size={16} className="text-secondary-600" /> Apply Coupon
              </h3>
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-success-50 border border-success-200 rounded-xl p-3">
                  <div>
                    <p className="font-bold text-success-700 text-sm">{appliedCoupon.code}</p>
                    <p className="text-xs text-success-600">{appliedCoupon.description}</p>
                  </div>
                  <button onClick={removeCoupon} className="text-xs text-red-500 hover:text-red-700 font-semibold">Remove</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); }}
                    placeholder="Enter coupon code"
                    className="input-field py-2.5 text-sm flex-1"
                  />
                  <button onClick={handleApplyCoupon} disabled={applyingCoupon} className="btn-secondary text-sm py-2.5 px-4 whitespace-nowrap">
                    {applyingCoupon ? 'Applying...' : 'Apply'}
                  </button>
                </div>
              )}
              {couponError && (
                <p className="text-xs text-error-600 mt-2 flex items-center gap-1">
                  <AlertCircle size={12} /> {couponError}
                </p>
              )}
              {!appliedCoupon && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {['WELCOME10', 'FLAT200', 'SAVE500'].map(code => (
                    <button
                      key={code}
                      onClick={() => setCouponCode(code)}
                      className="text-xs bg-secondary-50 text-secondary-700 border border-secondary-200 px-2 py-1 rounded-lg font-mono font-semibold hover:bg-secondary-100"
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>{formatPrice(mrpTotal)}</span>
                </div>
                <div className="flex justify-between text-success-600 font-medium">
                  <span>Product Discount</span>
                  <span>-{formatPrice(totalSavings)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-success-600 font-medium">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-success-600 font-semibold' : ''}>
                    {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-400 text-xs">
                  <span>GST (included)</span>
                  <span>{formatPrice(gst)}</span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-gray-900">
                  <span>Total Amount</span>
                  <span className="text-lg">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              {totalSavings + discount > 0 && (
                <div className="bg-success-50 rounded-xl p-3 mt-3">
                  <p className="text-sm font-semibold text-success-700 text-center">
                    You save {formatPrice(totalSavings + discount)} on this order!
                  </p>
                </div>
              )}

              <button
                onClick={() => onNavigate('checkout')}
                className="w-full btn-accent flex items-center justify-center gap-2 mt-4 py-3.5 text-base"
              >
                Proceed to Checkout <ArrowRight size={18} />
              </button>
              <button onClick={() => onNavigate('shop')} className="w-full text-sm text-secondary-600 hover:text-secondary-800 text-center mt-3 py-1">
                Continue Shopping
              </button>
            </div>

            {/* Trust Badges */}
            <div className="card p-4">
              <div className="space-y-2">
                {[
                  { icon: <Shield size={16} className="text-success-600" />, text: 'Secure checkout with 256-bit SSL' },
                  { icon: <Package size={16} className="text-secondary-600" />, text: 'Easy 7-day returns' },
                  { icon: <Truck size={16} className="text-accent-500" />, text: 'Free delivery on ₹499+' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                    {item.icon}
                    {item.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
