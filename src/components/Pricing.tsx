'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaCheck, FaTimes } from 'react-icons/fa';

interface Feature {
  name: string;
  included: boolean;
}

interface PricingPlan {
  id: number;
  name: string;
  code: string;
  price: number;
  currency: string;
  description: string;
  features: Feature[];
  buttonText: string;
  popular: boolean;
}

// Static pricing plans data
const pricingPlansData = {
  'United States': [
    {
      id: 1,
      name: 'Basic',
      code: 'basic_us',
      price: 44.95,
      currency: 'USD',
      description: 'Essential vehicle history information',
      features: [
        { name: '1 Vehicle Report', included: true },
        { name: 'Ownership Costs', included: true },
        { name: 'Accident Information', included: true },
        { name: 'Market Value Range', included: true },
        { name: "Owner's History", included: true },
        { name: 'Vehicle Specification', included: false },
        { name: 'Safety Recall Status', included: false },
        { name: 'Online Listing History', included: false },
        { name: 'Warranties', included: false },
        { name: 'Salvage Information', included: false },
        { name: 'Installed Equipment', included: false },
      ],
      buttonText: 'Select Basic Plan',
      popular: false,
    },
    {
      id: 2,
      name: 'Silver',
      code: 'silver_us',
      price: 89.95,
      currency: 'USD',
      description: 'Comprehensive vehicle history with additional insights',
      features: [
        { name: '3 Vehicle Report', included: true },
        { name: 'Ownership Costs', included: true },
        { name: 'Accident Information', included: true },
        { name: 'Market Value Range', included: true },
        { name: "Owner's History", included: true },
        { name: 'Vehicle Specification', included: true },
        { name: 'Safety Recall Status', included: true },
        { name: 'Online Listing History', included: false },
        { name: 'Warranties', included: false },
        { name: 'Salvage Information', included: false },
        { name: 'Installed Equipment', included: false },
      ],
      buttonText: 'Select Silver Plan',
      popular: true,
    },
    {
      id: 3,
      name: 'Gold',
      code: 'gold_us',
      price: 129.95,
      currency: 'USD',
      description: 'Complete vehicle history with premium features',
      features: [
        { name: '5 Vehicle Report', included: true },
        { name: 'Ownership Costs', included: true },
        { name: 'Accident Information', included: true },
        { name: 'Market Value Range', included: true },
        { name: "Owner's History", included: true },
        { name: 'Vehicle Specification', included: true },
        { name: 'Safety Recall Status', included: true },
        { name: 'Online Listing History', included: true },
        { name: 'Warranties', included: true },
        { name: 'Salvage Information', included: true },
        { name: 'Installed Equipment', included: true },
      ],
      buttonText: 'Select Gold Plan',
      popular: false,
    },
  ],
  'Canada': [
    {
      id: 4,
      name: 'Basic',
      code: 'basic_ca',
      price: 44.95,
      currency: 'CAD',
      description: 'Essential vehicle history information',
      features: [
        { name: '1 Vehicle Report', included: true },
        { name: 'Ownership Costs', included: true },
        { name: 'Accident Information', included: true },
        { name: 'Market Value Range', included: true },
        { name: "Owner's History", included: true },
        { name: 'Vehicle Specification', included: false },
        { name: 'Safety Recall Status', included: false },
        { name: 'Online Listing History', included: false },
        { name: 'Warranties', included: false },
        { name: 'Salvage Information', included: false },
        { name: 'Installed Equipment', included: false },
      ],
      buttonText: 'Select Basic Plan',
      popular: false,
    },
    {
      id: 5,
      name: 'Silver',
      code: 'silver_ca',
      price: 89.95,
      currency: 'CAD',
      description: 'Comprehensive vehicle history with additional insights',
      features: [
        { name: '3 Vehicle Report', included: true },
        { name: 'Ownership Costs', included: true },
        { name: 'Accident Information', included: true },
        { name: 'Market Value Range', included: true },
        { name: "Owner's History", included: true },
        { name: 'Vehicle Specification', included: true },
        { name: 'Safety Recall Status', included: true },
        { name: 'Online Listing History', included: false },
        { name: 'Warranties', included: false },
        { name: 'Salvage Information', included: false },
        { name: 'Installed Equipment', included: false },
      ],
      buttonText: 'Select Silver Plan',
      popular: true,
    },
    {
      id: 6,
      name: 'Gold',
      code: 'gold_ca',
      price: 129.95,
      currency: 'CAD',
      description: 'Complete vehicle history with premium features',
      features: [
        { name: '5 Vehicle Report', included: true },
        { name: 'Ownership Costs', included: true },
        { name: 'Accident Information', included: true },
        { name: 'Market Value Range', included: true },
        { name: "Owner's History", included: true },
        { name: 'Vehicle Specification', included: true },
        { name: 'Safety Recall Status', included: true },
        { name: 'Online Listing History', included: true },
        { name: 'Warranties', included: true },
        { name: 'Salvage Information', included: true },
        { name: 'Installed Equipment', included: true },
      ],
      buttonText: 'Select Gold Plan',
      popular: false,
    },
  ],
};

