import React from 'react';
import { Provider } from 'react-redux';
import { ConfigProvider } from 'antd';
import { store } from './redux/store';
import './index.css';

// Ant Design theme configuration
const theme = {
  token: {
    colorPrimary: '#2563eb',
    colorSuccess: '#22c55e',
    colorWarning: '#f59e0b',
    colorError: '#ef4444',
    colorInfo: '#3b82f6',
    borderRadius: 6,
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  components: {
    Layout: {
      bodyBg: '#f8fafc',
      siderBg: '#ffffff',
    },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: '#eff6ff',
      itemSelectedColor: '#2563eb',
      itemHoverColor: '#2563eb',
    },
    Table: {
      headerBg: '#f8fafc',
      headerColor: '#374151',
      borderColor: '#e5e7eb',
    },
    Button: {
      primaryColor: '#ffffff',
      primaryBg: '#2563eb',
    },
  },
};

// Temporary component to show the structure
const TemporaryApp: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="card mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🏨 Hotel Management System
          </h1>
          <p className="text-gray-600 mb-6">
            Enterprise-grade hotel management system built with React, Redux Toolkit, 
            Ant Design, and Tailwind CSS.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-primary-50 rounded-lg border border-primary-200">
              <h3 className="font-semibold text-primary-800 mb-2">🔐 Authentication</h3>
              <p className="text-sm text-primary-600">
                JWT-based auth with role-based access control
              </p>
            </div>
            
            <div className="p-4 bg-success-50 rounded-lg border border-success-200">
              <h3 className="font-semibold text-success-800 mb-2">🏨 Hotel Management</h3>
              <p className="text-sm text-success-600">
                Multi-property support with comprehensive settings
              </p>
            </div>
            
            <div className="p-4 bg-warning-50 rounded-lg border border-warning-200">
              <h3 className="font-semibold text-warning-800 mb-2">🛏️ Room Management</h3>
              <p className="text-sm text-warning-600">
                Real-time room status and availability tracking
              </p>
            </div>
            
            <div className="p-4 bg-error-50 rounded-lg border border-error-200">
              <h3 className="font-semibold text-error-800 mb-2">👥 Guest Management</h3>
              <p className="text-sm text-error-600">
                Complete guest profiles with preferences
              </p>
            </div>
            
            <div className="p-4 bg-secondary-50 rounded-lg border border-secondary-200">
              <h3 className="font-semibold text-secondary-800 mb-2">📅 Reservations</h3>
              <p className="text-sm text-secondary-600">
                Advanced booking system with conflict detection
              </p>
            </div>
            
            <div className="p-4 bg-primary-50 rounded-lg border border-primary-200">
              <h3 className="font-semibold text-primary-800 mb-2">💰 Billing</h3>
              <p className="text-sm text-primary-600">
                Automated invoicing and payment processing
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            🚀 Redux Store Configuration
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              'Auth', 'Hotels', 'Rooms', 'Guests', 'Reservations',
              'Users', 'Billing', 'Housekeeping', 'Inventory', 'Dashboard'
            ].map((slice) => (
              <div key={slice} className="status-badge status-confirmed">
                {slice} Slice ✓
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">✅ Features Ready:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Complete Redux Toolkit setup with 10 slices</li>
              <li>• Axios instance with interceptors and error handling</li>
              <li>• Comprehensive TypeScript types for all entities</li>
              <li>• Ant Design + Tailwind CSS integration</li>
              <li>• Professional color scheme and styling</li>
              <li>• Token management and refresh functionality</li>
            </ul>
          </div>
          
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">🎯 Next Steps:</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Create page components (Dashboard, Hotels, Rooms, etc.)</li>
              <li>• Add forms for creating/editing entities</li>
              <li>• Implement data tables with filtering and sorting</li>
              <li>• Add charts and analytics for the dashboard</li>
              <li>• Create responsive layouts for mobile devices</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ConfigProvider theme={theme}>
        <TemporaryApp />
      </ConfigProvider>
    </Provider>
  );
};

export default App;