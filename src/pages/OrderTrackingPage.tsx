import React, { useEffect, useState } from 'react';
import { CheckCircle, Truck, Package, MapPin, Clock, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Order } from '../types';
import { formatPrice, orderStatusConfig } from '../utils/helpers';
import { Skeleton } from '../components/ui/Skeleton';

interface OrderTrackingPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
  params?: Record<string, string>;
}

const trackingSteps = [
  { status: 'pending', label: 'Order Placed', icon: <Package size={18} />, desc: 'Your order has been placed successfully.' },
  { status: 'confirmed', label: 'Order Confirmed', icon: <CheckCircle size={18} />, desc: 'Your order has been confirmed by the seller.' },
  { status: 'processing', label: 'Processing', icon: <Clock size={18} />, desc: 'Your order is being prepared for shipment.' },
  { status: 'shipped', label: 'Shipped', icon: <Truck size={18} />, desc: 'Your package is on its way.' },
  { status: 'out_for_delivery', label: 'Out for Delivery', icon: <MapPin size={18} />, desc: 'Your order is out for delivery.' },
  { status: 'delivered', label: 'Delivered', icon: <CheckCircle size={18} />, desc: 'Your order has been delivered.' },
];

export default function OrderTrackingPage({ onNavigate, params }: OrderTrackingPageProps) {
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !params?.orderId) { onNavigate('orders'); return; }
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from('orders')
        .select('*, order_items(*), addresses(*)')
        .eq('id', params.orderId)
        .eq('user_id', user.id)
        .maybeSingle();
      setOrder(data);
      setLoading(false);
    })();
  }, [params?.orderId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Order not found</h2>
          <button onClick={() => onNavigate('orders')} className="btn-primary mt-2">Back to Orders</button>
        </div>
      </div>
    );
  }

  const statusOrder = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
  const currentIdx = statusOrder.indexOf(order.status);
  const conf = orderStatusConfig[order.status];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-5">
          <button onClick={() => onNavigate('orders')} className="hover:text-secondary-600">My Orders</button>
          <ChevronRight size={12} />
          <span className="font-medium text-gray-800">Track Order</span>
        </div>

        {/* Order Header */}
        <div className="card p-5 mb-5">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-gray-500 mb-1">Order Number</p>
              <p className="font-bold text-lg text-gray-900 font-mono">{order.order_number}</p>
              <p className="text-xs text-gray-500 mt-1">
                Placed on {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="text-right">
              <span className={`text-sm font-bold px-3 py-1.5 rounded-full ${conf?.bg} ${conf?.color}`}>
                {conf?.label}
              </span>
              <p className="font-bold text-gray-900 mt-2">{formatPrice(order.total_amount)}</p>
            </div>
          </div>
        </div>

        {/* Tracking Timeline */}
        {order.status !== 'cancelled' && order.status !== 'returned' && (
          <div className="card p-5 mb-5">
            <h3 className="font-bold text-gray-900 mb-5">Order Tracking</h3>
            <div className="space-y-1">
              {trackingSteps.map((step, i) => {
                const isDone = i <= currentIdx;
                const isCurrent = i === currentIdx;
                return (
                  <div key={step.status} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isDone ? isCurrent ? 'bg-secondary-600 text-white' : 'bg-success-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                        {step.icon}
                      </div>
                      {i < trackingSteps.length - 1 && (
                        <div className={`w-0.5 flex-1 my-1 min-h-6 ${isDone && i < currentIdx ? 'bg-success-500' : 'bg-gray-200'}`} />
                      )}
                    </div>
                    <div className="pb-5">
                      <p className={`text-sm font-semibold ${isDone ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</p>
                      {isDone && <p className="text-xs text-gray-500 mt-0.5">{step.desc}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Delivery Address */}
        {order.addresses && (
          <div className="card p-4 mb-5">
            <h3 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
              <MapPin size={16} className="text-secondary-600" /> Delivery Address
            </h3>
            <p className="text-sm font-medium text-gray-800">{order.addresses.full_name}</p>
            <p className="text-sm text-gray-600">{order.addresses.line1}{order.addresses.line2 ? `, ${order.addresses.line2}` : ''}</p>
            <p className="text-sm text-gray-600">{order.addresses.city}, {order.addresses.state} - {order.addresses.pincode}</p>
          </div>
        )}

        {/* Ordered Items */}
        <div className="card p-4 mb-5">
          <h3 className="font-bold text-sm text-gray-900 mb-3">Ordered Items</h3>
          <div className="space-y-3">
            {(order.order_items || []).map(item => (
              <div key={item.id} className="flex gap-3">
                <img src={item.product_image} alt={item.product_name} className="w-14 h-14 rounded-xl object-cover bg-gray-50 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800 line-clamp-2">{item.product_name}</p>
                  <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-bold text-gray-900">{formatPrice(item.total_price)}</p>
              </div>
            ))}
          </div>
        </div>

        <button onClick={() => onNavigate('orders')} className="btn-secondary w-full py-3">
          Back to My Orders
        </button>
      </div>
    </div>
  );
}
