import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Edit3,
  FileText,
  Lock,
  LogOut,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AdminStats,
  ContactSettings,
  EnquiryItem,
  EnquiryStatus,
  ProjectCategory,
  ProjectItem,
  ServiceIconKey,
  ServiceItem,
} from '../types';
import { ArchitecturalImage } from './ServiceIcon';

interface AdminDashboardProps {
  onExit: () => void;
  onPublicDataChanged: () => void;
}

type AdminTab = 'overview' | 'enquiries' | 'projects' | 'services' | 'settings';

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'In Review',
  'Quoted',
  'Scheduled',
  'Archived',
];

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Residential Buildings',
  'Commercial Buildings',
  'Industrial Structures',
  'Structural Design Projects',
];

const ICON_KEYS: ServiceIconKey[] = [
  'compass',
  'layers',
  'grid',
  'anchor',
  'search',
  'refresh',
  'building',
];

export function AdminDashboard({
  onExit,
  onPublicDataChanged,
}: AdminDashboardProps) {
  // Auth token kept strictly in JS memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configuredViaEnv: boolean;
    claimed: boolean;
  }>({ loading: true, configuredViaEnv: false, claimed: true });

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [settings, setSettings] = useState<ContactSettings | null>(null);
  const [stats, setStats] = useState<AdminStats>({
    totalEnquiries: 0,
    newEnquiries: 0,
    inReviewEnquiries: 0,
    quotedEnquiries: 0,
    totalProjects: 0,
    totalServices: 0,
  });

  // Enquiry Filtering & Notes
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [editingEnquiryNotes, setEditingEnquiryNotes] = useState<Record<string, string>>({});

  // Project Modal State
  const [projectEditor, setProjectEditor] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Service Modal State
  const [serviceEditor, setServiceEditor] = useState<ServiceItem | null>(null);
  const [isNewService, setIsNewService] = useState(false);

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((res) => res.json())
      .then((data) => {
        setAuthStatus({
          loading: false,
          configuredViaEnv: Boolean(data.configuredViaEnv),
          claimed: Boolean(data.claimed),
        });
      })
      .catch(() => {
        setAuthStatus({ loading: false, configuredViaEnv: false, claimed: true });
      });
  }, []);

  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      if (!token) throw new Error('Not authenticated');
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (typeof init.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...init, headers });
      if (res.status === 401) {
        setToken(null);
        throw new Error('Admin session expired. Please sign in again.');
      }
      return res;
    },
    [token],
  );

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const res = await authFetch('/api/admin/dashboard');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load dashboard.');
      setEnquiries(data.enquiries || []);
      setProjects(data.projects || []);
      setServices(data.services || []);
      setSettings(data.settings || null);
      setStats(data.stats);
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load admin data.',
      });
    } finally {
      setLoadingData(false);
    }
  }, [token, authFetch]);

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
  }, [token, loadDashboard]);

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcodeInput.length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to set admin passcode.');
      setToken(data.token);
      setAuthStatus((prev) => ({ ...prev, claimed: true }));
      setPasscodeInput('');
      setConfirmPasscodeInput('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcodeInput.trim()) {
      setAuthError('Enter your admin passcode.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid passcode.');
      setToken(data.token);
      setPasscodeInput('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUpdateEnquiry = async (
    id: string,
    payload: { status?: EnquiryStatus; adminNotes?: string },
  ) => {
    try {
      const res = await authFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed.');
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
      setStats(data.stats);
      setBannerMessage({ type: 'success', text: `Enquiry ${data.enquiry.referenceCode} updated.` });
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update enquiry.',
      });
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      setStats(data.stats);
      setBannerMessage({ type: 'success', text: 'Enquiry removed.' });
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete enquiry.',
      });
    }
  };

  const handlePhotoUpload = async (file: File) => {
    if (!projectEditor) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setBannerMessage({ type: 'error', text: 'Only JPG, PNG, or WebP photos are supported.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setBannerMessage({ type: 'error', text: 'Image must be 5MB or smaller.' });
      return;
    }

    setUploadingPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl, filename: file.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');

      setProjectEditor((prev) =>
        prev ? { ...prev, gallery: [data.url, ...prev.gallery] } : prev,
      );
      setBannerMessage({ type: 'success', text: 'Photograph uploaded to project gallery.' });
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectEditor) return;

    try {
      const url = isNewProject
        ? '/api/admin/projects'
        : `/api/admin/projects/${projectEditor.id}`;
      const method = isNewProject ? 'POST' : 'PUT';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(projectEditor),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save project.');

      if (isNewProject) {
        setProjects((prev) => [data.project, ...prev]);
      } else {
        setProjects((prev) => prev.map((p) => (p.id === data.project.id ? data.project : p)));
      }
      setStats(data.stats);
      setProjectEditor(null);
      onPublicDataChanged();
      setBannerMessage({ type: 'success', text: 'Project saved and published.' });
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save project.',
      });
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete project.');
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setStats(data.stats);
      onPublicDataChanged();
      setBannerMessage({ type: 'success', text: 'Project deleted.' });
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete project.',
      });
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceEditor) return;

    try {
      const url = isNewService
        ? '/api/admin/services'
        : `/api/admin/services/${serviceEditor.id}`;
      const method = isNewService ? 'POST' : 'PUT';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(serviceEditor),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save service.');

      if (isNewService) {
        setServices((prev) => [...prev, data.service]);
      } else {
        setServices((prev) => prev.map((s) => (s.id === data.service.id ? data.service : s)));
      }
      setStats(data.stats);
      setServiceEditor(null);
      onPublicDataChanged();
      setBannerMessage({ type: 'success', text: 'Service updated on public site.' });
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save service.',
      });
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete service.');
      setServices((prev) => prev.filter((s) => s.id !== id));
      setStats(data.stats);
      onPublicDataChanged();
      setBannerMessage({ type: 'success', text: 'Service removed.' });
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete service.',
      });
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save contact settings.');
      setSettings(data.settings);
      onPublicDataChanged();
      setBannerMessage({ type: 'success', text: 'Contact and studio information saved.' });
    } catch (err: unknown) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update settings.',
      });
    }
  };

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchesStatus =
        enquiryStatusFilter === 'All' || item.status === enquiryStatusFilter;
      const q = enquirySearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.requiredService.toLowerCase().includes(q) ||
        item.projectLocation.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [enquiries, enquirySearch, enquiryStatusFilter]);

  // Auth Gate Screen
  if (!token) {
    return (
      <div className="min-h-screen bg-[#081124] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-bold tracking-[0.06em] text-[#081124]">
              STRUCTURA ENGINEERING
            </span>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#081124] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Site</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="w-11 h-11 rounded-xl bg-[#081124] text-white flex items-center justify-center mb-3">
              <Lock className="w-5 h-5 text-[#FF8A5B]" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#081124]">
              {authStatus.loading
                ? 'Checking Admin Access...'
                : !authStatus.claimed
                  ? 'Claim Admin Passcode'
                  : 'Admin Console Sign-In'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {!authStatus.claimed
                ? 'Set an initial server-hashed administrator passcode (minimum 8 characters) to lock and access the STRUCTURA dashboard.'
                : 'Enter your administrator passcode to manage enquiries, portfolio projects, services, and contact settings.'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          {!authStatus.loading && !authStatus.claimed ? (
            <form onSubmit={handleFirstRunSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                  Create Admin Passcode *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#081124]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                  Confirm Passcode *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPasscodeInput}
                  onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#081124]"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl transition-colors cursor-pointer"
              >
                {authSubmitting ? 'Saving Passcode...' : 'Claim Admin Access'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                  Administrator Passcode
                </label>
                <input
                  type="password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="w-full px-4 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#081124]"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting || authStatus.loading}
                className="w-full py-3 text-sm font-semibold text-white bg-[#081124] hover:bg-[#122240] rounded-xl transition-colors cursor-pointer"
              >
                {authSubmitting ? 'Verifying...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#081124] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-5 border-b border-white/10">
            <p className="font-display text-sm font-bold tracking-[0.06em]">
              STRUCTURA ADMIN
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Consultancy Operations Console
            </p>
          </div>

          <nav className="p-3 space-y-1">
            {[
              { id: 'overview', label: 'Overview & Stats', icon: BarChart3 },
              { id: 'enquiries', label: 'Customer Enquiries', icon: FileText },
              { id: 'projects', label: 'Projects & Gallery', icon: Building2 },
              { id: 'services', label: 'Services & Scope', icon: Briefcase },
              { id: 'settings', label: 'Contact Information', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id as AdminTab)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FF5A1F] text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={onExit}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-200 bg-white/5 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View Public Website</span>
          </button>
          <button
            type="button"
            onClick={() => setToken(null)}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              Admin Console / <span className="text-[#081124] font-medium capitalize">{activeTab}</span>
            </p>
            <h1 className="font-display text-xl font-bold text-[#081124]">
              {activeTab === 'overview' && 'Consultancy Overview & Enquiry Metrics'}
              {activeTab === 'enquiries' && 'Customer Quotation Enquiries'}
              {activeTab === 'projects' && 'Portfolio Projects & Photographs'}
              {activeTab === 'services' && 'Engineering Services Management'}
              {activeTab === 'settings' && 'Studio Contact & Branding Settings'}
            </h1>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            className="px-4 py-2 text-xs font-semibold text-[#081124] bg-[#F4F6F9] hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            {loadingData ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </header>

        <div className="p-6 space-y-6 max-w-6xl w-full">
          {bannerMessage && (
            <div
              className={`flex items-center justify-between gap-4 px-4 py-3 rounded-xl border text-sm ${
                bannerMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{bannerMessage.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setBannerMessage(null)}
                className="text-xs font-semibold opacity-75 hover:opacity-100 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Enquiries', value: stats.totalEnquiries, sub: 'All incoming leads' },
                  { label: 'New Enquiries', value: stats.newEnquiries, sub: 'Awaiting review' },
                  { label: 'In Review / Quoted', value: stats.inReviewEnquiries + stats.quotedEnquiries, sub: 'Active pipeline' },
                  { label: 'Portfolio Projects', value: stats.totalProjects, sub: `${stats.totalServices} active services` },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white border border-slate-200 rounded-2xl p-5"
                  >
                    <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                    <p className="font-display text-3xl font-bold text-[#081124] mt-2 tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#081124]">
                    Recent Customer Enquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className="text-xs font-semibold text-[#FF5A1F] hover:underline cursor-pointer"
                  >
                    Manage All Enquiries
                  </button>
                </div>
                <div className="divide-y divide-slate-200">
                  {enquiries.slice(0, 5).map((enq) => (
                    <div
                      key={enq.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#081124]">
                          {enq.fullName}{' '}
                          <span className="font-mono text-xs text-slate-400 ml-1">
                            {enq.referenceCode}
                          </span>
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {enq.requiredService} · {enq.projectLocation}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#081124] tabular-nums">
                        Status: {enq.status}
                      </span>
                    </div>
                  ))}
                  {enquiries.length === 0 && (
                    <p className="px-6 py-8 text-sm text-slate-500 text-center">
                      No customer enquiries recorded yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ENQUIRIES TAB */}
          {activeTab === 'enquiries' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search by name, reference, email, service, or location..."
                    className="w-full pl-10 pr-4 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#081124]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', ...ENQUIRY_STATUSES] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setEnquiryStatusFilter(status)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                        enquiryStatusFilter === status
                          ? 'bg-[#081124] text-white'
                          : 'bg-[#F4F6F9] text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {filteredEnquiries.map((enq) => {
                  const notesValue =
                    editingEnquiryNotes[enq.id] !== undefined
                      ? editingEnquiryNotes[enq.id]
                      : enq.adminNotes;
                  return (
                    <div
                      key={enq.id}
                      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-200 pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                            <span className="font-mono font-semibold text-[#FF5A1F]">
                              {enq.referenceCode}
                            </span>
                            <span>·</span>
                            <span>
                              {enq.source === 'ai_assistant' ? 'Submitted via AI Assistant' : 'Quote Form'}
                            </span>
                            <span>·</span>
                            <span className="tabular-nums">
                              {new Date(enq.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#081124]">
                            {enq.fullName}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 mt-1">
                            {enq.email} · {enq.phone} · {enq.projectLocation}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for ${enq.fullName}`}
                            value={enq.status}
                            onChange={(e) =>
                              handleUpdateEnquiry(enq.id, {
                                status: e.target.value as EnquiryStatus,
                              })
                            }
                            className="px-3 py-2 text-xs font-semibold bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#081124]"
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            aria-label="Delete enquiry"
                            onClick={() => handleDeleteEnquiry(enq.id)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                        <div>
                          <p className="text-slate-500 text-xs">Required Service</p>
                          <p className="font-semibold text-[#081124] mt-0.5">{enq.requiredService}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs">Project Type</p>
                          <p className="font-semibold text-[#081124] mt-0.5">{enq.projectType}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs">Budget Note</p>
                          <p className="font-semibold text-[#081124] mt-0.5">
                            {enq.projectBudget || 'Not specified'}
                          </p>
                        </div>
                      </div>

                      <div className="text-sm text-slate-700 bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-4">
                        {enq.projectDescription}
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          value={notesValue}
                          onChange={(e) =>
                            setEditingEnquiryNotes((prev) => ({
                              ...prev,
                              [enq.id]: e.target.value,
                            }))
                          }
                          placeholder="Internal engineering review notes..."
                          className="flex-1 px-3.5 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#081124]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateEnquiry(enq.id, { adminNotes: notesValue })
                          }
                          className="px-4 py-2 text-xs font-semibold text-white bg-[#081124] hover:bg-[#122240] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Save Notes
                        </button>
                      </div>
                    </div>
                  );
                })}

                {filteredEnquiries.length === 0 && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
                    No matching enquiries found.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">
                  Manage portfolio case studies, categories, and uploaded architectural photography.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewProject(true);
                    setProjectEditor({
                      id: '',
                      title: '',
                      category: 'Commercial Buildings',
                      location: 'Demonstration Concept',
                      year: 'Sample Concept 2026',
                      summary: '',
                      challenge: '',
                      engineeringSolution: '',
                      gallery: ['/src/assets/images/project_commercial_atrium_1797439147552.jpg'],
                      specs: [
                        { label: 'Classification', value: 'Sample Demonstration' },
                        { label: 'Structural System', value: 'RCC & Steel Composite' },
                      ],
                      featured: false,
                      isSample: true,
                    });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div className="aspect-[16/9] bg-[#081124]">
                      <ArchitecturalImage
                        src={proj.gallery[0] || ''}
                        alt={proj.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={proj.title}
                      />
                    </div>
                    <div className="p-5 space-y-2 flex-1">
                      <p className="text-xs text-[#FF5A1F] font-semibold">
                        {proj.category} · {proj.isSample ? 'Sample' : proj.year}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#081124]">
                        {proj.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{proj.summary}</p>
                    </div>
                    <div className="px-5 py-3.5 border-t border-slate-200 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewProject(false);
                          setProjectEditor(JSON.parse(JSON.stringify(proj)));
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#081124] bg-[#F4F6F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(proj.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SERVICES TAB */}
          {activeTab === 'services' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">
                  Update engineering service cards, descriptions, and deliverables displayed on the site.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewService(true);
                    setServiceEditor({
                      id: '',
                      order: services.length + 1,
                      title: '',
                      shortDescription: '',
                      fullDescription: '',
                      iconKey: 'compass',
                      deliverables: ['3D Structural Modeling & Calculations'],
                      applications: ['Commercial & Residential Projects'],
                      sampleScopeNote: 'Sample service scope for demonstration purposes by Ashbuild.',
                    });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Service</span>
                </button>
              </div>

              <div className="space-y-3">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-xs text-slate-400">
                        Service {String(srv.order).padStart(2, '0')}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#081124]">
                        {srv.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1">
                        {srv.shortDescription}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewService(false);
                          setServiceEditor(JSON.parse(JSON.stringify(srv)));
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#081124] bg-[#F4F6F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTACT SETTINGS TAB */}
          {activeTab === 'settings' && settings && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={settings.companyName}
                    onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                    Telephone Display
                  </label>
                  <input
                    type="text"
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                    WhatsApp Number (Digits Only with Country Code)
                  </label>
                  <input
                    type="text"
                    value={settings.whatsappNumber}
                    onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                  Studio Address
                </label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                    Office Hours
                  </label>
                  <input
                    type="text"
                    value={settings.officeHours}
                    onChange={(e) => setSettings({ ...settings, officeHours: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#081124] mb-1.5">
                    Footer Closing Tagline
                  </label>
                  <input
                    type="text"
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-3 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl transition-colors cursor-pointer"
              >
                Save Contact Settings
              </button>
            </form>
          )}
        </div>
      </main>

      {/* PROJECT EDITOR MODAL */}
      {projectEditor && (
        <div className="fixed inset-0 z-50 bg-[#081124]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProject}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="font-display text-xl font-bold text-[#081124]">
                {isNewProject ? 'Add Portfolio Project' : 'Edit Portfolio Project'}
              </h3>
              <button
                type="button"
                onClick={() => setProjectEditor(null)}
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={projectEditor.title}
                  onChange={(e) => setProjectEditor({ ...projectEditor, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1">
                  Category *
                </label>
                <select
                  value={projectEditor.category}
                  onChange={(e) =>
                    setProjectEditor({
                      ...projectEditor,
                      category: e.target.value as ProjectCategory,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                >
                  {PROJECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={projectEditor.location}
                  onChange={(e) =>
                    setProjectEditor({ ...projectEditor, location: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1">
                  Year / Label
                </label>
                <input
                  type="text"
                  value={projectEditor.year}
                  onChange={(e) => setProjectEditor({ ...projectEditor, year: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#081124] mb-1">
                Project Summary *
              </label>
              <textarea
                rows={2}
                required
                value={projectEditor.summary}
                onChange={(e) => setProjectEditor({ ...projectEditor, summary: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1">
                  Structural Challenge
                </label>
                <textarea
                  rows={3}
                  value={projectEditor.challenge}
                  onChange={(e) =>
                    setProjectEditor({ ...projectEditor, challenge: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1">
                  Engineering Solution
                </label>
                <textarea
                  rows={3}
                  value={projectEditor.engineeringSolution}
                  onChange={(e) =>
                    setProjectEditor({ ...projectEditor, engineeringSolution: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            {/* Project Photo Upload & Gallery */}
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#081124]">
                  Project Photographs ({projectEditor.gallery.length})
                </label>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#081124] hover:bg-[#122240] rounded-lg cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingPhoto}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handlePhotoUpload(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-3">
                {projectEditor.gallery.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative w-24 h-16 rounded-lg overflow-hidden border border-slate-200">
                    <ArchitecturalImage src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={() =>
                        setProjectEditor({
                          ...projectEditor,
                          gallery: projectEditor.gallery.filter((_, i) => i !== idx),
                        })
                      }
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center text-xs cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setProjectEditor(null)}
                className="px-4 py-2 text-sm text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl cursor-pointer"
              >
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SERVICE EDITOR MODAL */}
      {serviceEditor && (
        <div className="fixed inset-0 z-50 bg-[#081124]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveService}
            className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="font-display text-xl font-bold text-[#081124]">
                {isNewService ? 'Add Service' : 'Edit Service'}
              </h3>
              <button
                type="button"
                onClick={() => setServiceEditor(null)}
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1">
                  Service Title *
                </label>
                <input
                  type="text"
                  required
                  value={serviceEditor.title}
                  onChange={(e) => setServiceEditor({ ...serviceEditor, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#081124] mb-1">
                  Icon Style
                </label>
                <select
                  value={serviceEditor.iconKey}
                  onChange={(e) =>
                    setServiceEditor({
                      ...serviceEditor,
                      iconKey: e.target.value as ServiceIconKey,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
                >
                  {ICON_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#081124] mb-1">
                Short Card Description *
              </label>
              <textarea
                rows={2}
                required
                value={serviceEditor.shortDescription}
                onChange={(e) =>
                  setServiceEditor({ ...serviceEditor, shortDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#081124] mb-1">
                Full Engineering Scope Description
              </label>
              <textarea
                rows={3}
                value={serviceEditor.fullDescription}
                onChange={(e) =>
                  setServiceEditor({ ...serviceEditor, fullDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#081124] mb-1">
                Key Deliverables (one per line)
              </label>
              <textarea
                rows={3}
                value={serviceEditor.deliverables.join('\n')}
                onChange={(e) =>
                  setServiceEditor({
                    ...serviceEditor,
                    deliverables: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setServiceEditor(null)}
                className="px-4 py-2 text-sm text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#e54b12] rounded-xl cursor-pointer"
              >
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
