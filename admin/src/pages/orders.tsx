import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Search, Eye, X, CreditCard, Compass, User } from 'lucide-react';

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal details state
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [status, setStatus] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleOpenDetails = async (orderId: string) => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      setSelectedOrder(response.data);
      setStatus(response.data.orderStatus);
      setTrackingCode(response.data.trackingCode || '');
    } catch (err) {
      console.error('Failed to fetch order details', err);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);

    try {
      await api.put(`/orders/${selectedOrder.id}/status`, {
        orderStatus: status,
        trackingCode
      });
      setSelectedOrder({
        ...selectedOrder,
        orderStatus: status,
        trackingCode
      });
      // Refresh list
      fetchOrders();
      alert('Order status updated successfully');
    } catch (err) {
      console.error('Failed to update status', err);
      alert('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadgeClass = (s: string) => {
    switch (s) {
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'SHIPPED': return 'bg-blue-100 text-blue-800';
      case 'PACKED': return 'bg-purple-100 text-purple-800';
      case 'PROCESSING': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(search.toLowerCase()) || 
    (o.user?.name && o.user.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8 font-sans pb-12">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold font-outfit text-gray-900 tracking-tight font-sans">Orders Management</h1>
        <p className="text-sm text-gray-500 mt-1 font-medium">Verify payments, process uniforms package, and trigger status updates</p>
      </div>

      {/* Filter and search */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
        <Search className="h-5 w-5 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search by Order ID or customer name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm text-gray-800 placeholder-gray-400"
        />
      </div>

      {/* Orders Grid Table */}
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
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Order Date</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Payment Status</th>
                  <th className="px-6 py-4">Order Status</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50/70 transition-all duration-150">
                    <td className="px-6 py-4 font-semibold text-cmsBlue">#{o.id.substring(0, 8)}</td>
                    <td className="px-6 py-4">{o.user?.name || 'Guest User'}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-6 py-4 font-bold text-gray-800">₹{o.totalAmount}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${o.paymentStatus === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-red-50 text-red-600'}`}>
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs rounded-full font-bold ${getStatusBadgeClass(o.orderStatus)}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-500">{o.deliveryType.replace('_', ' ')}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleOpenDetails(o.id)}
                        className="p-2 text-cmsBlue hover:bg-gray-50 rounded-lg transition-all duration-150"
                      >
                        <Eye className="h-4.5 w-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">No transactions recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-over / Modal for Order Details */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden border border-gray-100 flex flex-col md:flex-row">
            
            {/* Left section: Ordered items */}
            <div className="p-6 flex-1 space-y-4 md:border-r border-gray-100">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 className="font-outfit text-lg font-bold text-cmsBlue">Transaction Details</h3>
                  <p className="text-xs text-gray-400 font-mono">#{selectedOrder.id}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="md:hidden text-gray-400 hover:text-gray-600">
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Items checklist */}
              <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2">
                {selectedOrder.items.map((item: any) => (
                  <div key={item.id} className="flex gap-3 bg-gray-50 p-3 rounded-xl border border-gray-150">
                    <img 
                      src={item.product.imageUrls[0] || 'https://via.placeholder.com/60'} 
                      alt={item.product.title} 
                      className="h-12 w-12 object-cover rounded-lg border border-gray-200"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-gray-800 line-clamp-1">{item.product.title}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Size: <span className="font-bold text-cmsBlue">{item.selectedSize || 'N/A'}</span></p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-gray-500 font-medium">Qty: {item.quantity}</span>
                        <span className="text-xs font-extrabold text-gray-900">₹{item.price}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Financial checkout summary */}
              <div className="border-t border-gray-100 pt-4 space-y-1.5 text-xs text-gray-500 font-medium">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{selectedOrder.totalAmount - (selectedOrder.deliveryType === 'SHIPPING' ? 100 : 0)}</span>
                </div>
                {selectedOrder.deliveryType === 'SHIPPING' && (
                  <div className="flex justify-between">
                    <span>Flat Shipping</span>
                    <span>₹100</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-gray-800 pt-2 border-t border-gray-100">
                  <span>Grand Total</span>
                  <span className="text-cmsBlue">₹{selectedOrder.totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Right section: Customer details & Status actions */}
            <div className="p-6 w-full md:w-80 bg-gray-50 space-y-5 flex flex-col justify-between">
              <div>
                <div className="hidden md:flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                  <span className="font-outfit text-sm font-bold text-gray-600">Client Profile</span>
                  <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Info blocks */}
                <div className="space-y-3 text-xs text-gray-600">
                  <div className="flex items-start gap-2.5">
                    <User className="h-4.5 w-4.5 text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-gray-800">{selectedOrder.user.name}</p>
                      <p className="mt-0.5">{selectedOrder.user.email}</p>
                      <p className="mt-0.5">{selectedOrder.user.phone || 'No phone registered'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 pt-2 border-t border-gray-200">
                    <Compass className="h-4.5 w-4.5 text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-gray-800">Dispatch Details</p>
                      <p className="mt-1 font-semibold text-cmsBlue">{selectedOrder.deliveryType.replace('_', ' ')}</p>
                      <p className="mt-1">
                        {selectedOrder.deliveryType === 'CAMPUS_PICKUP'
                          ? `Pickup Center: ${selectedOrder.targetCampus}`
                          : `Delivery Address: ${selectedOrder.deliveryAddress}`
                        }
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 pt-2 border-t border-gray-200">
                    <CreditCard className="h-4.5 w-4.5 text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-gray-800">Payment Summary</p>
                      <p className="mt-1">Method: <span className="font-bold text-cmsBlue">{selectedOrder.paymentMethod}</span></p>
                      <p className="mt-0.5">Status: <span className="font-bold text-green-700">{selectedOrder.paymentStatus}</span></p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status modifier form */}
              <form onSubmit={handleUpdateStatus} className="space-y-3 pt-4 border-t border-gray-200">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Modify Order State</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white font-semibold"
                  >
                    <option value="PLACED">Placed</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="PACKED">Packed</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Tracking Code (Optional)</label>
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2 px-3 focus:ring-cmsBlue focus:border-cmsBlue outline-none text-xs bg-white"
                    placeholder="TRK-9812739"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full py-2.5 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl shadow-md transition-all duration-200 disabled:opacity-50"
                >
                  {updating ? 'Updating...' : 'Save Changes'}
                </button>
              </form>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
export default Orders;
