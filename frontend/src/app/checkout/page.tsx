'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { clearCart } from '../../store/slices/cartSlice';
import axios from 'axios';
import { CreditCard, MapPin, Truck, Store, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

export default function Checkout() {
  const router = useRouter();
  const dispatch = useDispatch();

  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalAmount = useSelector((state: RootState) => state.cart.totalAmount);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [mounted, setMounted] = useState(false);

  // Form states
  const [deliveryType, setDeliveryType] = useState('CAMPUS_PICKUP'); // CAMPUS_PICKUP, SHIPPING
  const [targetCampus, setTargetCampus] = useState('Gomti Nagar Campus');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD, RAZORPAY
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMounted(true);
    // Redirect to profile (sign in) if not authenticated
    if (mounted && (!isAuthenticated || !user)) {
      router.push('/profile?redirect=/checkout');
    }
  }, [isAuthenticated, user, mounted]);

  // Load Razorpay script dynamically
  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    setLoading(true);
    setError('');

    const orderPayload = {
      items: cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        selectedSize: item.selectedSize
      })),
      paymentMethod,
      deliveryType,
      targetCampus: deliveryType === 'CAMPUS_PICKUP' ? targetCampus : null,
      deliveryAddress: deliveryType === 'SHIPPING' ? address : null
    };

    try {
      // 1. Submit order details to backend
      const response = await axios.post('/api/orders', orderPayload);
      const orderData = response.data;

      // 2. Handle Online payment flow
      if (paymentMethod === 'RAZORPAY') {
        const isScriptLoaded = await loadRazorpayScript();
        if (!isScriptLoaded) {
          setError('Failed to load Razorpay Payment Gateway. Check internet connectivity.');
          setLoading(false);
          return;
        }

        const options = {
          key: 'rzp_test_dummy_key', // Handled fallback internally on backend
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'CMS Store Lucknow',
          description: `Uniforms & Stationery Checkout #${orderData.orderId}`,
          order_id: orderData.razorpayOrderId,
          handler: async function (response: any) {
            try {
              // Verify payment signature
              await axios.post('/api/orders/verify', {
                orderId: orderData.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              });

              dispatch(clearCart());
              router.push('/orders?success=true');
            } catch (err: any) {
              console.error(err);
              setError(err.response?.data?.message || 'Payment verification failed.');
            }
          },
          prefill: {
            name: user?.name,
            email: user?.email
          },
          theme: {
            color: '#003E7E'
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        setLoading(false);
      } else {
        // Cash on Delivery
        dispatch(clearCart());
        router.push('/orders?success=true');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Order placement failed.');
      setLoading(false);
    }
  };

  if (!mounted || !user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cmsBlue"></div>
      </div>
    );
  }

  const campuses = [
    'Gomti Nagar Campus',
    'Station Road Campus',
    'Kanpur Road Campus',
    'Aliganj Campus',
    'Ayodhya Road Campus'
  ];

  const grandTotal = totalAmount + (deliveryType === 'SHIPPING' ? 100 : 0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 font-sans pb-20">
      <h1 className="text-3xl font-extrabold font-outfit text-cmsBlue border-b border-gray-200 pb-4 mb-8">
        Secure Checkout
      </h1>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 text-xs text-red-700 font-semibold rounded-xl mb-6 flex items-start gap-2.5">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Delivery Specs & Payment Methods */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Dispatch Mode */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-outfit text-sm font-bold text-gray-800 flex items-center gap-2">
              <Truck className="h-5 w-5 text-cmsBlue" /> Choose Delivery Method
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setDeliveryType('CAMPUS_PICKUP')}
                className={`p-4 rounded-xl border-2 flex items-center gap-3 text-left transition ${deliveryType === 'CAMPUS_PICKUP' ? 'border-cmsBlue bg-cmsBlue/5 font-bold text-cmsBlue' : 'border-gray-200'}`}
              >
                <Store className="h-6 w-6 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold">Campus Pickup</p>
                  <p className="text-[10px] text-gray-400 font-medium">Free • Available in 48 hrs</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('SHIPPING')}
                className={`p-4 rounded-xl border-2 flex items-center gap-3 text-left transition ${deliveryType === 'SHIPPING' ? 'border-cmsBlue bg-cmsBlue/5 font-bold text-cmsBlue' : 'border-gray-200'}`}
              >
                <MapPin className="h-6 w-6 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold">Home Delivery</p>
                  <p className="text-[10px] text-gray-400 font-medium">₹100 flat rate • 3-5 days</p>
                </div>
              </button>
            </div>

            {/* Campus dropdown */}
            {deliveryType === 'CAMPUS_PICKUP' && (
              <div className="space-y-1.5 pt-2">
                <label className="block text-xs font-bold text-gray-500 uppercase">Select pickup Campus counter</label>
                <select
                  value={targetCampus}
                  onChange={(e) => setTargetCampus(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs bg-white font-semibold text-gray-700"
                >
                  {campuses.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Address textarea */}
            {deliveryType === 'SHIPPING' && (
              <div className="space-y-1.5 pt-2">
                <label className="block text-xs font-bold text-gray-500 uppercase">Delivery Address (Lucknow only)</label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter full home address with landmark and PIN code..."
                  className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-cmsBlue outline-none text-xs"
                />
              </div>
            )}
          </div>

          {/* Section 2: Payment method */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-outfit text-sm font-bold text-gray-800 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-cmsBlue" /> Choose Payment Option
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-xl border-2 flex items-center gap-3 text-left transition ${paymentMethod === 'COD' ? 'border-cmsBlue bg-cmsBlue/5 font-bold text-cmsBlue' : 'border-gray-200'}`}
              >
                <Store className="h-6 w-6 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold">Pay on Counter (COD)</p>
                  <p className="text-[10px] text-gray-400 font-medium">Pay with Cash / UPI at campus</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('RAZORPAY')}
                className={`p-4 rounded-xl border-2 flex items-center gap-3 text-left transition ${paymentMethod === 'RAZORPAY' ? 'border-cmsBlue bg-cmsBlue/5 font-bold text-cmsBlue' : 'border-gray-200'}`}
              >
                <CreditCard className="h-6 w-6 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold">Online Checkout</p>
                  <p className="text-[10px] text-gray-400 font-medium">UPI, Cards, Netbanking</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary Checklist */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit space-y-6">
          <h3 className="font-outfit text-lg font-bold text-cmsBlue border-b border-gray-100 pb-3">Final Checklist</h3>
          
          {/* List items */}
          <div className="space-y-3 max-h-[30vh] overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={`${item.productId}-${item.selectedSize}`} className="flex gap-2 text-xs font-semibold">
                <span className="text-gray-500 w-6 flex-shrink-0">{item.quantity}x</span>
                <span className="text-gray-800 flex-grow truncate">{item.title}</span>
                <span className="text-gray-500">({item.selectedSize})</span>
                <span className="text-gray-800 font-bold ml-2">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-2 text-xs text-gray-500 font-medium">
            <div className="flex justify-between">
              <span>Merchandise subtotal</span>
              <span>₹{totalAmount}</span>
            </div>
            {deliveryType === 'SHIPPING' && (
              <div className="flex justify-between text-cmsBlue font-bold">
                <span>Shipping charge</span>
                <span>₹100</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-gray-800 pt-2 border-t border-gray-100">
              <span>Grand Total</span>
              <span className="text-cmsBlue">₹{grandTotal}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || cartItems.length === 0}
            className="w-full py-4 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl shadow-md transition duration-200 flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {loading ? 'Processing Order...' : 'Confirm & Place Order'} <ArrowRight className="h-4.5 w-4.5" />
          </button>

          <div className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="h-4.5 w-4.5 text-green-600" />
            <span>Secure 256-bit encrypted checkout</span>
          </div>
        </div>

      </form>
    </div>
  );
}
