import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';

export const Products: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Form states
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [SKU, setSKU] = useState('');
  const [size, setSize] = useState('');
  const [gender, setGender] = useState('UNISEX');
  const [classRange, setClassRange] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrls, setImageUrls] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [formError, setFormError] = useState('');

  const fetchProducts = async () => {
    try {
      const pRes = await api.get(`/products?search=${search}`);
      setProducts(pRes.data);
    } catch (err) {
      console.error('Failed to fetch products', err);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await fetchProducts();
        const cRes = await api.get('/products/categories');
        setCategories(cRes.data);
      } catch (err) {
        console.error('Initialization error', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product? This action is permanent.')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      console.error('Failed to delete product', err);
      alert('Delete failed. Unauthorized or database error.');
    }
  };

  const handleEditOpen = (p: any) => {
    setEditId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setPrice(String(p.price));
    setSKU(p.SKU);
    setSize(p.size || '');
    setGender(p.gender);
    setClassRange(p.classRange || '');
    setStock(String(p.stock));
    setImageUrls(p.imageUrls.join(', '));
    setCategorySlug(p.category?.slug || '');
    setShowModal(true);
  };

  const handleCreateOpen = () => {
    setEditId(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setSKU('');
    setSize('');
    setGender('UNISEX');
    setClassRange('');
    setStock('0');
    setImageUrls('');
    setCategorySlug(categories[0]?.slug || 'uniform');
    setShowModal(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedImages = imageUrls.split(',').map(img => img.trim()).filter(img => img.length > 0);

    const payload = {
      title,
      description,
      price: parseFloat(price),
      SKU,
      size: size || null,
      gender,
      classRange: classRange || null,
      stock: parseInt(stock) || 0,
      imageUrls: parsedImages,
      categorySlug
    };

    try {
      if (editId) {
        await api.put(`/products/${editId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setShowModal(false);
      fetchProducts();
    } catch (err: any) {
      console.error('Submit error:', err);
      setFormError(err.response?.data?.message || 'Form submission failed.');
    }
  };

  return (
    <div className="space-y-8 font-sans pb-12">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-outfit text-gray-900 tracking-tight font-sans">Product Catalog</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Create items, manage stock, and edit student sizes</p>
        </div>
        <button
          onClick={handleCreateOpen}
          className="flex items-center gap-2 px-4 py-3 bg-cmsGold hover:bg-cmsGold-hover text-cmsBlue font-bold rounded-xl shadow-md transition-all duration-200"
        >
          <Plus className="h-5 w-5" /> Add New Product
        </button>
      </div>

      {/* Query Filter and Search bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
        <Search className="h-5 w-5 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search by SKU, product name, class range..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm text-gray-800 placeholder-gray-400"
        />
      </div>

      {/* Catalog Table list */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cmsBlue mx-auto"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead className="bg-gray-50 font-outfit">
                <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">SKU</th>
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4 text-center">Size</th>
                  <th className="px-6 py-4 text-center">Stock</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/70 transition-all duration-150">
                    <td className="px-6 py-4">
                      <img 
                        src={p.imageUrls[0] || 'https://via.placeholder.com/60'} 
                        alt={p.title} 
                        className="h-10 w-10 object-cover rounded-lg border border-gray-200"
                      />
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-500">{p.SKU}</td>
                    <td className="px-6 py-4 text-gray-900 font-bold max-w-[200px] truncate">{p.title}</td>
                    <td className="px-6 py-4">{p.category?.name || 'N/A'}</td>
                    <td className="px-6 py-4">₹{p.price}</td>
                    <td className="px-6 py-4 text-center">{p.size || 'N/A'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-md font-semibold text-xs ${p.stock <= 15 ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-gray-100 text-gray-700'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEditOpen(p)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-150"
                        >
                          <Edit2 className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-150"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">No products found matching filters.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* sliding modal form */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-gray-100">
            <div className="bg-cmsBlue p-6 flex items-center justify-between text-white">
              <h3 className="font-outfit text-xl font-bold">{editId ? 'Modify Product Specifications' : 'Register New Merchandise'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-300 hover:text-white p-1 rounded-lg hover:bg-white/10">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {formError && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 text-sm text-red-700 font-semibold rounded-md">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Product Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                    placeholder="E.g., CMS Boys Blazer"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                    placeholder="Enter detailing, washing guides, material info..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                    placeholder="1200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">SKU Code</label>
                  <input
                    type="text"
                    required
                    value={SKU}
                    disabled={!!editId}
                    onChange={(e) => setSKU(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm disabled:bg-gray-50"
                    placeholder="UNI-BLA-L"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Size Option</label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                    placeholder="E.g., XS, S, M, L, XL or 8"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Target Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                  >
                    <option value="UNISEX">Unisex</option>
                    <option value="BOY">Boy</option>
                    <option value="GIRL">Girl</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Class Range</label>
                  <input
                    type="text"
                    value={classRange}
                    onChange={(e) => setClassRange(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                    placeholder="E.g., Class 6-12"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Available Category</label>
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Initial Stock Count</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                    placeholder="100"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Image URLs (comma separated)</label>
                  <input
                    type="text"
                    value={imageUrls}
                    onChange={(e) => setImageUrls(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-sm"
                    placeholder="https://image-url-1.jpg, https://image-url-2.jpg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold rounded-xl text-sm transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-cmsBlue text-white hover:bg-cmsBlue-hover font-bold rounded-xl text-sm transition-all duration-200 shadow-md"
                >
                  {editId ? 'Update Info' : 'Confirm Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Products;
