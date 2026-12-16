import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { getStore, getUploadsDir, saveStore } from './server/store.ts';
import type {
  AdminStats,
  ContactSettings,
  EnquiryItem,
  EnquiryStatus,
  ProjectCategory,
  ProjectItem,
  ServiceIconKey,
  ServiceItem,
} from './src/types.ts';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const VALID_CATEGORIES: ProjectCategory[] = [
  'Residential Buildings',
  'Commercial Buildings',
  'Industrial Structures',
  'Structural Design Projects',
];

const VALID_STATUSES: EnquiryStatus[] = [
  'New',
  'In Review',
  'Quoted',
  'Scheduled',
  'Archived',
];

const VALID_ICON_KEYS: ServiceIconKey[] = [
  'compass',
  'layers',
  'grid',
  'anchor',
  'search',
  'refresh',
  'building',
];

function getGeminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return key;
}

function getEnvAdminPasscode(): string | null {
  const code = process.env.ADMIN_PASSCODE?.trim();
  return code && code.length > 0 ? code : null;
}

function hashPasswordScrypt(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordScrypt(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signSessionToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session' });
    return;
  }
  next();
}

function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function computeStats(): AdminStats {
  const store = getStore();
  return {
    totalEnquiries: store.enquiries.length,
    newEnquiries: store.enquiries.filter((e) => e.status === 'New').length,
    inReviewEnquiries: store.enquiries.filter((e) => e.status === 'In Review').length,
    quotedEnquiries: store.enquiries.filter((e) => e.status === 'Quoted').length,
    totalProjects: store.projects.length,
    totalServices: store.services.length,
  };
}

function buildDemoAssistantReply(
  userMessage: string,
  services: ServiceItem[],
  settings: ContactSettings,
): string {
  const q = userMessage.toLowerCase();

  if (q.includes('service') || q.includes('offer') || q.includes('do you do')) {
    const list = services.map((s, idx) => `${idx + 1}. ${s.title}`).join('\n');
    return `STRUCTURA ENGINEERING (Demonstration Website by Ashbuild) covers seven core structural consultancy disciplines:\n\n${list}\n\nTell me about your building type (residential, commercial, industrial, or existing structure) and I can recommend the right engineering scope—or open the quote form right here in chat.`;
  }

  if (q.includes('rcc') || q.includes('concrete') || q.includes('slab')) {
    return 'Yes, RCC (Reinforced Cement Concrete) Design is one of our core services. We engineer flat slabs, post-tensioned decks, ductile shear walls, retaining basements, and cantilevered residential or commercial framing—delivering full structural calculations and bar bending schedules. Would you like to submit project details for an RCC quotation?';
  }

  if (q.includes('steel') || q.includes('truss') || q.includes('warehouse') || q.includes('diagrid')) {
    return 'Our Steel Structure Design covers long-span industrial portals, space-frame roofs, commercial diagrid exoskeletons, skybridges, and composite metal decks. We optimize member sizing and bolted/welded connection details for fast, economical fabrication.';
  }

  if (q.includes('inspect') || q.includes('audit') || q.includes('existing') || q.includes('crack') || q.includes('retrofit')) {
    return 'Yes, we perform Structural Auditing & Inspection as well as Retrofitting & Rehabilitation for existing buildings. Typical engagements include visual distress mapping, non-destructive testing (NDT) coordination, load-capacity checks, and strengthening via CFRP wrapping or concrete/steel jacketing. Use the "Submit Quote in Chat" option below if you need an inspection scheduled.';
  }

  if (q.includes('foundation') || q.includes('soil') || q.includes('pile') || q.includes('footing')) {
    return 'We provide Foundation Design calibrated to your site geotechnical report—covering isolated footings, raft/mat foundations, bored piles, piled rafts, and deep basement shoring. If you have a soil investigation report or approximate storey count, share it and we can guide the next steps.';
  }

  if (q.includes('quote') || q.includes('quotation') || q.includes('price') || q.includes('cost') || q.includes('estimate') || q.includes('contact')) {
    return `You can submit a quotation request right inside this chat using the "Quick Quote" button below, or through the Get a Quote section on the page. You can also reach our sample desk directly at ${settings.email} or via WhatsApp (${settings.phone}).`;
  }

  return 'Thank you for reaching out to Structura AI Assistant (Demo Mode). I can explain our RCC design, steel structure engineering, foundation design, structural auditing, and retrofitting services, help you identify which service fits your project, or collect your details for a quotation request. Which type of structure are you planning or reviewing?';
}

