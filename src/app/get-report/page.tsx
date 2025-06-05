'use client';

import { useState, FormEvent, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaArrowLeft, FaSpinner } from 'react-icons/fa';
import PaymentMethodSelector from '@/components/payment/PaymentMethodSelector';
import { PaymentMethod } from '@/types/authorizenet';
import styles from './get-report.module.css';



interface ReportType {
  id: number;
  name: string;
  code: string;
  description: string;
  price: number;
  currency: string;
  country: string;
  features: Array<{
    name: string;
    included: boolean;
  }>;
}

function GetReportContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    vin: '',
    reportType: ''
  });

  const [reportTypes, setReportTypes] = useState<ReportType[]>([]);
  const [selectedReportType, setSelectedReportType] = useState<ReportType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState('');

  // Payment step management
  const [currentStep, setCurrentStep] = useState<'form' | 'payment'>('form');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('stripe');
  const [reportDetails, setReportDetails] = useState<any>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Get VIN and reportType from URL query parameters and fetch report types
  useEffect(() => {
    const vinFromUrl = searchParams.get('vin');
    const reportTypeFromUrl = searchParams.get('reportType');

    if (vinFromUrl) {
      setFormData(prev => ({
        ...prev,
        vin: vinFromUrl
      }));
    }

    // Fetch report types
    const fetchReportTypes = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/report-types?active=true');
        if (!response.ok) {
          throw new Error('Failed to fetch report types');
        }
        const data = await response.json();
        setReportTypes(data.reportTypes);

        // Set report type from URL if provided
        if (reportTypeFromUrl) {
          const matchingReportType = data.reportTypes.find((rt: ReportType) => rt.code === reportTypeFromUrl);
          if (matchingReportType) {
            setFormData(prev => ({
              ...prev,
              reportType: reportTypeFromUrl
            }));
            setSelectedReportType(matchingReportType);
          }
        }
      } catch (error) {
        console.error('Error fetching report types:', error);
        setError('Failed to load report options. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReportTypes();
  }, [searchParams]);

  const validateVin = (vin: string): string | null => {
    if (!vin) return null;
    if (vin.length !== 17) return 'VIN must be exactly 17 characters';

    // Convert to uppercase for validation (same as backend)
    const upperVin = vin.toUpperCase();
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(upperVin)) {
      return 'VIN contains invalid characters (I, O, Q not allowed)';
    }
    return null;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Clear error when user starts typing
    if (error) setError('');

    // Transform VIN to uppercase automatically
    const processedValue = name === 'vin' ? value.toUpperCase() : value;

    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));

    // Update selected report type when report type changes
    if (name === 'reportType' && value) {
      const matchingReportType = reportTypes.find(rt => rt.code === value);
      setSelectedReportType(matchingReportType || null);
    }

    // Validate VIN on change
    if (name === 'vin' && processedValue) {
      const vinError = validateVin(processedValue);
      if (vinError) {
        setError(vinError);
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    // Validate VIN before submitting
    const vinError = validateVin(formData.vin);
    if (vinError) {
      setError(vinError);
      setIsSubmitting(false);
      return;
    }

    try {
      // Create a user (or get existing user)
      const userResponse = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          firstName: formData.fullName.split(' ')[0],
          lastName: formData.fullName.split(' ').slice(1).join(' '),
          phone: formData.phone,
        }),
      });

      if (!userResponse.ok) {
        const errorData = await userResponse.json().catch(() => ({}));
        console.error('User creation failed:', {
          status: userResponse.status,
          statusText: userResponse.statusText,
          errorData
        });

        // Handle validation errors with details
        if (errorData.details && Array.isArray(errorData.details)) {
          const validationErrors = errorData.details.map((detail: any) =>
            `${detail.field}: ${detail.message}`
          ).join(', ');
          throw new Error(`Validation failed: ${validationErrors}`);
        }

        throw new Error(errorData.error || errorData.message || `Failed to create user (${userResponse.status})`);
      }

      const userData = await userResponse.json();
      const userId = userData.userId;

      // Create a report
      const reportResponse = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vin: formData.vin.toUpperCase().trim(),
          reportTypeCode: formData.reportType,
          userId,
        }),
      });

      if (!reportResponse.ok) {
        const errorData = await reportResponse.json().catch(() => ({}));
        console.error('Report creation failed:', {
          status: reportResponse.status,
          statusText: reportResponse.statusText,
          errorData
        });

        // Handle validation errors with details
        if (errorData.details && Array.isArray(errorData.details)) {
          const validationErrors = errorData.details.map((detail: any) =>
            `${detail.field}: ${detail.message}`
          ).join(', ');
          throw new Error(`Validation failed: ${validationErrors}`);
        }

        throw new Error(errorData.error || errorData.message || `Failed to create report (${reportResponse.status})`);
      }

      const reportData = await reportResponse.json();
      console.log('Report creation response:', reportData);
      const reportId = reportData.data?.reportId || reportData.reportId;

      // Get detailed report information for checkout
      const reportDetailsResponse = await fetch(`/api/reports/${reportId}?detailed=true`);
      if (!reportDetailsResponse.ok) {
        throw new Error('Failed to fetch report details');
      }

      const reportDetailsData = await reportDetailsResponse.json();
      if (!reportDetailsData.success) {
        throw new Error(reportDetailsData.error || 'Failed to fetch report details');
      }

      const reportDetailsInfo = reportDetailsData.data;

      // Store report details and user ID for payment step
      setReportDetails(reportDetailsInfo);
      setUserId(userId);

      // Send VIN request notification to admins
      try {
        await fetch('/api/notifications/vin-request', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            vin: formData.vin.toUpperCase().trim(),
            userId: userId,
            userEmail: formData.email,
            reportType: formData.reportType,
          }),
        });
      } catch (notificationError) {
        console.error('Failed to send VIN request notification:', notificationError);
        // Don't fail the form submission if notification fails
      }

      // Move to payment step
      setCurrentStep('payment');
    } catch (error) {
      console.error('Error submitting form:', error);
      setError('An error occurred while processing your request. Please try again.');
    } finally {
      setIsSubmitting(false);
      setIsRedirecting(false);
    }
  };

  // Handle Stripe payment
  const handleStripePayment = async () => {
    if (!reportDetails || !userId) return;

    setIsProcessingPayment(true);
    setError('');

    try {
      // Create Stripe checkout session
      const checkoutResponse = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reportId: reportDetails.id,
          amount: Number(reportDetails.reportType?.price || 0),
          currency: reportDetails.reportType?.currency || 'USD',
          customerEmail: formData.email,
          customerName: formData.fullName,
          metadata: {
            vin: reportDetails.vin,
            reportType: reportDetails.reportType?.name || 'Vehicle Report',
            customerPhone: formData.phone || '',
          },
        }),
      });

      if (!checkoutResponse.ok) {
        const errorData = await checkoutResponse.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create checkout session');
      }

      const checkoutData = await checkoutResponse.json();
      if (!checkoutData.success) {
        throw new Error(checkoutData.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe hosted checkout
      if (checkoutData.data.url) {
        window.location.href = checkoutData.data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Stripe payment error:', error);
      setError('Failed to process Stripe payment. Please try again.');
      setIsProcessingPayment(false);
    }
  };

  // Handle Authorize.Net payment - direct redirect to Authorize.Net's own hosted checkout
  const handleAuthorizeNetPayment = async () => {
    if (!reportDetails || !userId) return;

    setIsProcessingPayment(true);
    setError('');

    try {
      // Prepare customer info for the hosted payment
      const customerInfo = {
        firstName: formData.fullName.split(' ')[0] || '',
        lastName: formData.fullName.split(' ').slice(1).join(' ') || '',
        email: formData.email,
        phone: formData.phone,
        vin: formData.vin,
        reportTypeName: reportDetails.reportType?.name || 'Vehicle Report',
        price: reportDetails.reportType?.price || 0,
        currency: reportDetails.reportType?.currency || 'USD'
      };

      console.log('Creating Authorize.Net hosted payment session...');

      // Call API to create hosted payment session
      const response = await fetch('/api/authorizenet/create-hosted-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reportId: reportDetails.id,
          amount: customerInfo.price,
          currency: customerInfo.currency,
          firstName: customerInfo.firstName,
          lastName: customerInfo.lastName,
          email: customerInfo.email,
          phone: customerInfo.phone,
          userId: userId
        }),
      });

      const result = await response.json();

      if (result.success) {
        console.log('Hosted session created, redirecting to Authorize.Net checkout...');

        // Create a form to POST to Authorize.Net's hosted payment page
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = result.data.hostedPaymentUrl;
        form.target = '_self';

        const tokenInput = document.createElement('input');
        tokenInput.type = 'hidden';
        tokenInput.name = 'token';
        tokenInput.value = result.data.token;

        form.appendChild(tokenInput);
        document.body.appendChild(form);

        // Submit the form to redirect to Authorize.Net's own checkout
        form.submit();

      } else {
        console.error('Failed to create hosted session:', result);
        setError(result.error || 'Failed to create payment session');
        setIsProcessingPayment(false);
      }

    } catch (error) {
      console.error('Authorize.Net payment error:', error);
      setError('Failed to process payment. Please try again.');
      setIsProcessingPayment(false);
    }
  };

  // Go back to form step
  const handleBackToForm = () => {
    setCurrentStep('form');
    setError('');
  };

  return (
    <div className={styles.reportPage}>
      <div className="container mx-auto px-4">
        <Link href="/" className={styles.backButton}>
          <FaArrowLeft className={styles.backIcon} />
          Back to Home Page
        </Link>

        <div className={styles.reportContainer}>
          <div className={`${styles.formSection} ${styles.formSectionAnimation}`}>
            {currentStep === 'form' ? (
              <>
                <h1 className={styles.reportTitle}>Get Full Report</h1>
                <p className={styles.reportSubtitle}>
                  Select package & Get your vehicle history report instantly!
                </p>
              </>
            ) : (
              <>
                <button
                  onClick={handleBackToForm}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 mb-4"
                  disabled={isProcessingPayment}
                >
                  <FaArrowLeft />
                  <span>Back to Report Details</span>
                </button>
                <h1 className={styles.reportTitle}>Choose Payment Method</h1>
                <p className={styles.reportSubtitle}>
                  Complete your payment to get your vehicle history report
                </p>
              </>
            )}

            {/* Report Summary */}
            {((currentStep === 'form' && selectedReportType && formData.vin) ||
              (currentStep === 'payment' && reportDetails)) && (
              <div className={styles.reportSummary}>
                <h3 className={styles.summaryTitle}>Report Summary</h3>
                <div className={styles.summaryDetails}>
                  <p><strong>VIN:</strong> {currentStep === 'form' ? formData.vin : reportDetails?.vin}</p>
                  <p><strong>Report Type:</strong> {currentStep === 'form' ? selectedReportType?.name : reportDetails?.reportType?.name}</p>
                  <p><strong>Amount:</strong> ${(currentStep === 'form' ? selectedReportType?.price : reportDetails?.reportType?.price)?.toFixed(2)} {(currentStep === 'form' ? selectedReportType?.currency : reportDetails?.reportType?.currency)?.toUpperCase()}</p>
                </div>
              </div>
            )}

            {error && (
              <div className={styles.errorMessage}>
                {error}
              </div>
            )}

            {currentStep === 'form' ? (
              <form onSubmit={handleSubmit} className="animate-fadeIn-delay-300">
              <div className={styles.formGroup}>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Full Name"
                  className={styles.formInput}
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  aria-label="Full Name"
                  disabled={isSubmitting}
                />
              </div>

              <div className={styles.formGroup}>
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  className={styles.formInput}
                  value={formData.email}
                  onChange={handleChange}
                  required
                  aria-label="Email"
                  disabled={isSubmitting}
                />
              </div>

              <div className={styles.formGroup}>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  className={styles.formInput}
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  aria-label="Phone Number"
                  disabled={isSubmitting}
                />
              </div>

              <div className={styles.formGroup}>
                <input
                  type="text"
                  name="vin"
                  placeholder="VIN"
                  className={styles.formInput}
                  value={formData.vin}
                  onChange={handleChange}
                  required
                  maxLength={17}
                  minLength={17}
                  aria-label="Vehicle Identification Number"
                  disabled={isSubmitting}
                />
              </div>

              <div className={styles.formGroup}>
                {isLoading ? (
                  <div className={styles.loadingSelect}>
                    <FaSpinner className="animate-spin" />
                    <span>Loading report options...</span>
                  </div>
                ) : (
                  <select
                    name="reportType"
                    className={styles.formSelect}
                    value={formData.reportType}
                    onChange={handleChange}
                    required
                    aria-label="Report Type"
                    disabled={isSubmitting || reportTypes.length === 0}
                  >
                    <option value="" disabled>Select Report Type</option>
                    {reportTypes.filter(rt => rt.country === 'US').length > 0 && (
                      <optgroup label="United States">
                        {reportTypes
                          .filter(rt => rt.country === 'US')
                          .map(rt => (
                            <option key={rt.code} value={rt.code}>
                              {rt.name} - ${rt.price.toFixed(2)}
                            </option>
                          ))
                        }
                      </optgroup>
                    )}
                    {reportTypes.filter(rt => rt.country === 'CA').length > 0 && (
                      <optgroup label="Canada">
                        {reportTypes
                          .filter(rt => rt.country === 'CA')
                          .map(rt => (
                            <option key={rt.code} value={rt.code}>
                              {rt.name} - ${rt.price.toFixed(2)}
                            </option>
                          ))
                        }
                      </optgroup>
                    )}
                  </select>
                )}
              </div>

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={isSubmitting || isLoading || reportTypes.length === 0}
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      {isRedirecting ? 'Preparing Payment Options...' : 'Processing...'}
                    </>
                  ) : (
                    'CONTINUE TO PAYMENT'
                  )}
                </button>
              </form>
            ) : (
              // Payment Step
              <div className="space-y-6">
                <PaymentMethodSelector
                  selectedMethod={selectedPaymentMethod}
                  onMethodChange={setSelectedPaymentMethod}
                  disabled={isProcessingPayment}
                />

                {selectedPaymentMethod === 'stripe' ? (
                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="text-blue-600 text-2xl">💳</div>
                      <h3 className="text-lg font-semibold text-gray-900">Pay with Stripe</h3>
                    </div>
                    <p className="text-gray-600 mb-4">
                      You will be redirected to Stripe's secure checkout page to complete your payment.
                    </p>
                    <button
                      onClick={handleStripePayment}
                      disabled={isProcessingPayment}
                      className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                      {isProcessingPayment ? (
                        <div className="flex items-center justify-center space-x-2">
                          <FaSpinner className="animate-spin" />
                          <span>Redirecting to Stripe...</span>
                        </div>
                      ) : (
                        'Go to Secure Checkout'
                      )}
                    </button>
                  </div>
                ) : selectedPaymentMethod === 'authorizenet' && reportDetails && userId ? (
                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="text-green-600 text-2xl">🔒</div>
                      <h3 className="text-lg font-semibold text-gray-900">Pay with Authorize.Net</h3>
                    </div>
                    <p className="text-gray-600 mb-4">
                      You will be redirected to our enhanced secure checkout page with VIN Clearance branding, powered by Authorize.Net's secure payment processing.
                    </p>
                    <div className="bg-green-50 p-3 rounded-md mb-4">
                      <div className="flex items-center space-x-2 text-sm text-green-700">
                        <div className="text-green-600">✓</div>
                        <span>Enhanced branded checkout with Authorize.Net security</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-green-700 mt-1">
                        <div className="text-green-600">✓</div>
                        <span>PCI DSS Level 1 compliant</span>
                      </div>
                    </div>
                    <button
                      onClick={handleAuthorizeNetPayment}
                      disabled={isProcessingPayment}
                      className="w-full bg-green-600 text-white py-3 px-4 rounded-md font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                      {isProcessingPayment ? (
                        <div className="flex items-center justify-center space-x-2">
                          <FaSpinner className="animate-spin" />
                          <span>Redirecting to Authorize.Net...</span>
                        </div>
                      ) : (
                        'Go to Authorize.Net Checkout'
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-center text-gray-500">
                      Loading payment details...
                    </div>
                  </div>
                )}
              </div>
            )}

            {currentStep === 'form' && (
              <p className={styles.termsText}>
                By clicking Continue to Payment, you agree to our Terms & Conditions and confirm you have read our Privacy Policy
              </p>
            )}
          </div>

          <div className={`${styles.imageSection} ${styles.imageSectionAnimation}`}>
            <div className={styles.bubbles}>
              <div className={`${styles.bubble} ${styles.bubble1}`}></div>
              <div className={`${styles.bubble} ${styles.bubble2}`}></div>
              <div className={`${styles.bubble} ${styles.bubble3}`}></div>
            </div>
            <div className="relative">
              <div className="absolute top-0 -left-4 w-72 h-72 bg-secondary-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
              <div className="absolute top-0 -right-4 w-72 h-72 bg-primary-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
              <div className="absolute -bottom-8 left-20 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
              <div className="relative hover-scale transition-all duration-500">
                <Image
                  src="/report-illustration.svg"
                  alt="Vehicle Report Illustration"
                  width={400}
                  height={300}
                  className={styles.reportImage}
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Loading component for Suspense fallback
function GetReportLoading() {
  return (
    <div className={styles.reportPage}>
      <div className="container mx-auto px-4">
        <div className={styles.reportContainer}>
          <div className={`${styles.formSection} ${styles.formSectionAnimation}`}>
            <h1 className={styles.reportTitle}>Get Full Report</h1>
            <p className={styles.reportSubtitle}>
              Loading...
            </p>
            <div className="flex justify-center items-center py-8">
              <FaSpinner className="animate-spin text-2xl text-primary-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main component with Suspense boundary
export default function GetReport() {
  return (
    <Suspense fallback={<GetReportLoading />}>
      <GetReportContent />
    </Suspense>
  );
}
