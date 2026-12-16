/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar, type PageId } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { ContactPage, QuotePage } from './components/QuoteContactSection';
import { ServicesSection } from './components/ServicesSection';
import { StructuraChatbot } from './components/StructuraChatbot';
import type { ContactSettings, ProjectItem, ServiceItem } from './types';

const FALLBACK_SETTINGS: ContactSettings = {
  companyName: 'STRUCTURA ENGINEERING',
  tagline: 'Precision-engineered structures built for endurance, safety, and architectural clarity.',
  email: 'consult@structura-demo.example',
  phone: '+1 (555) 019-4800',
  whatsappNumber: '15550194800',
  address: 'Sample Studio Placeholder — 420 Meridian Tower, Engineering District',
  officeHours: 'Mon – Fri · 09:00 – 18:30 (Sample Hours)',
  demonstrationNotice:
    'Demonstration website by Ashbuild. All contact details, sample projects, and service briefs are editable placeholders.',
  socialLinks: {
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    x: 'https://x.com',
  },
};

function parseHashRoute(): { page: PageId; projectId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw || raw === 'home') return { page: 'home', projectId: null };
  if (raw === 'about') return { page: 'about', projectId: null };
  if (raw === 'services') return { page: 'services', projectId: null };
  if (raw === 'projects') return { page: 'projects', projectId: null };
  if (raw === 'quote') return { page: 'quote', projectId: null };
  if (raw === 'contact') return { page: 'contact', projectId: null };
  if (raw === 'admin') return { page: 'admin', projectId: null };
  if (raw.startsWith('projects/')) {
    return { page: 'projects', projectId: raw.slice('projects/'.length) || null };
  }
  if (raw.startsWith('project/')) {
    return { page: 'projects', projectId: raw.slice('project/'.length) || null };
  }
  return { page: 'home', projectId: null };
}

export default function App() {
  const initial = parseHashRoute();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [settings, setSettings] = useState<ContactSettings>(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activePage, setActivePage] = useState<PageId>(initial.page);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initial.projectId);
  const [transitionKey, setTransitionKey] = useState(0);

  const [preselectedService, setPreselectedService] = useState('');
  const [preselectedNote, setPreselectedNote] = useState('');

  const fetchPublicData = useCallback(async () => {
    try {
      const res = await fetch('/api/public-data');
      if (!res.ok) throw new Error('Unable to load consultancy data.');
      const data = await res.json();
      setServices(data.services || []);
      setProjects(data.projects || []);
      if (data.settings) setSettings(data.settings);
      setLoadError(null);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Unable to connect to backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setActivePage(parsed.page);
      setSelectedProjectId(parsed.projectId);
      setTransitionKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToPage = (page: PageId, projectId: string | null = null) => {
    setActivePage(page);
    setSelectedProjectId(projectId);
    setTransitionKey((k) => k + 1);

    const targetHash =
      page === 'projects' && projectId ? `#/projects/${projectId}` : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestForService = (serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    navigateToPage('quote');
  };

  const handleRequestForProject = (projectTitle: string) => {
    setPreselectedNote(
      `Consultation request regarding a structural approach similar to ${projectTitle}.`,
    );
    navigateToPage('quote');
  };

  if (activePage === 'admin') {
    return (
      <>
        <AdminDashboard
          onExit={() => {
            fetchPublicData();
            navigateToPage('home');
          }}
          onPublicDataChanged={fetchPublicData}
        />
        <StructuraChatbot
          services={services}
          settings={settings}
          onJumpToQuote={() => navigateToPage('quote')}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#111827]">
      <Navbar
        activePage={activePage}
        onNavigate={(page) => navigateToPage(page)}
        onRequestConsultation={() => navigateToPage('quote')}
        isAdminView={false}
      />

      <main className="flex-1">
        {loadError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-center justify-between gap-4">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={fetchPublicData}
                className="px-3 py-1.5 text-xs font-semibold bg-amber-900 text-white rounded-lg cursor-pointer"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        <div key={transitionKey} className="animate-page-enter">
          {activePage === 'home' && (
            <HeroSection
              services={services}
              onExploreServices={() => navigateToPage('services')}
              onNavigatePage={(page) => navigateToPage(page)}
            />
          )}

          {activePage === 'about' && (
            <AboutSection onNextPage={() => navigateToPage('services')} />
          )}

          {activePage === 'services' && (
            loading ? (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-6">
                <div className="h-8 w-64 bg-slate-200 rounded-lg animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="h-56 bg-slate-200 rounded-2xl animate-pulse" />
                  <div className="h-56 bg-slate-200 rounded-2xl animate-pulse" />
                  <div className="h-56 bg-slate-200 rounded-2xl animate-pulse" />
                </div>
              </div>
            ) : (
              <ServicesSection
                services={services}
                onSelectServiceForQuote={handleRequestForService}
                onNextPage={() => navigateToPage('projects')}
              />
            )
          )}

          {activePage === 'projects' && (
            loading ? (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-6">
                <div className="h-8 w-64 bg-slate-200 rounded-lg animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
                  <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
                  <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
                </div>
              </div>
            ) : (
              <PortfolioSection
                projects={projects}
                selectedProjectId={selectedProjectId}
                onSelectProject={(projectId) => navigateToPage('projects', projectId)}
                onRequestConsultationForProject={handleRequestForProject}
                onNextPage={() => navigateToPage('quote')}
              />
            )
          )}

          {activePage === 'quote' && (
            <QuotePage
              services={services}
              settings={settings}
              preselectedService={preselectedService}
              preselectedNote={preselectedNote}
              onNextPage={() => navigateToPage('contact')}
            />
          )}

          {activePage === 'contact' && (
            <ContactPage
              settings={settings}
              onGoToQuote={() => navigateToPage('quote')}
              onBackHome={() => navigateToPage('home')}
            />
          )}
        </div>
      </main>

      <Footer
        services={services}
        settings={settings}
        onNavigate={(page) => navigateToPage(page)}
        onOpenAdmin={() => navigateToPage('admin')}
      />

      <StructuraChatbot
        services={services}
        settings={settings}
        onJumpToQuote={() => navigateToPage('quote')}
      />
    </div>
  );
}
