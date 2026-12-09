import React from 'react';

export default function FieldbookMark({ className = '' }) {
  return (
    <span className={className ? `brand-mark ${className}` : 'brand-mark'} aria-hidden="true" />
  );
}
