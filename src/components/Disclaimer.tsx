
import Image from 'next/image';
import styles from './Disclaimer.module.css';

const Disclaimer = () => {
  return (
    <section className={`py-8 bg-white border-t border-gray-100 animate-fadeIn ${styles.disclaimerSection}`}>
      <div className="container mx-auto px-4">
        <div className={styles.disclaimerContainer}>
          <div className={styles.disclaimerContent}>
            <h3 className={`text-lg font-semibold text-gray-700 mb-3 ${styles.disclaimerTitle}`}>
              Important Information About Our Vehicle History Reports
            </h3>
            <p className={`text-xs text-gray-500 leading-relaxed ${styles.disclaimerText}`}>
              Vin Clearance vehicle history reports are based on information supplied to Vin Clearance by external sources
              believed to be reliable, but no responsibility is assumed by Vin Clearance or its agents for errors,
              inaccuracies or omissions. The reports are provided strictly on an as-is where-is basis, and Vin Clearance
              expressly disclaims all warranties, express or implied, including any warranties of merchantability or
              fitness for a particular purpose regarding this report. Vin Clearance shall not be liable for any delay
              or failure to provide an accurate report if and to the extent which such delay or failure is caused by
              events beyond the reasonable control of Vin Clearance, including, without limitation, acts of God,
              public enemies, war, strikes, fires, floods, earthquakes, or restraint of government.
            </p>
          </div>

          {/* Car Image with attractive borders */}
          <div className={styles.disclaimerImageContainer}>
            <div className={styles.disclaimerImageWrapper}>
              <Image
                src="/images/dis-image.png"
                alt="Premium vehicle for history report verification"
                width={900}
                height={514}
                className={styles.disclaimerImage}
                priority
                style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
              />
              <div className={styles.disclaimerImageBorder}></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Disclaimer;
