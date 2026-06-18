import React from 'react';

export default function Fishes() {
  const fishes = [
    {
      id: 1,
      className: 'fish-swim-ltr',
      color: 'text-cyan-400/20',
      size: 'w-16 h-6',
      style: { top: '22%', animationDelay: '0s' },
    },
    {
      id: 2,
      className: 'fish-swim-rtl',
      color: 'text-emerald-400/15',
      size: 'w-20 h-8',
      style: { top: '52%', animationDelay: '6s' },
    },
    {
      id: 3,
      className: 'fish-swim-ltr',
      color: 'text-sky-300/18',
      size: 'w-12 h-5',
      style: { top: '78%', animationDelay: '14s' },
    },
    {
      id: 4,
      className: 'fish-swim-rtl',
      color: 'text-cyan-500/12',
      size: 'w-24 h-9',
      style: { top: '12%', animationDelay: '3s' },
    },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {fishes.map((fish) => (
        <div
          key={fish.id}
          className={`absolute ${fish.className}`}
          style={fish.style}
        >
          <svg
            viewBox="0 0 52 20"
            className={`${fish.size} ${fish.color} transition-all duration-300`}
            fill="currentColor"
          >
            {/* Minimalist Fish Path */}
            <path d="M2 10 C 12 2, 32 2, 42 10 L 50 2 C 48 7, 48 13, 50 18 L 42 10 C 32 18, 12 18, 2 10 Z" />
            {/* Tiny stylized eye */}
            <circle cx="8" cy="9" r="1.2" fill="rgba(3, 7, 18, 0.4)" />
          </svg>
        </div>
      ))}
    </div>
  );
}
