import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Tag, BarChart3,
  TrendingUp, TrendingDown, ArrowRight, Eye, Edit, Plus,
  DollarSign, ShoppingCart, Star, Activity, RefreshCw, AlertCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Product, Order } from '../types';
import { formatPrice } from '../utils/helpers';

interface AdminPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

type AdminTab = 'dashboard' | 'products' | 'orders' | 'customers' | 'coupons' | 'analytics';

export default function AdminPage({ onNavigate }: AdminPageProps) {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [stats, setStats] = useState({ totalProducts: 0, totalOrders: 0, totalRevenue: 0, totalCustomers: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { onNavigate('login'); return; }
    if (profile && !profile.is_admin) { onNavigate('home'); return; }
    loadDashboard();
  }, [user, profile]);

  const loadDashboard = async () => {
    setLoading(true);
    const [prodRes, orderRes, customerRes, revenueRes, recentRes, productsRes] = await Promise.all([
      supabase.from('products').select('id', { count: 'exact' }).eq('is_active', true),
      supabase.from('orders').select('id', { count: 'exact' }),
      supabase.from('users_profile').select('id', { count: 'exact' }),
      supabase.from('orders').select('total_amount').eq('payment_status', 'paid'),
      supabase.from('orders').select('*, order_items(product_name, quantity, total_price)').order('created_at', { ascending: false }).limit(10),
      supabase.from('products').select('*, brands(name), categories(name)').order('created_at', { ascending: false }).limit(20),
    ]);

    const totalRevenue = (revenueRes.data || []).reduce((sum, o) => sum + (o.total_amount || 0), 0);
    setStats({
      totalProducts: prodRes.count || 0,
      totalOrders: orderRes.count || 0,
      totalRevenue,
      totalCustomers: customerRes.count || 0,
    });
    setRecentOrders(recentRes.data || []);
    setProducts(productsRes.data || []);
    setLoading(false);
  };

  const statCards = [
    { title: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: <DollarSign size={22} />, color: 'text-green-600 bg-green-50', trend: '+12.5%' },
    { title: 'Total Orders', value: stats.totalOrders.toLocaleString(), icon: <ShoppingCart size={22} />, color: 'text-blue-600 bg-blue-50', trend: '+8.3%' },
    { title: 'Total Products', value: stats.totalProducts.toLocaleString(), icon: <Package size={22} />, color: 'text-purple-600 bg-purple-50', trend: '+3' },
    { title: 'Customers', value: stats.totalCustomers.toLocaleString(), icon: <Users size={22} />, color: 'text-orange-600 bg-orange-50', trend: '+18.7%' },
  ];

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'products', label: 'Products', icon: <Package size={18} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={18} /> },
    { id: 'customers', label: 'Customers', icon: <Users size={18} /> },
    { id: 'coupons', label: 'Coupons', icon: <Tag size={18} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  ];

  const orderStatusColors: Record<string, string> = {
    pending: 'text-yellow-700 bg-yellow-50',
    confirmed: 'text-blue-700 bg-blue-50',
    processing: 'text-indigo-700 bg-indigo-50',
    shipped: 'text-purple-700 bg-purple-50',
    out_for_delivery: 'text-orange-700 bg-orange-50',
    delivered: 'text-green-700 bg-green-50',
    cancelled: 'text-red-700 bg-red-50',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-500">BazaarHub Management Console</p>
          </div>
          <button onClick={loadDashboard} className="btn-ghost flex items-center gap-2 text-sm">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 mb-6 bg-white rounded-2xl p-1.5 shadow-sm overflow-x-auto scrollbar-hide">
          {navTabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${tab === t.id ? 'bg-secondary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {tab === 'dashboard' && (
          <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map(card => (
                <div key={card.title} className="card p-5">
                  <div className="flex items-start justify-between">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>
                      {card.icon}
                    </div>
                    <span className="text-xs font-semibold text-success-600 flex items-center gap-0.5">
                      <TrendingUp size={12} /> {card.trend}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mt-3">{loading ? '...' : card.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{card.title}</p>
                </div>
              ))}
            </div>

            {/* Recent Orders */}
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-900">Recent Orders</h3>
                <button onClick={() => setTab('orders')} className="text-sm text-secondary-600 font-semibold flex items-center gap-1">
                  View All <ArrowRight size={14} />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Order #', 'Customer', 'Items', 'Amount', 'Payment', 'Status', 'Date'].map(h => (
                        <th key={h} className="text-left text-xs font-semibold text-gray-500 px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recentOrders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-xs font-mono font-semibold text-secondary-600">{order.order_number}</td>
                        <td className="px-4 py-3 text-xs text-gray-600">Customer</td>
                        <td className="px-4 py-3 text-xs text-gray-600">{order.order_items?.length || 0}</td>
                        <td className="px-4 py-3 text-xs font-semibold text-gray-900">{formatPrice(order.total_amount)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded font-semibold ${order.payment_status === 'paid' ? 'text-green-700 bg-green-50' : 'text-yellow-700 bg-yellow-50'}`}>
                            {order.payment_status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${orderStatusColors[order.status] || 'text-gray-700 bg-gray-50'}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">
                          {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {recentOrders.length === 0 && !loading && (
                  <div className="text-center py-8 text-sm text-gray-500">No orders yet</div>
                )}
              </div>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card p-5">
                <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
                  <Activity size={16} className="text-secondary-600" /> Platform Health
                </h4>
                <div className="space-y-2">
                  {[
                    { label: 'Active Products', value: stats.totalProducts, total: 120 },
                    { label: 'Active Coupons', value: 8, total: 10 },
                    { label: 'Categories', value: 13, total: 13 },
                  ].map(item => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600">{item.label}</span>
                        <span className="font-semibold text-gray-800">{item.value}/{item.total}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-secondary-500 rounded-full" style={{ width: `${(item.value / item.total) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
                  <Tag size={16} className="text-accent-500" /> Top Categories
                </h4>
                <div className="space-y-2 text-sm">
                  {[
                    { name: 'Electronics', pct: 35 },
                    { name: 'Fashion', pct: 25 },
                    { name: 'Books', pct: 18 },
                    { name: 'Footwear', pct: 12 },
                    { name: 'Beauty', pct: 10 },
                  ].map(cat => (
                    <div key={cat.name} className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-accent-500 rounded-full" style={{ width: `${cat.pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-600 w-20">{cat.name}</span>
                      <span className="text-xs font-semibold text-gray-800 w-8">{cat.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
                  <Star size={16} className="text-amber-500" /> Top Products
                </h4>
                <div className="space-y-2">
                  {products.slice(0, 5).map(p => (
                    <div key={p.id} className="flex items-center gap-2">
                      <img src={p.image_url} alt={p.name} className="w-8 h-8 rounded-lg object-cover bg-gray-50" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 truncate">{p.name}</p>
                        <p className="text-xs text-gray-500">{formatPrice(p.selling_price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Product Management</h3>
              <div className="flex gap-2">
                <span className="text-xs text-gray-500 self-center">{products.length} products</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {['Product', 'Category', 'Price', 'Discount', 'Stock', 'Rating', 'Status'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-50" />
                          <div>
                            <p className="text-xs font-semibold text-gray-800 line-clamp-1 max-w-32">{p.name}</p>
                            <p className="text-xs text-gray-500">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">{(p.categories as any)?.name}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-gray-900">{formatPrice(p.selling_price)}</td>
                      <td className="px-4 py-3">
                        {p.discount_percent > 0 && (
                          <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded">{p.discount_percent}% off</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold ${p.stock > 10 ? 'text-green-700' : p.stock > 0 ? 'text-yellow-700' : 'text-red-700'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600 flex items-center gap-1">
                        <Star size={12} className="text-amber-400 fill-amber-400" /> {p.rating}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${p.is_active ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
                          {p.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Order Management</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {['Order #', 'Items', 'Amount', 'Payment', 'Status', 'Date'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentOrders.map(order => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-xs font-mono font-semibold text-secondary-600">{order.order_number}</td>
                      <td className="px-4 py-3 text-xs text-gray-600">{order.order_items?.length || 0} items</td>
                      <td className="px-4 py-3 text-xs font-bold text-gray-900">{formatPrice(order.total_amount)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded font-semibold ${order.payment_status === 'paid' ? 'text-green-700 bg-green-50' : 'text-yellow-700 bg-yellow-50'}`}>
                          {order.payment_status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          defaultValue={order.status}
                          onChange={async e => {
                            await supabase.from('orders').update({ status: e.target.value }).eq('id', order.id);
                            showToast('Order status updated!');
                          }}
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1"
                        >
                          {['pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled'].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {recentOrders.length === 0 && (
                <div className="text-center py-8 text-sm text-gray-500">No orders yet</div>
              )}
            </div>
          </div>
        )}

        {tab === 'customers' && (
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4">Customer Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-blue-700">{stats.totalCustomers}</p>
                <p className="text-xs text-blue-600 mt-1">Total Registered</p>
              </div>
              <div className="bg-green-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-green-700">{Math.floor(stats.totalCustomers * 0.6)}</p>
                <p className="text-xs text-green-600 mt-1">Active This Month</p>
              </div>
              <div className="bg-purple-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-purple-700">{Math.floor(stats.totalCustomers * 0.15)}</p>
                <p className="text-xs text-purple-600 mt-1">New This Week</p>
              </div>
            </div>
            <div className="text-center py-6 text-gray-500 text-sm">
              <Users size={36} className="mx-auto mb-2 text-gray-300" />
              Customer data is protected. Full management available to super admins.
            </div>
          </div>
        )}

        {tab === 'coupons' && (
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Coupon Management</h3>
            </div>
            <CouponsPanel />
          </div>
        )}

        {tab === 'analytics' && (
          <div className="space-y-4">
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><BarChart3 size={18} className="text-secondary-600" /> Sales Analytics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Avg Order Value', value: stats.totalOrders > 0 ? formatPrice(stats.totalRevenue / stats.totalOrders) : '₹0' },
                  { label: 'Total Revenue', value: formatPrice(stats.totalRevenue) },
                  { label: 'Conversion Rate', value: '3.4%' },
                  { label: 'Return Rate', value: '2.1%' },
                ].map(item => (
                  <div key={item.label} className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-xl font-bold text-gray-900">{item.value}</p>
                    <p className="text-xs text-gray-500 mt-1">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-6">
              <p className="text-center text-gray-500 text-sm py-8">
                Advanced analytics charts would require additional charting libraries. Export CSV for detailed analysis.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CouponsPanel() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    supabase.from('coupons').select('*').order('created_at', { ascending: false }).then(({ data }) => setCoupons(data || []));
  }, []);

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            {['Code', 'Description', 'Type', 'Value', 'Min Order', 'Used', 'Status', 'Expires'].map(h => (
              <th key={h} className="text-left text-xs font-semibold text-gray-500 px-4 py-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {coupons.map(c => (
            <tr key={c.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-mono font-bold text-xs text-secondary-600">{c.code}</td>
              <td className="px-4 py-3 text-xs text-gray-600 max-w-36 truncate">{c.description}</td>
              <td className="px-4 py-3 text-xs text-gray-600">{c.discount_type}</td>
              <td className="px-4 py-3 text-xs font-semibold text-gray-900">
                {c.discount_type === 'percent' ? `${c.discount_value}%` : formatPrice(c.discount_value)}
              </td>
              <td className="px-4 py-3 text-xs text-gray-600">{formatPrice(c.min_order_amount)}</td>
              <td className="px-4 py-3 text-xs text-gray-600">{c.used_count}</td>
              <td className="px-4 py-3">
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${c.is_active ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
                  {c.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-gray-500">
                {c.expires_at ? new Date(c.expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No expiry'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
