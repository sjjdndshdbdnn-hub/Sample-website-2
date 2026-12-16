export type ServiceIconKey =
  | 'compass'
  | 'layers'
  | 'grid'
  | 'anchor'
  | 'search'
  | 'refresh'
  | 'building';

export interface ServiceItem {
  id: string;
  order: number;
  title: string;
  shortDescription: string;
  fullDescription: string;
  iconKey: ServiceIconKey;
  deliverables: string[];
  applications: string[];
  sampleScopeNote: string;
}

export type ProjectCategory =
  | 'Residential Buildings'
  | 'Commercial Buildings'
  | 'Industrial Structures'
  | 'Structural Design Projects';

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  location: string;
  year: string;
  summary: string;
  challenge: string;
  engineeringSolution: string;
  gallery: string[];
  specs: ProjectSpec[];
  featured: boolean;
  isSample: boolean;
}

export type EnquiryStatus =
  | 'New'
  | 'In Review'
  | 'Quoted'
  | 'Scheduled'
  | 'Archived';

export interface EnquiryItem {
  id: string;
  referenceCode: string;
  fullName: string;
  phone: string;
  email: string;
  projectType: string;
  projectLocation: string;
  requiredService: string;
  projectBudget: string;
  projectDescription: string;
  status: EnquiryStatus;
  adminNotes: string;
  source: 'quote_form' | 'ai_assistant';
  createdAt: string;
}

export interface ContactSettings {
  companyName: string;
  tagline: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  officeHours: string;
  demonstrationNotice: string;
  socialLinks: {
    linkedin: string;
    instagram: string;
    x: string;
  };
}

export interface PublicDataPayload {
  services: ServiceItem[];
  projects: ProjectItem[];
  settings: ContactSettings;
}

export interface AdminStats {
  totalEnquiries: number;
  newEnquiries: number;
  inReviewEnquiries: number;
  quotedEnquiries: number;
  totalProjects: number;
  totalServices: number;
}
