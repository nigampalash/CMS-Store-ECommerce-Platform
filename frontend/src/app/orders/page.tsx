'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import axios from 'axios';
import { 
  Package, 
  MapPin, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Truck, 
  FileText, 
  CreditCard,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function Orders() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const successParam = searchParams.get('success');

  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.push('/profile');
      return;
    }

    const fetchMyOrders = async () => {
      try {
        const response = await axios.get('/api/orders/my-orders');
        setOrders(response.data);
      } catch (err) {
        console.error('Failed to fetch orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, [isAuthenticated, user]);

  const toggleExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'DELIVERED': return 4;
      case 'SHIPPED': return 3;
      case 'PACKED': return 2;
      case 'PROCESSING': return 1;
      default: return 0; // PLACED
    }
  };

  const steps = ['Placed', 'Processing', 'Packed', 'Shipped', 'Delivered'];

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 font-sans pb-20 space-y-8">
      
      {/* Success Banner */}
      {successParam && (
        <div className="bg-green-50 border border-green-200 p-6 rounded-2xl text-center space-y-3 animate-in fade-in duration-300">
          <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
          <h2 className="text-2xl font-bold font-outfit text-green-800">Order Placed Successfully!</h2>
          <p className="text-xs text-green-700 max-w-md mx-auto leading-relaxed">
            Your transaction has been verified. A receipt invoice has been sent to your email, and a verification SMS has been dispatched.
          </p>
        </div>
      )}

      <div>
        <h1 className="text-3xl font-extrabold font-outfit text-cmsBlue">Track My Orders</h1>
        <p className="text-xs text-gray-500 mt-1">Real-time status tracking of purchased school uniforms and essentials</p>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cmsBlue mx-auto"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const currentStep = getStepIndex(order.orderStatus);
            const isExpanded = expandedOrderId === order.id;

            return (
              <div 
                key={order.id} 
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-all"
              >
                {/* Collapsible Header */}
                <div 
                  onClick={() => toggleExpand(order.id)}
                  className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
                >
                  <div className="text-left space-y-1">
                    <p className="text-xs font-bold text-cmsBlue font-mono">Order ID: #{order.id.slice(0, 8)}</p>
                    <p className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Placed on: {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right space-y-1">
                      <p className="text-sm font-black text-gray-800">Total: ₹{order.totalAmount}</p>
                      <span className="text-[10px] font-extrabold uppercase text-gray-400">{order.deliveryType.replace('_', ' ')}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 text-[10px] rounded-full font-bold uppercase ${
                        order.orderStatus === 'DELIVERED' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {order.orderStatus}
                      </span>
                      {isExpanded ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Tracking Detail */}
                {isExpanded && (
                  <div className="px-5 pb-6 pt-2 border-t border-gray-100 space-y-6 animate-in fade-in duration-150">
                    
                    {/* Step Visualizer */}
                    <div className="pt-2">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-5 text-left">Processing Timeline</p>
                      
                      <div className="relative flex justify-between items-center w-full max-w-2xl mx-auto px-4">
                        {/* Connecting Line */}
                        <div className="absolute left-6 right-6 top-4.5 h-1 bg-gray-200 z-0">
                          <div 
                            className="h-full bg-cmsBlue transition-all duration-500" 
                            style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
                          />
                        </div>

                        {/* Nodes */}
                        {steps.map((step, idx) => {
                          const isActive = idx <= currentStep;
                          return (
                            <div key={step} className="flex flex-col items-center relative z-10 space-y-2">
                              <div className={`h-9 w-9 rounded-full border-2 flex items-center justify-center transition-all ${
                                isActive ? 'bg-cmsBlue border-cmsBlue text-cmsGold font-bold shadow-md' : 'bg-white border-gray-300 text-gray-400'
                              }`}>
                                {isActive ? '✓' : idx + 1}
                              </div>
                              <span className={`text-[10px] font-bold ${isActive ? 'text-cmsBlue' : 'text-gray-400'}`}>{step}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dispatch metadata */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-gray-600 pt-4 border-t border-gray-100 text-left">
                      <div className="space-y-2.5">
                        <p className="text-[10px] uppercase text-gray-400 tracking-wider font-extrabold flex items-center gap-1"><Package className="h-4 w-4" /> Ordered Items</p>
                        <div className="space-y-1.5 pl-1">
                          {order.items.map((item: any) => (
                            <div key={item.id} className="flex justify-between text-gray-800">
                              <span>{item.product.title} ({item.selectedSize}) <span className="text-gray-400 font-bold">x{item.quantity}</span></span>
                              <span className="font-bold">₹{item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3.5 md:border-l md:border-gray-100 md:pl-4">
                        <div>
                          <p className="text-[10px] uppercase text-gray-400 tracking-wider font-extrabold flex items-center gap-1"><MapPin className="h-4 w-4" /> Dispatch details</p>
                          <p className="mt-1.5 text-gray-800">
                            {order.deliveryType === 'CAMPUS_PICKUP' 
                              ? `Pickup counter: ${order.targetCampus}` 
                              : `Shipping location: ${order.deliveryAddress}`
                            }
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] uppercase text-gray-400 tracking-wider font-extrabold flex items-center gap-1"><CreditCard className="h-4 w-4" /> Payment Details</p>
                          <p className="mt-1.5 text-gray-800">Method: {order.paymentMethod} • Status: <span className="font-bold text-green-700">{order.paymentStatus}</span></p>
                        </div>

                        {order.trackingCode && (
                          <div className="bg-blue-50 border border-blue-100 p-2.5 rounded-xl flex items-center gap-2">
                            <Truck className="h-4.5 w-4.5 text-cmsBlue" />
                            <span className="text-gray-800 text-[10px] font-bold">Tracking ID: {order.trackingCode}</span>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })}

          {orders.length === 0 && (
            <div className="py-20 text-center text-gray-400 font-bold border-2 border-dashed border-gray-200 rounded-2xl bg-white space-y-2">
              <Package className="h-10 w-10 mx-auto text-gray-300" />
              <p>No orders registered to your profile.</p>
              <Link href="/shop" className="inline-block text-xs text-cmsBlue hover:underline">Explore Store Catalog</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
