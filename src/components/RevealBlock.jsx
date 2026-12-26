import React from 'react';
import { useEditorialReveal } from '../hooks/useEditorialReveal.js';

export function RevealBlock({ children, delay = 0, className = '', style = {}, as: Tag = 'div' }) {
  const { ref, isVisible } = useEditorialReveal();
  return (
    <Tag
      ref={ref}
      className={`reveal ${isVisible ? 'is-visible' : ''} ${className}`}
      style={{ ...style, '--reveal-delay': `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
