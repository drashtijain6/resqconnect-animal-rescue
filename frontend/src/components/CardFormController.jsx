'use client';

import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import CreditCard from './CreditCard';

const FormContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  font-family: 'Source Code Pro', monospace;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  color: #333;
  font-weight: 500;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  transition: border-color 0.3s ease;
  font-family: 'Source Code Pro', monospace;
  
  &:focus {
    outline: none;
    border-color: #4a90e2;
    box-shadow: 0 0 0 2px rgba(74, 144, 226, 0.2);
  }
  
  &::placeholder {
    color: #999;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const Button = styled.button`
  background: #4a90e2;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.3s ease;
  width: 100%;
  margin-top: 1rem;
  
  &:hover {
    background: #357abd;
  }
  
  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.p`
  color: #e74c3c;
  font-size: 0.85rem;
  margin-top: 0.5rem;
`;

const CardFormController = ({ onSubmit, initialValues = {} }) => {
  const [formData, setFormData] = useState({
    cardNumber: initialValues.cardNumber || '',
    cardHolder: initialValues.cardHolder || '',
    expiryDate: initialValues.expiryDate || '',
    cvv: initialValues.cvv || '',
  });
  
  const [isFlipped, setIsFlipped] = useState(false);
  const [errors, setErrors] = useState({});
  const cvvInputRef = useRef(null);
  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Format card number with spaces after every 4 digits
    if (name === 'cardNumber') {
      const formattedValue = value
        .replace(/\D/g, '')
        .replace(/(\d{4})(?=\d)/g, '$1 ')
        .trim();
      
      setFormData(prev => ({
        ...prev,
        [name]: formattedValue
      }));
      return;
    }
    
    // Format expiry date with slash
    if (name === 'expiryDate') {
      const formattedValue = value
        .replace(/\D/g, '')
        .replace(/\//g, '')
        .replace(/(\d{2})(\d{0,2})/, '$1/$2')
        .substring(0, 5);
      
      setFormData(prev => ({
        ...prev,
        [name]: formattedValue
      }));
      return;
    }
    
    // Only allow numbers for CVV
    if (name === 'cvv') {
      const formattedValue = value.replace(/\D/g, '').substring(0, 4);
      setFormData(prev => ({
        ...prev,
        [name]: formattedValue
      }));
      return;
    }
    
    // For card holder name
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form
    const validationErrors = validateForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    // Submit the form if validation passes
    if (onSubmit) {
      onSubmit({
        ...formData,
        // Remove any non-numeric characters from card number and expiry date
        cardNumber: formData.cardNumber.replace(/\s+/g, ''),
        expiryDate: formData.expiryDate.replace(/\D/g, '')
      });
    }
  };
  
  // Validate form fields
  const validateForm = () => {
    const newErrors = {};
    
    // Card number validation (13-19 digits)
    const cardNumber = formData.cardNumber.replace(/\s+/g, '');
    if (!cardNumber) {
      newErrors.cardNumber = 'Card number is required';
    } else if (!/^\d{13,19}$/.test(cardNumber)) {
      newErrors.cardNumber = 'Invalid card number';
    }
    
    // Card holder validation
    if (!formData.cardHolder.trim()) {
      newErrors.cardHolder = 'Card holder name is required';
    } else if (formData.cardHolder.length < 3) {
      newErrors.cardHolder = 'Name is too short';
    }
    
    // Expiry date validation (MM/YY format, not expired)
    const expiry = formData.expiryDate.split('/');
    if (!formData.expiryDate) {
      newErrors.expiryDate = 'Expiry date is required';
    } else if (!/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
      newErrors.expiryDate = 'Invalid format (MM/YY)';
    } else {
      const month = parseInt(expiry[0], 10);
      const year = 2000 + parseInt(expiry[1], 10);
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      
      if (month < 1 || month > 12) {
        newErrors.expiryDate = 'Invalid month';
      } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
        newErrors.expiryDate = 'Card has expired';
      }
    }
    
    // CVV validation (3-4 digits)
    if (!formData.cvv) {
      newErrors.cvv = 'CVV is required';
    } else if (!/^\d{3,4}$/.test(formData.cvv)) {
      newErrors.cvv = 'Invalid CVV';
    }
    
    return newErrors;
  };
  
  // Handle CVV focus/blur for card flip
  const handleCvvFocus = () => {
    setIsFlipped(true);
  };
  
  const handleCvvBlur = () => {
    setIsFlipped(false);
  };
  
  // Auto-advance expiry date input
  useEffect(() => {
    if (formData.expiryDate.length === 2 && !formData.expiryDate.includes('/')) {
      setFormData(prev => ({
        ...prev,
        expiryDate: formData.expiryDate + '/'
      }));
    }
  }, [formData.expiryDate]);
  
  return (
    <FormContainer>
      <div style={{ marginBottom: '2rem' }}>
        <CreditCard
          cardNumber={formData.cardNumber}
          cardHolder={formData.cardHolder}
          expiryDate={formData.expiryDate}
          cvv={formData.cvv}
          isFlipped={isFlipped}
        />
      </div>
      
      <form onSubmit={handleSubmit}>
        <FormGroup>
          <Label htmlFor="cardNumber">Card Number</Label>
          <Input
            type="text"
            id="cardNumber"
            name="cardNumber"
            value={formData.cardNumber}
            onChange={handleChange}
            placeholder="1234 5678 9012 3456"
            maxLength="19"
          />
          {errors.cardNumber && <ErrorMessage>{errors.cardNumber}</ErrorMessage>}
        </FormGroup>
        
        <FormGroup>
          <Label htmlFor="cardHolder">Card Holder Name</Label>
          <Input
            type="text"
            id="cardHolder"
            name="cardHolder"
            value={formData.cardHolder}
            onChange={handleChange}
            placeholder="JOHN DOE"
          />
          {errors.cardHolder && <ErrorMessage>{errors.cardHolder}</ErrorMessage>}
        </FormGroup>
        
        <Grid>
          <FormGroup>
            <Label htmlFor="expiryDate">Expiry Date</Label>
            <Input
              type="text"
              id="expiryDate"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleChange}
              placeholder="MM/YY"
              maxLength="5"
            />
            {errors.expiryDate && <ErrorMessage>{errors.expiryDate}</ErrorMessage>}
          </FormGroup>
          
          <FormGroup>
            <Label htmlFor="cvv">CVV</Label>
            <Input
              type="text"
              id="cvv"
              name="cvv"
              value={formData.cvv}
              onChange={handleChange}
              onFocus={handleCvvFocus}
              onBlur={handleCvvBlur}
              placeholder="123"
              maxLength="4"
              ref={cvvInputRef}
            />
            {errors.cvv && <ErrorMessage>{errors.cvv}</ErrorMessage>}
          </FormGroup>
        </Grid>
        
        <Button type="submit">Submit Payment</Button>
      </form>
    </FormContainer>
  );
};

export default CardFormController;