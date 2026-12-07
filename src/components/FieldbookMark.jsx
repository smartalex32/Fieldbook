import React from 'react';
import { BookOpen } from 'lucide-react';

export default function FieldbookMark({ className = '' }) {
  return (
    <span className={className ? `brand-mark ${className}` : 'brand-mark'} aria-hidden="true">
      <BookOpen />
    </span>
  );
}
