'use client';

import React, { useState, useEffect, use } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/slices/cartSlice';
import SizeRecommender from '../../../components/size-guide/SizeRecommender';
import { ShoppingCart, Ruler, Star, Heart, Check, ArrowLeft, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetail({ params }: PageProps) {
  const router = useRouter();
  const dispatch = useDispatch();

  // Resolve params promise in Next.js 15
  const resolvedParams = use(params);
  const productId = resolvedParams.id;

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sizing and Quantity states
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showSizeRecommender, setShowSizeRecommender] = useState(false);
  const [activeImage, setActiveImage] = useState('');
  const [cartSuccess, setCartSuccess] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`/api/products/${productId}`);
        setProduct(response.data);
        setActiveImage(response.data.imageUrls[0] || 'https://via.placeholder.com/400');
        setSelectedSize(response.data.size || 'M'); // Default size selection
      } catch (err: any) {
        console.error(err);
        setError('MERCHANDISE_NOT_FOUND');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;

    dispatch(addToCart({
      productId: product.id,
      title: product.title,
      price: product.price,
      quantity,
      selectedSize,
      imageUrl: product.imageUrls[0]
    }));

    setCartSuccess(true);
    setTimeout(() => setCartSuccess(false), 3000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cmsBlue"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-lg mx-auto text-center py-20 px-6 space-y-4">
        <ShieldAlert className="h-16 w-16 text-red-500 mx-auto" />
        <h3 className="text-xl font-bold font-outfit text-cmsBlue">Merchandise Not Found</h3>
        <p className="text-xs text-gray-500 leading-relaxed font-semibold">The specification SKU or product ID does not correspond to any active CMS item.</p>
        <Link href="/shop" className="inline-block py-2.5 px-6 bg-cmsBlue text-white text-xs font-bold rounded-xl shadow-md">
          Back to Shop Catalog
        </Link>
      </div>
    );
  }

  const averageRating = product.reviews.length > 0
    ? (product.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
    : '5.0';

  const sizes = ['XS', 'S', 'M', 'L', 'XL'];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 font-sans pb-20 space-y-12">
      
      {/* Back button */}
      <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-cmsBlue transition">
        <ArrowLeft className="h-4.5 w-4.5" /> Back to Catalog
      </Link>

      {/* Main product showcase section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* Left Side: Image Gallery */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden flex items-center justify-center p-6 min-h-[400px]">
            <img 
              src={activeImage} 
              alt={product.title} 
              className="max-h-[380px] w-auto object-contain rounded-2xl hover:scale-105 transition-all duration-300"
            />
          </div>

          {/* Gallery Thumbnails */}
          {product.imageUrls.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.imageUrls.map((url: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(url)}
                  className={`h-16 w-16 p-1 bg-white rounded-xl border-2 flex items-center justify-center ${activeImage === url ? 'border-cmsBlue' : 'border-gray-200'}`}
                >
                  <img src={url} alt={`gallery-${index}`} className="h-full w-auto object-contain rounded-lg" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Product Details & Add to Cart form */}
        <div className="space-y-6">
          <div className="space-y-2 text-left">
            <span className="text-[10px] bg-cmsBlue/10 text-cmsBlue font-bold uppercase tracking-wider px-3 py-1 rounded-full">{product.category?.name}</span>
            <h1 className="text-3xl font-black font-outfit text-gray-900 tracking-tight mt-3">{product.title}</h1>
            
            {/* Reviews summary */}
            <div className="flex items-center gap-1.5">
              <div className="flex text-cmsGold text-sm">
                <Star className="h-4 w-4 fill-cmsGold text-cmsGold" />
              </div>
              <span className="text-xs font-bold text-gray-800">{averageRating}</span>
              <span className="text-xs text-gray-400 font-medium">({product.reviews.length} customer reviews)</span>
            </div>
          </div>

          <div className="border-y border-gray-200 py-4 flex items-center justify-between">
            <span className="text-3xl font-black font-outfit text-cmsBlue">₹{product.price.toLocaleString('en-IN')}</span>
            <span className={`text-xs font-bold ${product.stock > 15 ? 'text-green-700 bg-green-50 px-3 py-1 rounded-full' : 'text-red-600 bg-red-50 px-3 py-1 rounded-full animate-pulse'}`}>
              {product.stock > 15 ? 'In Stock' : `Only ${product.stock} units left`}
            </span>
          </div>

          <p className="text-xs text-gray-500 font-semibold leading-relaxed text-left">
            {product.description || 'Official City Montessori School merchandise. Designed with school colors, heavy seams, and durable premium fabric components.'}
          </p>

          {/* Size and Fit Guide block */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-t border-gray-100 pt-4">
              <span className="text-xs font-bold text-gray-800">Select size</span>
              <button 
                onClick={() => setShowSizeRecommender(true)}
                className="flex items-center gap-1 text-xs font-bold text-cmsBlue hover:text-cmsBlue-hover hover:underline transition"
              >
                <Ruler className="h-4 w-4" /> Size Recommendation Guide
              </button>
            </div>

            {/* Sizing Grid selection */}
            <div className="flex gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`h-11 w-11 rounded-xl text-xs font-bold transition border-2 flex items-center justify-center ${selectedSize === s ? 'border-cmsBlue bg-cmsBlue text-white shadow-md' : 'border-gray-200 bg-white hover:border-gray-300'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Selector & Add triggers */}
          <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-5 items-center">
            <div className="flex items-center justify-between border border-gray-300 rounded-xl px-3 py-2 bg-white h-12">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="text-gray-400 hover:text-cmsBlue font-bold text-lg"
              >
                -
              </button>
              <span className="text-sm font-bold text-gray-800">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="text-gray-400 hover:text-cmsBlue font-bold text-lg"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`col-span-2 py-3.5 rounded-xl font-bold text-xs shadow-md transition duration-200 flex items-center justify-center gap-2 h-12 ${
                cartSuccess 
                  ? 'bg-green-700 text-white hover:bg-green-800 shadow-inner' 
                  : 'bg-cmsBlue text-white hover:bg-cmsBlue-hover disabled:opacity-50'
              }`}
            >
              {cartSuccess ? (
                <>
                  <Check className="h-5.5 w-5.5" /> Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingCart className="h-5 w-5" /> Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 5. Reviews List Section */}
      <section className="border-t border-gray-200 pt-12 space-y-6 text-left">
        <div>
          <h2 className="text-2xl font-bold font-outfit text-cmsBlue">Customer Reviews</h2>
          <p className="text-xs text-gray-500 mt-1">Authentic feedback from CMS parents</p>
        </div>
        <div className="space-y-4 max-w-4xl">
          {product.reviews.map((r: any) => (
            <div key={r.id} className="bg-white p-5 rounded-2xl border border-gray-150 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800">{r.user.name}</span>
                <span className="text-[10px] text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
              <div className="flex text-cmsGold text-xs">
                {Array.from({ length: r.rating }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-cmsGold text-cmsGold" />
                ))}
              </div>
              <p className="text-xs text-gray-500 leading-relaxed font-semibold">"{r.comment}"</p>
            </div>
          ))}
          {product.reviews.length === 0 && (
            <p className="text-xs text-gray-400 py-4 font-semibold italic">Be the first parent to review this CMS product!</p>
          )}
        </div>
      </section>

      {/* Sizing Recommend popup */}
      {showSizeRecommender && (
        <SizeRecommender
          onClose={() => setShowSizeRecommender(false)}
          onSizeSelect={(sz) => setSelectedSize(sz)}
        />
      )}
    </div>
  );
}
