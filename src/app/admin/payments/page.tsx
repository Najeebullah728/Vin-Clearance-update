'use client';

import React from 'react';
import Link from 'next/link';
import { FaCreditCard, FaPlus } from 'react-icons/fa';

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <h1 className="text-2xl font-semibold text-gray-900">
          Payment Management
        </h1>
        <Link
          href="/admin/payments/new"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <FaPlus className="mr-2" />
          Add New Payment
        </Link>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden p-6">
        <div className="flex flex-col items-center justify-center py-12">
          <FaCreditCard className="h-16 w-16 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Payment Management</h3>
          <p className="text-gray-500 text-center mt-2">
            This page will allow you to manage payments, including viewing, processing, and refunding payments.
          </p>
          <p className="text-gray-500 text-center mt-1">
            Coming soon...
          </p>
        </div>
      </div>
    </div>
  );
}
