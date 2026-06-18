import React, { useMemo } from 'react';

export default function Bubbles() {
  const bubbleList = useMemo(() => {
    // Generate 18 unique bubbles with randomized sizes, positions, and speeds
    return Array.from({ length: 18 }).map((_, i) => {
      const size = Math.random() * 30 + 8; // Size between 8px and 38px
      const left = Math.random() * 100; // Horizontal start position
      const duration = Math.random() * 12 + 12; // Speed: 12s to 24s
      const delay = Math.random() * 12; // Start delay
      const opacity = Math.random() * 0.25 + 0.1; // Subtle opacity
      
      return {
        id: i,
        style: {
          width: `${size}px`,
          height: `${size}px`,
          left: `${left}%`,
          animation: `bubble-rise ${duration}s linear infinite, bubble-drift ${Math.random() * 4 + 4}s ease-in-out infinite`,
          animationDelay: `${delay}s`,
          opacity: opacity,
        }
      };
    });
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {bubbleList.map((bubble) => (
        <div
          key={bubble.id}
          className="bubble"
          style={bubble.style}
        />
      ))}
    </div>
  );
}