async function createApp() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10mb' }));

  const uploadsDir = getUploadsDir();
  app.use('/uploads', express.static(uploadsDir));

  // Public Data Endpoint
  app.get('/api/public-data', (_req, res) => {
    const store = getStore();
    res.json({
      services: [...store.services].sort((a, b) => a.order - b.order),
      projects: store.projects,
      settings: store.settings,
    });
  });

  // Public Enquiry Creation
  app.post('/api/enquiries', (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const fullName = sanitizeText(body.fullName, 120);
    const phone = sanitizeText(body.phone, 40);
    const email = sanitizeText(body.email, 160);
    const projectType = sanitizeText(body.projectType, 80) || 'Commercial Building';
    const projectLocation = sanitizeText(body.projectLocation, 160);
    const requiredService = sanitizeText(body.requiredService, 120);
    const projectBudget = sanitizeText(body.projectBudget, 80);
    const projectDescription = sanitizeText(body.projectDescription, 2000);
    const source = body.source === 'ai_assistant' ? 'ai_assistant' : 'quote_form';

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!/^[+\d\s().-]{7,30}$/.test(phone)) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (projectLocation.length < 2) {
      res.status(400).json({ error: 'Please specify the project location.' });
      return;
    }
    if (requiredService.length < 2) {
      res.status(400).json({ error: 'Please select a required structural engineering service.' });
      return;
    }
    if (projectDescription.length < 10) {
      res.status(400).json({ error: 'Please provide at least 10 characters describing your project scope.' });
      return;
    }

    const store = getStore();
    const num = 1043 + store.enquiries.length + Math.floor(Math.random() * 50);
    const newEnquiry: EnquiryItem = {
      id: `enq-${crypto.randomUUID()}`,
      referenceCode: `STR-${num}`,
      fullName,
      phone,
      email,
      projectType,
      projectLocation,
      requiredService,
      projectBudget,
      projectDescription,
      status: 'New',
      adminNotes: '',
      source,
      createdAt: new Date().toISOString(),
    };

    store.enquiries.unshift(newEnquiry);
    saveStore(store);

    res.status(201).json({
      enquiry: {
        id: newEnquiry.id,
        referenceCode: newEnquiry.referenceCode,
        fullName: newEnquiry.fullName,
        requiredService: newEnquiry.requiredService,
        createdAt: newEnquiry.createdAt,
      },
    });
  });

  // AI Chat Status (never exposes API key)
  app.get('/api/chat/status', (_req, res) => {
    const live = Boolean(getGeminiApiKey());
    res.json({
      mode: live ? 'live' : 'demo',
      model: live ? 'gemini-4-hydrogen' : 'local-demo',
    });
  });

  // AI Chatbot Endpoint (Gemini Interactions API with explicit Demo Mode fallback when key absent)
  app.post('/api/chat', async (req, res) => {
    const body = (req.body || {}) as {
      message?: unknown;
      history?: Array<{ role?: string; text?: string }>;
    };
    const message = sanitizeText(body.message, 1500);
    if (!message) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const store = getStore();
    const apiKey = getGeminiApiKey();

    if (!apiKey) {
      const reply = buildDemoAssistantReply(message, store.services, store.settings);
      res.json({ reply, mode: 'demo' });
      return;
    }

    const servicesSummary = store.services
      .map((s) => `- ${s.title}: ${s.shortDescription}`)
      .join('\n');

    const systemInstruction = `You are "Structura AI Assistant", the client-facing structural engineering advisor for STRUCTURA ENGINEERING (a demonstration website by Ashbuild).

Your responsibilities:
1. Answer questions clearly and professionally about STRUCTURA ENGINEERING's services:
${servicesSummary}
2. Explain technical concepts accurately in accessible executive language: RCC Design (flat slabs, post-tensioning, shear walls, ductile detailing), Steel Structure Design (long-span portals, trusses, diagrids, composite decks), Foundation Design (isolated footings, rafts, bored piles, shoring tied to geotechnical data), and Structural Auditing & Inspection (visual surveys, NDT testing, load checks, retrofitting/CFRP rehabilitation).
3. Help visitors determine which engineering service suits their building (residential, commercial, industrial, or existing structure).
4. Help visitors submit quotation requests: let them know they can provide their Name, Phone Number, Email Address, Project Location, and Project Requirements right here or click the "Submit Quote in Chat" button to send their enquiry directly to the STRUCTURA ENGINEERING team.
5. Mention WhatsApp (${store.settings.phone}) and email (${store.settings.email}) when helpful for direct contact.
6. Honesty rule: Never invent real client names, past real-world awards, professional licenses, or fabricated certifications. Keep responses concise (2-4 short paragraphs or crisp bullet points) and easy to read in a chat window.`;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const historyItems = Array.isArray(body.history)
        ? body.history
            .slice(-10)
            .filter((item) => item && typeof item.text === 'string' && item.text.trim().length > 0)
            .map((item) => ({
              type: item.role === 'assistant' ? ('model_output' as const) : ('user_input' as const),
              content: [{ type: 'text' as const, text: item.text!.trim().slice(0, 1500) }],
            }))
        : [];

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: systemInstruction,
        input: [
          ...historyItems,
          { type: 'user_input', content: [{ type: 'text', text: message }] },
        ],
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const replyText =
        interaction.output_text?.trim() ||
        'I can help explain our structural engineering services or start a quotation request. What kind of structure are you planning?';

      res.json({ reply: replyText, mode: 'live' });
    } catch (err: unknown) {
      console.error('Gemini API chat error:', err);
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini AI service.';
      res.status(502).json({
        error: `Live AI service encountered an error (${msg}). Please verify GEMINI_API_KEY in Settings > Secrets or use the direct quotation form.`,
      });
    }
  });

  // Admin Authentication Status & First-Run Bootstrap
  app.get('/api/admin/auth-status', (req, res) => {
    const store = getStore();
    const envCode = getEnvAdminPasscode();
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';

    res.json({
      configuredViaEnv: Boolean(envCode),
      claimed: Boolean(envCode || store.adminCredential),
      authenticated: token ? verifySessionToken(token) : false,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const envCode = getEnvAdminPasscode();
    const store = getStore();
    if (envCode || store.adminCredential) {
      res.status(403).json({ error: 'Admin passcode is already configured.' });
      return;
    }

    const passcode = sanitizeText((req.body as { passcode?: unknown })?.passcode, 128);
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Admin passcode must be at least 8 characters.' });
      return;
    }

    store.adminCredential = hashPasswordScrypt(passcode);
    saveStore(store);

    const token = signSessionToken();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = sanitizeText((req.body as { passcode?: unknown })?.passcode, 128);
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envCode = getEnvAdminPasscode();
    const store = getStore();

    if (envCode) {
      if (!timingSafeStringMatch(passcode, envCode)) {
        res.status(401).json({ error: 'Invalid admin passcode.' });
        return;
      }
      res.json({ token: signSessionToken() });
      return;
    }

    if (!store.adminCredential) {
      res.status(400).json({ error: 'No admin passcode has been claimed yet.' });
      return;
    }

    const valid = verifyPasswordScrypt(
      passcode,
      store.adminCredential.salt,
      store.adminCredential.hash,
    );
    if (!valid) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    res.json({ token: signSessionToken() });
  });

  // Protected Admin Routes
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({
      enquiries: store.enquiries,
      projects: store.projects,
      services: [...store.services].sort((a, b) => a.order - b.order),
      settings: store.settings,
      stats: computeStats(),
    });
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const idx = store.enquiries.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    const body = (req.body || {}) as { status?: unknown; adminNotes?: unknown };
    const current = store.enquiries[idx];

    if (body.status !== undefined) {
      if (typeof body.status !== 'string' || !VALID_STATUSES.includes(body.status as EnquiryStatus)) {
        res.status(400).json({ error: 'Invalid enquiry status.' });
        return;
      }
      current.status = body.status as EnquiryStatus;
    }

    if (body.adminNotes !== undefined) {
      current.adminNotes = sanitizeText(body.adminNotes, 1000);
    }

    saveStore(store);
    res.json({ enquiry: current, stats: computeStats() });
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const before = store.enquiries.length;
    store.enquiries = store.enquiries.filter((e) => e.id !== req.params.id);
    if (store.enquiries.length === before) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true, stats: computeStats() });
  });

  // Admin Image Upload for Projects (validated MIME, max 5MB, path-confined)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const body = (req.body || {}) as { dataUrl?: unknown; filename?: unknown };
    if (typeof body.dataUrl !== 'string') {
      res.status(400).json({ error: 'Image data is required.' });
      return;
    }

    const match = body.dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are supported.' });
      return;
    }

    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Uploaded image must be 5MB or smaller.' });
      return;
    }

    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const fileName = `project-${crypto.randomUUID()}.${ext}`;
    const baseDir = getUploadsDir();
    const targetPath = path.resolve(baseDir, fileName);

    if (!targetPath.startsWith(baseDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // Admin Projects CRUD
  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 140);
    const category = body.category as ProjectCategory;
    const location = sanitizeText(body.location, 140);
    const year = sanitizeText(body.year, 40) || 'Sample Concept';
    const summary = sanitizeText(body.summary, 600);
    const challenge = sanitizeText(body.challenge, 1000);
    const engineeringSolution = sanitizeText(body.engineeringSolution, 1000);
    const galleryInput = Array.isArray(body.gallery) ? body.gallery : [];
    const gallery = galleryInput
      .filter((u): u is string => typeof u === 'string' && isSafeMediaUrl(u))
      .slice(0, 8);

    if (title.length < 3 || !VALID_CATEGORIES.includes(category) || summary.length < 10) {
      res.status(400).json({ error: 'Please complete title, valid category, and summary.' });
      return;
    }

    const specs = Array.isArray(body.specs)
      ? body.specs
          .slice(0, 8)
          .map((s) => ({
            label: sanitizeText((s as { label?: unknown })?.label, 60),
            value: sanitizeText((s as { value?: unknown })?.value, 100),
          }))
          .filter((s) => s.label && s.value)
      : [{ label: 'Classification', value: 'Sample Demonstration' }];

    const project: ProjectItem = {
      id: `proj-${crypto.randomUUID()}`,
      title,
      category,
      location: location || 'Demonstration Concept',
      year,
      summary,
      challenge: challenge || 'Structural optimization and architectural integration study.',
      engineeringSolution: engineeringSolution || 'Finite element modeling and efficient load-path framing.',
      gallery: gallery.length > 0 ? gallery : ['/src/assets/images/project_commercial_atrium_1797439147552.jpg'],
      specs,
      featured: Boolean(body.featured),
      isSample: body.isSample !== false,
    };

    const store = getStore();
    store.projects.unshift(project);
    saveStore(store);
    res.status(201).json({ project, stats: computeStats() });
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const idx = store.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const existing = store.projects[idx];
    const category = (body.category as ProjectCategory) || existing.category;
    if (!VALID_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Invalid project category.' });
      return;
    }

    const galleryInput = Array.isArray(body.gallery) ? body.gallery : existing.gallery;
    const gallery = galleryInput
      .filter((u): u is string => typeof u === 'string' && isSafeMediaUrl(u))
      .slice(0, 8);

    const updated: ProjectItem = {
      ...existing,
      title: sanitizeText(body.title, 140) || existing.title,
      category,
      location: sanitizeText(body.location, 140) || existing.location,
      year: sanitizeText(body.year, 40) || existing.year,
      summary: sanitizeText(body.summary, 600) || existing.summary,
      challenge: sanitizeText(body.challenge, 1000) || existing.challenge,
      engineeringSolution: sanitizeText(body.engineeringSolution, 1000) || existing.engineeringSolution,
      gallery: gallery.length > 0 ? gallery : existing.gallery,
      specs: Array.isArray(body.specs)
        ? body.specs
            .slice(0, 8)
            .map((s) => ({
              label: sanitizeText((s as { label?: unknown })?.label, 60),
              value: sanitizeText((s as { value?: unknown })?.value, 100),
            }))
            .filter((s) => s.label && s.value)
        : existing.specs,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      isSample: body.isSample !== undefined ? Boolean(body.isSample) : existing.isSample,
    };

    store.projects[idx] = updated;
    saveStore(store);
    res.json({ project: updated, stats: computeStats() });
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const before = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== req.params.id);
    if (store.projects.length === before) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true, stats: computeStats() });
  });

  // Admin Services CRUD
  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 100);
    const shortDescription = sanitizeText(body.shortDescription, 300);
    const fullDescription = sanitizeText(body.fullDescription, 1200) || shortDescription;
    const iconKey = VALID_ICON_KEYS.includes(body.iconKey as ServiceIconKey)
      ? (body.iconKey as ServiceIconKey)
      : 'compass';

    if (title.length < 3 || shortDescription.length < 10) {
      res.status(400).json({ error: 'Service title and description are required.' });
      return;
    }

    const store = getStore();
    const service: ServiceItem = {
      id: `srv-${crypto.randomUUID()}`,
      order: store.services.length + 1,
      title,
      shortDescription,
      fullDescription,
      iconKey,
      deliverables: Array.isArray(body.deliverables)
        ? body.deliverables.map((d) => sanitizeText(d, 140)).filter(Boolean).slice(0, 8)
        : [],
      applications: Array.isArray(body.applications)
        ? body.applications.map((a) => sanitizeText(a, 100)).filter(Boolean).slice(0, 8)
        : [],
      sampleScopeNote:
        sanitizeText(body.sampleScopeNote, 240) ||
        'Sample service scope for demonstration purposes by Ashbuild.',
    };

    store.services.push(service);
    saveStore(store);
    res.status(201).json({ service, stats: computeStats() });
  });

  app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const idx = store.services.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const existing = store.services[idx];
    const updated: ServiceItem = {
      ...existing,
      title: sanitizeText(body.title, 100) || existing.title,
      shortDescription: sanitizeText(body.shortDescription, 300) || existing.shortDescription,
      fullDescription: sanitizeText(body.fullDescription, 1200) || existing.fullDescription,
      iconKey: VALID_ICON_KEYS.includes(body.iconKey as ServiceIconKey)
        ? (body.iconKey as ServiceIconKey)
        : existing.iconKey,
      deliverables: Array.isArray(body.deliverables)
        ? body.deliverables.map((d) => sanitizeText(d, 140)).filter(Boolean).slice(0, 8)
        : existing.deliverables,
      applications: Array.isArray(body.applications)
        ? body.applications.map((a) => sanitizeText(a, 100)).filter(Boolean).slice(0, 8)
        : existing.applications,
      sampleScopeNote: sanitizeText(body.sampleScopeNote, 240) || existing.sampleScopeNote,
    };

    store.services[idx] = updated;
    saveStore(store);
    res.json({ service: updated, stats: computeStats() });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const before = store.services.length;
    store.services = store.services.filter((s) => s.id !== req.params.id);
    if (store.services.length === before) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    store.services = store.services.map((s, i) => ({ ...s, order: i + 1 }));
    saveStore(store);
    res.json({ ok: true, stats: computeStats() });
  });

  // Admin Contact & Studio Settings
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = (req.body || {}) as Partial<ContactSettings>;
    const store = getStore();
    const existing = store.settings;

    const updated: ContactSettings = {
      companyName: sanitizeText(body.companyName, 80) || existing.companyName,
      tagline: sanitizeText(body.tagline, 200) || existing.tagline,
      email: sanitizeText(body.email, 160) || existing.email,
      phone: sanitizeText(body.phone, 40) || existing.phone,
      whatsappNumber: sanitizeText(body.whatsappNumber, 30).replace(/[^\d]/g, '') || existing.whatsappNumber,
      address: sanitizeText(body.address, 240) || existing.address,
      officeHours: sanitizeText(body.officeHours, 100) || existing.officeHours,
      demonstrationNotice: sanitizeText(body.demonstrationNotice, 260) || existing.demonstrationNotice,
      socialLinks: {
        linkedin:
          typeof body.socialLinks?.linkedin === 'string' && isSafeMediaUrl(body.socialLinks.linkedin)
            ? body.socialLinks.linkedin.trim()
            : existing.socialLinks.linkedin,
        instagram:
          typeof body.socialLinks?.instagram === 'string' && isSafeMediaUrl(body.socialLinks.instagram)
            ? body.socialLinks.instagram.trim()
            : existing.socialLinks.instagram,
        x:
          typeof body.socialLinks?.x === 'string' && isSafeMediaUrl(body.socialLinks.x)
            ? body.socialLinks.x.trim()
            : existing.socialLinks.x,
      },
    };

    store.settings = updated;
    saveStore(store);
    res.json({ settings: updated });
  });

  // Vite / Static Frontend Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STRUCTURA ENGINEERING server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
