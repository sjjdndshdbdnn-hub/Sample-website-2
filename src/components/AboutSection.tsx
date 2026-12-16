import React from 'react';
import { DynamicTrussOverlay, NextPageBar } from './DynamicStructuralBackdrop';
import { ArchitecturalImage } from './ServiceIcon';

interface AboutSectionProps {
  onNextPage: () => void;
}

const CORE_PILLARS = [
  {
    num: '01',
    title: 'Safety First',
    description:
      'Every structural frame, splice, and foundation is proportioned with clear load paths, redundancy, and conservative life-safety margins.',
  },
  {
    num: '02',
    title: 'Innovation Driven',
    description:
      'Analytical 3D modeling, post-tensioning optimization, and performance-based lateral design help architects realize ambitious spans.',
  },
  {
    num: '03',
    title: 'Quality Focused',
    description:
      'Clean bar-bending coordination, unambiguous structural details, and disciplined drawing reviews minimize site RFIs and material waste.',
  },
  {
    num: '04',
    title: 'Client Centric',
    description:
      'Transparent communication with owners, architects, and contractors keeps project milestones, budgets, and buildability aligned.',
  },
];

export function AboutSection({ onNextPage }: AboutSectionProps) {
  return (
    <div>
      {/* Page Hero Banner */}
      <section className="relative bg-[#081124] text-white pt-28 pb-16 overflow-hidden">
        <DynamicTrussOverlay />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF8A5B] mb-3">
            About STRUCTURA ENGINEERING · Page 02
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Architectural Poise Backed by Disciplined Structural Mechanics
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-4 max-w-2xl leading-relaxed">
            Our practice philosophy, vision, mission, and core structural values—presented as
            a demonstration consultancy showcase by Ashbuild.
          </p>
        </div>
      </section>

      {/* Split Editorial Showcase */}
      <section className="py-16 lg:py-24 bg-[#F4F6F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-5 flex flex-col">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-[#081124] flex-1 min-h-[360px]">
                <ArchitecturalImage
                  src="/src/assets/images/about_structural_craft_1797439147039.jpg"
                  alt="Monumental concrete columns and tensioned steel skylight trusses inside an architectural atrium"
                  className="w-full h-full lg:h-full object-cover"
                  fallbackTitle="Architectural Structural Atrium"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#081124]/90 via-[#081124]/50 to-transparent p-6">
                  <p className="text-xs font-medium text-[#FF8A5B]">
                    Engineering Philosophy
                  </p>
                  <p className="text-sm text-white/95 mt-1 leading-relaxed">
                    Structure should never fight architecture—it should liberate space while quietly carrying every load.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#081124] tracking-tight">
                  Clarity From Concept Geometry to Site Execution
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  STRUCTURA ENGINEERING is presented here as a luxury structural engineering
                  consultancy showcase by Ashbuild. Designed for discerning residential,
                  commercial, and industrial clients, the practice unites clear structural
                  calculations with contemporary architectural expression.
                </p>
                <p className="text-xs text-slate-500">
                  Demonstration Note: This profile represents an editable sample showcase by Ashbuild without fabricated licenses, awards, or real-world client claims.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-slate-200">
                <div>
                  <h3 className="font-display text-base font-bold text-[#081124] mb-2">
                    Our Vision
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    To set a calm, enduring benchmark for resilient structural systems that
                    harmonize architectural elegance, constructability, and lifecycle sustainability.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#081124] mb-2">
                    Our Mission
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Deliver accurate structural analysis, transparent technical guidance, and
                    dependable site support so every project is built with confidence.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {CORE_PILLARS.map((pillar) => (
                  <div
                    key={pillar.num}
                    className="bg-white border border-slate-200 rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <h3 className="font-display text-base font-bold text-[#081124]">
                        {pillar.title}
                      </h3>
                      <span className="font-mono text-xs text-[#FF5A1F] tabular-nums">
                        {pillar.num}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <NextPageBar
        eyebrow="Continue Journey · Page 03"
        title="Explore Our 7 Core Structural Engineering Services"
        buttonLabel="Go to Services Page"
        onNext={onNextPage}
      />
    </div>
  );
}
