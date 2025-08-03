
import React from 'react';
import { ViewType, User } from '../types';

interface HeaderProps {
    pageTitle: ViewType;
    toggleSidebar: () => void;
    setIsSearchOpen: (isOpen: boolean) => void;
}

const MenuIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="12" x2="20" y2="12"></line>
        <line x1="4" y1="6" x2="20" y2="6"></line>
        <line x1="4" y1="18" x2="20" y2="18"></line>
    </svg>
);

const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" x2="16.65" y1="21" y2="16.65"></line></svg>
);

const BellIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
);


const Header: React.FC<HeaderProps> = ({ pageTitle, toggleSidebar, setIsSearchOpen }) => {

    return (
        <header id="app-header" className="flex-shrink-0 bg-brand-surface flex items-center justify-between h-20 px-4 sm:px-6 lg:px-8 border-b border-brand-border">
            <div className="flex items-center">
                <button
                    onClick={toggleSidebar}
                    className="text-brand-text-secondary p-2 -ml-2 rounded-md hover:bg-brand-input lg:hidden"
                    aria-label="Toggle sidebar"
                >
                    <MenuIcon className="h-6 w-6" />
                </button>
                 <h1 className="text-xl font-bold text-brand-text-light ml-2 lg:ml-0">{pageTitle}</h1>
            </div>

            <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2 bg-brand-bg p-1 rounded-full border border-brand-border">
                    <button 
                        onClick={() => setIsSearchOpen(true)}
                        className="p-2 text-brand-text-secondary hover:text-brand-text-light rounded-full hover:bg-brand-input"
                        aria-label="Buka pencarian global"
                    >
                        <SearchIcon className="w-5 h-5" />
                    </button>
                    <div className="h-6 border-l border-brand-border"></div>
                    <button className="relative p-2 text-brand-text-secondary hover:text-brand-text-light rounded-full hover:bg-brand-input">
                        <BellIcon className="w-5 h-5" />
                         <span className="absolute top-1 right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-danger opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-brand-surface"></span>
                        </span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
