import React from 'react';
import { CheckCircle, Package, MapPin, Clock, ArrowRight, Download, Share2 } from 'lucide-react';
import { formatPrice, getDeliveryDate } from '../utils/helpers';

interface OrderSuccessPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
  params?: Record<string, string>;
}

export default function OrderSuccessPage({ onNavigate, params }: OrderSuccessPageProps) {
  const orderNumber = params?.orderNumber || 'BZH000000';

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10 px-4">
      <div className="max-w-md w-full space-y-6">
        {/* Success Card */}
        <div className="card p-8 text-center">
          <div className="w-20 h-20 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-5 animate-scale-in">
            <CheckCircle size={44} className="text-success-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h1>
          <p className="text-gray-500 text-sm mb-5">
            Your order has been confirmed and will be delivered by{' '}
            <strong className="text-gray-800">{getDeliveryDate()}</strong>
          </p>
          <div className="bg-gray-50 rounded-2xl p-4 mb-6">
            <p className="text-xs text-gray-500 mb-1">Order Number</p>
            <p className="text-xl font-bold text-secondary-600 font-mono">{orderNumber}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { icon: <Package size={18} className="text-secondary-600" />, title: 'Order Confirmed', desc: 'Processing' },
              { icon: <Clock size={18} className="text-accent-500" />, title: 'Est. Delivery', desc: getDeliveryDate(5).split(',')[0] },
              { icon: <MapPin size={18} className="text-success-600" />, title: 'Track Order', desc: 'Via App/SMS' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl p-3 text-center shadow-sm">
                <div className="flex justify-center mb-1">{item.icon}</div>
                <p className="text-xs font-semibold text-gray-800">{item.title}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <button
              onClick={() => onNavigate('orders')}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3"
            >
              Track Your Order <ArrowRight size={16} />
            </button>
            <button
              onClick={() => onNavigate('shop')}
              className="w-full btn-secondary py-3"
            >
              Continue Shopping
            </button>
          </div>
        </div>

        {/* What's Next */}
        <div className="card p-5">
          <h3 className="font-semibold text-sm text-gray-800 mb-4">What happens next?</h3>
          <div className="space-y-3">
            {[
              { step: '1', title: 'Order Confirmed', desc: 'Your order is confirmed. You will receive an email shortly.' },
              { step: '2', title: 'Order Processing', desc: 'Our warehouse team is preparing your items.' },
              { step: '3', title: 'Shipped', desc: 'Your package will be handed over to the delivery partner.' },
              { step: '4', title: 'Delivered', desc: 'Your items will be delivered to your doorstep.' },
            ].map((s, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-6 h-6 bg-secondary-100 text-secondary-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {s.step}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{s.title}</p>
                  <p className="text-xs text-gray-500">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Support */}
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Need help? Contact us at{' '}
            <a href="mailto:support@bazaarhub.in" className="text-secondary-600 font-semibold hover:underline">
              support@bazaarhub.in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
