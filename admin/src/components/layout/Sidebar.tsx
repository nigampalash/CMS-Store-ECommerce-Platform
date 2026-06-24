import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ShoppingCart, 
  ClipboardList, 
  CalendarCheck, 
  LogOut, 
  Store 
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const userJson = localStorage.getItem('admin_user');
  const user = userJson ? JSON.parse(userJson) : null;

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products Catalog', path: '/admin/products', icon: ShoppingBag },
    { name: 'Orders List', path: '/admin/orders', icon: ShoppingCart },
    { name: 'Stock Inventory', path: '/admin/inventory', icon: ClipboardList },
    { name: 'Trial Bookings', path: '/admin/bookings', icon: CalendarCheck },
  ];

  return (
    <aside className="w-64 bg-cmsBlue text-white flex flex-col h-screen fixed left-0 top-0 z-20 shadow-xl font-sans">
      {/* Header Title Branding */}
      <div className="p-6 border-b border-cmsBlue-light flex items-center gap-3">
        <div className="bg-cmsGold p-2 rounded-lg text-cmsBlue">
          <Store className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-outfit text-xl font-bold tracking-tight text-white">CMS Store</h1>
          <p className="text-xs text-cmsGold font-medium">Control Panel</p>
        </div>
      </div>

      {/* User Session Profile Card */}
      {user && (
        <div className="px-6 py-4 border-b border-cmsBlue-light bg-cmsBlue-hover flex flex-col gap-0.5">
          <p className="text-sm font-semibold truncate text-white">{user.name}</p>
          <p className="text-xs text-gray-300 font-medium truncate">{user.role.replace('_', ' ')}</p>
          {user.campus && (
            <p className="text-[10px] text-cmsGold font-semibold truncate mt-1 bg-cmsBlue/40 py-0.5 px-2 rounded-full w-max">
              {user.campus}
            </p>
          )}
        </div>
      )}

      {/* Side Links */}
      <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-cmsGold text-cmsBlue shadow-md font-semibold' 
                  : 'text-gray-300 hover:bg-cmsBlue-hover hover:text-white'
                }
              `}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / Logout Action */}
      <div className="p-4 border-t border-cmsBlue-light">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium text-red-200 hover:bg-red-900/30 hover:text-white transition-all duration-200"
        >
          <LogOut className="h-5 w-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
