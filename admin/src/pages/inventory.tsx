import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ClipboardList, Plus, History, ArrowDownUp, AlertTriangle } from 'lucide-react';

export const Inventory: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [productId, setProductId] = useState('');
  const [campus, setCampus] = useState('Gomti Nagar Campus');
  const [quantityChanged, setQuantityChanged] = useState('');
  const [type, setType] = useState('RESTOCK'); // RESTOCK, ADJUSTMENT
  const [updating, setUpdating] = useState(false);

  const fetchData = async () => {
    try {
      const pRes = await api.get('/products');
      setProducts(pRes.data);
      const lRes = await api.get('/inventory/logs');
      setLogs(lRes.data);
    } catch (err) {
      console.error('Failed to fetch inventory datasets', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !quantityChanged) return;
    setUpdating(true);

    try {
      await api.post('/inventory/adjust', {
        productId,
        campus,
        quantityChanged: parseInt(quantityChanged),
        type
      });
      setQuantityChanged('');
      fetchData();
      alert('Inventory adjusted successfully');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to adjust inventory');
    } finally {
      setUpdating(false);
    }
  };

  const campuses = [
    'Gomti Nagar Campus',
    'Station Road Campus',
    'Kanpur Road Campus',
    'Aliganj Campus',
    'Ayodhya Road Campus'
  ];

  return (
    <div className="space-y-8 font-sans pb-12">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold font-outfit text-gray-900 tracking-tight font-sans">Inventory & Restocks</h1>
        <p className="text-sm text-gray-500 mt-1 font-medium">Verify catalog counts, track adjustments, and restock low stock levels</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Restock modifier form */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 h-fit">
          <h3 className="font-outfit text-lg font-bold text-cmsBlue flex items-center gap-2">
            <Plus className="h-5 w-5" /> Adjust Stock Count
          </h3>
          
          <form onSubmit={handleAdjust} className="space-y-4 text-xs font-semibold text-gray-600">
            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Select Product</label>
              <select
                required
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
              >
                <option value="">-- Choose Merchandise --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.title} - Size {p.size || 'N/A'} ({p.SKU})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block uppercase text-[10px] text-gray-400 mb-1">Campus/Warehouse Counter</label>
              <select
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
              >
                {campuses.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block uppercase text-[10px] text-gray-400 mb-1">Operation Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
                >
                  <option value="RESTOCK">Restock (+)</option>
                  <option value="ADJUSTMENT">Correction (+/-)</option>
                </select>
              </div>

              <div>
                <label className="block uppercase text-[10px] text-gray-400 mb-1">Quantity Offset</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 50 or -10"
                  value={quantityChanged}
                  onChange={(e) => setQuantityChanged(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={updating || !productId}
              className="w-full py-3 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl shadow-md transition-all duration-200 disabled:opacity-50"
            >
              {updating ? 'Processing Adjustments...' : 'Confirm Stock Correction'}
            </button>
          </form>
        </div>

        {/* Right Side: Log Sheet of transactions */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm lg:col-span-2 space-y-4">
          <h3 className="font-outfit text-lg font-bold text-cmsBlue flex items-center gap-2">
            <History className="h-5 w-5" /> Stock Adjustment Logs
          </h3>
          
          <div className="overflow-x-auto max-h-[50vh] pr-2">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead className="bg-gray-50 font-outfit">
                <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Campus</th>
                  <th className="py-3 px-4 text-center">Offset</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Log By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-600 text-xs">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/70 transition-all duration-150">
                    <td className="py-3 px-4 text-gray-400">{new Date(log.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="py-3 px-4 font-bold text-gray-800 truncate max-w-[120px]">{log.product?.title}</td>
                    <td className="py-3 px-4 truncate max-w-[100px]">{log.campus.replace(' Campus','')}</td>
                    <td className="py-3 px-4 text-center font-bold">
                      <span className={log.quantityChanged > 0 ? 'text-green-600' : 'text-red-600'}>
                        {log.quantityChanged > 0 ? `+${log.quantityChanged}` : log.quantityChanged}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${log.type === 'RESTOCK' ? 'bg-green-50 text-green-700' : log.type === 'SALE' ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'}`}>
                        {log.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 truncate max-w-[80px]">{log.admin?.name}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">No logs found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};
export default Inventory;
