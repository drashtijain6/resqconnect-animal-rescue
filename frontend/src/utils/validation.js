/**
 * Validation utilities for forms
 */

// Email validation
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password strength checker
export const checkPasswordStrength = (password) => {
  let strength = 0;
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  Object.values(checks).forEach((check) => {
    if (check) strength++;
  });

  if (strength <= 2) return { level: 'weak', score: strength, checks };
  if (strength <= 4) return { level: 'medium', score: strength, checks };
  return { level: 'strong', score: strength, checks };
};

// Phone validation (basic)
export const validatePhone = (phone) => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ''));
};

// Name validation (letters and spaces only)
export const validateName = (name) => {
  const nameRegex = /^[a-zA-Z\s]{2,100}$/;
  return nameRegex.test(name.trim());
};

