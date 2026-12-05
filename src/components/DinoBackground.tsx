import React from 'react';

// 공룡카드 배경: 시대별 어두운 그라데이션 + 은은하게 움직이는 안개와 빛 입자 (임시, 배경 그림이 생기면 바꾼다)
const ERA_BG = [
  { base: 'radial-gradient(ellipse at 50% 110%, #8a3a1c 0%, #3a160c 45%, #140806 100%)', glow: 'rgba(255,150,80,0.35)' }, // 트라이아스기: 붉은 사막
  { base: 'radial-gradient(ellipse at 50% 110%, #2c6a40 0%, #0f2a1a 45%, #06120b 100%)', glow: 'rgba(140,255,190,0.25)' }, // 쥐라기: 밀림
  { base: 'radial-gradient(ellipse at 50% 110%, #8a2a1a 0%, #2e0e1c 45%, #10060b 100%)', glow: 'rgba(255,120,90,0.35)' }, // 백악기: 화산
];

export const DinoBackground: React.FC<{ levelNumber: number }> = ({ levelNumber }) => {
  const era = ERA_BG[Math.floor((Math.max(1, levelNumber) - 1) / 10) % 3];
  return (
    <div className="fixed inset-0 -z-0 pointer-events-none overflow-hidden" style={{ background: era.base, transition: 'background 1s' }}>
      <div className="absolute -inset-x-1/4 top-1/3 h-1/2 opacity-60 dino-mist" style={{ background: `radial-gradient(ellipse at center, ${era.glow}, transparent 60%)`, filter: 'blur(30px)' }} />
      {[...Array(18)].map((_, i) => (
        <span key={i} className="absolute rounded-full dino-mote" style={{
          left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: 2 + (i % 3), height: 2 + (i % 3),
          background: 'rgba(255,220,160,0.7)', boxShadow: '0 0 6px rgba(255,200,120,0.8)',
          animationDelay: `${(i * 0.7) % 9}s`, animationDuration: `${9 + (i % 5) * 2}s`,
        }} />
      ))}
    </div>
  );
};
