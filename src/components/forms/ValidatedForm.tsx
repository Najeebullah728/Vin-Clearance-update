'use client';

import React, { useState, useCallback } from 'react';
import { z, ZodSchema, ZodError } from 'zod';
import { FaExclamationCircle, FaCheckCircle } from 'react-icons/fa';

interface ValidationError {
  field: string;
  message: string;
}

interface ValidatedFormProps<T> {
  schema: ZodSchema<T>;
  onSubmit: (data: T) => Promise<void> | void;
  children: (props: {
    register: (name: keyof T) => {
      name: string;
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
      value: any;
      error?: string;
      isValid?: boolean;
    };
    errors: Record<string, string>;
    isValid: boolean;
    isSubmitting: boolean;
    submitForm: () => void;
    values: Partial<T>;
  }) => React.ReactNode;
  className?: string;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

export default function ValidatedForm<T extends Record<string, any>>({
  schema,
  onSubmit,
  children,
  className = '',
  validateOnChange = true,
  validateOnBlur = true,
}: ValidatedFormProps<T>) {
  const [values, setValues] = useState<Partial<T>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = useCallback((name: string, value: any) => {
    try {
      // Create a partial schema for single field validation
      const fieldSchema = schema.pick({ [name]: true } as any);
      fieldSchema.parse({ [name]: value });
      
      // Clear error if validation passes
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
      
      return true;
    } catch (error) {
      if (error instanceof ZodError) {
        const fieldError = error.errors.find(err => err.path.includes(name));
        if (fieldError) {
          setErrors(prev => ({
            ...prev,
            [name]: fieldError.message,
          }));
        }
      }
      return false;
    }
  }, [schema]);

  const validateAllFields = useCallback(() => {
    try {
      schema.parse(values);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          const fieldName = err.path.join('.');
          newErrors[fieldName] = err.message;
        });
        setErrors(newErrors);
      }
      return false;
    }
  }, [schema, values]);

  const handleChange = useCallback((name: string, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    if (validateOnChange && touchedFields.has(name)) {
      validateField(name, value);
    }
  }, [validateOnChange, touchedFields, validateField]);

  const handleBlur = useCallback((name: string, value: any) => {
    setTouchedFields(prev => new Set(prev).add(name));
    
    if (validateOnBlur) {
      validateField(name, value);
    }
  }, [validateOnBlur, validateField]);

  const register = useCallback((name: keyof T) => {
    const fieldName = String(name);
    const value = values[name] || '';
    const error = errors[fieldName];
    const isValid = !error && touchedFields.has(fieldName);

    return {
      name: fieldName,
      value,
      error,
      isValid,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const newValue = e.target.type === 'checkbox' 
          ? (e.target as HTMLInputElement).checked
          : e.target.value;
        handleChange(fieldName, newValue);
      },
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const value = e.target.type === 'checkbox' 
          ? (e.target as HTMLInputElement).checked
          : e.target.value;
        handleBlur(fieldName, value);
      },
    };
  }, [values, errors, touchedFields, handleChange, handleBlur]);

  const submitForm = useCallback(async () => {
    setIsSubmitting(true);
    
    try {
      // Mark all fields as touched
      const allFields = Object.keys(schema.shape || {});
      setTouchedFields(new Set(allFields));
      
      // Validate all fields
      if (validateAllFields()) {
        const validatedData = schema.parse(values);
        await onSubmit(validatedData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [schema, values, validateAllFields, onSubmit]);

  const isFormValid = Object.keys(errors).length === 0 && Object.keys(values).length > 0;

  return (
    <form 
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        submitForm();
      }}
    >
      {children({
        register,
        errors,
        isValid: isFormValid,
        isSubmitting,
        submitForm,
        values,
      })}
    </form>
  );
}

// Input component with validation styling
interface ValidatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  isValid?: boolean;
  required?: boolean;
}

export function ValidatedInput({ 
  label, 
  error, 
  isValid, 
  required, 
  className = '',
  ...props 
}: ValidatedInputProps) {
  const baseClasses = "w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors duration-200";
  const errorClasses = "border-red-500 focus:ring-red-500 focus:border-red-500";
  const validClasses = "border-green-500 focus:ring-green-500 focus:border-green-500";
  const normalClasses = "border-gray-300 focus:ring-primary-500 focus:border-primary-500";

  const inputClasses = `${baseClasses} ${
    error ? errorClasses : isValid ? validClasses : normalClasses
  } ${className}`;

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        <input
          {...props}
          className={inputClasses}
        />
        {error && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <FaExclamationCircle className="h-5 w-5 text-red-500" />
          </div>
        )}
        {isValid && !error && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <FaCheckCircle className="h-5 w-5 text-green-500" />
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-600 flex items-center">
          <FaExclamationCircle className="h-4 w-4 mr-1" />
          {error}
        </p>
      )}
    </div>
  );
}

// Textarea component with validation styling
interface ValidatedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  isValid?: boolean;
  required?: boolean;
}

export function ValidatedTextarea({ 
  label, 
  error, 
  isValid, 
  required, 
  className = '',
  ...props 
}: ValidatedTextareaProps) {
  const baseClasses = "w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors duration-200";
  const errorClasses = "border-red-500 focus:ring-red-500 focus:border-red-500";
  const validClasses = "border-green-500 focus:ring-green-500 focus:border-green-500";
  const normalClasses = "border-gray-300 focus:ring-primary-500 focus:border-primary-500";

  const textareaClasses = `${baseClasses} ${
    error ? errorClasses : isValid ? validClasses : normalClasses
  } ${className}`;

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <textarea
        {...props}
        className={textareaClasses}
      />
      {error && (
        <p className="text-sm text-red-600 flex items-center">
          <FaExclamationCircle className="h-4 w-4 mr-1" />
          {error}
        </p>
      )}
    </div>
  );
}
