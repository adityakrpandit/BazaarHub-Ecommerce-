import React, { useEffect, useState } from 'react';
import { Package, ChevronRight, Search, Filter, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Order } from '../types';
import { formatPrice, orderStatusConfig, getEstimatedDelivery } from '../utils/helpers';
import { OrderCardSkeleton } from '../components/ui/Skeleton';

interface OrdersPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export default function OrdersPage({ onNavigate }: OrdersPageProps) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (!user) { onNavigate('login'); return; }
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from('orders')
        .select('*, order_items(*), addresses(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setOrders(data || []);
      setLoading(false);
    })();
  }, [user]);

  const filteredOrders = filterStatus === 'all' ? orders : orders.filter(o => o.status === filterStatus);

  const statusTabs = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-5">
          <button onClick={() => onNavigate('profile')} className="hover:text-secondary-600">My Account</button>
          <ChevronRight size={12} />
          <span className="font-medium text-gray-800">My Orders</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-5">My Orders</h1>

        {/* Status tabs */}
        <div className="flex gap-2 mb-5 overflow-x-auto scrollbar-hide">
          {statusTabs.map(s => {
            const conf = s !== 'all' ? orderStatusConfig[s] : null;
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${filterStatus === s ? 'bg-secondary-600 text-white border-secondary-600' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                {s === 'all' ? 'All Orders' : conf?.label || s}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <OrderCardSkeleton key={i} />)}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="card p-12 text-center">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No orders found</h3>
            <p className="text-sm text-gray-500 mb-4">
              {filterStatus === 'all' ? "You haven't placed any orders yet." : `No ${filterStatus} orders found.`}
            </p>
            <button onClick={() => onNavigate('shop')} className="btn-primary">Start Shopping</button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map(order => {
              const conf = orderStatusConfig[order.status] || orderStatusConfig['pending'];
              return (
                <div key={order.id} className="card overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-bold text-sm text-gray-900">#{order.order_number}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                          <Clock size={11} />
                          {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${conf.bg} ${conf.color}`}>
                        {conf.label}
                      </span>
                      <p className="font-bold text-gray-900">{formatPrice(order.total_amount)}</p>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex gap-3">
                      {(order.order_items || []).slice(0, 3).map(item => (
                        <div key={item.id} className="w-14 h-14 bg-gray-50 rounded-xl overflow-hidden shrink-0">
                          <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                        </div>
                      ))}
                      {(order.order_items?.length || 0) > 3 && (
                        <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center text-xs font-semibold text-gray-600">
                          +{(order.order_items?.length || 0) - 3}
                        </div>
                      )}
                      <div className="flex-1 min-w-0 ml-1">
                        <p className="text-sm font-medium text-gray-800 line-clamp-1">
                          {order.order_items?.[0]?.product_name}
                          {(order.order_items?.length || 0) > 1 && ` and ${(order.order_items?.length || 0) - 1} more`}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {order.order_items?.length} item{(order.order_items?.length || 0) > 1 ? 's' : ''}
                        </p>
                        {order.estimated_delivery && order.status !== 'delivered' && order.status !== 'cancelled' && (
                          <p className="text-xs text-secondary-600 font-medium mt-1">
                            Est. delivery: {getEstimatedDelivery(order.created_at)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => onNavigate('order-tracking', { orderId: order.id })}
                        className="flex-1 btn-secondary text-sm py-2 text-center"
                      >
                        Track Order
                      </button>
                      {order.status === 'delivered' && (
                        <button className="flex-1 btn-ghost text-sm py-2 border border-gray-200 rounded-xl">
                          Rate & Review
                        </button>
                      )}
                      {order.payment_status === 'paid' && (
                        <button className="btn-ghost text-sm py-2 px-3 border border-gray-200 rounded-xl">
                          Invoice
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
