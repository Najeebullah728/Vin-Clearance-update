'use client';

import { useForm, FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ZodSchema } from 'zod';
import { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import { FaEye, FaEyeSlash, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';

interface FormFieldProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'number';
  placeholder?: string;
  form: UseFormReturn<T>;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  maxLength?: number;
  pattern?: string;
  sanitize?: boolean;
}

interface EnhancedValidatedFormProps<T extends FieldValues> {
  schema: ZodSchema<T>;
  onSubmit: (data: T) => Promise<void> | void;
  children: (form: UseFormReturn<T>) => React.ReactNode;
  className?: string;
  enableRealTimeValidation?: boolean;
  sanitizeInputs?: boolean;
}

// Input sanitization utility
const sanitizeInput = (value: string): string => {
  if (typeof window !== 'undefined' && DOMPurify) {
    return DOMPurify.sanitize(value, { ALLOWED_TAGS: [] });
  }
  // Fallback for server-side
  return value
    .replace(/[<>'"&]/g, (match) => {
      const entities: Record<string, string> = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;',
      };
      return entities[match] || match;
    })
    .trim();
};

export function EnhancedValidatedForm<T extends FieldValues>({
  schema,
  onSubmit,
  children,
  className = '',
  enableRealTimeValidation = true,
  sanitizeInputs = true,
}: EnhancedValidatedFormProps<T>) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const form = useForm<T>({
    resolver: zodResolver(schema),
    mode: enableRealTimeValidation ? 'onChange' : 'onSubmit',
    reValidateMode: 'onChange',
  });

  const handleSubmit = async (data: T) => {
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      // Sanitize inputs if enabled
      if (sanitizeInputs) {
        const sanitizedData = { ...data };
        Object.keys(sanitizedData).forEach((key) => {
          const value = sanitizedData[key as keyof T];
          if (typeof value === 'string') {
            sanitizedData[key as keyof T] = sanitizeInput(value) as T[keyof T];
          }
        });
        await onSubmit(sanitizedData);
      } else {
        await onSubmit(data);
      }
      
      setSubmitSuccess(true);
      form.reset();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className={`space-y-6 ${className}`}
      noValidate
    >
      {children(form)}
      
      {/* Submit Status Messages */}
      {submitError && (
        <div className="bg-red-50/20 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <FaExclamationTriangle className="h-5 w-5 text-red-400 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">
                Submission Error
              </h3>
              <p className="text-sm text-red-700 mt-1">{submitError}</p>
            </div>
          </div>
        </div>
      )}
      
      {submitSuccess && (
        <div className="bg-green-50/20 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <FaCheckCircle className="h-5 w-5 text-green-400 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-green-800">
                Success!
              </h3>
              <p className="text-sm text-green-700 mt-1">
                Your form has been submitted successfully.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || !form.formState.isValid}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Submitting...
            </>
          ) : (
            'Submit'
          )}
        </button>
      </div>
    </form>
  );
}

// Enhanced Form Field Component
export function FormField<T extends FieldValues>({
  name,
  label,
  type = 'text',
  placeholder,
  form,
  required = false,
  disabled = false,
  autoComplete,
  maxLength,
  pattern,
  sanitize = true,
}: FormFieldProps<T>) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  const {
    register,
    formState: { errors },
    watch,
  } = form;
  
  const fieldValue = watch(name);
  const error = errors[name];
  const hasError = !!error;
  const hasValue = fieldValue && fieldValue.length > 0;

  const inputType = type === 'password' && showPassword ? 'text' : type;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (sanitize && type !== 'password') {
      e.target.value = sanitizeInput(e.target.value);
    }
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className={`block text-sm font-medium transition-colors duration-200 ${
          hasError
            ? 'text-red-600'
            : isFocused || hasValue
            ? 'text-primary-600'
            : 'text-gray-700'
        }`}
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        <input
          {...register(name)}
          id={name}
          type={inputType}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          maxLength={maxLength}
          pattern={pattern}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={handleInputChange}
          className={`block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 ${
            hasError
              ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
              : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
          } ${
            disabled
              ? 'bg-gray-50 cursor-not-allowed'
              : 'bg-white'
          } text-gray-900`}
        />
        
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
          >
            {showPassword ? (
              <FaEyeSlash className="h-5 w-5" />
            ) : (
              <FaEye className="h-5 w-5" />
            )}
          </button>
        )}
      </div>
      
      {error && (
        <p className="text-sm text-red-600 flex items-center">
          <FaExclamationTriangle className="h-4 w-4 mr-1" />
          {error.message as string}
        </p>
      )}
    </div>
  );
}

export default EnhancedValidatedForm;
