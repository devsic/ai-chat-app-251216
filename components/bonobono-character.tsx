import React from 'react';
import { cn } from '@/lib/utils';

interface BonobonoCharacterProps {
  className?: string;
  visible: boolean;
}

export function BonobonoCharacter({ className, visible }: BonobonoCharacterProps) {
  return (
    <div 
      className={cn(
        "fixed bottom-0 right-8 z-50 transition-transform duration-500 ease-in-out pointer-events-none",
        visible ? "translate-y-10" : "translate-y-[150%]",
        className
      )}
    >
      <svg width="200" height="200" viewBox="0 0 200 200" className="drop-shadow-xl">
        {/* 얼굴 (파란색) */}
        <circle cx="100" cy="100" r="80" fill="#7CB9E8" />
        
        {/* 귀 */}
        {/* 귀는 얼굴 뒤에 있어야 하므로 얼굴보다 먼저 그려야 하지만, 원형이라 상관없음. 여기선 그냥 간단히 생략하거나 머리 위에 살짝 튀어나오게 */}
        
        {/* 눈 (검은 점) */}
        <circle cx="70" cy="85" r="3" fill="#000" />
        <circle cx="130" cy="85" r="3" fill="#000" />
        
        {/* 코와 입 주변 (흰색 타원형 영역 없음, 보노보노는 그냥 파란 얼굴에 코입이 있음) */}
        
        {/* 코 (검은색 동그라미) */}
        <circle cx="100" cy="95" r="6" fill="#000" />
        
        {/* 입 (3 모양) */}
        <path d="M 85 110 Q 92 120 100 110 Q 108 120 115 110" stroke="#000" strokeWidth="2" fill="none" />
        
        {/* 수염 (양쪽 2개씩) */}
        <line x1="40" y1="95" x2="60" y2="100" stroke="#000" strokeWidth="1.5" />
        <line x1="40" y1="110" x2="60" y2="105" stroke="#000" strokeWidth="1.5" />
        
        <line x1="140" y1="100" x2="160" y2="95" stroke="#000" strokeWidth="1.5" />
        <line x1="140" y1="105" x2="160" y2="110" stroke="#000" strokeWidth="1.5" />

        {/* 손 (파란색) */}
        <circle cx="60" cy="150" r="15" fill="#7CB9E8" />
        <circle cx="140" cy="150" r="15" fill="#7CB9E8" />
        
        {/* 조개 (분홍색) */}
        <path d="M 90 140 Q 100 130 110 140 Q 115 150 110 160 Q 100 170 90 160 Q 85 150 90 140" fill="#FFB7C5" stroke="#000" strokeWidth="1" />
        <path d="M 90 140 L 100 165" stroke="#000" strokeWidth="0.5" />
        <path d="M 100 140 L 100 165" stroke="#000" strokeWidth="0.5" />
        <path d="M 110 140 L 100 165" stroke="#000" strokeWidth="0.5" />

        {/* 땀방울 (당황했을 때 특징) - 애니메이션 추가 가능 */}
        <path d="M 150 60 Q 145 50 155 45 Q 165 50 160 60 Z" fill="#E0F7FA" stroke="#4FC3F7" strokeWidth="1" className="animate-bounce" style={{ animationDuration: '2s' }} />

      </svg>
    </div>
  );
}

