import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Layers,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ServiceItem } from '../types';
import {
  DynamicTrussOverlay,
  KineticDisciplineRibbon,
  NextPageBar,
} from './DynamicStructuralBackdrop';
import type { PageId } from './Navbar';
import { ArchitecturalImage } from './ServiceIcon';

interface HeroSectionProps {
  services: ServiceItem[];
  onExploreServices: () => void;
  onNavigatePage: (page: PageId) => void;
}

const OVERVIEW_CHAPTERS = [
  {
    id: 'lateral',
    title: '01. Lateral & Seismic Stability',
    summary:
      'High-rise towers and long-span buildings are modeled for wind drift, torsional irregularity, and ductile seismic energy dissipation before a single footing is poured.',
    highlights: [
      'Perimeter steel diagrids & coupled RCC shear wall cores',
      'Performance-based drift and acceleration control',
      'Movement joint isolation for skybridges and podiums',
    ],
  },
  {
    id: 'gravity',
    title: '02. Optimized Gravity Framing',
    summary:
      'Post-tensioned slabs, composite steel decks, and long-span trusses are calibrated to maximize clear architectural spans while reducing embodied structural weight.',
    highlights: [
      'Column-free lease spans and unpropped cantilevers',
      'Punching-shear and crack-width serviceability verification',
      'Fabrication-ready connection geometry and rebar clarity',
    ],
  },
  {
    id: 'substructure',
    title: '03. Soil-Structure Foundations',
    summary:
      'Geotechnical borehole logs govern whether a structure rests on isolated footings, deep bored piles, or a buoyancy-resisting piled-raft substructure.',
    highlights: [
      'Differential settlement calibration across mixed soil strata',
      'Deep basement shoring and hydrostatic uplift anchorage',
      'Heavy industrial equipment pad vibration isolation',
    ],
  },
  {
    id: 'rehab',
    title: '04. Diagnostics & Retrofitting',
    summary:
      'Existing buildings undergo structured visual audits and non-destructive testing coordination prior to CFRP wrapping, steel jacketing, or adaptive-reuse floor upgrades.',
    highlights: [
      'Non-destructive testing (NDT) interpretation & distress mapping',
      'Reserve load-capacity modeling for vertical extensions',
      'Phased propping and rehabilitation method statements',
    ],
  },
];

