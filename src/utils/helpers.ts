export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const formatPriceShort = (price: number): string => {
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)}L`;
  if (price >= 1000) return `₹${(price / 1000).toFixed(1)}K`;
  return `₹${price}`;
};

export const calculateDiscount = (mrp: number, sellingPrice: number): number => {
  return Math.round(((mrp - sellingPrice) / mrp) * 100);
};

export const getDeliveryDate = (days = 5): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
};

export const getEstimatedDelivery = (createdAt: string, days = 5): string => {
  const date = new Date(createdAt);
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `BZH${timestamp}${random}`;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '...';
};

export const slugify = (text: string): string => {
  return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').trim();
};

export const getGSTAmount = (amount: number, gstPercent = 18): number => {
  return Math.round((amount * gstPercent) / (100 + gstPercent));
};

export const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry', 'Chandigarh',
];

export const orderStatusConfig: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Order Placed', color: 'text-yellow-700', bg: 'bg-yellow-50' },
  confirmed: { label: 'Confirmed', color: 'text-blue-700', bg: 'bg-blue-50' },
  processing: { label: 'Processing', color: 'text-indigo-700', bg: 'bg-indigo-50' },
  shipped: { label: 'Shipped', color: 'text-purple-700', bg: 'bg-purple-50' },
  out_for_delivery: { label: 'Out for Delivery', color: 'text-orange-700', bg: 'bg-orange-50' },
  delivered: { label: 'Delivered', color: 'text-green-700', bg: 'bg-green-50' },
  cancelled: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-50' },
  returned: { label: 'Returned', color: 'text-gray-700', bg: 'bg-gray-50' },
};
