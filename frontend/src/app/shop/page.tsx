'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { Search, Sparkles, Filter, SlidersHorizontal, ShoppingCart, Info } from 'lucide-react';

export default function Shop() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCampus, setSelectedCampus] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  
  // AI Search states
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiParsedFilters, setAiParsedFilters] = useState<any>(null);

  const fetchProducts = async (queryStr = '') => {
    setLoading(true);
    try {
      let url = '/api/products';
      if (queryStr) {
        url += `?${queryStr}`;
      } else {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (selectedCategory) params.append('category', selectedCategory);
        if (selectedCampus) params.append('campus', selectedCampus);
        if (selectedGender) params.append('gender', selectedGender);
        if (selectedClass) params.append('classRange', selectedClass);
        if (selectedSize) params.append('size', selectedSize);
        if (maxPrice) params.append('maxPrice', maxPrice);
        url += `?${params.toString()}`;
      }
      const response = await axios.get(url);
      setProducts(response.data);
    } catch (err) {
      console.error('Failed to fetch catalog', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const cRes = await axios.get('/api/products/categories');
        setCategories(cRes.data);
        await fetchProducts();
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setAiParsedFilters(null); // Reset AI parsed filters when manual filters applied
    fetchProducts();
  };

  const handleAiSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;

    setAiLoading(true);
    setLoading(true);
    try {
      const response = await axios.get(`/api/ai/search?query=${encodeURIComponent(aiQuery)}`);
      setProducts(response.data.products);
      setAiParsedFilters(response.data.filters);
      
      // Update manual filter UI states to match AI findings
      const f = response.data.filters;
      setSelectedCategory(f.category?.toLowerCase() || '');
      setSelectedGender(f.gender || '');
      setSelectedSize(f.size || '');
      setSelectedClass(f.classRange || '');
      setMaxPrice(f.maxPrice ? String(f.maxPrice) : '');
      setSearch(f.searchText || '');
    } catch (err) {
      console.error('AI search failed, falling back to manual filters', err);
      // Fallback search directly
      fetchProducts(`search=${encodeURIComponent(aiQuery)}`);
    } finally {
      setAiLoading(false);
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedCampus('');
    setSelectedGender('');
    setSelectedClass('');
    setSelectedSize('');
    setMaxPrice('');
    setAiQuery('');
    setAiParsedFilters(null);
    fetchProducts('');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 font-sans pb-20">
      
      {/* Search area header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center mb-8 border-b border-gray-200 pb-8">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit text-cmsBlue">Merchandise Catalog</h1>
          <p className="text-xs text-gray-500 mt-1">Official fittings, classroom notebooks and custom student bags</p>
        </div>

        {/* AI Search Box */}
        <div className="lg:col-span-2">
          <form onSubmit={handleAiSearch} className="flex gap-2 bg-cmsBlue p-1.5 rounded-2xl shadow-md border border-cmsBlue-light">
            <div className="flex-1 flex items-center gap-2 pl-3 text-white">
              <Sparkles className="h-5 w-5 text-cmsGold animate-pulse flex-shrink-0" />
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Try AI search: 'I want a blue bottle under 500' or 'Nursery uniforms'"
                className="w-full bg-transparent border-none outline-none focus:ring-0 text-xs text-white placeholder-gray-300"
              />
            </div>
            <button
              type="submit"
              disabled={aiLoading}
              className="px-5 py-2.5 bg-cmsGold hover:bg-cmsGold-hover text-cmsBlue text-xs font-bold rounded-xl shadow-inner transition flex items-center gap-1.5 disabled:opacity-50"
            >
              {aiLoading ? 'AI Parsing...' : 'Search with AI'}
            </button>
          </form>
        </div>
      </div>

      {/* AI search feedback badge */}
      {aiParsedFilters && (
        <div className="bg-cmsGold/10 text-cmsBlue p-4 rounded-xl mb-6 flex items-start gap-3 text-xs border border-cmsGold/30 font-medium">
          <Info className="h-5 w-5 text-cmsBlue flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">AI Natural Language Parser Findings:</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {aiParsedFilters.category && <span className="bg-white border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">Category: {aiParsedFilters.category}</span>}
              {aiParsedFilters.gender && <span className="bg-white border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">Gender: {aiParsedFilters.gender}</span>}
              {aiParsedFilters.size && <span className="bg-white border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">Size: {aiParsedFilters.size}</span>}
              {aiParsedFilters.classRange && <span className="bg-white border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">Class: {aiParsedFilters.classRange}</span>}
              {aiParsedFilters.maxPrice && <span className="bg-white border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">Price under: ₹{aiParsedFilters.maxPrice}</span>}
              {aiParsedFilters.searchText && <span className="bg-white border border-gray-200 px-2.5 py-0.5 rounded-full font-bold">Search word: {aiParsedFilters.searchText}</span>}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Filter Sidebar */}
        <aside className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <span className="font-outfit text-sm font-bold text-gray-800 flex items-center gap-1.5"><Filter className="h-4.5 w-4.5 text-cmsBlue" /> Adjust Filters</span>
            <button onClick={handleResetFilters} className="text-xs text-red-500 hover:text-red-700 font-bold transition">Clear All</button>
          </div>

          <form onSubmit={handleApplyFilters} className="space-y-5 text-xs font-semibold text-gray-500">
            {/* Keyword Search */}
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Keyword Search</label>
              <div className="relative">
                <Search className="h-4 w-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="SKU, blazer, pencil case..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-full border border-gray-300 rounded-xl py-2 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-gray-50/20"
                />
              </div>
            </div>

            {/* Category selection */}
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
              >
                <option value="">All Categories</option>
                {categories.map(c => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Campus selection */}
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Available Campus</label>
              <select
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
              >
                <option value="">All Campuses</option>
                <option value="Gomti Nagar Campus">Gomti Nagar Campus</option>
                <option value="Station Road Campus">Station Road Campus</option>
                <option value="Kanpur Road Campus">Kanpur Road Campus</option>
                <option value="Aliganj Campus">Aliganj Campus</option>
                <option value="Ayodhya Road Campus">Ayodhya Road Campus</option>
              </select>
            </div>

            {/* Class selection */}
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Student Grade/Class</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
              >
                <option value="">All Grades</option>
                <option value="Nursery">Nursery</option>
                <option value="KG">KG</option>
                <option value="Class 1-5">Class 1-5</option>
                <option value="Class 6-12">Class 6-12</option>
              </select>
            </div>

            {/* Gender selection */}
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Gender</label>
              <select
                value={selectedGender}
                onChange={(e) => setSelectedGender(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
              >
                <option value="">All</option>
                <option value="BOY">Boy</option>
                <option value="GIRL">Girl</option>
                <option value="UNISEX">Unisex</option>
              </select>
            </div>

            {/* Size selection */}
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Size Option</label>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
              >
                <option value="">All Sizes</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="6">Shoe Size 6</option>
                <option value="8">Shoe Size 8</option>
              </select>
            </div>

            {/* Max Price */}
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Max Price (₹)</label>
              <input
                type="number"
                placeholder="e.g. 1500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-2 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-gray-50/20"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl shadow transition duration-200 flex items-center justify-center gap-1.5"
            >
              <SlidersHorizontal className="h-4 w-4" /> Apply Filter Config
            </button>
          </form>
        </aside>

        {/* Right Side: Product Catalog Grid list */}
        <section className="lg:col-span-3">
          {loading ? (
            <div className="py-32 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cmsBlue mx-auto"></div>
              <p className="text-gray-400 text-xs font-semibold mt-4">Retrieving catalog products...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition duration-300 flex flex-col justify-between group">
                  <div className="relative">
                    <img
                      src={p.imageUrls[0] || 'https://via.placeholder.com/200'}
                      alt={p.title}
                      className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {p.stock <= 15 && (
                      <span className="absolute top-3 left-3 bg-red-50 text-red-700 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg border border-red-100 shadow-sm animate-pulse">Low stock</span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] text-gray-400 font-extrabold uppercase tracking-wider">
                        <span>{p.category?.name || 'Essential'}</span>
                        {p.size && <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Size: {p.size}</span>}
                      </div>
                      <h3 className="font-outfit text-sm font-bold text-gray-900 group-hover:text-cmsBlue transition line-clamp-2">
                        {p.title}
                      </h3>
                      <p className="text-xs text-gray-400 font-medium line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-lg font-black font-outfit text-gray-800">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      <Link
                        href={`/product/${p.id}`}
                        className="flex items-center gap-1 px-4 py-2.5 bg-cmsBlue text-white hover:bg-cmsBlue-hover text-xs font-bold rounded-xl transition shadow"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
              {products.length === 0 && (
                <div className="col-span-full py-20 text-center text-gray-400 font-bold border-2 border-dashed border-gray-200 rounded-2xl bg-white space-y-2">
                  <p className="text-sm">No products found matching filters.</p>
                  <button onClick={handleResetFilters} className="text-xs text-cmsBlue hover:underline">Reset Shop Filters</button>
                </div>
              )}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
