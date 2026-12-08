import React from 'react';

const footerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '8px',
  borderTop: '1px solid #ddd',
  padding: '12px 16px',
};

interface IModalFooterProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export default function ModalFooter({ children, style }: IModalFooterProps) {
  return <div style={{ ...footerStyle, ...style }}>{children}</div>;
}
