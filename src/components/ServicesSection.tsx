import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import type { ServiceItem } from '../types';
import { DynamicTrussOverlay, NextPageBar } from './DynamicStructuralBackdrop';
import { ServiceIcon } from './ServiceIcon';

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectServiceForQuote: (serviceTitle: string) => void;
  onNextPage: () => void;
}

export function ServicesSection({
  services,
  onSelectServiceForQuote,
  onNextPage,
}: ServicesSectionProps) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  return (
    <div>
      {/* Page Hero Banner */}
      <section className="relative bg-[#081124] text-white pt-28 pb-16 overflow-hidden">
        <DynamicTrussOverlay />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF8A5B] mb-3">
            Engineering Services · Page 03
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Specialized Structural Disciplines Built Around Safety &amp; Precision
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-4 max-w-2xl leading-relaxed">
            Tap any discipline below to inspect engineering deliverables, applications, and
            request a tailored quotation on the Quote page.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => {
              const isMarquee = index === 0;
              const num = String(service.order || index + 1).padStart(2, '0');

              return (
                <article
                  key={service.id}
                  className={`group rounded-2xl border p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 ${
                    isMarquee
                      ? 'md:col-span-2 lg:col-span-2 bg-[#081124] text-white border-[#081124] hover:bg-[#0B172E]'
                      : 'border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-[#081124]/25'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-6">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                          isMarquee
                            ? 'bg-[#FF5A1F]/15 border-[#FF5A1F]/35 text-[#FF8A5B]'
                            : 'bg-white border-slate-200 text-[#081124] group-hover:border-[#FF5A1F]/40 group-hover:text-[#FF5A1F] transition-colors'
                        }`}
                      >
                        <ServiceIcon iconKey={service.iconKey} className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        {num}
                      </span>
                    </div>

                    <h2
                      className={`font-display text-xl font-bold tracking-tight mb-3 ${
                        isMarquee ? 'text-white' : 'text-[#081124]'
                      }`}
                    >
                      {num}. {service.title}
                    </h2>

                    <p
                      className={`text-sm leading-relaxed ${
                        isMarquee ? 'text-slate-300 max-w-2xl' : 'text-slate-600'
                      }`}
                    >
                      {service.shortDescription}
                    </p>
                  </div>

                  <div
                    className={`mt-7 pt-5 border-t flex items-center justify-between gap-4 ${
                      isMarquee ? 'border-white/10' : 'border-slate-200/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isMarquee
                          ? 'text-[#FF8A5B] hover:text-white'
                          : 'text-[#081124] hover:text-[#FF5A1F]'
                      }`}
                    >
                      <span>Learn More</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectServiceForQuote(service.title)}
                      className={`text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isMarquee
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-500 hover:text-[#081124]'
                      }`}
                    >
                      Request Quote
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <NextPageBar
        eyebrow="Continue Journey · Page 04"
        title="Inspect Sample Structural Engineering Projects"
        buttonLabel="Go to Portfolio Page"
        onNext={onNextPage}
      />

      {/* Service Detail Drawer */}
      {selectedService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-detail-title"
          className="fixed inset-0 z-50 bg-[#081124]/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden border border-slate-200 shadow-2xl">
            <div className="bg-[#081124] px-6 py-6 text-white flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#FF5A1F]/20 border border-[#FF5A1F]/40 flex items-center justify-center text-[#FF8A5B] shrink-0">
                  <ServiceIcon iconKey={selectedService.iconKey} className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-300">
                    STRUCTURA ENGINEERING · Service Specification
                  </p>
                  <h3 id="service-detail-title" className="font-display text-2xl font-bold mt-0.5">
                    {selectedService.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close service details"
                onClick={() => setSelectedService(null)}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {selectedService.fullDescription}
              </p>

              {selectedService.deliverables.length > 0 && (
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#081124] mb-3">
                    Typical Engineering Deliverables
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedService.deliverables.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F6F8FB] border border-slate-200/80 text-xs sm:text-sm text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#FF5A1F] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedService.applications.length > 0 && (
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#081124] mb-2">
                    Primary Building Applications
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {selectedService.applications.join(' · ')}
                  </p>
                </div>
              )}

              <p className="text-xs text-slate-500 pt-3 border-t border-slate-200">
                {selectedService.sampleScopeNote}
              </p>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-[#081124] rounded-xl cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedService.title;
                    setSelectedService(null);
                    onSelectServiceForQuote(title);
                  }}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl transition-colors cursor-pointer"
                >
                  Request Quote for This Service
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
