import React, { useEffect, useState, useRef } from 'react';
import {
  ChevronLeft, ChevronRight, ArrowRight, Zap, TrendingUp, Star,
  Smartphone, Laptop, Shirt, Footprints, Sparkles, Home as HomeIcon,
  BookOpen, Dumbbell, Watch, ShoppingBasket, Package, ChevronDown,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import ProductCard from '../components/product/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { formatPrice } from '../utils/helpers';
import StarRating from '../components/ui/StarRating';

interface HomePageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

const heroSlides = [
  {
    title: 'Apple iPhone 16 Pro',
    subtitle: 'Experience the Future of Photography',
    offer: 'Up to 8% OFF + No Cost EMI',
    price: '₹1,23,900',
    image: 'https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=600',
    bg: 'from-slate-900 via-blue-950 to-slate-800',
    cta: { label: 'Shop iPhones', category: 'mobiles' },
  },
  {
    title: 'Samsung QLED Smart TV',
    subtitle: 'Brilliant 4K Picture with Quantum Dot Technology',
    offer: 'Up to 25% OFF - Limited Time',
    price: '₹67,425',
    image: 'https://images.pexels.com/photos/1571458/pexels-photo-1571458.jpeg?auto=compress&cs=tinysrgb&w=600',
    bg: 'from-blue-950 via-indigo-900 to-blue-800',
    cta: { label: 'Shop TVs', category: 'electronics' },
  },
  {
    title: 'Nike Air Max Collection',
    subtitle: 'Maximum Comfort, Maximum Style',
    offer: 'Up to 30% OFF on Top Brands',
    price: '₹10,396',
    image: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=600',
    bg: 'from-gray-900 via-slate-800 to-zinc-900',
    cta: { label: 'Shop Footwear', category: 'footwear' },
  },
];

const categoryItems = [
  { name: 'Mobiles', slug: 'mobiles', icon: <Smartphone size={22} />, color: 'bg-blue-50 text-blue-600' },
  { name: 'Laptops', slug: 'laptops', icon: <Laptop size={22} />, color: 'bg-purple-50 text-purple-600' },
  { name: 'Fashion', slug: 'fashion', icon: <Shirt size={22} />, color: 'bg-pink-50 text-pink-600' },
  { name: 'Footwear', slug: 'footwear', icon: <Footprints size={22} />, color: 'bg-orange-50 text-orange-600' },
  { name: 'Beauty', slug: 'beauty', icon: <Sparkles size={22} />, color: 'bg-rose-50 text-rose-600' },
  { name: 'Home & Kitchen', slug: 'home-kitchen', icon: <HomeIcon size={22} />, color: 'bg-yellow-50 text-yellow-600' },
  { name: 'Books', slug: 'books', icon: <BookOpen size={22} />, color: 'bg-emerald-50 text-emerald-600' },
  { name: 'Sports', slug: 'sports', icon: <Dumbbell size={22} />, color: 'bg-green-50 text-green-600' },
  { name: 'Watches', slug: 'watches', icon: <Watch size={22} />, color: 'bg-slate-50 text-slate-600' },
  { name: 'Grocery', slug: 'grocery', icon: <ShoppingBasket size={22} />, color: 'bg-teal-50 text-teal-600' },
];

const customerReviews = [
  { name: 'Rahul Sharma', city: 'Mumbai', rating: 5, review: 'Absolutely fantastic experience! Got my iPhone within 2 days, perfectly packaged. BazaarHub is now my go-to for all electronics.', product: 'Apple iPhone 16 Pro', avatar: 'RS' },
  { name: 'Priya Verma', city: 'Delhi', rating: 5, review: 'The quality of the Nike shoes I ordered exceeded my expectations. Genuine product, fast delivery. Highly recommend BazaarHub!', product: 'Nike Air Max 270', avatar: 'PV' },
  { name: 'Ankit Patel', city: 'Ahmedabad', rating: 5, review: 'Best prices in India! Ordered a Samsung TV at 25% off. Installation was smooth and customer support is excellent.', product: 'Samsung QLED TV', avatar: 'AP' },
  { name: 'Sneha Gupta', city: 'Pune', rating: 4, review: 'Love the variety of products available. The Himalaya face wash is authentic and arrived quickly. Easy returns too!', product: 'Himalaya Face Wash', avatar: 'SG' },
  { name: 'Aman Singh', city: 'Bengaluru', rating: 5, review: 'Ordered Atomic Habits and received it next day! Great collection of books and competitive pricing. Five stars!', product: 'Atomic Habits', avatar: 'AS' },
  { name: 'Kavya Nair', city: 'Chennai', rating: 5, review: 'Ordered the Titan watch as a gift and it was beautifully packaged. The quality is amazing. Will definitely shop again!', product: 'Titan Raga Watch', avatar: 'KN' },
];

const topBrands = [
  { name: 'Apple', bg: 'bg-gray-900', text: 'text-white' },
  { name: 'Samsung', bg: 'bg-blue-600', text: 'text-white' },
  { name: 'Nike', bg: 'bg-black', text: 'text-white' },
  { name: 'Adidas', bg: 'bg-black', text: 'text-white' },
  { name: 'OnePlus', bg: 'bg-red-600', text: 'text-white' },
  { name: 'Titan', bg: 'bg-amber-600', text: 'text-white' },
  { name: 'Levi\'s', bg: 'bg-blue-800', text: 'text-white' },
  { name: 'boAt', bg: 'bg-teal-600', text: 'text-white' },
];

export default function HomePage({ onNavigate }: HomePageProps) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [dealsProducts, setDealsProducts] = useState<Product[]>([]);
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    heroRef.current = setInterval(() => setHeroIdx(p => (p + 1) % heroSlides.length), 5000);
    return () => { if (heroRef.current) clearInterval(heroRef.current); };
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [featured, trending, deals, best, newArr] = await Promise.all([
        supabase.from('products').select('*, brands(name), categories(name, slug)').eq('is_featured', true).eq('is_active', true).limit(8),
        supabase.from('products').select('*, brands(name), categories(name, slug)').eq('is_trending', true).eq('is_active', true).limit(8),
        supabase.from('products').select('*, brands(name), categories(name, slug)').gte('discount_percent', 20).eq('is_active', true).order('discount_percent', { ascending: false }).limit(8),
        supabase.from('products').select('*, brands(name), categories(name, slug)').eq('is_bestseller', true).eq('is_active', true).limit(8),
        supabase.from('products').select('*, brands(name), categories(name, slug)').eq('is_new_arrival', true).eq('is_active', true).order('created_at', { ascending: false }).limit(8),
      ]);
      setFeaturedProducts(featured.data || []);
      setTrendingProducts(trending.data || []);
      setDealsProducts(deals.data || []);
      setBestsellers(best.data || []);
      setNewArrivals(newArr.data || []);
      setLoading(false);
    })();
  }, []);

  const handleNavigate = (slug: string) => onNavigate('product', { slug });

  const ProductRow = ({ products, title, subtitle, viewAllFilter }: {
    products: Product[]; title: string; subtitle: string; viewAllFilter?: string;
  }) => (
    <section className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="section-title">{title}</h2>
            <p className="section-subtitle">{subtitle}</p>
          </div>
          <button
            onClick={() => onNavigate('shop', viewAllFilter ? { filter: viewAllFilter } : {})}
            className="flex items-center gap-1.5 text-sm font-semibold text-secondary-600 hover:text-secondary-800 transition-colors"
          >
            View All <ArrowRight size={16} />
          </button>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(p => (
              <ProductCard key={p.id} product={p} onNavigate={handleNavigate} />
            ))}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen">
      {/* Hero Slider */}
      <section className="relative overflow-hidden">
        <div
          className={`bg-gradient-to-br ${heroSlides[heroIdx].bg} text-white transition-all duration-700`}
          style={{ minHeight: '420px' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col md:flex-row items-center gap-8" style={{ minHeight: '420px' }}>
            <div className="flex-1 space-y-4 animate-fade-in">
              <span className="inline-flex items-center gap-2 bg-white/10 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <Zap size={12} className="text-accent-400" />
                {heroSlides[heroIdx].offer}
              </span>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight">{heroSlides[heroIdx].title}</h1>
              <p className="text-gray-300 text-base md:text-lg">{heroSlides[heroIdx].subtitle}</p>
              <p className="text-2xl font-bold text-accent-400">Starting at {heroSlides[heroIdx].price}</p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => onNavigate('shop', { category: heroSlides[heroIdx].cta.category })}
                  className="btn-accent flex items-center gap-2"
                >
                  {heroSlides[heroIdx].cta.label} <ArrowRight size={16} />
                </button>
                <button onClick={() => onNavigate('shop')} className="btn-secondary border-white/30 text-white hover:bg-white/10">
                  View All Deals
                </button>
              </div>
            </div>
            <div className="flex-1 flex justify-center">
              <div className="w-72 h-72 md:w-80 md:h-80 rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                <img
                  src={heroSlides[heroIdx].image}
                  alt={heroSlides[heroIdx].title}
                  className="w-full h-full object-cover animate-scale-in"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Slide controls */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {heroSlides.map((_, i) => (
            <button key={i} onClick={() => setHeroIdx(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === heroIdx ? 'bg-white w-6' : 'bg-white/40'}`} />
          ))}
        </div>
        <button onClick={() => setHeroIdx(p => (p - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => setHeroIdx(p => (p + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
          <ChevronRight size={20} />
        </button>
      </section>

      {/* Categories Grid */}
      <section className="py-10 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Explore thousands of products across all categories</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-3">
            {categoryItems.map(cat => (
              <button
                key={cat.slug}
                onClick={() => onNavigate('shop', { category: cat.slug })}
                className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${cat.color} group-hover:scale-110 transition-transform duration-200`}>
                  {cat.icon}
                </div>
                <span className="text-xs font-semibold text-gray-700 text-center leading-tight">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Flash Sale Banner */}
      <section className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-r from-red-600 via-red-500 to-orange-500 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 text-white shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                <Zap size={28} />
              </div>
              <div>
                <h3 className="text-xl font-bold">Flash Sale is LIVE!</h3>
                <p className="text-sm text-red-100">Grab up to 60% OFF on thousands of products</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="bg-white/20 rounded-xl px-4 py-2 font-mono font-bold text-xl">23:59</div>
                <div className="text-xs mt-1 text-red-100">Ends Today</div>
              </div>
              <button
                onClick={() => onNavigate('shop', { filter: 'deals' })}
                className="bg-white text-red-600 font-bold px-6 py-3 rounded-xl hover:bg-red-50 transition-colors whitespace-nowrap"
              >
                Shop Now <ArrowRight size={16} className="inline ml-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <ProductRow products={featuredProducts} title="Featured Products" subtitle="Hand-picked top products for you" viewAllFilter="featured" />

      {/* Today's Deals */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <ProductRow products={dealsProducts} title="Today's Best Deals" subtitle="Massive discounts on premium products" viewAllFilter="deals" />
      </div>

      {/* Trending Now */}
      <ProductRow products={trendingProducts} title="Trending Now" subtitle="What's hot right now across India" viewAllFilter="trending" />

      {/* Top Brands */}
      <section className="py-10 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <h2 className="section-title">Top Brands</h2>
            <p className="section-subtitle">Shop from India's most trusted brands</p>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {topBrands.map(brand => (
              <button
                key={brand.name}
                onClick={() => onNavigate('shop', { brand: brand.name.toLowerCase() })}
                className={`${brand.bg} ${brand.text} rounded-xl py-3 px-2 text-center font-bold text-sm hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-sm`}
              >
                {brand.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <ProductRow products={bestsellers} title="Bestsellers" subtitle="Most loved products by our customers" viewAllFilter="bestseller" />

      {/* New Arrivals */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50">
        <ProductRow products={newArrivals} title="New Arrivals" subtitle="Fresh additions to our catalog" viewAllFilter="new" />
      </div>

      {/* Customer Reviews */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-subtitle">Real reviews from verified buyers across India</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {customerReviews.map((r, i) => (
              <div key={i} className="card p-5 space-y-3 hover:-translate-y-0.5 transition-transform duration-200">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-secondary-100 rounded-full flex items-center justify-center font-bold text-secondary-600 text-sm shrink-0">
                    {r.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-gray-900">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.city}</p>
                  </div>
                  <StarRating rating={r.rating} size={14} />
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">"{r.review}"</p>
                <div className="flex items-center gap-2">
                  <Package size={12} className="text-gray-400" />
                  <p className="text-xs text-gray-400">Purchased: {r.product}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-2xl p-8 flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold text-blue-200 mb-1">Up to 20% OFF</p>
                <h3 className="text-2xl font-bold mb-2">Electronics Sale</h3>
                <p className="text-sm text-blue-100 mb-4">Latest gadgets at unbeatable prices</p>
                <button onClick={() => onNavigate('shop', { category: 'electronics' })} className="bg-white text-blue-600 text-sm font-bold px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2">
                  Shop Now <ArrowRight size={14} />
                </button>
              </div>
              <Laptop size={64} className="text-white/20" />
            </div>
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-8 flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold text-emerald-200 mb-1">Minimum 30% OFF</p>
                <h3 className="text-2xl font-bold mb-2">Fashion Festival</h3>
                <p className="text-sm text-emerald-100 mb-4">Top brands at lowest prices</p>
                <button onClick={() => onNavigate('shop', { category: 'fashion' })} className="bg-white text-emerald-600 text-sm font-bold px-4 py-2 rounded-xl hover:bg-emerald-50 transition-colors flex items-center gap-2">
                  Shop Now <ArrowRight size={14} />
                </button>
              </div>
              <Shirt size={64} className="text-white/20" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
