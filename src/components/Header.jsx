import React from 'react';
import { Truck, Zap, Activity } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-dark-900/80 backdrop-blur-md border-b border-dark-800 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">

          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="bg-gradient-to-br from-primary-500 to-purple-600 p-3 rounded-xl shadow-lg glow-effect">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold gradient-text">
                AI Smart Delivery Pro
              </h1>
              <p className="text-sm text-gray-400">
                Advanced Route Optimization & Analytics
              </p>
            </div>
          </div>

          {/* Status Indicators */}
          <div className="hidden md:flex items-center space-x-6">

            {/* AI Status */}
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Zap className="w-5 h-5 text-yellow-400" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              </div>
              <div>
                <p className="text-xs text-gray-400">AI Engine</p>
                <p className="text-sm font-semibold text-green-400">Active</p>
              </div>
            </div>

            {/* Performance */}
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-primary-400" />
              <div>
                <p className="text-xs text-gray-400">Performance</p>
                <p className="text-sm font-semibold text-primary-400">Optimal</p>
              </div>
            </div>

            {/* Version Badge */}
            <div className="badge bg-primary-500/20 text-primary-400 border-primary-500/30">
              v1.0 Pro
            </div>
          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;
