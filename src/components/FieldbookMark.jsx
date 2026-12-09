import React from 'react';
import mark from '../assets/fieldbook.svg';

export default function FieldbookMark({ className = '' }) {
  return (
    <img className={className ? `brand-mark ${className}` : 'brand-mark'} src={mark} alt="" />
  );
}
