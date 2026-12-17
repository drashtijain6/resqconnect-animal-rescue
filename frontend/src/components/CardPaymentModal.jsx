'use client';

import { useState, useRef, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import CreditCard from './CreditCard';

// Format card number with spaces
const formatCardNumber = (number = '') => {
  return number.replace(/\D/g, '')
    .replace(/(\d{4})(?=\d)/g, '$1 ')
    .trim();
};

// Format expiry date
const formatExpiry = (expiry = '') => {
  return expiry
    .replace(/\D/g, '')
    .replace(/^(\d{2})/, '$1')
    .replace(/^(\d{2})(\d{2})/, '$1/$2')
    .substring(0, 5);
};

// Format name
const formatName = (name = '') => {
  return name.replace(/[^a-zA-Z\s]/g, '').toUpperCase();
};

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideIn = keyframes`
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: ${fadeIn} 0.3s ease-out;
  padding: 1rem;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  overflow-y: auto;
  animation: ${slideIn} 0.3s ease-out;
  position: relative;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
  z-index: 10;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #f5f5f5;
  }
`;

const ModalBody = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  padding: 2.5rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
    padding: 1.5rem;
  }
`;

const CardPreview = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  perspective: 1000px;
  transform-style: preserve-3d;
`;

const FormContainer = styled.div`
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  margin-bottom: 0;
  position: relative;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  color: #444;
  font-weight: 500;
  transition: all 0.2s ease;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  transition: all 0.2s ease;
  background: #fff;
  color: #333;
  font-family: 'Source Code Pro', monospace;
  
  &:focus {
    outline: none;
    border-color: #4a90e2;
    box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.2);
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const ErrorMessage = styled.span`
  color: #e53e3e;
  font-size: 0.75rem;
  margin-top: 0.25rem;
  display: block;
`;

const Button = styled.button`
  background: #4a90e2;
  color: white;
  border: none;
  padding: 0.875rem 1.5rem;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
  margin-top: 1rem;
  
  &:hover {
    background: #3a7bc8;
  }
  
  &:active {
    transform: translateY(1px);
  }
  
  &:disabled {
    background: #ccc;
    cursor: not-allowed;
    transform: none;
  }
`;

const CancelButton = styled(Button)`
  background: #f5f5f5;
  color: #666;
  
  &:hover {
    background: #e5e5e5;
  }
