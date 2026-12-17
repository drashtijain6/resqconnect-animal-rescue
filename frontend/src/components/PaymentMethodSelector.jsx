'use client';

import { useState } from 'react';
import styled from 'styled-components';
import CreditCard from './CreditCard';

const Container = styled.div`
  margin: 1.5rem 0;
`;

const Title = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: #333;
`;

const Methods = styled.div`
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

const MethodButton = styled.button`
  flex: 1;
  min-width: 120px;
  padding: 0.75rem 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: ${({ $active }) => ($active ? '#f0f7ff' : 'white')};
  color: ${({ $active }) => ($active ? '#1a73e8' : '#333')};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  
  &:hover {
    border-color: #1a73e8;
    color: #1a73e8;
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.2);
  }
`;

const PaymentMethodSelector = ({ selectedMethod, onSelect, showCardForm }) => {
  return (
    <Container>
      <Title>Payment Method</Title>
      <Methods>
        <MethodButton 
          type="button" 
          $active={selectedMethod === 'card'}
          onClick={() => onSelect('card')}
        >
          💳 Card
        </MethodButton>
        <MethodButton 
          type="button"
          $active={selectedMethod === 'upi'}
          onClick={() => onSelect('upi')}
        >
          📱 UPI
        </MethodButton>
        <MethodButton 
          type="button"
          $active={selectedMethod === 'netbanking'}
          onClick={() => onSelect('netbanking')}
        >
          🏦 Net Banking
        </MethodButton>
      </Methods>
      
      {selectedMethod === 'card' && (
        <CardButton onClick={showCardForm}>
          <CreditCardIcon />
          <span>Enter Card Details</span>
        </CardButton>
      )}
    </Container>
  );
};

const CardPreviewContainer = styled.div`
  margin-top: 1.5rem;
  max-width: 400px;
  cursor: pointer;
  transition: transform 0.2s;
  
  &:hover {
    transform: translateY(-5px);
  }
`;

const CardButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 1rem;
  margin-top: 1rem;
  background: #f8f9fa;
  border: 2px dashed #dee2e6;
  border-radius: 8px;
  color: #4a90e2;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #e9ecef;
    border-color: #adb5bd;
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.2);
  }
`;

const CreditCardIcon = () => (
  <svg width="24" height="16" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="0.5" y="0.5" width="23" height="15" rx="2.5" stroke="#4a90e2"/>
    <rect x="2" y="4" width="20" height="2" rx="1" fill="#4a90e2"/>
    <rect x="2" y="10" width="5" height="2" rx="1" fill="#4a90e2"/>
    <rect x="9" y="10" width="4" height="2" rx="1" fill="#4a90e2"/>
  </svg>
);

export default PaymentMethodSelector;