const Pricing = () => {
  const router = useRouter();
  const [country, setCountry] = useState('United States'); // Default country

  // Get plans for the selected country
  const plans: PricingPlan[] = pricingPlansData[country as keyof typeof pricingPlansData] || [];

  // Add a country selector
  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCountry(e.target.value);
  };

  // Handle plan selection and redirect to get-report page
  const handlePlanSelection = (plan: PricingPlan) => {
    // Redirect to the get-report page with the selected plan code as a query parameter
    router.push(`/get-report?reportType=${plan.code}`);
  };

  return (
    <section id="pricing" className="bg-gradient-secondary">
      <div className="container mx-auto">
        <div className="section-title animate-fadeIn">
          <h2 className="text-gradient">Choose Your Plan</h2>
          <p className="">
            Get the vehicle history information you need with our transparent, one-time pricing. No subscriptions, no hidden fees.
          </p>

          {/* Country Selector */}
          <div className="flex justify-center mt-8 mb-4">
            <select
              value={country}
              onChange={handleCountryChange}
              className="px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="United States">United States (USD)</option>
              <option value="Canada">Canada (CAD)</option>
            </select>
          </div>

        </div>

        <div className="flex flex-col lg:flex-row justify-center items-stretch gap-4 max-w-6xl mx-auto">
            {plans.map((plan, index) => {
              // Define tier-specific styling to match the clean blue/white image
              const getTierStyling = (planName: string, isPopular: boolean) => {
                if (isPopular) {
                  // Silver tier (Most Popular) - Blue accent styling
                  return {
                    cardBorder: 'border-2 border-blue-400',
                    buttonClass: 'bg-blue-500 hover:bg-blue-600 text-white',
                    priceColor: 'text-blue-500',
                    cardBg: 'bg-white'
                  };
                } else {
                  // Basic and Gold tiers - Clean white styling
                  return {
                    cardBorder: 'border border-gray-200',
                    buttonClass: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
                    priceColor: 'text-blue-500',
                    cardBg: 'bg-white'
                  };
                }
              };

              const styling = getTierStyling(plan.name, plan.popular);

              return (
                <div
                  key={plan.id}
                  className={`flex-1 ${styling.cardBg} shadow-sm overflow-hidden transition-all duration-300 hover:shadow-lg ${
                    styling.cardBorder
                  } ${plan.popular ? 'relative' : ''} max-w-sm mx-auto lg:mx-0 min-h-full rounded-lg`}
                  style={{ minHeight: '500px' }}
                >
                  {/* Most Popular Badge */}
                  {plan.popular && (
                    <div className="absolute top-0 right-0 bg-blue-500 text-white px-3 py-1 text-xs font-semibold rounded-tr-lg rounded-bl-lg z-10">
                      Most Popular
                    </div>
                  )}

                  {/* Plan name - No header background, just text */}
                  <div className="py-6 px-6 text-left">
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">{plan.name}</h3>

                    {/* Price section */}
                    <div className="mb-4">
                      <div className="flex items-baseline">
                        <span className={`text-5xl font-bold ${styling.priceColor}`}>
                          ${plan.price.toFixed(2)}
                        </span>
                        <span className="text-gray-500 ml-2 text-sm">per report</span>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed mb-6">{plan.description}</p>
                  </div>

                  {/* Features section */}
                  <div className="px-6 pb-6 flex-1 flex flex-col">
                    <ul className="space-y-3 mb-8 flex-1">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start text-sm">
                          {feature.included ? (
                            <FaCheck className="text-green-500 mr-3 flex-shrink-0 w-4 h-4 mt-0.5" />
                          ) : (
                            <FaTimes className="text-red-400 mr-3 flex-shrink-0 w-4 h-4 mt-0.5" />
                          )}
                          <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>
                            {feature.name}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button */}
                    <button
                      className={`w-full py-3 px-4 font-semibold rounded-md transition-all duration-300 ${styling.buttonClass} hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
                      onClick={() => handlePlanSelection(plan)}
                      aria-label={`Select ${plan.name} plan for $${plan.price}`}
                    >
                      {plan.buttonText}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
      </div>
    </section>
  );
};

export default Pricing;