`;



const CardPaymentModal = ({ 
  isOpen, 
  onClose, 
  onPaymentSubmit,
  amount,
  isProcessing 
}) => {
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: ''
  });
  const [isFlipped, setIsFlipped] = useState(false);
  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');

    if (v.length >= 3) {
      return `${v.slice(0, 2)}/${v.slice(2, 4)}`;
    }

    return v;
  };

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    handleInputChange({
      target: {
        name: 'cardNumber',
        value: formatted
      }
    });
  };

  const handleExpiryChange = (e) => {
    const formatted = formatExpiry(e.target.value);
    handleInputChange({
      target: {
        name: 'expiry',
        value: formatted
      }
    });
  };

  const handleCvvFocus = () => setIsFlipped(true);
  const handleCvvBlur = () => setIsFlipped(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.cardNumber.replace(/\s/g, '').match(/^\d{16}$/)) {
      newErrors.cardNumber = 'Please enter a valid 16-digit card number';
    }

    if (!formData.cardName.trim()) {
      newErrors.cardName = 'Cardholder name is required';
    }

    if (!formData.expiry.match(/^(0[1-9]|1[0-2])\/([0-9]{2})$/)) {
      newErrors.expiry = 'Please enter a valid expiry date (MM/YY)';
    }

    if (!formData.cvv.match(/^\d{3,4}$/)) {
      newErrors.cvv = formData.cvv.length === 0 ? 'CVV is required' : 'Invalid CVV';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      onPaymentSubmit({
        cardNumber: formData.cardNumber.replace(/\s/g, ''),
        cardName: formData.cardName.trim(),
        expiry: formData.expiry,
        cvv: formData.cvv
      });
    }
  };

  const formRef = useRef(null);
  const cvvRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setFormData({
        cardNumber: '',
        cardName: '',
        expiry: '',
        cvv: ''
      });
      setErrors({});
      setIsFlipped(false);

      // Focus first input
      setTimeout(() => {
        const firstInput = formRef.current?.querySelector('input');
        firstInput?.focus();
      }, 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('mousedown', (event) => {
        if (formRef.current && !formRef.current.contains(event.target)) {
          onClose();
        }
      });

      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('mousedown', (event) => {
          if (formRef.current && !formRef.current.contains(event.target)) {
            onClose();
          }
        });
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <Overlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <CloseButton onClick={onClose}>&times;</CloseButton>
        <ModalBody>
          <h2>Pay with Card</h2>
          <p className="amount">Amount: ${amount.toFixed(2)}</p>

          <CardPreview>
            <CreditCard 
              cardNumber={formData.cardNumber}
              cardHolder={formData.cardName}
              expiryDate={formData.expiry}
              cvv={formData.cvv}
              isFlipped={isFlipped}
            />
          </CardPreview>

        <FormContainer ref={formRef}>
          <h2 style={{ margin: '0 0 1.5rem', color: '#1a1a1a' }}>Enter Card Details</h2>
          <form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>Card Number</Label>
              <Input 
                type="text" 
                name="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={formData.cardNumber}
                onChange={handleCardNumberChange}
                maxLength="19"
                className={errors.cardNumber ? 'error' : ''}
              />
              {errors.cardNumber && <ErrorMessage>{errors.cardNumber}</ErrorMessage>}
            </FormGroup>

            <FormGroup>
              <Label>Cardholder Name</Label>
              <Input 
                type="text" 
                name="cardName"
                placeholder="John Doe"
                value={formData.cardName}
                onChange={handleInputChange}
                className={errors.cardName ? 'error' : ''}
              />
              {errors.cardName && <ErrorMessage>{errors.cardName}</ErrorMessage>}
            </FormGroup>

            <Grid>
              <FormGroup>
                <Label>Expiry Date (MM/YY)</Label>
                <Input 
                  type="text" 
                  name="expiry"
                  placeholder="MM/YY"
                  value={formData.expiry}
                  onChange={handleExpiryChange}
                  onFocus={(e) => e.target.placeholder = ''}
                  onBlur={(e) => e.target.placeholder = 'MM/YY'}
                  maxLength="5"
                  className={errors.expiry ? 'error' : ''}
                />
                {errors.expiry && <ErrorMessage>{errors.expiry}</ErrorMessage>}
              </FormGroup>

              <FormGroup>
                <Label>CVV</Label>
                <Input 
                  type="password" 
                  name="cvv"
                  placeholder="•••"
                  value={formData.cvv}
                  onChange={handleInputChange}
                  onFocus={handleCvvFocus}
                  onBlur={handleCvvBlur}
                  maxLength="4"
                  className={errors.cvv ? 'error' : ''}
                />
                {errors.cvv && <ErrorMessage>{errors.cvv}</ErrorMessage>}
              </FormGroup>
            </Grid>

            <Button 
              type="submit"
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : `Pay $${amount.toFixed(2)}`}
            </Button>

            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              marginTop: '1.5rem',
              color: '#666',
              fontSize: '0.875rem'
            }}>
              <span style={{ marginRight: '0.5rem' }}>🔒</span>
              <span>Your payment is secure and encrypted</span>
            </div>

            <p style={{ 
              fontSize: '0.75rem', 
              color: '#666', 
              marginTop: '1rem',
              textAlign: 'center',
              lineHeight: 1.5
            }}>
              Your payment is securely processed and encrypted.
              We do not store your card details.
            </p>
          </form>
          </FormContainer>
        </ModalBody>
      </ModalContent>
    </Overlay>
  );
};

export default CardPaymentModal;