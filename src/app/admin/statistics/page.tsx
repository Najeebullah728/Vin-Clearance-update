'use client';

import React from 'react';
import { FaChartBar, FaChartLine, FaChartPie, FaChartArea } from 'react-icons/fa';

export default function StatisticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <h1 className="text-2xl font-semibold text-gray-900">
          Statistics and Analytics
        </h1>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden p-6">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="flex space-x-4 mb-4">
            <FaChartBar className="h-10 w-10 text-blue-500" />
            <FaChartLine className="h-10 w-10 text-green-500" />
            <FaChartPie className="h-10 w-10 text-purple-500" />
            <FaChartArea className="h-10 w-10 text-yellow-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Statistics and Analytics</h3>
          <p className="text-gray-500 text-center mt-2">
            This page will provide detailed statistics and analytics about users, reports, transactions, and revenue.
          </p>
          <p className="text-gray-500 text-center mt-1">
            Coming soon...
          </p>
        </div>
      </div>
    </div>
  );
}
