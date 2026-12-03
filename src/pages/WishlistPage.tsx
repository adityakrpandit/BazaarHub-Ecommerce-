import React from 'react';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice } from '../utils/helpers';
import StarRating from '../components/ui/StarRating';

interface WishlistPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export default function WishlistPage({ onNavigate }: WishlistPageProps) {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const { showToast } = useToast();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center py-16">
          <Heart size={64} className="mx-auto text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-6">Save items you love by clicking the heart icon.</p>
          <button onClick={() => onNavigate('shop')} className="btn-primary">Explore Products</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          My Wishlist <span className="text-gray-400 text-lg font-normal">({items.length} items)</span>
        </h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(item => {
            const p = item.products;
            if (!p) return null;
            const inCart = isInCart(p.id);
            return (
              <div key={item.id} className="card overflow-hidden group">
                <div className="relative h-44 bg-gray-50 overflow-hidden cursor-pointer" onClick={() => onNavigate('product', { slug: p.slug })}>
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  {p.discount_percent > 0 && (
                    <span className="absolute top-2 left-2 bg-error-500 text-white text-xs font-bold px-2 py-0.5 rounded">{p.discount_percent}% OFF</span>
                  )}
                  <button
                    onClick={e => { e.stopPropagation(); removeFromWishlist(p.id); showToast('Removed from wishlist', 'info'); }}
                    className="absolute top-2 right-2 w-7 h-7 bg-white/80 rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 shadow-sm"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="p-3">
                  {p.brands && <p className="text-xs font-semibold text-secondary-600 mb-0.5">{p.brands.name}</p>}
                  <h3 className="text-xs font-medium text-gray-800 line-clamp-2 mb-2 cursor-pointer hover:text-secondary-600" onClick={() => onNavigate('product', { slug: p.slug })}>
                    {p.name}
                  </h3>
                  <StarRating rating={p.rating} size={11} />
                  <div className="flex items-baseline gap-1 mt-1.5">
                    <span className="text-sm font-bold text-gray-900">{formatPrice(p.selling_price)}</span>
                    {p.mrp > p.selling_price && (
                      <span className="text-xs text-gray-400 line-through">{formatPrice(p.mrp)}</span>
                    )}
                  </div>
                  <button
                    onClick={async () => {
                      await addToCart(p);
                      showToast(`${p.name} added to cart!`);
                    }}
                    className={`w-full mt-2 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all ${inCart ? 'bg-success-50 text-success-700 border border-success-200' : 'bg-secondary-600 hover:bg-secondary-700 text-white'}`}
                  >
                    <ShoppingCart size={12} />
                    {inCart ? 'In Cart' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
