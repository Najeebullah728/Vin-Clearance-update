import { FaCheckCircle, FaUsers, FaHeadset } from 'react-icons/fa';

const TrustIndicators = () => {
  const indicators = [
    {
      icon: <FaCheckCircle className="text-primary-500" size={28} />,
      text: 'NMVTIS Authorized Provider',
    },
    {
      icon: <FaUsers className="text-primary-500" size={28} />,
      text: '50,000+ Satisfied Customers',
    },
    {
      icon: <FaHeadset className="text-primary-500" size={28} />,
      text: 'Expert Customer Support',
    },
  ];

  return (
    <section className="py-8 bg-white border-b border-gray-100 animate-fadeIn">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-center items-center space-y-6 md:space-y-0 md:space-x-16">
          {indicators.map((indicator, index) => (
            <div key={index} className="flex items-center hover-lift">
              <div className="mr-3 text-primary-500">{indicator.icon}</div>
              <span className="text-gray-700 font-medium">{indicator.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustIndicators;
