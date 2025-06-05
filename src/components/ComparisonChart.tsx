import { FaCheck, FaTimes } from 'react-icons/fa';


const ComparisonChart = () => {
  const features = [
    {
      name: 'Accident Records',
      vinClearance: true,
      carfax: true,
      autoCheck: true,
      vehicleHistory: true,
    },
    {
      name: 'Title Information',
      vinClearance: true,
      carfax: true,
      autoCheck: true,
      vehicleHistory: true,
    },
    {
      name: 'Odometer Reading',
      vinClearance: true,
      carfax: true,
      autoCheck: true,
      vehicleHistory: true,
    },
    {
      name: 'Auction Photos',
      vinClearance: true,
      carfax: false,
      autoCheck: true,
      vehicleHistory: false,
    },
    {
      name: 'Instant Report Delivery',
      vinClearance: true,
      carfax: true,
      autoCheck: true,
      vehicleHistory: false,
    },
    {
      name: 'Market Value Analysis',
      vinClearance: true,
      carfax: true,
      autoCheck: false,
      vehicleHistory: false,
    },
    {
      name: 'Mobile-Friendly Reports',
      vinClearance: true,
      carfax: true,
      autoCheck: true,
      vehicleHistory: false,
    },
  ];

  return (
    <section className="bg-white">
      <div className="container mx-auto">
        <div className="section-title animate-fadeIn">
          <h2 className="text-gradient">
            How We Compare
          </h2>
          <p className="">
            See why Vin Clearance offers the best value for comprehensive vehicle history reports.
          </p>
        </div>

        <div className="overflow-x-auto animate-slideInLeft">
          <table className="min-w-full bg-white rounded-lg shadow-custom">
            <thead>
              <tr>
                <th className="py-4 px-6 bg-gray-50 text-left text-gray-700 font-semibold border-b">
                  Features
                </th>
                <th className="py-4 px-6 bg-primary-50 text-center text-primary-700 font-semibold border-b">
                  Vin Clearance
                </th>
                <th className="py-4 px-6 bg-gray-50 text-center text-gray-700 font-semibold border-b">
                  Carfax
                </th>
                <th className="py-4 px-6 bg-gray-50 text-center text-gray-700 font-semibold border-b">
                  AutoCheck
                </th>
                <th className="py-4 px-6 bg-gray-50 text-center text-gray-700 font-semibold border-b">
                  Vehicle History
                </th>
              </tr>
            </thead>
            <tbody>
              {features.map((feature, index) => (
                <tr
                  key={index}
                  className={index % 2 === 0
                    ? 'bg-gray-50 hover:bg-gray-100 transition-colors'
                    : 'bg-white hover:bg-gray-50 transition-colors'
                  }
                >
                  <td className="py-3 px-6 text-gray-700 border-b font-medium">{feature.name}</td>
                  <td className="py-3 px-6 text-center border-b bg-primary-50/30">
                    {feature.vinClearance ? (
                      <FaCheck className="text-green-500 mx-auto animate-pulse-slow" />
                    ) : (
                      <FaTimes className="text-red-500 mx-auto" />
                    )}
                  </td>
                  <td className="py-3 px-6 text-center border-b">
                    {feature.carfax ? (
                      <FaCheck className="text-green-500 mx-auto" />
                    ) : (
                      <FaTimes className="text-red-500 mx-auto" />
                    )}
                  </td>
                  <td className="py-3 px-6 text-center border-b">
                    {feature.autoCheck ? (
                      <FaCheck className="text-green-500 mx-auto" />
                    ) : (
                      <FaTimes className="text-red-500 mx-auto" />
                    )}
                  </td>
                  <td className="py-3 px-6 text-center border-b">
                    {feature.vehicleHistory ? (
                      <FaCheck className="text-green-500 mx-auto" />
                    ) : (
                      <FaTimes className="text-red-500 mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default ComparisonChart;
