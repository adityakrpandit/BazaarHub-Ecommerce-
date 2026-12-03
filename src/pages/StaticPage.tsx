import React from 'react';
import { Mail, Phone, MapPin, MessageSquare, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useToast } from '../contexts/ToastContext';

interface StaticPageProps {
  page: string;
  onNavigate: (page: string) => void;
}

const faqs = [
  { q: 'How do I place an order on BazaarHub?', a: 'Browse products, add them to your cart, then proceed to checkout. You can pay via UPI, card, net banking, or cash on delivery.' },
  { q: 'What is the delivery time?', a: 'Standard delivery takes 3-7 business days. Express delivery (2-3 days) is available for select pincodes.' },
  { q: 'How can I track my order?', a: 'Log in to your account and go to "My Orders". Click on any order to view real-time tracking information.' },
  { q: 'What is the return policy?', a: 'We offer a 7-day return policy for most products. Items must be in original condition with tags attached.' },
  { q: 'Are the products on BazaarHub genuine?', a: 'Yes! We only sell 100% genuine products sourced directly from authorized distributors and brands.' },
  { q: 'How do I apply a coupon code?', a: 'Add items to cart, then on the cart or checkout page, enter your coupon code in the "Apply Coupon" field.' },
  { q: 'What payment methods are accepted?', a: 'UPI (Google Pay, PhonePe, Paytm), Debit/Credit Card, Net Banking, and Cash on Delivery.' },
  { q: 'How do I cancel my order?', a: 'You can cancel orders within 24 hours of placement via My Orders page. After shipment, cancellation is not possible.' },
];

function FAQItem({ faq }: { faq: { q: string; a: string } }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-sm text-gray-800">{faq.q}</span>
        {open ? <ChevronUp size={16} className="text-gray-500 shrink-0" /> : <ChevronDown size={16} className="text-gray-500 shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-4">
          <p className="text-sm text-gray-600 leading-relaxed">{faq.a}</p>
        </div>
      )}
    </div>
  );
}

function ContactPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.from('contact_messages').insert(form);
    if (error) showToast('Failed to send message. Please try again.', 'error');
    else { showToast('Message sent! We will reply within 24 hours.'); setForm({ name: '', email: '', phone: '', subject: '', message: '' }); }
    setSending(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">Contact Us</h1>
        <p className="text-gray-500 text-center mb-10">We're here to help you 24/7</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            { icon: <Phone size={24} />, title: 'Phone', info: '+91-1800-123-4567', sub: 'Toll Free, 9AM - 9PM IST', color: 'bg-blue-50 text-blue-600' },
            { icon: <Mail size={24} />, title: 'Email', info: 'support@bazaarhub.in', sub: 'Reply within 24 hours', color: 'bg-green-50 text-green-600' },
            { icon: <MapPin size={24} />, title: 'Office', info: 'Ahmedabad, Gujarat', sub: 'India - 380001', color: 'bg-purple-50 text-purple-600' },
          ].map(item => (
            <div key={item.title} className="card p-5 text-center">
              <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-3`}>{item.icon}</div>
              <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
              <p className="font-semibold text-sm text-gray-800">{item.info}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.sub}</p>
            </div>
          ))}
        </div>
        <div className="card p-8 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2"><MessageSquare size={20} className="text-secondary-600" /> Send a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} placeholder="Your Name *" required className="input-field" />
              <input value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} placeholder="Email Address *" type="email" required className="input-field" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))} placeholder="Phone Number" className="input-field" />
              <select value={form.subject} onChange={e => setForm(p => ({...p, subject: e.target.value}))} required className="input-field">
                <option value="">Select Subject *</option>
                <option>Order Inquiry</option>
                <option>Return Request</option>
                <option>Payment Issue</option>
                <option>Delivery Problem</option>
                <option>Product Query</option>
                <option>Other</option>
              </select>
            </div>
            <textarea value={form.message} onChange={e => setForm(p => ({...p, message: e.target.value}))} placeholder="Your message... *" required rows={5} className="input-field resize-none" />
            <button type="submit" disabled={sending} className="btn-primary w-full py-3.5 font-semibold">
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function StaticPage({ page, onNavigate }: StaticPageProps) {
  if (page === 'contact') return <ContactPage onNavigate={onNavigate} />;

  const content: Record<string, { title: string; sections: { heading: string; body: string }[] }> = {
    faq: {
      title: 'Frequently Asked Questions',
      sections: [],
    },
    'return-policy': {
      title: 'Return & Refund Policy',
      sections: [
        { heading: 'Return Window', body: 'BazaarHub offers a 7-day return window from the date of delivery for most products. To be eligible for a return, your item must be unused and in the same condition that you received it.' },
        { heading: 'Non-Returnable Items', body: 'The following items cannot be returned: Perishable goods (food, flowers), Intimate or sanitary goods, Hazardous materials, Digital downloads, Gift cards.' },
        { heading: 'How to Initiate a Return', body: 'Log in to your account, go to My Orders, select the order, and click on "Return Item". Fill in the return reason and submit. Our team will schedule a pickup within 2 business days.' },
        { heading: 'Refund Policy', body: 'Once your return is received and inspected, we will send you an email to notify you that we have received your returned item. Refunds are processed within 5-7 business days to your original payment method.' },
        { heading: 'Exchange Policy', body: 'We only replace items if they are defective or damaged. For size exchanges in fashion, please initiate a return and place a new order.' },
      ],
    },
    'shipping-policy': {
      title: 'Shipping Policy',
      sections: [
        { heading: 'Free Shipping', body: 'We offer free standard shipping on all orders above ₹499. Orders below ₹499 incur a flat shipping charge of ₹49.' },
        { heading: 'Delivery Timeline', body: 'Standard delivery: 3-7 business days. Express delivery: 1-2 business days (available in select cities - Mumbai, Delhi, Bengaluru, Chennai, Hyderabad, Pune, Ahmedabad).' },
        { heading: 'Order Processing', body: 'Orders placed before 2 PM on business days are processed the same day. Orders placed after 2 PM or on weekends/holidays are processed the next business day.' },
        { heading: 'Tracking Your Order', body: 'Once your order is shipped, you will receive an email and SMS with the tracking number. You can track your order in real-time through My Orders section.' },
        { heading: 'Shipping Partners', body: 'We partner with leading logistics providers including Delhivery, Blue Dart, Ekart, and India Post to ensure reliable and timely delivery across India.' },
      ],
    },
    'privacy-policy': {
      title: 'Privacy Policy',
      sections: [
        { heading: 'Information We Collect', body: 'We collect information you provide directly to us, such as name, email, phone number, and delivery address when you create an account or place an order.' },
        { heading: 'How We Use Your Information', body: 'We use the information we collect to process transactions, send order confirmations, respond to customer service requests, and send promotional communications (with your consent).' },
        { heading: 'Information Sharing', body: 'We do not sell, trade, or otherwise transfer your personally identifiable information to third parties except as described in this policy. We may share data with service providers who assist us in operating our website.' },
        { heading: 'Data Security', body: 'We implement industry-standard security measures including SSL encryption to protect your personal information. All payment transactions are processed through secure payment gateways.' },
        { heading: 'Your Rights', body: 'You have the right to access, correct, or delete your personal data. You can update your information in your account settings or contact us at privacy@bazaarhub.in.' },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      sections: [
        { heading: 'Acceptance of Terms', body: 'By accessing and using BazaarHub, you accept and agree to be bound by these Terms and Conditions. If you do not agree, please do not use our services.' },
        { heading: 'Account Registration', body: 'You must register for an account to purchase products. You are responsible for maintaining the security of your account credentials and for all activities under your account.' },
        { heading: 'Product Information', body: 'We strive to provide accurate product descriptions and pricing. In the event of a pricing error, we reserve the right to cancel orders and notify customers.' },
        { heading: 'Intellectual Property', body: 'All content on BazaarHub including logos, images, and text is the property of BazaarHub or its content suppliers and is protected by Indian and international copyright laws.' },
        { heading: 'Limitation of Liability', body: 'BazaarHub shall not be liable for any indirect, incidental, or consequential damages resulting from the use of our products or services beyond the value of the purchased product.' },
      ],
    },
  };

  if (page === 'faq') {
    return (
      <div className="min-h-screen bg-gray-50 py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">Frequently Asked Questions</h1>
          <p className="text-gray-500 text-center mb-10">Find answers to common questions about BazaarHub</p>
          <div className="space-y-3">
            {faqs.map((faq, i) => <FAQItem key={i} faq={faq} />)}
          </div>
          <div className="card p-6 mt-8 text-center">
            <h3 className="font-bold text-gray-900 mb-2">Still have questions?</h3>
            <p className="text-sm text-gray-500 mb-4">Our support team is available 9AM - 9PM IST</p>
            <button onClick={() => onNavigate('contact')} className="btn-primary">Contact Support</button>
          </div>
        </div>
      </div>
    );
  }

  const pageContent = content[page];
  if (!pageContent) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">{pageContent.title}</h1>
        <p className="text-xs text-center text-gray-400 mb-10">Last updated: January 2025</p>
        <div className="card p-8 space-y-6">
          {pageContent.sections.map((section, i) => (
            <div key={i}>
              <h2 className="text-base font-bold text-gray-900 mb-2">{section.heading}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{section.body}</p>
            </div>
          ))}
          <div className="border-t border-gray-200 pt-5">
            <p className="text-xs text-gray-500">For any questions about this policy, please contact us at <a href="mailto:support@bazaarhub.in" className="text-secondary-600 hover:underline">support@bazaarhub.in</a> or call +91-1800-123-4567.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
