import React, { useState } from 'react';
import { LayoutDashboard, History, BarChart2 } from 'lucide-react';
import Dashboard from './components/Dashboard';
import HistoryView from './components/History';
import Reports from './components/Reports';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'history' | 'reports'>('dashboard');

  const renderView = () => {
    switch(currentView) {
      case 'dashboard': return <Dashboard />;
      case 'history': return <HistoryView />;
      case 'reports': return <Reports />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar / Mobile Nav */}
      <nav className="bg-indigo-900 text-white md:w-64 flex-shrink-0 flex md:flex-col justify-between md:h-screen sticky top-0 z-10 md:static">
        <div className="p-4 md:p-6 flex items-center gap-3">
          <div className="bg-indigo-500 p-2 rounded-lg">
             <LayoutDashboard size={24} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight hidden md:inline">ChronoTrack</span>
        </div>

        <div className="flex-1 px-2 md:px-4 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          <NavButton 
            active={currentView === 'dashboard'} 
            onClick={() => setCurrentView('dashboard')} 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
          />
          <NavButton 
            active={currentView === 'history'} 
            onClick={() => setCurrentView('history')} 
            icon={<History size={20} />} 
            label="History" 
          />
          <NavButton 
            active={currentView === 'reports'} 
            onClick={() => setCurrentView('reports')} 
            icon={<BarChart2 size={20} />} 
            label="Reports & AI" 
          />
        </div>

        <div className="hidden md:block p-6">
          <div className="bg-indigo-800 rounded-xl p-4 text-xs text-indigo-200">
            <p className="font-medium text-white mb-1">ChronoTrack AI</p>
            <p>v1.0.0</p>
            <p className="mt-2">Optimize your daily workflow with Gemini.</p>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-[calc(100vh-60px)] md:h-screen">
        <div className="max-w-6xl mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full whitespace-nowrap md:whitespace-normal ${
      active 
        ? 'bg-indigo-700 text-white shadow-lg' 
        : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium text-sm md:text-base">{label}</span>
  </button>
);

export default App;
