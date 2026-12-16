import fs from 'fs';
import path from 'path';
import type {
  ContactSettings,
  EnquiryItem,
  ProjectItem,
  ServiceItem,
} from '../src/types.ts';

export interface AdminCredential {
  salt: string;
  hash: string;
}

export interface StoreData {
  services: ServiceItem[];
  projects: ProjectItem[];
  enquiries: EnquiryItem[];
  settings: ContactSettings;
  adminCredential: AdminCredential | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_FILE = path.resolve(DATA_DIR, 'structura-store.json');

export function getUploadsDir(): string {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  return UPLOADS_DIR;
}

const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'srv-structural-design',
    order: 1,
    title: 'Structural Design & Analysis',
    shortDescription:
      'End-to-end 3D finite element modeling, seismic lateral stability analysis, and optimized structural framing for complex architecture.',
    fullDescription:
      'Comprehensive structural engineering from concept geometry through execution drawings. We evaluate gravity, wind, and seismic load paths using performance-based analytical models to achieve architectural openness without compromising structural safety.',
    iconKey: 'compass',
    deliverables: [
      '3D Finite Element & Dynamic Seismic Models',
      'Gravity, Wind & Lateral Load Calculations',
      'General Arrangement & Reinforcement Drawings',
      'Peer Review & Value Engineering Reports',
    ],
    applications: [
      'High-Rise Towers',
      'Cantilevered Villas',
      'Civic & Cultural Pavilions',
      'Mixed-Use Developments',
    ],
    sampleScopeNote:
      'Sample service scope for demonstration purposes by Ashbuild. Project-specific deliverables follow applicable local building codes.',
  },
  {
    id: 'srv-rcc-design',
    order: 2,
    title: 'RCC Design',
    shortDescription:
      'Precision reinforced and post-tensioned concrete systems engineered for crack control, long spans, and material efficiency.',
    fullDescription:
      'Detailed reinforced cement concrete (RCC) engineering for residential towers, commercial podiums, basements, and architectural cantilevers. Focuses on ductile detailing, flat slab punching-shear safety, and rebar congestion optimization.',
    iconKey: 'layers',
    deliverables: [
      'Post-Tensioned & Flat Slab Framing Design',
      'Ductile Shear Wall & Core Detailing',
      'Bar Bending Schedules & Construction Notes',
      'Basement Retaining & Water-Tight Concrete Design',
    ],
    applications: [
      'Multi-Storey Residential Buildings',
      'Commercial Podiums & Parking Decks',
      'Architectural Exposed Concrete Residences',
    ],
    sampleScopeNote:
      'Sample RCC engineering outline. Final reinforcement schedules depend on geotechnical and architectural inputs.',
  },
  {
    id: 'srv-steel-structure',
    order: 3,
    title: 'Steel Structure Design',
    shortDescription:
      'Long-span trusses, diagrid exoskeletons, composite decks, and moment-resisting steel frames tailored for rapid erection.',
    fullDescription:
      'Structural steel engineering spanning industrial clear-span portals, architectural skybridges, composite commercial frames, and space-frame roof canopies—designed for fabrication clarity, bolted/welded connection economy, and erection sequencing.',
    iconKey: 'grid',
    deliverables: [
      'Primary Steel Frame & Truss Analysis',
      'Moment & Braced Connection Engineering',
      'Composite Metal Deck & Shear Stud Detailing',
      'Fabrication Shop Drawing Review',
    ],
    applications: [
      'Long-Span Warehouses & Plants',
      'Commercial Atriums & Skybridges',
      'Composite High-Rise Structures',
    ],
    sampleScopeNote:
      'Sample structural steel specification overview for demonstration by Ashbuild.',
  },
  {
    id: 'srv-foundation-design',
    order: 4,
    title: 'Foundation Design',
    shortDescription:
      'Deep pile systems, piled rafts, isolated footings, and excavation shoring engineered around site geotechnical profiles.',
    fullDescription:
      'Soil-structure interaction engineering translating borehole geotechnical reports into resilient substructure systems. We calibrate settlement limits, uplift resistance, and groundwater hydrostatic design for challenging urban and coastal sites.',
    iconKey: 'anchor',
    deliverables: [
      'Raft, Mat & Piled-Raft Foundation Engineering',
      'Bored Cast-in-Situ Pile & Pile-Cap Schedules',
      'Deep Basement Shoring & Tieback Sequencing',
      'Soil-Structure Settlement Evaluation',
    ],
    applications: [
      'Soft Clay & Coastal Sites',
      'Deep Multi-Level Basements',
      'Heavy Industrial Equipment Pads',
    ],
    sampleScopeNote:
      'Sample geotechnical coordination scope. Final foundation selection follows certified site soil investigation.',
  },
  {
    id: 'srv-auditing-inspection',
    order: 5,
    title: 'Structural Auditing & Inspection',
    shortDescription:
      'Condition assessments, non-destructive testing coordination, distress diagnostics, and structural health reporting for existing assets.',
    fullDescription:
      'Objective forensic and periodic structural inspections for commercial, residential, and industrial facilities. Evaluates cracking, deflection, reinforcement corrosion, load-capacity reserves, and structural readiness prior to renovation or change of use.',
    iconKey: 'search',
    deliverables: [
      'Visual & Non-Destructive Testing (NDT) Evaluation',
      'Rebound Hammer, UPV & Half-Cell Potential Mapping',
      'Load Capacity & Reserve Strength Assessment',
      'Prioritized Remediation Roadmap',
    ],
    applications: [
      'Aging Commercial & Residential Assets',
      'Pre-Acquisition Technical Due Diligence',
      'Post-Incident Structural Safety Checks',
    ],
    sampleScopeNote:
      'Sample inspection protocol. On-site testing scope is tailored to building age, access, and structural typology.',
  },
  {
    id: 'srv-retrofitting',
    order: 6,
    title: 'Retrofitting & Rehabilitation',
    shortDescription:
      'Targeted seismic strengthening, CFRP wrapping, concrete jacketing, and adaptive-reuse structural upgrades.',
    fullDescription:
      'Extending the safe service life of existing buildings through minimally invasive strengthening interventions. Covers column jacketing, carbon-fiber polymer (FRP) flexural/shear strengthening, steel bracing insertion, and slab opening framing.',
    iconKey: 'refresh',
    deliverables: [
      'Seismic & Gravity Strengthening Schemes',
      'CFRP Laminate & Steel Jacketing Details',
      'Adaptive Reuse Slab & Core Modification Plans',
      'Phased Shoring & Propping Method Statements',
    ],
    applications: [
      'Heritage & Adaptive Reuse Buildings',
      'Floor Load Upgrades & Vertical Extensions',
      'Corrosion & Spalling Rehabilitation',
    ],
    sampleScopeNote:
      'Sample rehabilitation capability profile provided for demonstration purposes.',
  },
  {
    id: 'srv-construction-consultancy',
    order: 7,
    title: 'Construction Consultancy',
    shortDescription:
      'Technical supervision, rebar inspection, RFI resolution, and structural constructability advisory from excavation to topping-out.',
    fullDescription:
      'Dedicated site-level engineering support bridging structural drawings and contractor execution. We review temporary works, verify critical reinforcement placements prior to pours, assess concrete cube test trends, and resolve field tolerances quickly.',
    iconKey: 'building',
    deliverables: [
      'Pre-Pour Reinforcement & Formwork Inspections',
      'Technical RFI & Site Discrepancy Resolution',
      'Temporary Shoring & Erection Sequence Review',
      'Material Quality & Testing Compliance Tracking',
    ],
    applications: [
      'Turnkey Commercial Builds',
      'Custom Luxury Residences',
      'Industrial Facility Expansions',
    ],
    sampleScopeNote:
      'Sample consultancy engagement model; visit frequency is configured per project phase.',
  },
];

