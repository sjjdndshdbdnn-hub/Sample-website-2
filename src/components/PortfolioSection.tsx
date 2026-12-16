import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../types';
import { DynamicTrussOverlay, NextPageBar } from './DynamicStructuralBackdrop';
import { ArchitecturalImage } from './ServiceIcon';

interface PortfolioSectionProps {
  projects: ProjectItem[];
  selectedProjectId: string | null;
  onSelectProject: (projectId: string | null) => void;
  onRequestConsultationForProject: (projectTitle: string) => void;
  onNextPage: () => void;
}

const CATEGORIES: Array<'All Projects' | ProjectCategory> = [
  'All Projects',
  'Residential Buildings',
  'Commercial Buildings',
  'Industrial Structures',
  'Structural Design Projects',
];

export function PortfolioSection({
  projects,
  selectedProjectId,
  onSelectProject,
  onRequestConsultationForProject,
  onNextPage,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All Projects' | ProjectCategory>('All Projects');
  const [galleryIndex, setGalleryIndex] = useState(0);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All Projects') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId],
  );

  const openProject = (id: string) => {
    setGalleryIndex(0);
    onSelectProject(id);
  };

  // Dedicated Project Detail Page View
  if (activeProject) {
    return (
      <div className="animate-page-enter bg-white">
        <section className="relative bg-[#081124] text-white pt-24 pb-12 overflow-hidden">
          <DynamicTrussOverlay />
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <button
              type="button"
              onClick={() => onSelectProject(null)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#FF8A5B] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Projects</span>
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span>{activeProject.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeProject.location}</span>
              <span aria-hidden="true">·</span>
              <span>{activeProject.year}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight max-w-4xl">
              {activeProject.title}
            </h1>
          </div>
        </section>

        <section className="py-12 lg:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Interactive Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-[#0B172E] border border-slate-200">
              <ArchitecturalImage
                src={activeProject.gallery[galleryIndex] || activeProject.gallery[0] || ''}
                alt={`${activeProject.title} gallery image ${galleryIndex + 1}`}
                className="w-full h-full object-cover"
                fallbackTitle={activeProject.title}
              />

              {activeProject.gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setGalleryIndex((prev) =>
                        prev === 0 ? activeProject.gallery.length - 1 : prev - 1,
                      )
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#081124]/85 text-white hover:bg-[#FF5A1F] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setGalleryIndex((prev) => (prev + 1) % activeProject.gallery.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#081124]/85 text-white hover:bg-[#FF5A1F] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {activeProject.gallery.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {activeProject.gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setGalleryIndex(idx)}
                    className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                      idx === galleryIndex
                        ? 'border-[#FF5A1F]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <ArchitecturalImage
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-4xl">
            {activeProject.summary}
          </p>

          {/* Technical Specifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeProject.specs.map((spec) => (
              <div
                key={spec.label}
                className="p-5 rounded-2xl bg-[#F6F8FB] border border-slate-200"
              >
                <p className="text-xs text-slate-500">{spec.label}</p>
                <p className="font-display text-sm font-bold text-[#081124] mt-1">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 border-y border-slate-200">
            <div>
              <h2 className="font-display text-lg font-bold text-[#081124] mb-2">
                Structural Challenge
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {activeProject.challenge}
              </p>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#081124] mb-2">
                Engineering Solution
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {activeProject.engineeringSolution}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              Demonstration study by Ashbuild — no real client claims or historical awards implied.
            </p>
            <button
              type="button"
              onClick={() => onRequestConsultationForProject(activeProject.title)}
              className="px-6 py-3.5 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl transition-colors cursor-pointer"
            >
              Request Consultation for a Similar Project
            </button>
          </div>
        </section>
      </div>
    );
  }

  // Dedicated Projects Portfolio Grid Page
  return (
    <div>
      <section className="relative bg-[#081124] text-white pt-28 pb-16 overflow-hidden">
        <DynamicTrussOverlay />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF8A5B] mb-3">
            Structural Portfolio · Page 04
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Representative Engineering Studies Across Building Typologies
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-4 max-w-2xl leading-relaxed">
            Every portfolio case study below is a clearly labeled sample demonstration by
            Ashbuild. Tap any project card to open its full engineering detail page.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F4F6F9] border border-slate-200 rounded-xl"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#081124] text-white'
                      : 'text-slate-600 hover:text-[#081124] hover:bg-white/70'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="py-16 text-center bg-[#F8FAFC] border border-slate-200 rounded-2xl mt-10">
              <p className="font-display text-lg font-semibold text-[#081124]">
                No sample projects in this category yet
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Select another category or add a new project from the Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="group bg-[#F8FAFC] border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#081124]/30 hover:bg-white"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => openProject(project.id)}
                      className="block w-full aspect-[4/3] overflow-hidden bg-[#081124] text-left cursor-pointer relative"
                    >
                      <ArchitecturalImage
                        src={project.gallery[0] || ''}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        fallbackTitle={project.title}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#081124]/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    </button>

                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2.5">
                        <span className="font-medium text-[#FF5A1F]">{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.isSample ? 'Sample Demonstration' : project.year}</span>
                      </div>

                      <h2 className="font-display text-xl font-bold text-[#081124] tracking-tight mb-2.5">
                        {project.title}
                      </h2>

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 truncate">
                      {project.location}
                    </span>
                    <button
                      type="button"
                      onClick={() => openProject(project.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#081124] hover:text-[#FF5A1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Open Project Page</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <NextPageBar
        eyebrow="Continue Journey · Page 05"
        title="Ready to Discuss Your Building? Request a Structural Quote"
        buttonLabel="Go to Get a Quote Page"
        onNext={onNextPage}
      />
    </div>
  );
}
