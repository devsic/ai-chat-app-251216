import React from 'react';

export function ProfileImage() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">
      {/* Background */}
      <rect width="200" height="200" fill="#f0f8ff" />
      
      {/* Pattern on background */}
      <path d="M0 0 L200 200 M200 0 L0 200" stroke="#e6e6fa" strokeWidth="2" />
      <circle cx="20" cy="20" r="5" fill="#e6e6fa" />
      <circle cx="180" cy="20" r="5" fill="#e6e6fa" />
      <circle cx="20" cy="180" r="5" fill="#e6e6fa" />
      <circle cx="180" cy="180" r="5" fill="#e6e6fa" />

      {/* Character (Pixel Art Style via SVG Rects) */}
      <g transform="translate(50, 40) scale(0.8)">
        {/* Head Shape */}
        <path d="M30 20 H90 V80 H30 Z" fill="#ffe0bd" stroke="#eac086" strokeWidth="2" />
        
        {/* Hair (Black, Spiky) */}
        <path d="M25 20 H95 V35 H25 Z" fill="#333" />
        <path d="M25 20 L20 30 L30 30 L25 20" fill="#333" />
        <path d="M95 20 L100 30 L90 30 L95 20" fill="#333" />
        <path d="M30 15 H90 V25 H30 Z" fill="#333" />
        
        {/* Eyes (Big Anime Style) */}
        <circle cx="45" cy="50" r="6" fill="#333" />
        <circle cx="47" cy="48" r="2" fill="white" />
        
        <circle cx="75" cy="50" r="6" fill="#333" />
        <circle cx="77" cy="48" r="2" fill="white" />
        
        {/* Blush */}
        <ellipse cx="40" cy="60" rx="4" ry="2" fill="#ffb6c1" opacity="0.6" />
        <ellipse cx="80" cy="60" rx="4" ry="2" fill="#ffb6c1" opacity="0.6" />

        {/* Mouth (Smile) */}
        <path d="M55 65 Q60 70 65 65" stroke="#d2691e" strokeWidth="2" fill="none" />

        {/* Body (Shirt) */}
        <path d="M30 80 H90 V130 H30 Z" fill="#87ceeb" stroke="#4682b4" strokeWidth="2" />
        {/* Shirt Detail */}
        <path d="M50 80 V130" stroke="#4682b4" strokeWidth="1" strokeDasharray="4 2" />
        <circle cx="60" cy="100" r="10" fill="white" opacity="0.5" /> {/* Graphic on shirt */}

        {/* Arms */}
        <path d="M15 85 L30 90 L30 110 L15 105 Z" fill="#ffe0bd" stroke="#eac086" strokeWidth="1" />
        <path d="M105 85 L90 90 L90 110 L105 105 Z" fill="#ffe0bd" stroke="#eac086" strokeWidth="1" />
      </g>

      {/* Frame Effect */}
      <rect x="5" y="5" width="190" height="190" fill="none" stroke="white" strokeWidth="10" opacity="0.5" />
    </svg>
  );
}

