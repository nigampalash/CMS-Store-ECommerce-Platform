'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { updateQuantity, removeFromCart, clearCart } from '../../store/slices/cartSlice';
import { Trash2, ArrowRight, ArrowLeft, ShoppingBag } from 'lucide-react';

export default function Cart() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalAmount = useSelector((state: RootState) => state.cart.totalAmount);
  
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleUpdateQty = (productId: string, selectedSize: string | undefined, qty: number) => {
    dispatch(updateQuantity({ productId, selectedSize, quantity: qty }));
  };

  const handleRemove = (productId: string, selectedSize: string | undefined) => {
    dispatch(removeFromCart({ productId, selectedSize }));
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cmsBlue"></div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-lg mx-auto text-center py-20 px-6 space-y-5">
        <div className="mx-auto h-16 w-16 bg-cmsBlue/10 text-cmsBlue rounded-full flex items-center justify-center">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold font-outfit text-cmsBlue">Your Shopping Cart is Empty</h2>
        <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed font-semibold">
          You haven't selected any school uniforms, stationery or accessories yet. Explore our official CMS Store items.
        </p>
        <Link href="/shop" className="inline-flex items-center gap-1.5 px-6 py-3 bg-cmsBlue text-white hover:bg-cmsBlue-hover text-xs font-bold rounded-xl shadow-md transition">
          <ArrowLeft className="h-4.5 w-4.5" /> Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 font-sans pb-20">
      <h1 className="text-3xl font-extrabold font-outfit text-cmsBlue border-b border-gray-200 pb-4 mb-8">
        Your Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div 
              key={`${item.productId}-${item.selectedSize}`} 
              className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex gap-4 items-center"
            >
              <img 
                src={item.imageUrl || 'https://via.placeholder.com/100'} 
                alt={item.title} 
                className="h-16 w-16 object-cover rounded-lg border border-gray-100 flex-shrink-0"
              />
              <div className="flex-grow text-left">
                <h3 className="text-sm font-bold text-gray-900 line-clamp-1">{item.title}</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Size Option: <span className="text-cmsBlue">{item.selectedSize || 'N/A'}</span></p>
                <div className="flex items-center justify-between mt-2.5">
                  <span className="text-sm font-black text-gray-800">₹{item.price}</span>
                  
                  {/* Quantity selector */}
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg py-1 px-2.5 bg-gray-50/50">
                    <button 
                      onClick={() => handleUpdateQty(item.productId, item.selectedSize, item.quantity - 1)}
                      className="text-gray-400 hover:text-cmsBlue font-bold"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-gray-800 w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => handleUpdateQty(item.productId, item.selectedSize, item.quantity + 1)}
                      className="text-gray-400 hover:text-cmsBlue font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Delete trigger */}
              <button
                onClick={() => handleRemove(item.productId, item.selectedSize)}
                className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                title="Remove item"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}

          <button 
            onClick={() => dispatch(clearCart())}
            className="text-xs text-red-500 hover:text-red-700 font-bold transition flex items-center gap-1"
          >
            Clear All Cart Items
          </button>
        </div>

        {/* Right Side: Order Summary */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit space-y-6">
          <h3 className="font-outfit text-lg font-bold text-cmsBlue border-b border-gray-100 pb-3">Checkout Summary</h3>
          
          <div className="space-y-3 text-xs text-gray-500 font-medium">
            <div className="flex justify-between">
              <span>Cart items count</span>
              <span>{cartItems.reduce((sum, item) => sum + item.quantity, 0)} units</span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[10px] text-gray-400 border-t border-gray-100 pt-3 italic">
              * Flat ₹100 shipping fee applied for home shipping. Campus pickups are free. Taxes calculated at checkout.
            </p>
            <div className="flex justify-between text-sm font-bold text-gray-800 pt-3 border-t border-gray-100">
              <span>Estimated Subtotal</span>
              <span className="text-cmsBlue">₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="w-full py-3.5 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl shadow-md transition duration-200 flex items-center justify-center gap-1.5"
          >
            Proceed to Checkout <ArrowRight className="h-4.5 w-4.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
