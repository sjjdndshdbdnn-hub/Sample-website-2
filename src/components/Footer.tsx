import React from 'react';
import { Lock, MessageCircle } from 'lucide-react';
import type { ContactSettings, ServiceItem } from '../types';
import type { PageId } from './Navbar';

interface FooterProps {
  services: ServiceItem[];
  settings: ContactSettings;
  onNavigate: (page: PageId) => void;
  onOpenAdmin: () => void;
}

export function Footer({
  services,
  settings,
  onNavigate,
  onOpenAdmin,
}: FooterProps) {
  const whatsappHref = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello STRUCTURA ENGINEERING, I would like to request structural engineering assistance.',
  )}`;

  return (
    <footer className="bg-[#050C1B] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-4">
            <span className="font-display text-lg font-bold tracking-[0.06em] text-white block">
              {settings.companyName}
            </span>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {settings.tagline}
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              {settings.demonstrationNotice}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Studio</span>
              </a>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-200 bg-white/5 hover:bg-white/15 border border-white/15 rounded-lg transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#FF8A5B]" />
                <span>Admin Dashboard</span>
              </button>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Pages
            </h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'about', label: 'About' },
                  { id: 'services', label: 'Services' },
                  { id: 'projects', label: 'Projects' },
                  { id: 'quote', label: 'Get a Quote' },
                  { id: 'contact', label: 'Contact' },
                ] as Array<{ id: PageId; label: string }>
              ).map((link) => (
                <li key={link.id}>
                  <a
                    href={`#/${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services List */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {services.slice(0, 7).map((srv) => (
                <li key={srv.id}>
                  <a
                    href="#/services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('services');
                    }}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {srv.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-3 space-y-3 text-sm">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Contact Information
            </h3>
            <p className="text-slate-400">{settings.phone}</p>
            <p className="text-slate-400 break-all">{settings.email}</p>
            <p className="text-slate-400 text-xs leading-relaxed">{settings.address}</p>

            <div className="pt-3 flex items-center gap-4 text-xs font-medium">
              <a
                href={settings.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-[#FF8A5B] transition-colors"
              >
                LinkedIn
              </a>
              <span className="text-slate-600">·</span>
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-[#FF8A5B] transition-colors"
              >
                Instagram
              </a>
              <span className="text-slate-600">·</span>
              <a
                href={settings.socialLinks.x}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-[#FF8A5B] transition-colors"
              >
                X
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            STRUCTURA ENGINEERING · Demonstration Website by Ashbuild · Sample Content Only
          </p>
          <p className="text-slate-400">
            Engineered with structural clarity and client confidence.
          </p>
        </div>
      </div>
    </footer>
  );
}
