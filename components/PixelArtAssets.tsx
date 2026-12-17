'use client';

import React from 'react';

export function PixelMascotRobot({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pixel-art ${className}`}
      shapeRendering="crispEdges"
      aria-label="Maskot Robot CRM LvarCrm"
    >
      {/* Antenna */}
      <rect x="11" y="1" width="2" height="2" fill="#1E1B4B" />
      <rect x="10" y="0" width="4" height="1" fill="#7C3AED" />
      {/* Robot / Envelope Head Frame */}
      <rect x="4" y="3" width="16" height="14" fill="#1E1B4B" />
      <rect x="5" y="4" width="14" height="12" fill="#FAF9FF" />
      {/* Top Envelope Flap Accent */}
      <rect x="5" y="4" width="14" height="3" fill="#C4B5FD" />
      <rect x="7" y="7" width="10" height="1" fill="#7C3AED" />
      {/* Friendly Eyes */}
      <rect x="7" y="9" width="3" height="3" fill="#1E1B4B" />
      <rect x="8" y="9" width="1" height="1" fill="#FFFFFF" />
      <rect x="14" y="9" width="3" height="3" fill="#1E1B4B" />
      <rect x="15" y="9" width="1" height="1" fill="#FFFFFF" />
      {/* Smile */}
      <rect x="9" y="13" width="6" height="1" fill="#7C3AED" />
      <rect x="8" y="12" width="1" height="1" fill="#7C3AED" />
      <rect x="15" y="12" width="1" height="1" fill="#7C3AED" />
      {/* Ears */}
      <rect x="2" y="8" width="2" height="5" fill="#7C3AED" />
      <rect x="20" y="8" width="2" height="5" fill="#7C3AED" />
      {/* Body */}
      <rect x="6" y="17" width="12" height="5" fill="#1E1B4B" />
      <rect x="7" y="18" width="10" height="3" fill="#7C3AED" />
      <rect x="10" y="19" width="4" height="1" fill="#10B981" />
    </svg>
  );
}

export function PixelEnvelopeSpark({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 18"
      className={`pixel-art ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Spark */}
      <rect x="14" y="1" width="1" height="3" fill="#7C3AED" />
      <rect x="13" y="2" width="3" height="1" fill="#7C3AED" />
      {/* Envelope Frame */}
      <rect x="2" y="5" width="13" height="10" fill="#1E1B4B" />
      <rect x="3" y="6" width="11" height="8" fill="#FFFFFF" />
      {/* Fold */}
      <rect x="4" y="7" width="2" height="1" fill="#7C3AED" />
      <rect x="6" y="8" width="2" height="1" fill="#7C3AED" />
      <rect x="8" y="9" width="1" height="1" fill="#7C3AED" />
      <rect x="9" y="8" width="2" height="1" fill="#7C3AED" />
      <rect x="11" y="7" width="2" height="1" fill="#7C3AED" />
      {/* Seal */}
      <rect x="7" y="11" width="3" height="2" fill="#C4B5FD" />
    </svg>
  );
}

