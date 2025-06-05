'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import { FaPaperPlane, FaCheck, FaExclamationTriangle } from 'react-icons/fa';
import styles from './ContactForm.module.css';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const ContactForm = () => {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'firstName':
        return value.trim() === '' ? 'First name is required' : '';
      case 'lastName':
        return value.trim() === '' ? 'Last name is required' : '';
      case 'email':
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? 'Please enter a valid email address'
          : '';
      case 'phone':
        return value.trim() !== '' && !/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(value)
          ? 'Please enter a valid phone number'
          : '';
      case 'message':
        return value.trim() === '' ? 'Message is required' : '';
      default:
        return '';
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    Object.entries(formData).forEach(([key, value]) => {
      const error = validateField(key, value as string);
      if (error) {
        newErrors[key as keyof FormErrors] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user types
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    // Mark field as touched
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    // Validate on blur
    const error = validateField(name, value);
    if (error) {
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {} as Record<string, boolean>);

    setTouched(allTouched);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Success handling
      setSubmitStatus('success');
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        message: ''
      });
      setTouched({});
    } catch (error) {
      // Error handling
      setSubmitStatus('error');
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.formContainer}>
      {submitStatus === 'success' ? (
        <div className={styles.successMessage} role="alert">
          <FaCheck className={styles.successIcon} aria-hidden="true" />
          <h3>Thank You!</h3>
          <p>Your message has been sent successfully. We'll get back to you as soon as possible.</p>
          <button
            onClick={() => setSubmitStatus('idle')}
            className={styles.submitButton}
            aria-label="Send another message"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.contactForm} noValidate>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="firstName" className={`${styles.formLabel} ${errors.firstName && touched.firstName ? styles.errorLabel : ''}`}>
                First Name <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${styles.inputField} ${errors.firstName && touched.firstName ? styles.invalidInput : ''}`}
                placeholder="First Name"
                aria-required="true"
                aria-invalid={!!errors.firstName && touched.firstName}
                aria-describedby={errors.firstName && touched.firstName ? "firstName-error" : undefined}
              />
              {errors.firstName && touched.firstName && (
                <div className={styles.formFeedbackInvalid} id="firstName-error">{errors.firstName}</div>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="lastName" className={`${styles.formLabel} ${errors.lastName && touched.lastName ? styles.errorLabel : ''}`}>
                Last Name <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${styles.inputField} ${errors.lastName && touched.lastName ? styles.invalidInput : ''}`}
                placeholder="Last Name"
                aria-required="true"
                aria-invalid={!!errors.lastName && touched.lastName}
                aria-describedby={errors.lastName && touched.lastName ? "lastName-error" : undefined}
              />
              {errors.lastName && touched.lastName && (
                <div className={styles.formFeedbackInvalid} id="lastName-error">{errors.lastName}</div>
              )}
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email" className={`${styles.formLabel} ${errors.email && touched.email ? styles.errorLabel : ''}`}>
              Email <span className={styles.required}>*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${styles.inputField} ${errors.email && touched.email ? styles.invalidInput : ''}`}
              placeholder="Email Address"
              aria-required="true"
              aria-invalid={!!errors.email && touched.email}
              aria-describedby={errors.email && touched.email ? "email-error" : undefined}
            />
            {errors.email && touched.email && (
              <div className={styles.formFeedbackInvalid} id="email-error">{errors.email}</div>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="phone" className={`${styles.formLabel} ${errors.phone && touched.phone ? styles.errorLabel : ''}`}>
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${styles.inputField} ${errors.phone && touched.phone ? styles.invalidInput : ''}`}
              placeholder="Phone Number (optional)"
              aria-invalid={!!errors.phone && touched.phone}
              aria-describedby={errors.phone && touched.phone ? "phone-error" : undefined}
            />
            {errors.phone && touched.phone && (
              <div className={styles.formFeedbackInvalid} id="phone-error">{errors.phone}</div>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="message" className={`${styles.formLabel} ${errors.message && touched.message ? styles.errorLabel : ''}`}>
              Your Message <span className={styles.required}>*</span>
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`${styles.inputField} ${styles.textarea} ${errors.message && touched.message ? styles.invalidInput : ''}`}
              placeholder="Your Message"
              rows={6}
              aria-required="true"
              aria-invalid={!!errors.message && touched.message}
              aria-describedby={errors.message && touched.message ? "message-error" : undefined}
            ></textarea>
            {errors.message && touched.message && (
              <div className={styles.formFeedbackInvalid} id="message-error">{errors.message}</div>
            )}
          </div>

          <div className={styles.formActions}>
            <button
              type="submit"
              className={`btn btn-primary ${styles.submitButton}`}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  <span className="ml-2">Sending...</span>
                </>
              ) : (
                <>
                  <FaPaperPlane className="mr-2" aria-hidden="true" />
                  Send Message
                </>
              )}
            </button>
          </div>

          {submitStatus === 'error' && (
            <div className={styles.errorMessage} role="alert">
              <FaExclamationTriangle className={styles.errorIcon} aria-hidden="true" />
              <p>There was an error sending your message. Please try again later.</p>
            </div>
          )}
        </form>
      )}
    </div>
  );
};

export default ContactForm;
