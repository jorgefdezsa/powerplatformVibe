import React, { useEffect } from 'react';
import { initialize } from '@pa-client/power-code-sdk';

interface PowerProviderProps {
  children: React.ReactNode;
}

const PowerProvider: React.FC<PowerProviderProps> = ({ children }) => {
  useEffect(() => {
    initialize().catch(console.error);
  }, []);

  return <>{children}</>;
};

export default PowerProvider;
