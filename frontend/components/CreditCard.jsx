'use client';

import React from 'react';
import styled from 'styled-components';

const CardContainer = styled.div`
  width: 350px;
  height: 220px;
  perspective: 1000px;
  margin: 0 auto;
`;

const CardInner = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.6s;
  transform-style: preserve-3d;
  transform: ${props => props.$isFlipped ? 'rotateY(180deg)' : 'rotateY(0)'};
`;

const CardFace = styled.div`
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  border-radius: 15px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(45deg, #1a1a1a, #2c3e50);
  color: white;
`;

const CardFront = styled(CardFace)`
  transform: rotateY(0deg);
`;

const CardBack = styled(CardFace)`
  transform: rotateY(180deg);
  background: linear-gradient(45deg, #2c3e50, #1a1a1a);
`;

const CardLogo = styled.div`
  text-align: right;
  font-size: 24px;
  font-weight: bold;
`;

const CardNumber = styled.div`
  font-size: 22px;
  letter-spacing: 2px;
  margin: 20px 0;
  text-align: center;
`;

const CardHolder = styled.div`
  font-size: 16px;
  text-transform: uppercase;
  margin-bottom: 5px;
`;

const CardExpiry = styled.div`
  font-size: 14px;
`;

const CardCvv = styled.div`
  background: white;
  color: #333;
  padding: 10px;
  text-align: right;
  border-radius: 4px;
  margin-top: 20px;
  font-family: monospace;
`;

const MagneticStrip = styled.div`
  height: 40px;
  background: #000;
  margin: 20px -20px 0 -20px;
`;

const CvvLabel = styled.div`
  position: absolute;
  right: 20px;
  top: 60px;
  color: #fff;
  font-size: 12px;
`;

const CreditCard = ({ cardNumber = '', cardHolder = '', expiryDate = '', cvv = '', isFlipped = false }) => {
  const formatCardNumber = (number) => {
    return number.replace(/\d{4}(?=.)/g, '$& ');
  };

  return (
    <CardContainer>
      <CardInner $isFlipped={isFlipped}>
        <CardFront>
          <CardLogo>VISA</CardLogo>
          <CardNumber>
            {cardNumber ? formatCardNumber(cardNumber) : '•••• •••• •••• ••••'}
          </CardNumber>
          <div>
            <CardHolder>{cardHolder || 'CARD HOLDER'}</CardHolder>
            <CardExpiry>EXPIRES {expiryDate || '••/••'}</CardExpiry>
          </div>
        </CardFront>
        <CardBack>
          <MagneticStrip />
          <CvvLabel>CVV</CvvLabel>
          <CardCvv>{cvv || '•••'}</CardCvv>
        </CardBack>
      </CardInner>
    </CardContainer>
  );
};

export default CreditCard;