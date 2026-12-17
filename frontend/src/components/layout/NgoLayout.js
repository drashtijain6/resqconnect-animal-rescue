import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  LifeBuoy, 
  Users, 
  DollarSign, 
  Warehouse, 
  FileText, 
  Settings, 
  LogOut,
  PawPrint,
  Menu,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const NgoLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(288);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const minWidth = 200;
  const maxWidth = 400;

  const handleMouseDown = (e) => {
    setIsDragging(true);
    e.preventDefault();
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    
    const newWidth = e.clientX;
    if (newWidth >= minWidth && newWidth <= maxWidth) {
      setSidebarWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/ngo/dashboard' },
    { label: 'Rescue Cases', icon: LifeBuoy, path: '/rescues' },
    { label: 'Volunteers', icon: Users, path: '/ngo/volunteers' },
    { label: 'Donations', icon: DollarSign, path: '/ngo/donations' },
    { label: 'Resources', icon: Warehouse, path: '/ngo/resources' },
    { label: 'Reports', icon: FileText, path: '/ngo/reports' },
    { label: 'Settings', icon: Settings, path: '/ngo/settings' },
  ];

  const handleSignOut = () => {
    localStorage.removeItem('resq_token');
    localStorage.removeItem('resq_user');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside 
        className={`bg-white border-r border-gray-100 flex flex-col fixed h-full z-40 transition-all duration-300 transform lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ 
          width: isCollapsed ? '64px' : `${sidebarWidth}px`,
          cursor: isDragging ? 'col-resize' : 'default'
        }}
      >
        <div className="p-8 mb-4 flex items-center justify-between">
          <Link to="/ngo/dashboard" className="flex items-center gap-3 group">
            <div className="bg-blue-600 p-2.5 rounded-2xl text-white group-hover:rotate-12 transition-transform shadow-xl shadow-blue-200 flex-shrink-0">
              <PawPrint className="w-6 h-6" />
            </div>
            {!isCollapsed && (
              <span className="font-black text-2xl tracking-tight text-gray-900 group-hover:text-blue-600 transition-colors">PAWCARE</span>
            )}
          </Link>
          <div className="flex items-center gap-2">
            <button 
              className="hidden lg:block p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
              onClick={() => setIsCollapsed(!isCollapsed)}
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button 
              className="lg:hidden p-2 text-gray-400 hover:text-gray-600"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <nav className="flex-1 px-6 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-4 px-5 py-4 rounded-[1.25rem] font-bold text-sm transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100/50' 
                    : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900 group'
                }`}
                title={isCollapsed ? item.label : ''}
              >
                <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                {!isCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 mt-auto border-t border-gray-50">
          <button 
            onClick={handleSignOut}
            className={`flex items-center gap-4 w-full px-5 py-4 rounded-[1.25rem] font-bold text-sm text-rose-500 hover:bg-rose-50 transition-all active:scale-95 ${
              isCollapsed ? 'justify-center' : ''
            }`}
            title={isCollapsed ? 'Sign Out' : ''}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>

        {/* Resize Handle */}
        {!isCollapsed && (
          <div
            className="absolute top-0 right-0 w-1 h-full bg-transparent hover:bg-blue-400 cursor-col-resize transition-colors z-50"
            onMouseDown={handleMouseDown}
            title="Drag to resize sidebar"
          >
            <div className="absolute top-1/2 right-0 w-1 h-8 bg-gray-300 rounded-full transform -translate-y-1/2 opacity-50 hover:opacity-100 transition-opacity" />
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div 
        className="flex-1 min-h-screen flex flex-col relative w-full overflow-hidden transition-all duration-300"
        style={{ 
          marginLeft: isCollapsed ? '64px' : `${sidebarWidth}px`
        }}
      >
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 p-4 z-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="bg-blue-600 p-1.5 rounded-lg text-white">
                <PawPrint className="w-5 h-5" />
             </div>
             <span className="font-black text-lg tracking-tight">PAWCARE</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 bg-gray-50 rounded-xl text-gray-600 active:scale-90 transition-transform"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        <main className="flex-1 relative">
           {children}
        </main>
      </div>
    </div>
  );
};

export default NgoLayout;
