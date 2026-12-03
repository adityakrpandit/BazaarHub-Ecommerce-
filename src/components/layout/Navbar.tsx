import React, { useState, useEffect, useRef } from 'react';
import {
  Search, ShoppingCart, Heart, User, Menu, X, ChevronDown,
  Package, LogOut, Settings, MapPin, Bell, Zap, Shield,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';

interface NavbarProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
  currentPage: string;
}

const categories = [
  { name: 'Mobiles', slug: 'mobiles' },
  { name: 'Laptops', slug: 'laptops' },
  { name: 'Electronics', slug: 'electronics' },
  { name: 'Fashion', slug: 'fashion' },
  { name: 'Footwear', slug: 'footwear' },
  { name: 'Beauty', slug: 'beauty' },
  { name: 'Home & Kitchen', slug: 'home-kitchen' },
  { name: 'Books', slug: 'books' },
  { name: 'Sports', slug: 'sports' },
  { name: 'Watches', slug: 'watches' },
];

export default function Navbar({ onNavigate, currentPage }: NavbarProps) {
  const { user, profile, signOut } = useAuth();
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('shop', { q: searchQuery.trim() });
      setSearchQuery('');
      setMobileOpen(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setUserMenuOpen(false);
    onNavigate('home');
  };

  const navTo = (page: string, params?: Record<string, string>) => {
    onNavigate(page, params);
    setMobileOpen(false);
    setUserMenuOpen(false);
    setCatMenuOpen(false);
  };

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-primary-900 text-white text-center py-1.5 text-xs font-medium">
        <span className="flex items-center justify-center gap-2">
          <Zap size={12} className="text-accent-400" />
          Free delivery on orders above ₹499 &nbsp;|&nbsp; Use code
          <strong className="text-accent-400"> WELCOME10</strong> for 10% off
          <Zap size={12} className="text-accent-400" />
        </span>
      </div>

      {/* Main Navbar */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-white shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-4 h-16">
            {/* Logo */}
            <button onClick={() => navTo('home')} className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 bg-secondary-600 rounded-xl flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-base">B</span>
              </div>
              <div className="hidden sm:block">
                <span className="text-xl font-bold text-primary-900">Bazaar</span>
                <span className="text-xl font-bold text-secondary-600">Hub</span>
              </div>
            </button>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-2 hidden md:flex">
              <div className="relative w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search for products, brands and more..."
                  className="w-full pl-5 pr-12 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-secondary-400 focus:ring-2 focus:ring-secondary-100 transition-all"
                />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-600 hover:text-secondary-800">
                  <Search size={18} />
                </button>
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-2 ml-auto">
              {/* Wishlist */}
              <button
                onClick={() => navTo('wishlist')}
                className="relative p-2 text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-150"
              >
                <Heart size={22} />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlistItems.length > 9 ? '9+' : wishlistItems.length}
                  </span>
                )}
              </button>

              {/* Cart */}
              <button
                onClick={() => navTo('cart')}
                className="relative p-2 text-gray-600 hover:text-secondary-600 hover:bg-secondary-50 rounded-xl transition-all duration-150"
              >
                <ShoppingCart size={22} />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-secondary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </button>

              {/* User Menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 p-2 text-gray-600 hover:text-secondary-600 hover:bg-secondary-50 rounded-xl transition-all duration-150"
                >
                  <div className="w-7 h-7 bg-secondary-100 rounded-full flex items-center justify-center overflow-hidden">
                    {profile?.full_name ? (
                      <span className="text-xs font-bold text-secondary-600">
                        {profile.full_name.charAt(0).toUpperCase()}
                      </span>
                    ) : (
                      <User size={16} className="text-secondary-600" />
                    )}
                  </div>
                  <ChevronDown size={14} className={`transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 animate-scale-in overflow-hidden">
                    {user ? (
                      <>
                        <div className="p-4 border-b border-gray-100">
                          <p className="font-semibold text-sm text-gray-900 truncate">{profile?.full_name || 'My Account'}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                        <div className="p-2">
                          <button onClick={() => navTo('profile')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                            <User size={16} /> My Profile
                          </button>
                          <button onClick={() => navTo('orders')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                            <Package size={16} /> My Orders
                          </button>
                          <button onClick={() => navTo('addresses')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                            <MapPin size={16} /> Addresses
                          </button>
                          <button onClick={() => navTo('wishlist')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                            <Heart size={16} /> Wishlist
                          </button>
                          {profile?.is_admin && (
                            <button onClick={() => navTo('admin')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-secondary-600 font-semibold hover:bg-secondary-50 rounded-lg transition-colors">
                              <Settings size={16} /> Admin Dashboard
                            </button>
                          )}
                          <div className="border-t border-gray-100 mt-1 pt-1">
                            <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                              <LogOut size={16} /> Sign Out
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="p-3 space-y-2">
                        <button onClick={() => navTo('login')} className="w-full btn-primary text-sm py-2">Sign In</button>
                        <button onClick={() => navTo('register')} className="w-full btn-secondary text-sm py-2">Register</button>
                        <button onClick={() => navTo('admin-login')} className="w-full flex items-center justify-center gap-2 text-sm py-2 text-secondary-600 font-semibold hover:bg-secondary-50 rounded-xl transition-colors">
                          <Shield size={14} /> Admin Login
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile menu */}
              <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-xl">
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Category Nav */}
          <nav className="hidden md:flex items-center gap-1 pb-2 border-t border-gray-100 pt-1.5 overflow-x-auto scrollbar-hide">
            <button onClick={() => navTo('home')} className={`nav-link whitespace-nowrap px-3 py-1 rounded-lg ${currentPage === 'home' ? 'text-secondary-600 bg-secondary-50' : ''}`}>
              Home
            </button>
            <button onClick={() => navTo('shop')} className={`nav-link whitespace-nowrap px-3 py-1 rounded-lg ${currentPage === 'shop' ? 'text-secondary-600 bg-secondary-50' : ''}`}>
              All Products
            </button>
            {categories.map(cat => (
              <button
                key={cat.slug}
                onClick={() => navTo('shop', { category: cat.slug })}
                className="nav-link whitespace-nowrap px-3 py-1 rounded-lg hover:bg-gray-50"
              >
                {cat.name}
              </button>
            ))}
            <button onClick={() => navTo('shop', { filter: 'deals' })} className="nav-link whitespace-nowrap px-3 py-1 rounded-lg text-error-500 font-semibold hover:bg-red-50">
              Today's Deals
            </button>
          </nav>
        </div>

        {/* Mobile menu drawer */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 shadow-lg animate-slide-down">
            <div className="p-4">
              <form onSubmit={handleSearch} className="mb-4">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="input-field pr-10"
                  />
                  <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-600">
                    <Search size={18} />
                  </button>
                </div>
              </form>
              <div className="grid grid-cols-2 gap-2">
                {[{ name: 'Home', page: 'home' }, { name: 'All Products', page: 'shop' }, ...categories.map(c => ({ name: c.name, page: 'shop', params: { category: c.slug } }))].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => navTo(item.page, (item as any).params)}
                    className="text-left px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-xl"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
