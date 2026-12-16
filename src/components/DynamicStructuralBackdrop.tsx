import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ServiceItem } from '../types';

export function DynamicTrussOverlay() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * 18, y: ny * 12 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      <svg
        viewBox="0 0 1440 760"
        className="w-full h-full opacity-35 transition-transform duration-500 ease-out"
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }}
        fill="none"
      >
        {/* Subtle Architectural Structural Diagrid Geometry */}
        <g className="animate-vector-glide" stroke="rgba(255,255,255,0.22)" strokeWidth="1">
          <path d="M-40 580 L360 180 L760 580 L1160 180 L1520 540" />
          <path d="M120 680 L520 280 L920 680 L1320 280" stroke="rgba(255,90,31,0.38)" />
          <line x1="0" y1="380" x2="1440" y2="380" strokeDasharray="6 8" opacity="0.45" />
          <line x1="360" y1="60" x2="360" y2="700" strokeDasharray="4 8" opacity="0.35" />
          <line x1="920" y1="60" x2="920" y2="700" strokeDasharray="4 8" opacity="0.35" />
        </g>

        {/* Precision Structural Node Points */}
        <g className="animate-vector-glide">
          <circle cx="360" cy="180" r="4" fill="#FF5A1F" />
          <circle cx="760" cy="580" r="3.5" fill="#FFFFFF" opacity="0.7" />
          <circle cx="1160" cy="180" r="4" fill="#FF5A1F" />
          <circle cx="520" cy="280" r="3.5" fill="#FFFFFF" opacity="0.7" />
          <circle cx="920" cy="680" r="3.5" fill="#FF5A1F" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
}

export function KineticDisciplineRibbon({
  services,
  onSelectDiscipline,
}: {
  services: ServiceItem[];
  onSelectDiscipline: (serviceTitle: string) => void;
}) {
  const items = services.length > 0
    ? services.map((s) => s.title)
    : [
        'Structural Design & Analysis',
        'RCC Design',
        'Steel Structure Design',
        'Foundation Design',
        'Structural Auditing & Inspection',
        'Retrofitting & Rehabilitation',
        'Construction Consultancy',
      ];

  const doubled = [...items, ...items];

  return (
    <div className="bg-[#0B172E] border-y border-white/10 overflow-hidden marquee-group">
      <div className="animate-marquee py-4">
        {doubled.map((title, idx) => (
          <button
            key={`${title}-${idx}`}
            type="button"
            onClick={() => onSelectDiscipline(title)}
            className="inline-flex items-center gap-4 px-6 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <span className="font-mono text-[#FF5A1F] text-xs">
              {String((idx % items.length) + 1).padStart(2, '0')}
            </span>
            <span className="group-hover:text-[#FF8A5B] transition-colors">{title}</span>
            <span aria-hidden="true" className="text-slate-600">
              /
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function NextPageBar({
  eyebrow,
  title,
  buttonLabel,
  onNext,
}: {
  eyebrow: string;
  title: string;
  buttonLabel: string;
  onNext: () => void;
}) {
  return (
    <section className="bg-white border-t border-slate-200 py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-[#FF5A1F] mb-1">
            {eyebrow}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#081124] tracking-tight">
            {title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#081124] hover:bg-[#FF5A1F] rounded-xl transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{buttonLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
