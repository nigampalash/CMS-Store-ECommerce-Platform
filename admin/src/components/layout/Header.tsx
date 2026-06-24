import React from 'react';
import { Bell, User as UserIcon } from 'lucide-react';

export const Header: React.FC = () => {
  const userJson = localStorage.getItem('admin_user');
  const user = userJson ? JSON.parse(userJson) : null;

  const getInitials = (fullName: string) => {
    return fullName
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header 
      className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 fixed right-0 top-0 z-10" 
      style={{ left: '16rem' }}
    >
      {/* Title indicating campus context */}
      <div>
        <h2 className="text-lg font-bold font-outfit text-cmsBlue">
          {user?.campus ? `${user.campus} Panel` : 'CMS Stores - Central Administration'}
        </h2>
      </div>

      {/* Notifications and Profile triggers */}
      <div className="flex items-center gap-4">
        {/* Mock Alarm bells */}
        <button className="text-gray-500 hover:text-cmsBlue transition-all duration-200 p-2 rounded-lg hover:bg-gray-50 relative">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-cmsGold border-2 border-white rounded-full"></span>
        </button>

        {/* Vertical divider */}
        <div className="h-8 w-px bg-gray-200"></div>

        {/* Profiler Card */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-cmsBlue text-cmsGold border border-cmsBlue-light font-outfit font-bold rounded-lg flex items-center justify-center text-sm shadow-inner">
              {getInitials(user.name)}
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-sm font-bold text-gray-800 leading-none">{user.name}</span>
              <span className="text-xs text-gray-400 mt-1 font-medium">{user.email}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
export default Header;
