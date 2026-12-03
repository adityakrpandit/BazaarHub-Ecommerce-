import React, { useState } from 'react';
import { Heart, ShoppingCart, Eye, Star } from 'lucide-react';
import { Product } from '../../types';
import { formatPrice } from '../../utils/helpers';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import StarRating from '../ui/StarRating';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  onNavigate?: (slug: string) => void;
}

export default function ProductCard({ product, onQuickView, onNavigate }: ProductCardProps) {
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [imgError, setImgError] = useState(false);
  const [adding, setAdding] = useState(false);

  const inCart = isInCart(product.id);
  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { showToast('Please login to add items to cart', 'info'); return; }
    setAdding(true);
    await addToCart(product);
    showToast(`${product.name} added to cart!`);
    setAdding(false);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { showToast('Please login to save items', 'info'); return; }
    await toggleWishlist(product);
    showToast(inWishlist ? 'Removed from wishlist' : 'Added to wishlist!', inWishlist ? 'info' : 'success');
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickView?.(product);
  };

  const handleClick = () => onNavigate?.(product.slug);

  const savingsAmount = product.mrp - product.selling_price;

  return (
    <div
      className="card overflow-hidden cursor-pointer group relative"
      onClick={handleClick}
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.discount_percent > 0 && (
          <span className="bg-error-500 text-white text-xs font-bold px-2 py-0.5 rounded">
            {product.discount_percent}% OFF
          </span>
        )}
        {product.is_new_arrival && (
          <span className="bg-secondary-600 text-white text-xs font-bold px-2 py-0.5 rounded">NEW</span>
        )}
        {product.is_bestseller && (
          <span className="bg-accent-500 text-white text-xs font-bold px-2 py-0.5 rounded">BESTSELLER</span>
        )}
      </div>

      {/* Wishlist button */}
      <button
        onClick={handleWishlist}
        className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
          inWishlist
            ? 'bg-red-50 text-red-500'
            : 'bg-white/80 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100'
        } shadow-sm`}
      >
        <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
      </button>

      {/* Quick View */}
      <button
        onClick={handleQuickView}
        className="absolute top-12 right-3 z-10 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-gray-500 hover:text-secondary-600 opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-sm"
      >
        <Eye size={16} />
      </button>

      {/* Image */}
      <div className="relative h-52 bg-gray-50 overflow-hidden">
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
            <span className="text-sm font-semibold text-gray-600 bg-white px-3 py-1 rounded-full shadow">Out of Stock</span>
          </div>
        )}
        <img
          src={imgError ? 'https://images.pexels.com/photos/4440793/pexels-photo-4440793.jpeg?w=400' : product.image_url}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      </div>

      {/* Content */}
      <div className="p-4">
        {product.brands && (
          <p className="text-xs font-semibold text-secondary-600 uppercase tracking-wide mb-1">{product.brands.name}</p>
        )}
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 leading-snug">{product.name}</h3>

        <div className="flex items-center gap-1 mb-3">
          <StarRating rating={product.rating} size={12} />
          <span className="text-xs text-gray-500">({product.review_count.toLocaleString('en-IN')})</span>
        </div>

        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-base font-bold text-gray-900">{formatPrice(product.selling_price)}</span>
          {product.mrp > product.selling_price && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.mrp)}</span>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={adding || product.stock === 0}
          className={`w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
            inCart
              ? 'bg-success-50 text-success-700 border border-success-200'
              : product.stock === 0
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-secondary-600 hover:bg-secondary-700 text-white shadow-sm hover:shadow active:scale-95'
          }`}
        >
          <ShoppingCart size={15} />
          {adding ? 'Adding...' : inCart ? 'In Cart' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