export function PixelCloud({ className = 'w-20 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 12"
      className={`pixel-art ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="6" y="2" width="8" height="2" fill="#C4B5FD" opacity="0.55" />
      <rect x="3" y="4" width="15" height="3" fill="#C4B5FD" opacity="0.55" />
      <rect x="1" y="7" width="21" height="3" fill="#C4B5FD" opacity="0.45" />
      <rect x="4" y="10" width="16" height="1" fill="#1E1B4B" opacity="0.12" />
    </svg>
  );
}

export function PixelIconFeature({
  variant,
}: {
  variant: 'pipeline' | 'analytics' | 'kop';
}) {
  if (variant === 'pipeline') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="w-10 h-10 pixel-art shrink-0"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="18" height="18" fill="#1E1B4B" />
        <rect x="2" y="2" width="16" height="16" fill="#FFFFFF" />
        {/* 3 Kanban Columns */}
        <rect x="4" y="4" width="3" height="9" fill="#3B82F6" />
        <rect x="8.5" y="4" width="3" height="12" fill="#F59E0B" />
        <rect x="13" y="4" width="3" height="7" fill="#10B981" />
        <rect x="4" y="14" width="3" height="2" fill="#C4B5FD" />
        <rect x="13" y="12" width="3" height="4" fill="#7C3AED" />
      </svg>
    );
  }
  if (variant === 'analytics') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="w-10 h-10 pixel-art shrink-0"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="18" height="18" fill="#1E1B4B" />
        <rect x="2" y="2" width="16" height="16" fill="#FFFFFF" />
        {/* Bar Chart */}
        <rect x="4" y="11" width="2" height="5" fill="#C4B5FD" />
        <rect x="7" y="8" width="2" height="8" fill="#7C3AED" />
        <rect x="10" y="9" width="2" height="7" fill="#6366F1" />
        <rect x="13" y="5" width="3" height="11" fill="#10B981" />
        {/* Axis */}
        <rect x="3" y="16" width="14" height="1" fill="#1E1B4B" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 20 20"
      className="w-10 h-10 pixel-art shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="18" height="18" fill="#1E1B4B" />
      <rect x="2" y="2" width="16" height="16" fill="#FFFFFF" />
      {/* Document & Header Kop */}
      <rect x="4" y="4" width="4" height="4" fill="#7C3AED" />
      <rect x="9" y="4" width="7" height="1.5" fill="#1E1B4B" />
      <rect x="9" y="6.5" width="5" height="1.5" fill="#C4B5FD" />
      <rect x="4" y="9" width="12" height="1" fill="#1E1B4B" />
      <rect x="4" y="11.5" width="12" height="1.5" fill="#7C3AED" />
      <rect x="4" y="14" width="8" height="1.5" fill="#C4B5FD" />
      <rect x="13" y="14" width="3" height="2" fill="#10B981" />
    </svg>
  );
}

export function SteppedPixelDivider() {
  return (
    <div className="w-full overflow-hidden leading-none select-none" aria-hidden="true">
      {/* Periwinkle Pixel Hills + Stepped Royal Violet Wave */}
      <svg
        viewBox="0 0 1440 88"
        preserveAspectRatio="none"
        className="w-full h-14 md:h-20 block pixel-art"
        shapeRendering="crispEdges"
      >
        {/* Background Periwinkle Pixel Hills */}
        <rect x="0" y="36" width="120" height="52" fill="#C4B5FD" />
        <rect x="60" y="24" width="160" height="64" fill="#C4B5FD" />
        <rect x="1140" y="28" width="180" height="60" fill="#C4B5FD" />
        <rect x="1280" y="16" width="160" height="72" fill="#C4B5FD" />
        <rect x="440" y="40" width="220" height="48" fill="#C4B5FD" opacity="0.7" />
        <rect x="860" y="32" width="190" height="56" fill="#C4B5FD" opacity="0.7" />

        {/* Stepped Pixel Wave into #7C3AED */}
        <rect x="0" y="64" width="1440" height="24" fill="#7C3AED" />
        <rect x="0" y="52" width="180" height="12" fill="#7C3AED" />
        <rect x="260" y="52" width="240" height="12" fill="#7C3AED" />
        <rect x="320" y="40" width="120" height="12" fill="#7C3AED" />
        <rect x="580" y="52" width="280" height="12" fill="#7C3AED" />
        <rect x="660" y="40" width="140" height="12" fill="#7C3AED" />
        <rect x="940" y="52" width="220" height="12" fill="#7C3AED" />
        <rect x="1220" y="44" width="220" height="20" fill="#7C3AED" />
        <rect x="1300" y="32" width="140" height="12" fill="#7C3AED" />

        {/* Crisp 4px Indigo Pixel Edge Accent */}
        <rect x="320" y="38" width="120" height="2" fill="#1E1B4B" opacity="0.25" />
        <rect x="660" y="38" width="140" height="2" fill="#1E1B4B" opacity="0.25" />
        <rect x="1300" y="30" width="140" height="2" fill="#1E1B4B" opacity="0.25" />
      </svg>
    </div>
  );
}
