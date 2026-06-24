import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Package, 
  AlertTriangle, 
  ArrowRight,
  Clock
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        setStats(response.data);
      } catch (err: any) {
        console.error(err);
        setError('Failed to fetch dashboard metrics');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cmsBlue"></div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 text-center text-red-600 font-semibold bg-red-50 rounded-xl max-w-lg mx-auto mt-12 border border-red-200">
        {error || 'No analytics datasets loaded'}
      </div>
    );
  }

  const { summary, charts, lowStockProducts, recentOrders } = stats;

  const COLORS = ['#003E7E', '#F4C542', '#36A2EB', '#4BC0C0', '#9966FF'];

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'SHIPPED': return 'bg-blue-100 text-blue-800';
      case 'PACKED': return 'bg-purple-100 text-purple-800';
      case 'PROCESSING': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-8 font-sans pb-12">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold font-outfit text-gray-900 tracking-tight">System Performance & Insights</h1>
        <p className="text-sm text-gray-500 mt-1 font-medium">Real-time status of orders, inventories, and campus-wise collections</p>
      </div>

      {/* Aggregate Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        
        {/* Revenue */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
          <div className="bg-green-50 p-3.5 rounded-xl text-green-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Revenue</p>
            <p className="text-xl font-bold font-outfit text-gray-800 mt-1">₹{summary.revenue.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Orders */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
          <div className="bg-blue-50 p-3.5 rounded-xl text-cmsBlue">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Orders</p>
            <p className="text-xl font-bold font-outfit text-gray-800 mt-1">{summary.ordersCount}</p>
          </div>
        </div>

        {/* Active Students/Parents */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
          <div className="bg-purple-50 p-3.5 rounded-xl text-purple-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Users</p>
            <p className="text-xl font-bold font-outfit text-gray-800 mt-1">{summary.usersCount}</p>
          </div>
        </div>

        {/* Product Catalog */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
          <div className="bg-orange-50 p-3.5 rounded-xl text-orange-600">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Products</p>
            <p className="text-xl font-bold font-outfit text-gray-800 mt-1">{summary.productsCount}</p>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 transition-all duration-200 hover:shadow-md">
          <div className="bg-red-50 p-3.5 rounded-xl text-red-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Low Stock</p>
            <p className="text-xl font-bold font-outfit text-gray-800 mt-1">{summary.lowStockCount}</p>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Trend LineChart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm lg:col-span-2 space-y-4">
          <h3 className="font-outfit text-lg font-bold text-cmsBlue">Monthly Sales Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.salesChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#999" fontSize={11} />
                <YAxis stroke="#999" fontSize={11} />
                <Tooltip formatter={(value) => [`₹${value}`, 'Revenue']} />
                <Line type="monotone" dataKey="sales" stroke="#003E7E" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Campus wise Sales PieChart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="font-outfit text-lg font-bold text-cmsBlue">Campus Share</h3>
          <div className="h-80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.campusSalesData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {charts.campusSalesData.map((_entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`₹${value}`, 'Campus Sales']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 max-h-24 overflow-y-auto font-medium">
            {charts.campusSalesData.map((item: any, idx: number) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="truncate">{item.name.replace(' Campus', '')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of details tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Orders table */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-outfit text-lg font-bold text-cmsBlue flex items-center gap-2">
              <Clock className="h-5 w-5" /> Recent Transactions
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider pb-2">
                  <th className="py-3">Order ID</th>
                  <th className="py-3">Customer</th>
                  <th className="py-3">Amount</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-all duration-150">
                    <td className="py-3 font-semibold text-cmsBlue truncate max-w-[100px]">#{order.id.slice(0,8)}</td>
                    <td className="py-3 text-gray-600">{order.user.name}</td>
                    <td className="py-3 text-gray-800">₹{order.totalAmount}</td>
                    <td className="py-3">
                      <span className={`px-2.5 py-1 text-xs rounded-full font-semibold ${getStatusBadgeClass(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock alarms */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-outfit text-lg font-bold text-cmsBlue flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" /> Low Stock Alerts
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider pb-2">
                  <th className="py-3">SKU</th>
                  <th className="py-3">Product Name</th>
                  <th className="py-3">Size</th>
                  <th className="py-3">Current Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {lowStockProducts.map((prod: any) => (
                  <tr key={prod.id} className="hover:bg-red-50/40 transition-all duration-150">
                    <td className="py-3 font-mono text-gray-500">{prod.SKU}</td>
                    <td className="py-3 text-gray-700 truncate max-w-[180px]">{prod.title}</td>
                    <td className="py-3 text-gray-500 text-center">{prod.size || 'N/A'}</td>
                    <td className="py-3">
                      <span className="text-red-600 font-bold bg-red-50 px-2.5 py-1 rounded-lg border border-red-100">
                        {prod.stock} units
                      </span>
                    </td>
                  </tr>
                ))}
                {lowStockProducts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-gray-400">All items are sufficiently stocked!</td>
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
export default Dashboard;
