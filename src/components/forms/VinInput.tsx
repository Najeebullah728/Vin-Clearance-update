'use client';

import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaSpinner, FaCar } from 'react-icons/fa';
import { vinSchema } from '@/lib/schemas';

interface VinInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidation?: (isValid: boolean, vehicleInfo?: any) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
}

interface VehicleInfo {
  make?: string;
  model?: string;
  year?: number;
  trim?: string;
  engine?: string;
  bodyType?: string;
}

export default function VinInput({
  value,
  onChange,
  onValidation,
  className = '',
  placeholder = 'Enter 17-character VIN',
  disabled = false,
  required = false,
}: VinInputProps) {
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string>('');
  const [isValid, setIsValid] = useState(false);
  const [vehicleInfo, setVehicleInfo] = useState<VehicleInfo | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // VIN validation and lookup
  useEffect(() => {
    const validateVin = async () => {
      if (!value || value.length < 17) {
        setValidationError('');
        setIsValid(false);
        setVehicleInfo(null);
        onValidation?.(false);
        return;
      }

      try {
        // Client-side VIN format validation
        const validatedVin = vinSchema.parse(value);
        setValidationError('');
        setIsValidating(true);

        // Simulate VIN lookup (in real app, this would call an API)
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock vehicle information based on VIN
        const mockVehicleInfo = getMockVehicleInfo(validatedVin);
        
        setVehicleInfo(mockVehicleInfo);
        setIsValid(true);
        onValidation?.(true, mockVehicleInfo);
      } catch (error) {
        if (error instanceof Error) {
          setValidationError(error.message);
        } else {
          setValidationError('Invalid VIN format');
        }
        setIsValid(false);
        setVehicleInfo(null);
        onValidation?.(false);
      } finally {
        setIsValidating(false);
      }
    };

    const timeoutId = setTimeout(validateVin, 300); // Debounce validation
    return () => clearTimeout(timeoutId);
  }, [value, onValidation]);

  // Mock VIN decoder (in real app, this would use a VIN decoding service)
  const getMockVehicleInfo = (vin: string): VehicleInfo => {
    const makes = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'BMW', 'Mercedes-Benz', 'Audi', 'Nissan'];
    const models = ['Camry', 'Accord', 'F-150', 'Silverado', '3 Series', 'C-Class', 'A4', 'Altima'];
    const years = [2018, 2019, 2020, 2021, 2022, 2023, 2024];
    
    // Use VIN characters to determine vehicle info (simplified)
    const makeIndex = vin.charCodeAt(0) % makes.length;
    const modelIndex = vin.charCodeAt(1) % models.length;
    const yearIndex = vin.charCodeAt(9) % years.length;
    
    return {
      make: makes[makeIndex],
      model: models[modelIndex],
      year: years[yearIndex],
      trim: 'Base',
      engine: '2.0L 4-Cylinder',
      bodyType: 'Sedan',
    };
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '');
    if (newValue.length <= 17) {
      onChange(newValue);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text').toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '');
    if (pastedText.length <= 17) {
      onChange(pastedText);
    }
  };

  const getInputClasses = () => {
    const baseClasses = "w-full px-4 py-3 text-lg font-mono border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 pr-12";
    
    if (validationError) {
      return `${baseClasses} border-red-500 focus:ring-red-500 focus:border-red-500 bg-red-50/20`;
    }
    
    if (isValid) {
      return `${baseClasses} border-green-500 focus:ring-green-500 focus:border-green-500 bg-green-50/20`;
    }
    
    return `${baseClasses} border-gray-300 focus:ring-primary-500 focus:border-primary-500 bg-white`;
  };

  const formatVinDisplay = (vin: string) => {
    // Add spaces for better readability
    return vin.replace(/(.{3})(.{2})(.{6})(.{6})/, '$1 $2 $3 $4').trim();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="block text-sm font-medium text-gray-700">
        Vehicle Identification Number (VIN)
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          onPaste={handlePaste}
          placeholder={placeholder}
          disabled={disabled}
          className={getInputClasses()}
          maxLength={17}
          autoComplete="off"
          spellCheck={false}
        />
        
        {/* Status icon */}
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          {isValidating && (
            <FaSpinner className="h-5 w-5 text-gray-400 animate-spin" />
          )}
          {!isValidating && validationError && (
            <FaExclamationCircle className="h-5 w-5 text-red-500" />
          )}
          {!isValidating && isValid && (
            <FaCheckCircle className="h-5 w-5 text-green-500" />
          )}
        </div>
      </div>

      {/* Character count */}
      <div className="flex justify-between items-center text-xs text-gray-500">
        <span>VIN must be exactly 17 characters</span>
        <span className={value.length === 17 ? 'text-green-600' : ''}>
          {value.length}/17
        </span>
      </div>

      {/* Validation error */}
      {validationError && (
        <div className="flex items-center space-x-2 text-sm text-red-600">
          <FaExclamationCircle className="h-4 w-4" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Vehicle information display */}
      {isValid && vehicleInfo && (
        <div className="mt-3 p-3 bg-green-50/20 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <FaCar className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-800">
              Vehicle Identified
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-600">Make:</span>
              <span className="ml-2 font-medium text-gray-900">{vehicleInfo.make}</span>
            </div>
            <div>
              <span className="text-gray-600">Model:</span>
              <span className="ml-2 font-medium text-gray-900">{vehicleInfo.model}</span>
            </div>
            <div>
              <span className="text-gray-600">Year:</span>
              <span className="ml-2 font-medium text-gray-900">{vehicleInfo.year}</span>
            </div>
            <div>
              <span className="text-gray-600">Body:</span>
              <span className="ml-2 font-medium text-gray-900">{vehicleInfo.bodyType}</span>
            </div>
          </div>
          <div className="mt-2 text-xs text-gray-600">
            VIN: {formatVinDisplay(value)}
          </div>
        </div>
      )}

      {/* VIN format help */}
      {value.length > 0 && value.length < 17 && !validationError && (
        <div className="text-xs text-gray-500">
          <p>VIN format: 17 characters using letters A-Z (except I, O, Q) and numbers 0-9</p>
          <p>Usually found on the dashboard, driver's side door frame, or vehicle registration</p>
        </div>
      )}
    </div>
  );
}
