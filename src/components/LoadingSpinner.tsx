'use client';

import React from 'react';
import styles from './LoadingSpinner.module.css';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white';
  text?: string;
  ariaLive?: 'polite' | 'assertive' | 'off';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'primary',
  text = 'Loading...',
  ariaLive = 'polite'
}) => {
  const sizeClasses = {
    sm: styles.spinnerSm,
    md: styles.spinnerMd,
    lg: styles.spinnerLg,
  };

  const colorClasses = {
    primary: styles.spinnerPrimary,
    secondary: styles.spinnerSecondary,
    white: styles.spinnerWhite,
  };

  return (
    <div
      className={styles.spinnerContainer}
      role="status"
      aria-live={ariaLive}
    >
      <div
        className={`${styles.spinner} ${sizeClasses[size]} ${colorClasses[color]}`}
        aria-hidden="true"
      ></div>
      {text && <span className={styles.srOnly}>{text}</span>}
    </div>
  );
};

export default LoadingSpinner;
