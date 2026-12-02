import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="40"
        height="40"
        rx="12"
        className="fill-teal-700 dark:fill-teal-500"
      />
      <path
        d="M20 9.5C22.4 13.8 24.1 17.6 24.1 21.3C24.1 24.9 22.3 27.6 20 29.5C17.7 27.6 15.9 24.9 15.9 21.3C15.9 17.6 17.6 13.8 20 9.5Z"
        className="fill-white/95 dark:fill-slate-950/95"
      />
      <path
        d="M14.7 27.9C11.3 26.8 9.2 23.6 9.5 19.8C12.7 20.5 14.9 22.7 15.9 25.9"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-white/90 dark:text-slate-950/90"
      />
      <path
        d="M25.3 27.9C28.7 26.8 30.8 23.6 30.5 19.8C27.3 20.5 25.1 22.7 24.1 25.9"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-white/90 dark:text-slate-950/90"
      />
      <circle
        cx="20"
        cy="31.5"
        r="1.4"
        className="fill-teal-200 dark:fill-slate-900"
      />
    </svg>
  );
};