const SEED_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-veridian-tower',
    title: 'Meridian Diagrid Commercial Tower (Sample)',
    category: 'Commercial Buildings',
    location: 'Demonstration Concept · Metropolitan Business District',
    year: 'Sample Concept 2026',
    summary:
      'A 34-storey conceptual commercial tower showcasing an exposed perimeter steel diagrid paired with a post-tensioned concrete core.',
    challenge:
      'Achieve column-free 14-meter corner office floorplates while controlling wind-induced lateral drift and minimizing perimeter mullion obstruction.',
    engineeringSolution:
      'Modeled a composite steel diagrid exoskeleton transferring lateral wind and seismic forces cleanly to a deep piled-raft foundation, reducing interior column count by 40% in the sample design study.',
    gallery: [
      '/src/assets/images/hero_commercial_tower_1797439147377.jpg',
      '/src/assets/images/project_commercial_atrium_1797439147552.jpg',
      '/src/assets/images/about_structural_craft_1797439147039.jpg',
    ],
    specs: [
      { label: 'Classification', value: 'Sample Demonstration' },
      { label: 'Structural System', value: 'Perimeter Steel Diagrid + RCC Core' },
      { label: 'Typical Clear Span', value: '14.0 m Column-Free Lease Span' },
      { label: 'Foundation Concept', value: '2.4 m Piled-Raft Substructure' },
    ],
    featured: true,
    isSample: true,
  },
  {
    id: 'proj-cliffside-villa',
    title: 'Horizon Cantilever Residence (Sample)',
    category: 'Residential Buildings',
    location: 'Demonstration Concept · Coastal Ridge',
    year: 'Sample Concept 2026',
    summary:
      'Private multi-level architectural residence featuring an 8.5-meter post-tensioned concrete roof cantilever and suspended infinity terrace.',
    challenge:
      'Support dramatic ocean-facing cantilevers and floor-to-ceiling glazing on sloping fractured rock without visible drop beams or perimeter posts.',
    engineeringSolution:
      'Engineered concealed post-tensioned concrete spine walls anchored to rock-socketed micro-piles, balancing thermal expansion and long-term creep deflection.',
    gallery: [
      '/src/assets/images/project_residential_villa_1797439146052.jpg',
      '/src/assets/images/about_structural_craft_1797439147039.jpg',
    ],
    specs: [
      { label: 'Classification', value: 'Sample Demonstration' },
      { label: 'Primary Material', value: 'Fair-Faced Post-Tensioned RCC' },
      { label: 'Roof Cantilever', value: '8.5 m Unpropped Overhang' },
      { label: 'Foundation Concept', value: 'Rock-Socketed Anchored Footings' },
    ],
    featured: true,
    isSample: true,
  },
  {
    id: 'proj-apex-skybridge',
    title: 'Nexus Corporate Campus & Skybridge (Sample)',
    category: 'Commercial Buildings',
    location: 'Demonstration Concept · Innovation Quarter',
    year: 'Sample Concept 2025',
    summary:
      'Dual-wing commercial complex linked by a 38-meter enclosed Warren-truss steel skybridge and double-height cantilevered glass podium.',
    challenge:
      'Connect two independently oscillating tower frames at Level 6 without transferring differential lateral seismic drift across the glazed skybridge.',
    engineeringSolution:
      'Specified a pin-and-sliding elastomeric bearing assembly at one tower interface paired with a tuned structural steel Vierendeel-Warren hybrid truss.',
    gallery: [
      '/src/assets/images/project_commercial_atrium_1797439147552.jpg',
      '/src/assets/images/hero_commercial_tower_1797439147377.jpg',
    ],
    specs: [
      { label: 'Classification', value: 'Sample Demonstration' },
      { label: 'Skybridge Span', value: '38.0 m Clear Steel Truss' },
      { label: 'Movement Joint', value: 'Seismic Multi-Directional Bearings' },
      { label: 'Podium System', value: 'Composite Steel & RCC Transfer Deck' },
    ],
    featured: true,
    isSample: true,
  },
  {
    id: 'proj-vanguard-pavilion',
    title: 'Atlas Long-Span Logistics Pavilion (Sample)',
    category: 'Industrial Structures',
    location: 'Demonstration Concept · Port Logistics Corridor',
    year: 'Sample Concept 2025',
    summary:
      'High-bay automated assembly and logistics facility utilizing a 54-meter clear-span tubular steel space-frame roof and crane-girder portal.',
    challenge:
      'Accommodate dual 25-ton overhead bridge cranes and uninterrupted forklift aisles across a 54-meter clear span with strict slab flatness tolerances.',
    engineeringSolution:
      'Developed an optimized pitched tubular truss system paired with heavy-duty stepped steel crane columns and a laser-screeded steel-fiber reinforced floor slab.',
    gallery: [
      '/src/assets/images/project_industrial_span_1797439147421.jpg',
      '/src/assets/images/about_structural_craft_1797439147039.jpg',
    ],
    specs: [
      { label: 'Classification', value: 'Sample Demonstration' },
      { label: 'Clear Span', value: '54.0 m Column-Free Bay' },
      { label: 'Crane Capacity', value: 'Dual 25T Overhead Gantry Girders' },
      { label: 'Slab System', value: 'Steel-Fiber Reinforced Heavy Industrial' },
    ],
    featured: true,
    isSample: true,
  },
  {
    id: 'proj-estuary-bridge',
    title: 'Solstice Cable-Stayed Crossing (Sample)',
    category: 'Structural Design Projects',
    location: 'Demonstration Concept · Waterfront Transit Link',
    year: 'Sample Concept 2026',
    summary:
      'Signature twin-pylon cable-stayed pedestrian and transit bridge designed for aerodynamic stability and marine durability.',
    challenge:
      'Span a 140-meter navigation channel with minimal marine pier footprint while mitigating vortex-induced deck vibration.',
    engineeringSolution:
      'Analyzed tapered A-frame concrete pylons supporting a streamlined composite box-girder deck via semi-fan stay cables with marine-grade corrosion protection.',
    gallery: [
      '/src/assets/images/project_structural_bridge_1797439148189.jpg',
      '/src/assets/images/project_industrial_span_1797439147421.jpg',
    ],
    specs: [
      { label: 'Classification', value: 'Sample Demonstration' },
      { label: 'Main Span', value: '140.0 m Cable-Stayed Channel Span' },
      { label: 'Pylon Geometry', value: 'Tapered Post-Tensioned Concrete' },
      { label: 'Deck Profile', value: 'Aerodynamic Composite Box Girder' },
    ],
    featured: false,
    isSample: true,
  },
  {
    id: 'proj-atrium-pavilion',
    title: 'Kinetix Daylight Atrium & Truss Hall (Sample)',
    category: 'Structural Design Projects',
    location: 'Demonstration Concept · Cultural & Civic District',
    year: 'Sample Concept 2025',
    summary:
      'Sculptural fair-faced concrete colonnade crowned by a glazed tensioned steel skylight truss spanning a public civic gallery.',
    challenge:
      'Integrate MEP services, acoustic control, and glazed skylight framing into ultra-slender overhead steel members without heavy visual clutter.',
    engineeringSolution:
      'Designed custom tapered concrete wall piers supporting pre-cambered tension-rod triangular steel trusses with concealed gutter nodes.',
    gallery: [
      '/src/assets/images/about_structural_craft_1797439147039.jpg',
      '/src/assets/images/project_residential_villa_1797439146052.jpg',
    ],
    specs: [
      { label: 'Classification', value: 'Sample Demonstration' },
      { label: 'Roof Framing', value: 'Tensioned Steel Skylight Trusses' },
      { label: 'Vertical Support', value: 'Architectural Fair-Faced RCC Piers' },
      { label: 'Daylight Ratio', value: '62% Glazed Roof Aperture' },
    ],
    featured: false,
    isSample: true,
  },
];

