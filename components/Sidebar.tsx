import React from 'react';
import { ViewType, User } from '../types';
import { NAV_ITEMS, LogOutIcon, MoonIcon, SunIcon, UsersIcon } from '../constants';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  handleLogout: () => void;
  currentUser: User | null;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isOpen, setIsOpen, handleLogout, currentUser }) => {

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      ></div>

      <aside id="sidebar" className={`fixed lg:relative inset-y-0 left-0 w-64 bg-white flex-col flex-shrink-0 flex z-40 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-20 flex items-center px-6 border-b border-slate-200">
           <div className="flex items-center gap-3">
            <span className="text-xl font-extrabold text-gradient">Vena Pictures</span>
          </div>
        </div>
        <nav className="flex-1 px-4 py-4 overflow-y-auto">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.view}>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveView(item.view);
                  }}
                  className={`flex items-center px-4 py-3 my-1 text-sm font-semibold rounded-lg transition-colors duration-200
                    ${
                      activeView === item.view
                        ? 'bg-blue-500 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  <item.icon className={`w-5 h-5 mr-3 flex-shrink-0 ${activeView !== item.view ? 'text-slate-400' : ''}`} />
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="px-6 py-4 flex-shrink-0 border-t border-slate-200">
           {currentUser && (
            <div className='flex items-center gap-3 mb-4'>
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                    <UsersIcon className="w-6 h-6 text-slate-500" />
                </div>
                <div>
                    <p className="font-semibold text-sm text-slate-800">{currentUser.fullName}</p>
                    <p className="text-xs text-slate-500">{currentUser.role}</p>
                </div>
            </div>
           )}
            <button 
                onClick={handleLogout} 
                className="flex items-center w-full px-4 py-3 my-1 text-sm font-semibold rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Keluar dari aplikasi"
            >
                <LogOutIcon className="w-5 h-5 mr-3 flex-shrink-0 text-slate-400" />
                <span>Keluar</span>
            </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;