import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import type { ContactSettings, ServiceItem } from '../types';
import { DynamicTrussOverlay, NextPageBar } from './DynamicStructuralBackdrop';

interface QuotePageProps {
  services: ServiceItem[];
  settings: ContactSettings;
  preselectedService: string;
  preselectedNote: string;
  onNextPage: () => void;
}

interface ContactPageProps {
  settings: ContactSettings;
  onGoToQuote: () => void;
  onBackHome: () => void;
}

const PROJECT_TYPES = [
  'Residential Building',
  'Commercial Building',
  'Industrial Structure',
  'Foundation / Substructure',
  'Structural Audit & Retrofitting',
  'Infrastructure / Special Structure',
];

export function QuotePage({
  services,
  settings,
  preselectedService,
  preselectedNote,
  onNextPage,
}: QuotePageProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState(PROJECT_TYPES[1]);
  const [projectLocation, setProjectLocation] = useState('');
  const [requiredService, setRequiredService] = useState(
    preselectedService || services[0]?.title || 'Structural Design & Analysis',
  );
  const [projectBudget, setProjectBudget] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{
    referenceCode: string;
    fullName: string;
    requiredService: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setRequiredService(preselectedService);
    }
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedNote) {
      setProjectDescription((prev) => (prev.trim() ? prev : preselectedNote));
    }
  }, [preselectedNote]);

  const validateClient = (): string | null => {
    if (fullName.trim().length < 2) return 'Please enter your full name.';
    if (!/^[+\d\s().-]{7,30}$/.test(phone.trim())) return 'Please enter a valid phone number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Please enter a valid email address.';
    if (projectLocation.trim().length < 2) return 'Please enter the project location.';
    if (!requiredService.trim()) return 'Please select a required engineering service.';
    if (projectDescription.trim().length < 10) {
      return 'Please describe your project requirements (at least 10 characters).';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateClient();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          projectType,
          projectLocation: projectLocation.trim(),
          requiredService,
          projectBudget: projectBudget.trim(),
          projectDescription: projectDescription.trim(),
          source: 'quote_form',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to submit enquiry.');
      }

      setSubmittedRef(data.enquiry);
      setFullName('');
      setPhone('');
      setEmail('');
      setProjectLocation('');
      setProjectBudget('');
      setProjectDescription('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello STRUCTURA ENGINEERING, I would like to discuss a structural engineering consultation.',
  )}`;

  return (
    <div>
      <section className="relative bg-[#081124] text-white pt-28 pb-16 overflow-hidden">
        <DynamicTrussOverlay />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF8A5B] mb-3">
            Project Quotation · Page 05
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Request a Structural Engineering Quotation
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-4 max-w-2xl leading-relaxed">
            Share your building typology, location, and scope. Enquiries are saved directly for
            our consultancy review queue.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-[#F4F6F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-10">
            {submittedRef ? (
              <div className="p-8 rounded-2xl bg-[#F6F8FB] border border-slate-200 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-600/10 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="font-display text-xl font-bold text-[#081124]">
                  Quotation Enquiry Received
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Thank you, <span className="font-semibold text-[#081124]">{submittedRef.fullName}</span>.
                  Your request for <span className="font-semibold text-[#081124]">{submittedRef.requiredService}</span>{' '}
                  has been recorded with reference{' '}
                  <span className="font-mono font-semibold text-[#FF5A1F]">{submittedRef.referenceCode}</span>.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#081124] hover:bg-[#122240] rounded-xl transition-colors cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="quote-name" className="block text-xs font-semibold text-[#081124] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Jordan Vance"
                      className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#081124]"
                    />
                  </div>

                  <div>
                    <label htmlFor="quote-phone" className="block text-xs font-semibold text-[#081124] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 555 019 4800"
                      className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#081124]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="quote-email" className="block text-xs font-semibold text-[#081124] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#081124]"
                    />
                  </div>

                  <div>
                    <label htmlFor="quote-location" className="block text-xs font-semibold text-[#081124] mb-1.5">
                      Project Location *
                    </label>
                    <input
                      id="quote-location"
                      type="text"
                      required
                      value={projectLocation}
                      onChange={(e) => setProjectLocation(e.target.value)}
                      placeholder="City / Region"
                      className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#081124]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="quote-type" className="block text-xs font-semibold text-[#081124] mb-1.5">
                      Project Type *
                    </label>
                    <select
                      id="quote-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#081124]"
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="quote-service" className="block text-xs font-semibold text-[#081124] mb-1.5">
                      Required Service *
                    </label>
                    <select
                      id="quote-service"
                      value={requiredService}
                      onChange={(e) => setRequiredService(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#081124]"
                    >
                      {services.map((srv) => (
                        <option key={srv.id} value={srv.title}>
                          {srv.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-budget" className="block text-xs font-semibold text-[#081124] mb-1.5">
                    Estimated Project Budget (Optional)
                  </label>
                  <input
                    id="quote-budget"
                    type="text"
                    value={projectBudget}
                    onChange={(e) => setProjectBudget(e.target.value)}
                    placeholder="e.g. $250k – $1M construction value or consultancy budget"
                    className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#081124]"
                  />
                </div>

                <div>
                  <label htmlFor="quote-description" className="block text-xs font-semibold text-[#081124] mb-1.5">
                    Project Description *
                  </label>
                  <textarea
                    id="quote-description"
                    rows={4}
                    required
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Share storey count, approximate floor area, structural material preference (RCC/steel), or inspection concerns..."
                    className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#081124]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-3.5 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>

          {/* Side Guidance Box */}
          <aside className="lg:col-span-4 bg-[#081124] text-white rounded-2xl p-7 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#FF8A5B] mb-2">
                What Helps Us Prepare Your Quote
              </p>
              <h2 className="font-display text-xl font-bold">
                Recommended Brief Details
              </h2>
            </div>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <span className="text-[#FF5A1F] font-bold">01.</span>
                <span>Building use, storey count, and approximate built-up floor area.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#FF5A1F] font-bold">02.</span>
                <span>Preferred structural system (RCC, steel, composite, or existing audit).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#FF5A1F] font-bold">03.</span>
                <span>Availability of architectural concept drawings or site soil reports.</span>
              </li>
            </ul>
            <div className="pt-4 border-t border-white/10">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Fast Message via WhatsApp</span>
              </a>
            </div>
          </aside>
        </div>
      </section>

      <NextPageBar
        eyebrow="Continue Journey · Page 06"
        title="Studio Address, Direct Contacts & Consultation Hours"
        buttonLabel="Go to Contact Page"
        onNext={onNextPage}
      />
    </div>
  );
}

export function ContactPage({
  settings,
  onGoToQuote,
  onBackHome,
}: ContactPageProps) {
  const whatsappHref = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello STRUCTURA ENGINEERING, I would like to schedule a structural engineering consultation.',
  )}`;

  return (
    <div>
      <section className="relative bg-[#081124] text-white pt-28 pb-16 overflow-hidden">
        <DynamicTrussOverlay />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF8A5B] mb-3">
            Direct Contact · Page 06
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Connect With Our Structural Engineering Studio
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-4 max-w-2xl leading-relaxed">
            {settings.demonstrationNotice}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F4F6F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#081124] text-[#FF8A5B] flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <h2 className="font-display text-base font-bold text-[#081124]">
                Telephone (Sample)
              </h2>
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                className="text-sm font-medium text-slate-700 hover:text-[#FF5A1F] block"
              >
                {settings.phone}
              </a>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#081124] text-[#FF8A5B] flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="font-display text-base font-bold text-[#081124]">
                Email Address (Sample)
              </h2>
              <a
                href={`mailto:${settings.email}`}
                className="text-sm font-medium text-slate-700 hover:text-[#FF5A1F] break-all block"
              >
                {settings.email}
              </a>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#081124] text-[#FF8A5B] flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h2 className="font-display text-base font-bold text-[#081124]">
                Studio Location (Editable Placeholder)
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{settings.address}</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#081124] text-[#FF8A5B] flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="font-display text-base font-bold text-[#081124]">
                Consultation Hours
              </h2>
              <p className="text-sm text-slate-600">{settings.officeHours}</p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#081124] text-white rounded-2xl p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#FF8A5B]">
                Direct Channels
              </p>
              <h2 className="font-display text-2xl font-bold">
                Start a Project Discussion
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Reach our team immediately via WhatsApp, submit a structured engineering
                quotation brief, or ask Structura AI Assistant in the bottom-right corner.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={onGoToQuote}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl transition-colors cursor-pointer"
              >
                <span>Open Quotation Form</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <NextPageBar
        eyebrow="Return to Start"
        title="Back to STRUCTURA ENGINEERING Home"
        buttonLabel="Return to Home Page"
        onNext={onBackHome}
      />
    </div>
  );
}
