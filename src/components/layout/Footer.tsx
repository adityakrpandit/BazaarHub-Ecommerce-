import React, { useState } from 'react';
import {
  Facebook, Instagram, Youtube, Twitter, Linkedin,
  Mail, Phone, MapPin, Send, ShieldCheck, Truck, RefreshCw, Headphones,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribing(true);
    const { error } = await supabase.from('newsletter').insert({ email });
    if (error) {
      if (error.code === '23505') showToast('You are already subscribed!', 'info');
      else showToast('Subscription failed. Please try again.', 'error');
    } else {
      showToast('Successfully subscribed to BazaarHub newsletter!');
      setEmail('');
    }
    setSubscribing(false);
  };

  const navTo = (page: string) => onNavigate(page);

  return (
    <footer className="bg-primary-900 text-white">
      {/* Trust Badges */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: <Truck size={24} />, title: 'Free Delivery', subtitle: 'On orders above ₹499' },
            { icon: <ShieldCheck size={24} />, title: 'Secure Payments', subtitle: '100% protected' },
            { icon: <RefreshCw size={24} />, title: 'Easy Returns', subtitle: '7-day return policy' },
            { icon: <Headphones size={24} />, title: '24/7 Support', subtitle: 'Dedicated care team' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-accent-400 shrink-0">
                {item.icon}
              </div>
              <div>
                <p className="font-semibold text-sm">{item.title}</p>
                <p className="text-xs text-gray-400">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-secondary-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <div>
                <span className="text-xl font-bold">Bazaar</span>
                <span className="text-xl font-bold text-secondary-400">Hub</span>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-2">Smart Shopping. Trusted Quality.</p>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              India's premium online marketplace offering the best products at unbeatable prices.
              Shop with confidence across 13+ categories.
            </p>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-secondary-400 shrink-0" />
                <span>+91-1800-123-4567 (Toll Free)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-secondary-400 shrink-0" />
                <span>support@bazaarhub.in</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-secondary-400 shrink-0" />
                <span>Ahmedabad, Gujarat, India</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4 text-sm">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {[
                { label: 'Home', page: 'home' },
                { label: 'Shop All', page: 'shop' },
                { label: 'Today\'s Deals', page: 'shop' },
                { label: 'My Orders', page: 'orders' },
                { label: 'Wishlist', page: 'wishlist' },
                { label: 'My Account', page: 'profile' },
              ].map(link => (
                <li key={link.label}>
                  <button onClick={() => navTo(link.page)} className="hover:text-white transition-colors">
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4 text-sm">Support</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {[
                { label: 'FAQs', page: 'faq' },
                { label: 'Return Policy', page: 'return-policy' },
                { label: 'Shipping Policy', page: 'shipping-policy' },
                { label: 'Privacy Policy', page: 'privacy-policy' },
                { label: 'Terms & Conditions', page: 'terms' },
                { label: 'Contact Us', page: 'contact' },
                { label: 'Admin Login', page: 'admin-login' },
              ].map(link => (
                <li key={link.label}>
                  <button onClick={() => navTo(link.page)} className="hover:text-white transition-colors">
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-semibold mb-4 text-sm">Stay Updated</h4>
            <p className="text-xs text-gray-400 mb-3">Get exclusive deals and new arrivals straight to your inbox.</p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full px-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-secondary-400 transition-colors"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="w-full flex items-center justify-center gap-2 bg-secondary-600 hover:bg-secondary-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-70"
              >
                <Send size={14} />
                {subscribing ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
            <div className="flex gap-3 mt-6">
              {[
                { icon: <Facebook size={18} />, label: 'Facebook' },
                { icon: <Instagram size={18} />, label: 'Instagram' },
                { icon: <Twitter size={18} />, label: 'Twitter' },
                { icon: <Youtube size={18} />, label: 'YouTube' },
                { icon: <Linkedin size={18} />, label: 'LinkedIn' },
              ].map(s => (
                <button
                  key={s.label}
                  className="w-8 h-8 bg-white/10 hover:bg-secondary-600 rounded-lg flex items-center justify-center transition-colors"
                  title={s.label}
                >
                  {s.icon}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} BazaarHub. All rights reserved. | Ahmedabad, Gujarat, India
          </p>
          <div className="flex items-center gap-3">
            {['Visa', 'Mastercard', 'UPI', 'PayPal', 'GPay'].map(method => (
              <span key={method} className="text-xs bg-white/10 px-2 py-0.5 rounded font-medium text-gray-400">
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
