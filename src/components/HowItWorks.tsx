import { FaKeyboard, FaListAlt, FaCreditCard, FaFileAlt } from 'react-icons/fa';

const HowItWorks = () => {
  const steps = [
    {
      icon: <FaKeyboard size={32} className="text-primary-500" />,
      title: 'Enter VIN Number',
      description: 'Type in the 17-character VIN found on your vehicle',
    },
    {
      icon: <FaListAlt size={32} className="text-primary-500" />,
      title: 'Select Report Type',
      description: 'Choose Basic or Premium based on your information needs',
    },
    {
      icon: <FaCreditCard size={32} className="text-primary-500" />,
      title: 'Secure Payment',
      description: 'Complete your purchase with our encrypted payment system',
    },
    {
      icon: <FaFileAlt size={32} className="text-primary-500" />,
      title: 'Download Report',
      description: 'Instantly access and download your detailed vehicle history',
    },
  ];

  return (
    <section className="bg-white">
      <div className="container mx-auto">
        <div className="section-title animate-fadeIn">
          <h2 className="text-gradient">How It Works</h2>
          <p className="">
            Get your comprehensive vehicle history report in minutes with our straightforward process.
          </p>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`flex flex-col items-center text-center mb-8 md:mb-0 w-full md:w-1/4 px-4 hover-lift animate-fadeIn-delay-${index * 300}`}
            >
              <div className="relative">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4 shadow-md animate-pulse-slow">
                  <div className="text-primary-500">
                    {step.icon}
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gray-200 -z-10 transform -translate-y-1/2">
                    <div className="absolute top-0 left-0 w-1/2 h-full bg-primary-500"></div>
                  </div>
                )}
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {index + 1}
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
