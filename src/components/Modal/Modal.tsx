import React from 'react';

const modalStyle: React.CSSProperties = {
  background: '#fff',
  borderRadius: '10px',
  border: '1px solid #ccc',
};

interface IModalProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export default function Modal({ children, style, className }: IModalProps) {
  return (
    <div role="dialog" aria-modal="true" className={className} style={{ ...modalStyle, ...style }}>
      {children}
    </div>
  );
}
