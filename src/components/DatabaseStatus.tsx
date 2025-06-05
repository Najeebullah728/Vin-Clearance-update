'use client';

import { useState, useEffect } from 'react';
import { FaDatabase, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

/**
 * Component to display the database connection status
 */
const DatabaseStatus = () => {
  const [status, setStatus] = useState<'loading' | 'connected' | 'error'>('loading');
  const [message, setMessage] = useState<string>('Checking database connection...');

  useEffect(() => {
    const checkDatabaseConnection = async () => {
      try {
        const response = await fetch('/api/db-test');
        const data = await response.json();
        
        if (data.status === 'success') {
          setStatus('connected');
          setMessage('Database connection successful');
        } else {
          setStatus('error');
          setMessage(data.message || 'Database connection failed');
        }
      } catch (error) {
        setStatus('error');
        setMessage('Error checking database connection');
        console.error('Error checking database connection:', error);
      }
    };

    checkDatabaseConnection();
  }, []);

  return (
    <div className="p-4 rounded-lg shadow-md bg-white mb-6">
      <div className="flex items-center">
        <FaDatabase className="text-2xl mr-3 text-primary-500" />
        <h3 className="text-lg font-semibold">Database Status</h3>
      </div>
      
      <div className="mt-3 flex items-center">
        {status === 'loading' && (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500 mr-2"></div>
            <span className="text-gray-600">{message}</span>
          </div>
        )}
        
        {status === 'connected' && (
          <div className="flex items-center">
            <FaCheckCircle className="text-green-500 mr-2" />
            <span className="text-green-600">{message}</span>
          </div>
        )}
        
        {status === 'error' && (
          <div className="flex items-center">
            <FaTimesCircle className="text-red-500 mr-2" />
            <span className="text-red-600">{message}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default DatabaseStatus;
