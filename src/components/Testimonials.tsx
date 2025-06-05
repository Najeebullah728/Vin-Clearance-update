import { FaStar, FaStarHalfAlt, FaQuoteLeft, FaShieldAlt } from 'react-icons/fa';
import { MdVerified } from 'react-icons/md';
import Image from 'next/image';
import styles from './Testimonials.module.css';

const Testimonials = () => {
  const testimonials = [
    {
      name: 'Jennifer M.',
      title: 'Used Car Buyer',
      rating: 5,
      text: 'The report showed the car had been in a major accident that wasn\'t disclosed. Vin Clearance saved me from making a costly mistake!',
    },
    {
      name: 'Robert K.',
      title: 'Auto Mechanic',
      rating: 5,
      text: 'I recommend Vin Clearance to all my customers. The reports are thorough and help them understand what they\'re buying.',
    },
    {
      name: 'Lisa P.',
      title: 'Fleet Manager',
      rating: 4.5,
      text: 'We use Vin Clearance for all our vehicle purchases. The detailed maintenance records help us make better buying decisions.',
    },
    {
      name: 'Jennifer L.',
      title: 'Family Vehicle Purchase',
      rating: 5,
      text: 'As a first-time car buyer, this service was invaluable. The report helped me negotiate a better price based on the vehicle\'s history.',
    },
  ];

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={`star-${i}`} className="text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStarHalfAlt key="half-star" className="text-yellow-400" />);
    }

    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FaStar key={`empty-star-${i}`} className="text-gray-300" />);
    }

    return stars;
  };

  return (
    <section className={styles.testimonialsSection}>
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center animate-fadeIn mb-12">
          <div className="flex items-center justify-center mb-3">
            <MdVerified className="text-primary mr-2 text-2xl" />
            <span className="text-sm font-semibold uppercase tracking-wider text-primary">Trusted by thousands</span>
          </div>
          <h2 className={`text-3xl md:text-4xl font-bold text-gray-800 ${styles.testimonialsHeading}`}>
            What Our Customers Say
          </h2>
          <p className="text-gray-600 mt-6 max-w-2xl mx-auto text-center text-lg">
            See why thousands of car buyers trust Vin Clearance for accurate, comprehensive vehicle history reports.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Featured Image with attractive borders */}
          <div className="lg:col-span-6 flex justify-center mb-10 lg:mb-0 animate-fadeIn">
            <div className={styles.reviewImageContainer}>
              <div className={styles.reviewImageWrapper}>
                <Image
                  src="/images/image.png"
                  alt="Customer satisfaction with Vin Clearance"
                  width={900}
                  height={506}
                  className={styles.reviewImage}
                  priority
                  style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
                />
                <div className={styles.reviewImageBorder}></div>
              </div>
              <div className="flex items-center justify-center mt-5 text-sm text-gray-600">
                <FaShieldAlt className="text-primary mr-2" />
                <span className="italic">Our customers trust Vin Clearance for reliable vehicle history reports</span>
              </div>
            </div>
          </div>

          {/* Testimonials */}
          <div className="lg:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className={`${styles.testimonialCard} animate-fadeIn`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="flex mb-3">
                  {renderStars(testimonial.rating)}
                </div>
                <div className={styles.quoteContainer}>
                  <FaQuoteLeft className={styles.quoteIcon} />
                  <p className={styles.quoteText}>{testimonial.text}</p>
                </div>
                <div className={styles.authorInfo}>
                  <p className={styles.authorName}>{testimonial.name}</p>
                  <p className={styles.authorTitle}>{testimonial.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
