import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Boxes,
  Truck,
  PackageCheck,
  BarChart3,
  Settings,
} from 'lucide-react';

const navItems = [
  { name: 'Overview', to: '/', icon: LayoutDashboard },
  { name: 'Inventory', to: '/inventory', icon: Boxes },
  { name: 'Incoming Shipments', to: '/shipments', icon: Truck },
  { name: 'Outgoing Orders', to: '/orders', icon: PackageCheck },
  { name: 'Analytics', to: '/analytics', icon: BarChart3 },
  { name: 'Settings', to: '/settings', icon: Settings },
];

export default function SidebarLayout({ children }) {
  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left Sidebar */}
      <aside className="w-60 shrink-0 bg-[#0F172A] text-slate-300 flex flex-col justify-between">
        <div>
          <div className="h-16 px-6 flex items-center border-b border-slate-800">
            <span className="text-lg font-bold tracking-tight text-white">
              WarehouseX
            </span>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map(({ name, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
          Smart Warehouse System
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}