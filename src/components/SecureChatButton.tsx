'use client';

import React, { useState } from 'react';
import { FaComments, FaLock, FaHeadset } from 'react-icons/fa';
import styles from './SecureChatButton.module.css';

interface SecureChatButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'floating';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

const SecureChatButton: React.FC<SecureChatButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  onClick
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      // Default action - could open a chat widget or redirect to support
      console.log('Opening secure chat...');
      // Example: window.open('/support/chat', '_blank');
    }
  };

  const baseClasses = `${styles.secureChatButton} ${styles[variant]} ${styles[size]}`;
  const combinedClasses = `${baseClasses} ${className}`.trim();

  return (
    <button
      className={combinedClasses}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label="Start secure chat with customer support"
      type="button"
    >
      <div className={styles.iconContainer}>
        <FaLock className={styles.securityIcon} aria-hidden="true" />
        <FaComments className={styles.chatIcon} aria-hidden="true" />
      </div>
      <span className={styles.buttonText}>
        {variant === 'floating' ? (
          <FaHeadset aria-hidden="true" />
        ) : (
          'Secure Chat'
        )}
      </span>
      {isHovered && variant !== 'floating' && (
        <div className={styles.tooltip}>
          <FaLock className={styles.tooltipIcon} aria-hidden="true" />
          <span>End-to-end encrypted chat</span>
        </div>
      )}
    </button>
  );
};

export default SecureChatButton;