const SEED_ENQUIRIES: EnquiryItem[] = [
  {
    id: 'enq-sample-1001',
    referenceCode: 'STR-1042',
    fullName: 'Sample Demonstration Enquiry (Alex Morgan)',
    phone: '+1 (555) 014-8920',
    email: 'sample.client@example.com',
    projectType: 'Commercial Building',
    projectLocation: 'Sample Metro District',
    requiredService: 'Structural Design & Analysis',
    projectBudget: '$500k – $2M Structural Scope',
    projectDescription:
      'Sample demonstration enquiry showing how incoming client requests appear in the STRUCTURA ENGINEERING Admin Dashboard for status tracking and team notes.',
    status: 'In Review',
    adminNotes: 'Sample entry by Ashbuild. Ready to test status transitions or create new live enquiries.',
    source: 'quote_form',
    createdAt: new Date('2026-12-14T10:15:00Z').toISOString(),
  },
];

const SEED_SETTINGS: ContactSettings = {
  companyName: 'STRUCTURA ENGINEERING',
  tagline: 'Precision-engineered structures built for endurance, safety, and architectural clarity.',
  email: 'consult@structura-demo.example',
  phone: '+1 (555) 019-4800',
  whatsappNumber: '15550194800',
  address: 'Sample Studio Placeholder — 420 Meridian Tower, Engineering District (Editable in Admin)',
  officeHours: 'Mon – Fri · 09:00 – 18:30 (Sample Hours)',
  demonstrationNotice:
    'Demonstration website by Ashbuild. All contact details, sample projects, and service briefs are editable placeholders.',
  socialLinks: {
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    x: 'https://x.com',
  },
};

let cache: StoreData | null = null;

function ensureStoreLoaded(): StoreData {
  if (cache) return cache;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  getUploadsDir();

  if (fs.existsSync(STORE_FILE)) {
    try {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      cache = {
        services: Array.isArray(parsed.services) && parsed.services.length > 0 ? parsed.services : SEED_SERVICES,
        projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : SEED_PROJECTS,
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : SEED_ENQUIRIES,
        settings: parsed.settings ? { ...SEED_SETTINGS, ...parsed.settings } : SEED_SETTINGS,
        adminCredential: parsed.adminCredential ?? null,
      };
      return cache;
    } catch (err) {
      console.error('Failed to read store file, initializing defaults:', err);
    }
  }

  cache = {
    services: SEED_SERVICES,
    projects: SEED_PROJECTS,
    enquiries: SEED_ENQUIRIES,
    settings: SEED_SETTINGS,
    adminCredential: null,
  };
  saveStore(cache);
  return cache;
}

export function getStore(): StoreData {
  return ensureStoreLoaded();
}

export function saveStore(next: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  cache = next;
  const tmpPath = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_FILE);
}
