import React, { useEffect, useState, useCallback } from 'react';
import {
  Filter, SlidersHorizontal, X, ChevronDown, ChevronUp,
  Search, Star, ArrowUpDown, Grid3X3, LayoutList,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, Category, Brand } from '../types';
import ProductCard from '../components/product/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

interface ShopPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
  params?: Record<string, string>;
}

const sortOptions = [
  { value: 'created_at:desc', label: 'Newest First' },
  { value: 'selling_price:asc', label: 'Price: Low to High' },
  { value: 'selling_price:desc', label: 'Price: High to Low' },
  { value: 'discount_percent:desc', label: 'Biggest Discount' },
  { value: 'rating:desc', label: 'Top Rated' },
  { value: 'review_count:desc', label: 'Most Reviewed' },
];

export default function ShopPage({ onNavigate, params }: ShopPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(params?.category || '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200000]);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('created_at:desc');
  const [searchQuery, setSearchQuery] = useState(params?.q || '');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [allBrands, setAllBrands] = useState<Brand[]>([]);
  const pageSize = 20;

  useEffect(() => {
    (async () => {
      const [catResult, brandResult] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
        supabase.from('brands').select('*').eq('is_active', true).order('name'),
      ]);
      setCategories(catResult.data || []);
      setAllBrands(brandResult.data || []);
    })();
  }, []);

  useEffect(() => {
    setSelectedCategory(params?.category || '');
    setSearchQuery(params?.q || '');
  }, [params]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const [col, dir] = sortBy.split(':');
    let query = supabase
      .from('products')
      .select('*, brands(name, id), categories(name, slug)', { count: 'exact' })
      .eq('is_active', true)
      .gte('selling_price', priceRange[0])
      .lte('selling_price', priceRange[1])
      .order(col, { ascending: dir === 'asc' })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (selectedCategory) {
      const cat = categories.find(c => c.slug === selectedCategory);
      if (cat) query = query.eq('category_id', cat.id);
    }
    if (selectedBrands.length > 0) {
      const brandIds = allBrands.filter(b => selectedBrands.includes(b.slug)).map(b => b.id);
      if (brandIds.length) query = query.in('brand_id', brandIds);
    }
    if (minRating > 0) query = query.gte('rating', minRating);
    if (searchQuery) query = query.ilike('name', `%${searchQuery}%`);
    if (params?.filter === 'featured') query = query.eq('is_featured', true);
    if (params?.filter === 'deals') query = query.gte('discount_percent', 20);
    if (params?.filter === 'trending') query = query.eq('is_trending', true);
    if (params?.filter === 'bestseller') query = query.eq('is_bestseller', true);
    if (params?.filter === 'new') query = query.eq('is_new_arrival', true);

    const { data, count } = await query;
    setProducts(data || []);
    setTotalCount(count || 0);
    setLoading(false);
  }, [selectedCategory, selectedBrands, priceRange, minRating, sortBy, searchQuery, page, categories, allBrands, params]);

  useEffect(() => {
    if (categories.length > 0) fetchProducts();
  }, [fetchProducts, categories]);

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedBrands([]);
    setPriceRange([0, 200000]);
    setMinRating(0);
    setSearchQuery('');
    setPage(1);
  };

  const toggleBrand = (slug: string) => {
    setSelectedBrands(prev => prev.includes(slug) ? prev.filter(b => b !== slug) : [...prev, slug]);
    setPage(1);
  };

  const activeFiltersCount = [
    selectedCategory ? 1 : 0,
    selectedBrands.length,
    minRating > 0 ? 1 : 0,
    priceRange[0] > 0 || priceRange[1] < 200000 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h4 className="font-semibold text-sm text-gray-800 mb-3">Category</h4>
        <div className="space-y-1.5">
          <button
            onClick={() => { setSelectedCategory(''); setPage(1); }}
            className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${!selectedCategory ? 'bg-secondary-50 text-secondary-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.slug); setPage(1); }}
              className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${selectedCategory === cat.slug ? 'bg-secondary-50 text-secondary-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="font-semibold text-sm text-gray-800 mb-3">Price Range</h4>
        <div className="space-y-3">
          <input
            type="range"
            min={0}
            max={200000}
            step={500}
            value={priceRange[1]}
            onChange={e => { setPriceRange([priceRange[0], Number(e.target.value)]); setPage(1); }}
            className="w-full accent-secondary-600"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>₹0</span>
            <span className="font-semibold text-secondary-600">Up to ₹{priceRange[1].toLocaleString('en-IN')}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[[0, 1000], [1000, 5000], [5000, 20000], [20000, 200000]].map(([min, max]) => (
              <button
                key={`${min}-${max}`}
                onClick={() => { setPriceRange([min, max]); setPage(1); }}
                className={`text-xs px-2 py-1.5 rounded-lg border transition-colors ${priceRange[0] === min && priceRange[1] === max ? 'border-secondary-500 bg-secondary-50 text-secondary-700 font-semibold' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
              >
                {min === 0 ? 'Under' : '₹' + (min / 1000) + 'K+'} {max < 200000 ? (max < 1000 ? `₹${max}` : `₹${max / 1000}K`) : ''}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Rating */}
      <div>
        <h4 className="font-semibold text-sm text-gray-800 mb-3">Minimum Rating</h4>
        <div className="space-y-1.5">
          {[0, 3, 4, 4.5].map(r => (
            <button
              key={r}
              onClick={() => { setMinRating(r); setPage(1); }}
              className={`w-full flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg transition-colors ${minRating === r ? 'bg-secondary-50 text-secondary-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {r === 0 ? (
                <span>All Ratings</span>
              ) : (
                <>
                  <Star size={14} className="text-amber-400 fill-amber-400" />
                  <span>{r}+ Stars</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h4 className="font-semibold text-sm text-gray-800 mb-3">Brands</h4>
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {allBrands.slice(0, 15).map(brand => (
            <label key={brand.id} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.slug)}
                onChange={() => toggleBrand(brand.slug)}
                className="accent-secondary-600"
              />
              <span className="text-sm text-gray-600 group-hover:text-gray-800">{brand.name}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Page Title */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">
            {selectedCategory ? categories.find(c => c.slug === selectedCategory)?.name || 'Products' : searchQuery ? `Search: "${searchQuery}"` : 'All Products'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">{totalCount.toLocaleString('en-IN')} products found</p>
        </div>

        {/* Search + Sort Bar */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-48">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
              placeholder="Search products..."
              className="input-field pl-9 py-2.5 text-sm"
            />
          </div>
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${filterOpen ? 'bg-secondary-50 border-secondary-300 text-secondary-700' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}
          >
            <SlidersHorizontal size={16} />
            Filters
            {activeFiltersCount > 0 && (
              <span className="bg-secondary-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{activeFiltersCount}</span>
            )}
          </button>
          <select
            value={sortBy}
            onChange={e => { setSortBy(e.target.value); setPage(1); }}
            className="input-field py-2.5 text-sm w-auto"
          >
            {sortOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            <button onClick={() => setViewMode('grid')} className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'bg-secondary-50 text-secondary-600' : 'text-gray-500 hover:bg-gray-50'}`}><Grid3X3 size={16} /></button>
            <button onClick={() => setViewMode('list')} className={`p-2.5 transition-colors ${viewMode === 'list' ? 'bg-secondary-50 text-secondary-600' : 'text-gray-500 hover:bg-gray-50'}`}><LayoutList size={16} /></button>
          </div>
          {activeFiltersCount > 0 && (
            <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-red-600 hover:text-red-800 px-3 py-2 hover:bg-red-50 rounded-xl">
              <X size={14} /> Clear All
            </button>
          )}
        </div>

        <div className="flex gap-6">
          {/* Filter Sidebar - Desktop */}
          <aside className={`hidden lg:block w-56 shrink-0 transition-all duration-300`}>
            <div className="card p-4 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm text-gray-900">Filters</h3>
                {activeFiltersCount > 0 && (
                  <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-700">Clear all</button>
                )}
              </div>
              <FilterPanel />
            </div>
          </aside>

          {/* Mobile filter panel */}
          {filterOpen && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setFilterOpen(false)}>
              <div className="absolute right-0 top-0 bottom-0 w-72 bg-white overflow-y-auto p-5" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-bold text-gray-900">Filters</h3>
                  <button onClick={() => setFilterOpen(false)}><X size={20} /></button>
                </div>
                <FilterPanel />
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'}`}>
                {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <Search size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No products found</h3>
                <p className="text-sm text-gray-500 mb-4">Try adjusting your filters or search terms</p>
                <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
              </div>
            ) : (
              <>
                <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
                  {products.map(p => (
                    <ProductCard key={p.id} product={p} onNavigate={slug => onNavigate('product', { slug })} />
                  ))}
                </div>

                {/* Pagination */}
                {totalCount > pageSize && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-50 hover:bg-gray-50 transition-colors"
                    >
                      Previous
                    </button>
                    {Array.from({ length: Math.min(5, Math.ceil(totalCount / pageSize)) }, (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${page === pageNum ? 'bg-secondary-600 text-white' : 'border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setPage(p => Math.min(Math.ceil(totalCount / pageSize), p + 1))}
                      disabled={page >= Math.ceil(totalCount / pageSize)}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-50 hover:bg-gray-50 transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
