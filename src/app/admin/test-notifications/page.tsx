'use client';

import React, { useState } from 'react';
import { FaBell, FaCreditCard, FaUser, FaSearch, FaCog, FaSpinner } from 'react-icons/fa';

export default function TestNotificationsPage() {
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const sendTestNotification = async (type: string) => {
    setIsLoading(type);
    setLastResult(null);

    try {
      const response = await fetch('/api/test/notification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
      });

      const data = await response.json();

      if (response.ok) {
        setLastResult(`✅ ${data.message}`);
      } else {
        setLastResult(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      setLastResult(`❌ Network error: ${error}`);
    } finally {
      setIsLoading(null);
    }
  };

  const testButtons = [
    {
      type: 'payment',
      label: 'Test Payment Notification',
      icon: FaCreditCard,
      description: 'Simulates a payment completion notification',
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      type: 'admin_login',
      label: 'Test Admin Login Notification',
      icon: FaUser,
      description: 'Simulates an admin login notification',
      color: 'bg-purple-500 hover:bg-purple-600',
    },
    {
      type: 'vin_request',
      label: 'Test VIN Request Notification',
      icon: FaSearch,
      description: 'Simulates a VIN lookup request notification',
      color: 'bg-indigo-500 hover:bg-indigo-600',
    },
    {
      type: 'system',
      label: 'Test System Notification',
      icon: FaCog,
      description: 'Simulates a general system notification',
      color: 'bg-gray-500 hover:bg-gray-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow-sm rounded-lg border border-blue-200">
        <div className="px-6 py-4 border-b border-blue-100 bg-blue-50">
          <div className="flex items-center space-x-3">
            <FaBell className="w-6 h-6 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-blue-900">Test Notification System</h1>
              <p className="text-blue-700 mt-1">
                Use these buttons to test different types of real-time notifications
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 text-yellow-600 mt-0.5">⚠️</div>
              <div>
                <h3 className="text-sm font-medium text-yellow-800">Testing Instructions</h3>
                <div className="text-sm text-yellow-700 mt-1">
                  <ul className="list-disc list-inside space-y-1">
                    <li>Click any button below to send a test notification</li>
                    <li>Check the notification bell in the top-right corner for new notifications</li>
                    <li>Listen for notification sounds (if enabled)</li>
                    <li>Open the notification sidebar to see detailed notifications</li>
                    <li>Test notifications will appear in the admin notifications page</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Test Result */}
          {lastResult && (
            <div className={`p-4 rounded-lg mb-6 ${
              lastResult.startsWith('✅') 
                ? 'bg-green-50 border border-green-200 text-green-800' 
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              <p className="font-medium">{lastResult}</p>
            </div>
          )}

          {/* Test Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testButtons.map((button) => {
              const Icon = button.icon;
              const isCurrentlyLoading = isLoading === button.type;

              return (
                <div key={button.type} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg ${button.color}`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {button.label}
                      </h3>
                      <p className="text-gray-600 text-sm mb-4">
                        {button.description}
                      </p>
                      <button
                        onClick={() => sendTestNotification(button.type)}
                        disabled={isCurrentlyLoading}
                        className={`
                          w-full px-4 py-2 rounded-lg text-white font-medium transition-all duration-200
                          ${button.color}
                          ${isCurrentlyLoading 
                            ? 'opacity-50 cursor-not-allowed' 
                            : 'hover:shadow-lg transform hover:scale-105'
                          }
                        `}
                      >
                        {isCurrentlyLoading ? (
                          <div className="flex items-center justify-center space-x-2">
                            <FaSpinner className="w-4 h-4 animate-spin" />
                            <span>Sending...</span>
                          </div>
                        ) : (
                          `Send ${button.label.replace('Test ', '')}`
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Additional Info */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-blue-800 mb-2">Real-time Features</h3>
            <div className="text-sm text-blue-700 space-y-1">
              <p>• <strong>WebSocket Connection:</strong> Real-time notifications via WebSocket (fallback to polling)</p>
              <p>• <strong>Sound Effects:</strong> Different sounds for each notification type</p>
              <p>• <strong>Admin Only:</strong> These notifications are only visible to admin users</p>
              <p>• <strong>Persistent:</strong> Notifications are stored in the database</p>
              <p>• <strong>Metadata:</strong> Each notification includes relevant metadata and links</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
