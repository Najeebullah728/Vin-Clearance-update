import { FaBolt, FaClipboardCheck, FaTag, FaShieldAlt } from 'react-icons/fa';

const Features = () => {
  const features = [
    {
      icon: <FaBolt size={32} className="text-primary-500" />,
      title: 'Instant Report Delivery',
      description: 'Receive your complete vehicle history report immediately after purchase. No waiting, no delays.',
    },
    {
      icon: <FaClipboardCheck size={32} className="text-primary-500" />,
      title: 'NMVTIS Certified Data',
      description: 'Access official government and insurance records through our authorized NMVTIS provider status.',
    },
    {
      icon: <FaTag size={32} className="text-primary-500" />,
      title: 'Honest Pricing',
      description: 'Straightforward, one-time pricing with no hidden fees, subscriptions, or surprise charges.',
    },
    {
      icon: <FaShieldAlt size={32} className="text-primary-500" />,
      title: 'Trusted by Professionals',
      description: 'Used by dealerships, mechanics, and car buyers nationwide for reliable vehicle history information.',
    },
  ];

  return (
    <section className="bg-gray-50">
      <div className="container mx-auto">
        <div className="section-title animate-fadeIn">
          <h2 className="text-gradient">Why Choose Vin Clearance</h2>
          <p className="">
            Trusted by thousands of car buyers, sellers, and automotive professionals for accurate, reliable vehicle history reports.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`feature-card hover-glow animate-fadeIn-delay-${index * 300}`}
            >
              <div className="mb-4 text-primary-500 animate-pulse-slow">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
