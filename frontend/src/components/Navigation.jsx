import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Briefcase, GitCompare, ShieldCheck, Target, Zap, TrendingUp, Cpu } from 'lucide-react';

export const Navigation = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/resume', label: 'Resume Parser', icon: FileText },
    { path: '/jobs', label: 'Job Analysis', icon: Briefcase },
    { path: '/match', label: 'Requirement Match', icon: GitCompare },
    { path: '/evidence', label: 'Evidence Explorer', icon: ShieldCheck },
    { path: '/gaps', label: 'Skill Gap Matrix', icon: Target },
    { path: '/actions', label: 'Action Optimizer', icon: Zap },
    { path: '/simulator', label: 'What-If Simulator', icon: Cpu },
    { path: '/market', label: 'Market Demand', icon: TrendingUp },
    { path: '/experiments', label: 'ML Benchmarks', icon: Cpu },
  ];

  return (
    <div className="w-64 bg-gray-800 border-r border-gray-700 min-h-screen p-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <GitCompare size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white tracking-wide">CareerGraph</h1>
            <p className="text-xs text-indigo-400 font-medium">Evidence-Based Intelligence</p>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-gray-700 pt-4 px-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white text-xs">
            AR
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">Alex Rivera</p>
            <p className="text-xs text-gray-400">Candidate Mode</p>
          </div>
        </div>
      </div>
    </div>
  );
};
