
import React from 'react';
import { cn } from '@/lib/utils';

const Logo = ({ className }) => {
  return (
    <img 
      src='https://horizons-cdn.hostinger.com/0299dcf0-a521-4871-8212-bf5341c8fd6a/ba2c2ad760fc1ee87e83f1b52b4e172e.png' 
      alt='Logo Jardim dos Antúrios'
      className={cn('object-contain', className)} 
    />
  );
};

export default Logo;