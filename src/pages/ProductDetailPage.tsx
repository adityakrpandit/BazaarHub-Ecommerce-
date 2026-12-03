import React, { useEffect, useState } from 'react';
import {
  ShoppingCart, Heart, Share2, Shield, Truck, RefreshCw,
  Star, ChevronRight, Minus, Plus, Zap, Package, MapPin,
  CheckCircle, MessageSquare,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, Review } from '../types';
import { formatPrice, getDeliveryDate } from '../utils/helpers';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import StarRating from '../components/ui/StarRating';
import ProductCard from '../components/product/ProductCard';
import { Skeleton } from '../components/ui/Skeleton';

interface ProductDetailProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
  params?: Record<string, string>;
}

export default function ProductDetailPage({ onNavigate, params }: ProductDetailProps) {
  const { user } = useAuth();
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [pincode, setPincode] = useState('');
  const [pincodeMsg, setPincodeMsg] = useState('');
  const [adding, setAdding] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!params?.slug) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from('products')
        .select('*, brands(name, country), categories(name, slug)')
        .eq('slug', params.slug)
        .maybeSingle();
      setProduct(data);
      if (data) {
        const [reviewsRes, relatedRes] = await Promise.all([
          supabase.from('reviews').select('*').eq('product_id', data.id).order('created_at', { ascending: false }).limit(10),
          supabase.from('products').select('*, brands(name), categories(name, slug)')
            .eq('category_id', data.category_id)
            .neq('id', data.id)
            .eq('is_active', true)
            .limit(4),
        ]);
        setReviews(reviewsRes.data || []);
        setRelatedProducts(relatedRes.data || []);
      }
      setLoading(false);
    })();
  }, [params?.slug]);

  const handleAddToCart = async () => {
    if (!user) { showToast('Please login to add items to cart', 'info'); return; }
    if (!product) return;
    setAdding(true);
    await addToCart(product, quantity);
    showToast(`${product.name} added to cart!`);
    setAdding(false);
  };

  const handleBuyNow = async () => {
    if (!user) { onNavigate('login'); return; }
    if (!product) return;
    await addToCart(product, quantity);
    onNavigate('checkout');
  };

  const checkPincode = () => {
    if (pincode.length === 6) {
      setPincodeMsg(`Delivery available to ${pincode}. Estimated by ${getDeliveryDate()}.`);
    } else {
      setPincodeMsg('Please enter a valid 6-digit pincode.');
    }
  };

  const savingsAmount = product ? product.mrp - product.selling_price : 0;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Product not found</h2>
          <button onClick={() => onNavigate('shop')} className="btn-primary mt-2">Back to Shop</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-xs text-gray-500">
          <button onClick={() => onNavigate('home')} className="hover:text-secondary-600">Home</button>
          <ChevronRight size={12} />
          <button onClick={() => onNavigate('shop')} className="hover:text-secondary-600">Shop</button>
          {product.categories && (
            <>
              <ChevronRight size={12} />
              <button onClick={() => onNavigate('shop', { category: product.categories!.slug })} className="hover:text-secondary-600">
                {product.categories.name}
              </button>
            </>
          )}
          <ChevronRight size={12} />
          <span className="text-gray-800 font-medium truncate max-w-48">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Product Image */}
          <div>
            <div className="relative bg-white rounded-2xl p-6 shadow-card overflow-hidden">
              {product.discount_percent > 0 && (
                <div className="absolute top-4 left-4 bg-error-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                  {product.discount_percent}% OFF
                </div>
              )}
              <img
                src={imgError ? 'https://images.pexels.com/photos/4440793/pexels-photo-4440793.jpeg?w=600' : product.image_url}
                alt={product.name}
                className="w-full h-80 object-contain"
                onError={() => setImgError(true)}
              />
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <button
                  onClick={() => {
                    if (!user) { showToast('Please login', 'info'); return; }
                    toggleWishlist(product);
                    showToast(isInWishlist(product.id) ? 'Removed from wishlist' : 'Added to wishlist!', isInWishlist(product.id) ? 'info' : 'success');
                  }}
                  className="w-9 h-9 bg-white rounded-full shadow flex items-center justify-center hover:bg-red-50 transition-colors"
                >
                  <Heart size={18} fill={isInWishlist(product.id) ? '#ef4444' : 'none'} className={isInWishlist(product.id) ? 'text-red-500' : 'text-gray-400'} />
                </button>
                <button className="w-9 h-9 bg-white rounded-full shadow flex items-center justify-center text-gray-400 hover:bg-gray-50">
                  <Share2 size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-5">
            {product.brands && (
              <p className="text-xs font-bold text-secondary-600 uppercase tracking-widest">{product.brands.name}</p>
            )}
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight">{product.name}</h1>
            <p className="text-xs font-medium text-gray-400">SKU: {product.sku}</p>

            <div className="flex items-center gap-3">
              <StarRating rating={product.rating} size={16} />
              <span className="text-sm font-semibold text-gray-700">{product.rating}</span>
              <span className="text-sm text-gray-500">({product.review_count.toLocaleString('en-IN')} reviews)</span>
              {product.stock > 0 ? (
                <span className="badge-success">{product.stock > 10 ? 'In Stock' : `Only ${product.stock} left`}</span>
              ) : (
                <span className="badge badge-error">Out of Stock</span>
              )}
            </div>

            {/* Price */}
            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-gray-900">{formatPrice(product.selling_price)}</span>
                {product.mrp > product.selling_price && (
                  <>
                    <span className="text-base text-gray-400 line-through">{formatPrice(product.mrp)}</span>
                    <span className="text-sm font-bold text-success-600">{product.discount_percent}% off</span>
                  </>
                )}
              </div>
              {savingsAmount > 0 && (
                <p className="text-sm text-success-600 mt-1 font-medium">
                  You save {formatPrice(savingsAmount)} on this order
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">Inclusive of all taxes. GST invoice available.</p>
            </div>

            {/* Delivery Info */}
            <div className="flex items-center gap-3 text-sm">
              <Truck size={16} className="text-secondary-600" />
              <span className="text-gray-700">
                <strong>Free delivery</strong> by <strong>{getDeliveryDate(3)}</strong>
              </span>
            </div>

            {/* Pincode Checker */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={pincode}
                  onChange={e => { setPincode(e.target.value.replace(/\D/g, '').slice(0, 6)); setPincodeMsg(''); }}
                  placeholder="Enter pincode for delivery info"
                  className="input-field pl-8 py-2 text-sm"
                />
              </div>
              <button onClick={checkPincode} className="btn-secondary text-sm py-2 px-4">Check</button>
            </div>
            {pincodeMsg && (
              <p className={`text-xs font-medium ${pincodeMsg.includes('available') ? 'text-success-600' : 'text-error-600'}`}>
                {pincodeMsg}
              </p>
            )}

            {/* Quantity */}
            {product.stock > 0 && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-700">Quantity:</span>
                <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center font-semibold text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={adding || product.stock === 0}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold transition-all duration-200 ${
                  isInCart(product.id)
                    ? 'bg-success-50 text-success-700 border border-success-200'
                    : product.stock === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-secondary-600 hover:bg-secondary-700 text-white shadow-sm hover:shadow active:scale-95'
                }`}
              >
                <ShoppingCart size={18} />
                {adding ? 'Adding...' : isInCart(product.id) ? 'In Cart' : 'Add to Cart'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold bg-accent-500 hover:bg-accent-600 text-white shadow-sm hover:shadow active:scale-95 transition-all duration-200 disabled:opacity-50"
              >
                <Zap size={18} />
                Buy Now
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <Shield size={16} />, text: 'Secure Payment', sub: '100% Protected' },
                { icon: <RefreshCw size={16} />, text: 'Easy Returns', sub: '7-day Policy' },
                { icon: <Truck size={16} />, text: 'Fast Delivery', sub: '2-5 Days' },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center text-center p-2 bg-gray-50 rounded-xl">
                  <div className="text-secondary-600 mb-1">{item.icon}</div>
                  <p className="text-xs font-semibold text-gray-700">{item.text}</p>
                  <p className="text-xs text-gray-500">{item.sub}</p>
                </div>
              ))}
            </div>

            {/* Payment Methods */}
            <div className="text-xs text-gray-500">
              <span className="font-semibold text-gray-700">Pay via:</span> UPI, Google Pay, PhonePe, Paytm, Net Banking, Debit/Credit Card, COD
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-10">
          <div className="flex border-b border-gray-200 gap-1">
            {(['description', 'specs', 'reviews'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-3 text-sm font-semibold capitalize transition-colors ${activeTab === tab ? 'border-b-2 border-secondary-600 text-secondary-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {tab === 'reviews' ? `Reviews (${reviews.length})` : tab === 'specs' ? 'Specifications' : 'Description'}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-6 mt-4 shadow-sm">
            {activeTab === 'description' && (
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 leading-relaxed text-sm">{product.description}</p>
                {product.tags && product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {product.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 bg-secondary-50 text-secondary-700 text-xs font-medium rounded-full">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'specs' && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { label: 'Brand', value: product.brands?.name },
                    { label: 'SKU', value: product.sku },
                    { label: 'Category', value: product.categories?.name },
                    { label: 'Country', value: product.brands?.country || 'India' },
                    { label: 'Stock', value: `${product.stock} units available` },
                    { label: 'Rating', value: `${product.rating}/5 stars` },
                    ...(product.specifications ? Object.entries(product.specifications).map(([k, v]) => ({ label: k, value: String(v) })) : []),
                  ].filter(item => item.value).map((item, i) => (
                    <div key={i} className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-500 font-medium">{item.label}</span>
                      <span className="text-sm text-gray-800 font-semibold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                {reviews.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageSquare size={36} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500 text-sm">No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map(review => (
                      <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-secondary-100 rounded-full flex items-center justify-center text-xs font-bold text-secondary-600">
                              {review.reviewer_name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{review.reviewer_name}</p>
                              {review.is_verified && <span className="text-xs text-success-600 font-medium">Verified Purchase</span>}
                            </div>
                          </div>
                          <StarRating rating={review.rating} size={12} />
                        </div>
                        {review.title && <p className="text-sm font-semibold text-gray-800 mb-1">{review.title}</p>}
                        {review.body && <p className="text-sm text-gray-600">{review.body}</p>}
                        <p className="text-xs text-gray-400 mt-1">{new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-10">
            <h2 className="section-title mb-6">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} onNavigate={slug => onNavigate('product', { slug })} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