export function HeroSection({
  services,
  onExploreServices,
  onNavigatePage,
}: HeroSectionProps) {
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState(OVERVIEW_CHAPTERS[0].id);

  const activeChapter =
    OVERVIEW_CHAPTERS.find((c) => c.id === activeChapterId) || OVERVIEW_CHAPTERS[0];

  return (
    <div>
      {/* Main First-Page Hero Viewport */}
      <section className="relative min-h-[86vh] flex items-end pt-24 pb-14 lg:pb-20 overflow-hidden bg-[#081124]">
        <div className="absolute inset-0">
          <ArchitecturalImage
            src="/src/assets/images/hero_commercial_tower_1797439147377.jpg"
            alt="Luxury commercial high-rise tower with exposed structural steel diagrid exoskeleton at twilight"
            className="w-full h-full object-cover object-center"
            fallbackTitle="STRUCTURA ENGINEERING"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#081124]/92 via-[#081124]/72 to-[#081124]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081124] via-transparent to-[#081124]/50" />
          <DynamicTrussOverlay />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-end">
            {/* Primary Hero Typography & Actions */}
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <p className="text-xs sm:text-sm font-medium tracking-[0.12em] text-[#FF8A5B]">
                Structural Engineering Consultancy · Demonstration Showcase by Ashbuild
              </p>

              <h1
                className="font-display font-bold text-white tracking-tight leading-[1.06] max-w-2xl"
                style={{
                  fontSize: 'clamp(2.35rem, 4.4vw, 4rem)',
                  textWrap: 'balance',
                }}
              >
                Engineering Strength. Building Confidence.
              </h1>

              <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-xl">
                Expert structural engineering solutions for a safer, stronger and more
                sustainable tomorrow.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onExploreServices}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Explore Our Services</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setOverviewOpen(true)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/25 backdrop-blur-md rounded-xl transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                >
                  <Play className="w-4 h-4 text-[#FF5A1F] fill-[#FF5A1F]" />
                  <span>Watch Overview</span>
                </button>
              </div>
            </div>

            {/* Interactive Floating Glassmorphism Cards (Tap to open next page) */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5 animate-fade-up-delay-1">
              <button
                type="button"
                onClick={() => onNavigatePage('services')}
                className="w-full text-left bg-white/10 hover:bg-white/16 backdrop-blur-md border border-white/15 hover:border-[#FF5A1F]/60 rounded-2xl p-4 sm:p-5 text-white transition-all duration-200 animate-float-slow cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3.5">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FF5A1F]/20 border border-[#FF5A1F]/35 flex items-center justify-center shrink-0 text-[#FF8A5B]">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-sm font-semibold tracking-tight text-white">
                        RCC &amp; Post-Tensioned Systems
                      </h2>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Ductile seismic framing, flat slabs, and high-rise shear cores.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#FF8A5B] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigatePage('projects')}
                className="w-full text-left bg-white/10 hover:bg-white/16 backdrop-blur-md border border-white/15 hover:border-[#FF5A1F]/60 rounded-2xl p-4 sm:p-5 text-white transition-all duration-200 animate-float-slow-delay cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3.5">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 text-slate-200">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-sm font-semibold tracking-tight text-white">
                        Long-Span Steel &amp; Portfolio
                      </h2>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Explore sample diagrid towers, skybridges, and industrial spans.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#FF8A5B] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigatePage('quote')}
                className="w-full text-left bg-white/10 hover:bg-white/16 backdrop-blur-md border border-white/15 hover:border-[#FF5A1F]/60 rounded-2xl p-4 sm:p-5 text-white transition-all duration-200 animate-float-slow cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3.5">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 text-slate-200">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-sm font-semibold tracking-tight text-white">
                        Auditing &amp; Rapid Quotation
                      </h2>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Forensic inspections, retrofitting, and direct project estimates.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#FF8A5B] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Moving Discipline Strip (Tap any service to open Services page) */}
      <KineticDisciplineRibbon
        services={services}
        onSelectDiscipline={() => onNavigatePage('services')}
      />

      {/* Focused Multi-Page Directory Gateway */}
      <section className="py-14 bg-[#F4F6F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#FF5A1F]">
                Explore STRUCTURA ENGINEERING
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#081124] mt-1">
                Select a Destination Page
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Tap any card below to navigate directly to its dedicated page.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                page: 'about' as PageId,
                num: '01',
                title: 'About & Philosophy',
                desc: 'Engineering values, vision, mission, and architectural approach.',
              },
              {
                page: 'services' as PageId,
                num: '02',
                title: 'Engineering Services',
                desc: 'RCC, steel structures, foundations, auditing, and consultancy.',
              },
              {
                page: 'projects' as PageId,
                num: '03',
                title: 'Project Portfolio',
                desc: 'Sample residential, commercial, and industrial structural studies.',
              },
              {
                page: 'quote' as PageId,
                num: '04',
                title: 'Get a Quotation',
                desc: 'Submit your structural requirements for a tailored proposal.',
              },
            ].map((dest) => (
              <button
                key={dest.page}
                type="button"
                onClick={() => onNavigatePage(dest.page)}
                className="group text-left bg-white hover:bg-[#081124] border border-slate-200 hover:border-[#081124] rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs text-[#FF5A1F] tabular-nums">
                      {dest.num}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#FF8A5B] group-hover:translate-x-1 transition-all" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#081124] group-hover:text-white transition-colors">
                    {dest.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 group-hover:text-slate-300 mt-2 leading-relaxed transition-colors">
                    {dest.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <NextPageBar
        eyebrow="Continue Journey · Page 02"
        title="Discover Our Engineering Philosophy, Vision & Core Values"
        buttonLabel="Go to About Page"
        onNext={() => onNavigatePage('about')}
      />

      {/* Interactive Practice Overview Modal */}
      {overviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="overview-modal-title"
          className="fixed inset-0 z-50 bg-[#050C1B]/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[#0B172E] border border-white/15 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl text-white">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div>
                <p className="text-xs font-medium text-[#FF8A5B]">
                  STRUCTURA ENGINEERING · Interactive Practice Overview
                </p>
                <h2 id="overview-modal-title" className="font-display text-xl font-bold mt-0.5">
                  How We Engineer Structural Resilience
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close overview"
                onClick={() => setOverviewOpen(false)}
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-white/10 p-4 space-y-2 bg-[#081124]/60">
                {OVERVIEW_CHAPTERS.map((chap) => {
                  const active = chap.id === activeChapter.id;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      onClick={() => setActiveChapterId(chap.id)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F] text-white font-semibold'
                          : 'bg-white/5 hover:bg-white/10 text-slate-300'
                      }`}
                    >
                      <span className="text-sm block">{chap.title}</span>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="bg-[#081124] border border-white/10 rounded-xl p-5">
                    <svg viewBox="0 0 360 110" className="w-full h-24 text-slate-300" fill="none">
                      <line x1="20" y1="95" x2="340" y2="95" stroke="#475569" strokeWidth="1.5" />
                      <rect x="65" y="20" width="90" height="75" stroke="#94A3B8" strokeWidth="1.2" />
                      <path
                        d="M65 20 L155 45 L65 70 L155 95 M155 20 L65 45 L155 70 L65 95"
                        stroke="#FF5A1F"
                        strokeWidth="1.2"
                        opacity="0.85"
                      />
                      <rect x="195" y="42" width="110" height="53" stroke="#94A3B8" strokeWidth="1.2" />
                      <path d="M195 42 L250 18 L305 42" stroke="#FFFFFF" strokeWidth="1.4" />
                      <path
                        d="M210 42 V95 M250 18 V95 M290 42 V95"
                        stroke="#64748B"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                      <path d="M25 32 H55 M48 27 L55 32 L48 37" stroke="#FF8A5B" strokeWidth="1.5" />
                    </svg>
                    <p className="text-[11px] font-mono text-slate-400 mt-2">
                      Conceptual Structural Load-Path Diagram · Sample Demonstration Visual
                    </p>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-white">
                    {activeChapter.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {activeChapter.summary}
                  </p>
                  <ul className="space-y-2 pt-1">
                    {activeChapter.highlights.map((item) => (
                      <li key={item} className="text-xs sm:text-sm text-slate-200 flex items-start gap-2.5">
                        <span className="text-[#FF5A1F] font-bold mt-0.5">—</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-400">
                    Demonstration overview by Ashbuild
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOverviewOpen(false);
                      onNavigatePage('quote');
                    }}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-lg transition-colors cursor-pointer"
                  >
                    Schedule a Consultation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
