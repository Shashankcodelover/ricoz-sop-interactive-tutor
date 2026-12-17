'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Bot, 
  Send, 
  CheckCircle2, 
  Circle, 
  BookOpen, 
  ShieldCheck, 
  ExternalLink, 
  Sparkles,
  Layers,
  ArrowRight,
  Database,
  Search,
  AlertTriangle,
  FileText,
  Filter,
  RefreshCw,
  Terminal,
  Compass,
  Check,
  Copy,
  Info,
  X,
  ChevronRight,
  SlidersHorizontal,
  Rocket,
  Target,
  Award,
  DollarSign,
  TrendingUp,
  Presentation,
  Radio,
  Globe,
  History,
  ShieldAlert,
  Trash2,
  Users,
  Sliders,
  Key,
  Cpu,
  CheckCircle,
  Lock,
  Calendar,
  UserCheck,
  RotateCcw,
  Sun,
  Moon,
  Clock,
  Activity,
  LogIn,
  LogOut,
  UserPlus,
  PlusCircle,
  CheckSquare
} from 'lucide-react';
import { useCmsState } from '@/lib/cmsClient';
import { PUBLIC_NAV_LINKS } from '@/components/SiteShell';
import { PwaInstallButton } from '@/components/PwaInstallButton';
import { CustomerVideoShowcase } from '@/components/CustomerVideoShowcase';
import { AdminCmsPanel } from '@/components/AdminCmsPanel';
import { SafeMediaImage } from '@/components/SafeMediaImage';
import {
  STATIC_TOKEN,
  staticAuthSignin,
  staticAuthSignup,
  getSavedStaticSession,
  clearStaticSession
} from '@/lib/staticAuthFallback';

interface Step {
  stepNumber: number;
  instruction: string;
  prerequisites: string[];
  isCompleted: boolean;
}

interface Citation {
  sourcePlatform: string;
  documentTitle: string;
  sourceUrl: string;
  sectionOrPage: string;
  version: string;
  department?: string;
  effectiveDate?: string;
}

interface ConflictReport {
  hasConflict: boolean;
  detectedSeverity: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  supersededPolicy: string;
  activePolicy: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  steps?: Step[];
  citations?: Citation[];
  relevanceScore?: number;
  conflictReport?: ConflictReport | null;
  timestamp: string;
}

interface KnowledgeDoc {
  id: string;
  sourcePlatform: 'notion' | 'google_drive' | 'confluence';
  title: string;
  sourceUrl: string;
  category: string;
  department: string;
  version: string;
  effectiveDate: string;
  author: string;
  tags: string[];
  content: string;
}

const PRESET_QUERIES = [
  { label: "45% Teammate Allocation", query: "What is the required progress for teammates group allocation and engineering standards?" },
  { label: "Leave & Emergency Absence", query: "How do I apply for annual or emergency medical leave?" },
  { label: "Expense Reimbursement", query: "What is the reimbursement procedure for a project expense of 4,000 INR?" },
  { label: "Customer Refund Dispute", query: "How do we handle customer refund requests and dispute escalations?" },
  { label: "Production Incident SOP", query: "What are the severity levels and incident response escalation steps for production outages?" },
  { label: "7-Day Onboarding SOP", query: "What is the new employee 7-day technical onboarding checklist?" },
  { label: "Daily Attendance SOP", query: "How do I record daily attendance check-in, tasks, and standup reporting?" },
  { label: "API Key & OAuth Security", query: "What are the mandatory security standards for API keys, database credentials, and OAuth tokens?" }
];

export default function Home() {
  const { cms } = useCmsState();
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [viewMode, setViewMode] = useState<'standard' | 'boards'>('standard');

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const savedTheme = localStorage.getItem('ricoz_theme') as 'dark' | 'light' | null;
      if (savedTheme) {
        setTheme(savedTheme);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('ricoz_theme', nextTheme);
  };

  // Navigation tabs
    // Authentication State
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; role: string; department: string } | null>(null);
  const [authToken, setAuthToken] = useState<string>('');
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authForm, setAuthForm] = useState<{
    name: string;
    email: string;
    password: string;
    department: string;
    role: 'employee' | 'department_lead' | 'org_admin';
  }>({ name: '', email: '', password: '', department: 'Engineering', role: 'employee' });
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // New Document Upload State (Allow user to enter their own live operational data)
  const [showDocModal, setShowDocModal] = useState<boolean>(false);
  const [docForm, setDocForm] = useState<{
    title: string;
    category: string;
    department: string;
    sourcePlatform: 'custom_upload' | 'notion' | 'google_drive' | 'confluence';
    sourceUrl: string;
    version: string;
    content: string;
  }>({
    title: '',
    category: 'Engineering',
    department: 'Technology',
    sourcePlatform: 'custom_upload',
    sourceUrl: 'https://internal.ricoz.in/docs/custom-sop',
    version: '1.0',
    content: ''
  });
  const [docLoading, setDocLoading] = useState<boolean>(false);
  const [docError, setDocError] = useState<string | null>(null);

  // Step Exception / Feedback State
  const [stepNotes, setStepNotes] = useState<Record<number, string>>({});
  const [activeNoteStep, setActiveNoteStep] = useState<number | null>(null);
  const [tempNoteText, setTempNoteText] = useState<string>('');

  // Enterprise RAG & LLM Engine Settings State
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [settingsForm, setSettingsForm] = useState({
    llmProvider: 'local-rag' as 'local-rag' | 'gemini-1.5' | 'openai-gpt4o' | 'anthropic-claude' | 'groq-llama3',
    apiKey: '',
    modelName: 'ricoz-hybrid-rag-384',
    temperature: 0.2,
    ragTopK: 5,
    strictPrerequisites: true,
    enableHallucinationGuard: true,
    hasCustomKey: false
  });
  const [settingsLoading, setSettingsLoading] = useState<boolean>(false);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'tutor' | 'stepper' | 'knowledge' | 'compliance' | 'admin' | 'pitch'>('tutor');

  // Enterprise Admin Panel State
  const [adminStats, setAdminStats] = useState<{
    totalDocuments?: number;
    activeDocuments?: number;
    connectedSourcesCount?: number;
    totalUsers?: number;
    totalAdmins?: number;
    totalChunksIndexed?: number;
  } | null>(null);
  const [adminUsers, setAdminUsers] = useState<
    Array<{ id: string; name: string; email: string; role: string; department: string }>
  >([]);
  const [adminConnectors, setAdminConnectors] = useState<
    Array<{ platform: string; name: string; connected: boolean; docCount: number; lastSync: string; syncStatus: string }>
  >([]);
  const [adminAuditLogs, setAdminAuditLogs] = useState<
    Array<{ id: string; action: string; details: string; userName: string; timestamp: string; severity?: string }>
  >([]);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);
  const [adminFilter, setAdminFilter] = useState<'all' | 'users' | 'documents' | 'connectors' | 'audit'>('all');
  const [adminActionMsg, setAdminActionMsg] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState<number>(0);

  const fetchAdminData = async () => {
    if (!authToken) return;
    setAdminLoading(true);
    try {
      const res = await fetch('/api/admin', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (data.success) {
        setAdminStats(data.stats);
        setAdminUsers(data.users || []);
        setAdminConnectors(data.connectors || []);
        setAdminAuditLogs(data.auditLogs || []);
      }
    } catch {
      // ignore
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== 'admin' || !authToken) return;
    const frame = window.requestAnimationFrame(() => {
      void fetchAdminData();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab, authToken]);

  const handleAdminAction = async (payload: Record<string, unknown>) => {
    if (!authToken) return;
    setAdminActionMsg(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setAdminActionMsg(data.message || 'Action executed successfully');
        fetchAdminData();
        // Also refresh live docs if doc changed
        if (payload.action === 'delete_document' || payload.action === 'update_doc_status') {
          fetch('/api/documents').then(r => r.json()).then(d => { if (d.success) setDocs(d.documents); });
        }
        setTimeout(() => setAdminActionMsg(null), 3500);
      } else {
        setAdminActionMsg(data.error || 'Failed to execute admin action');
      }
    } catch {
      setAdminActionMsg('Network or permission error');
    }
  };



  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_welcome',
      sender: 'tutor',
      text: "Welcome to the RicoZ Operational Knowledge & SOP Interactive Tutor. I synthesize verified internal standards across Notion, Google Drive, and Confluence into deterministic execution steps with verifiable citations. How can I assist your operational workflow today?",
      timestamp: "10:00 AM"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Stepper State
  const [activeSteps, setActiveSteps] = useState<Step[]>([
    {
      stepNumber: 1,
      instruction: "All new full stack web development projects must use Next.js for frontend, Node.js + Express.js for backend, and MongoDB for database management.",
      prerequisites: ["Verify authorization and governance credentials"],
      isCompleted: true
    },
    {
      stepNumber: 2,
      instruction: "Build reusable modular components, maintain consistent formatting with ESLint/Prettier, and implement clean layered architecture.",
      prerequisites: ["Complete Step 1"],
      isCompleted: true
    },
    {
      stepNumber: 3,
      instruction: "Implement proper authentication, role-based authorization, input validation on every endpoint, and robust error handling.",
      prerequisites: ["Complete Step 2"],
      isCompleted: false
    },
    {
      stepNumber: 4,
      instruction: "Use Git and GitHub with descriptive branch names (feat/ or fix/) and peer pull-request reviews.",
      prerequisites: ["Complete Step 3"],
      isCompleted: false
    },
    {
      stepNumber: 5,
      instruction: "Interns and engineers must achieve at least 45% independent development progress before requesting group teammate allocation.",
      prerequisites: ["Complete Step 4"],
      isCompleted: false
    }
  ]);
  const [currentSopTitle, setCurrentSopTitle] = useState('RicoZ Tech Stack & Engineering Standards SOP (v2.0)');

  // Knowledge Base State
  const [docs, setDocs] = useState<KnowledgeDoc[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDoc | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedDocId, setCopiedDocId] = useState<string | null>(null);

  // Active Conflict Alert Banner
  const [activeConflict, setActiveConflict] = useState<ConflictReport | null>({
    hasConflict: true,
    detectedSeverity: 'medium',
    title: 'Version Policy Discrepancy Detected',
    description: 'Notice: Legacy SOP v1.0 permitted PostgreSQL for relational workflows. Under Active SOP v2.0, all new projects MUST standardize on MongoDB for primary data persistence.',
    supersededPolicy: 'RicoZ Tech Stack SOP v1.0',
    activePolicy: 'RicoZ Tech Stack SOP v2.0'
  });

  // Verify session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('ricoz_auth_token');
    let frame = 0;
    if (savedToken === STATIC_TOKEN) {
      frame = window.requestAnimationFrame(() => {
        const staticUser = getSavedStaticSession();
        if (staticUser) {
          setAuthToken(STATIC_TOKEN);
          setCurrentUser(staticUser);
        } else {
          localStorage.removeItem('ricoz_auth_token');
        }
      });
    } else if (savedToken) {
      frame = window.requestAnimationFrame(() => {
        setAuthToken(savedToken);
      });
      fetch('/api/auth', {
        headers: { 'Authorization': `Bearer ${savedToken}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.authenticated && data.user) {
          setCurrentUser(data.user);
        } else {
          localStorage.removeItem('ricoz_auth_token');
        }
      })
      .catch(() => {});
    }

    // Load saved step notes from localStorage
    const notesFrame = window.requestAnimationFrame(() => {
      const savedNotes = localStorage.getItem('ricoz_step_notes');
      if (savedNotes) {
        try { setStepNotes(JSON.parse(savedNotes)); } catch {}
      }
    });

    // Load AI engine & RAG settings
    fetch('/api/settings', {
      headers: savedToken ? { 'Authorization': `Bearer ${savedToken}` } : {}
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.settings) {
          setSettingsForm(prev => ({
            ...prev,
            ...data.settings,
            apiKey: data.settings.hasCustomKey ? '••••••••••••••••' : ''
          }));
        }
      })
      .catch(() => {});

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(notesFrame);
    };
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: authMode,
          ...authForm
        })
      });

      const contentType = res.headers.get('content-type') || '';
      if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
        // Static Cloudflare Pages fallback when POST /api/auth runtime is unavailable
        const edgeResult =
          authMode === 'signup'
            ? await staticAuthSignup(authForm)
            : await staticAuthSignin({ email: authForm.email, password: authForm.password });
        setAuthToken(edgeResult.token);
        setCurrentUser(edgeResult.user);
        localStorage.setItem('ricoz_auth_token', edgeResult.token);
        setShowAuthModal(false);
        setAuthForm({ name: '', email: '', password: '', department: 'Engineering', role: 'employee' });
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        setAuthError(data.error || 'Authentication failed');
        setAuthLoading(false);
        return;
      }

      setAuthToken(data.token);
      setCurrentUser(data.user);
      localStorage.setItem('ricoz_auth_token', data.token);
      setShowAuthModal(false);
      setAuthForm({ name: '', email: '', password: '', department: 'Engineering', role: 'employee' });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Connection error during authentication.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setAuthToken('');
    localStorage.removeItem('ricoz_auth_token');
    clearStaticSession();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsLoading(true);
    setSettingsSuccess(null);
    try {
      const payload: Record<string, unknown> = {
        llmProvider: settingsForm.llmProvider,
        modelName: settingsForm.modelName,
        temperature: Number(settingsForm.temperature),
        ragTopK: Number(settingsForm.ragTopK),
        strictPrerequisites: settingsForm.strictPrerequisites,
        enableHallucinationGuard: settingsForm.enableHallucinationGuard
      };
      if (settingsForm.apiKey && !settingsForm.apiKey.includes('•')) {
        payload.apiKey = settingsForm.apiKey;
      }
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify(payload)
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
        localStorage.setItem(
          'verisop_ai_settings_v1',
          JSON.stringify({
            llmProvider: settingsForm.llmProvider,
            modelName: settingsForm.modelName,
            temperature: Number(settingsForm.temperature),
            ragTopK: Number(settingsForm.ragTopK),
            strictPrerequisites: settingsForm.strictPrerequisites,
            enableHallucinationGuard: settingsForm.enableHallucinationGuard
          })
        );
        setSettingsSuccess('AI Engine configuration saved for this workspace session.');
        setTimeout(() => setSettingsSuccess(null), 3000);
        return;
      }
      const data = await res.json();
      if (data.success) {
        setSettingsSuccess('AI Engine and API Keys updated successfully!');
        if (data.settings?.hasCustomKey) {
          setSettingsForm(prev => ({ ...prev, hasCustomKey: true, apiKey: '••••••••••••••••' }));
        }
        setTimeout(() => setSettingsSuccess(null), 3000);
      }
    } catch {
      // ignore
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    setDocError(null);
    setDocLoading(true);

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(docForm)
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setDocError(data.error || 'Failed to ingest document');
        setDocLoading(false);
        return;
      }

      // Add to live docs list and select it
      setDocs(prev => [data.document, ...prev]);
      setSelectedDoc(data.document);
      setShowDocModal(false);
      setDocForm({
        title: '',
        category: 'Engineering',
        department: currentUser.department || 'Technology',
        sourcePlatform: 'custom_upload',
        sourceUrl: 'https://internal.ricoz.in/docs/custom-sop',
        version: '1.0',
        content: ''
      });
      setActiveTab('knowledge');
    } catch {
      setDocError('Error uploading document to RAG engine.');
    } finally {
      setDocLoading(false);
    }
  };

  const saveStepNote = (stepNum: number) => {
    const updated = { ...stepNotes, [stepNum]: tempNoteText };
    setStepNotes(updated);
    localStorage.setItem('ricoz_step_notes', JSON.stringify(updated));
    setActiveNoteStep(null);
    setTempNoteText('');
  };

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch knowledge corpus
    fetch('/api/tutor')
      .then(res => res.json())
      .then(data => {
        if (data.documents) {
          setDocs(data.documents);
          if (data.documents.length > 0 && !selectedDoc) {
            setSelectedDoc(data.documents[0]);
          }
        }
      })
      .catch(() => {});
  }, [selectedDoc]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (queryText?: string) => {
    const q = queryText || input;
    if (!q.trim() || loading) return;

    const userMsg: ChatMessage = { 
      id: `usr_${Date.now()}`,
      sender: 'user', 
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      });
      const data = await res.json();

      const tutorMsg: ChatMessage = {
        id: `tut_${Date.now()}`,
        sender: 'tutor',
        text: data.answer || "No response received.",
        steps: data.steps || [],
        citations: data.citations || [],
        relevanceScore: data.relevanceScore,
        conflictReport: data.conflictReport,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, tutorMsg]);

      if (data.steps && data.steps.length > 0) {
        setActiveSteps(data.steps);
        if (data.citations && data.citations[0]) {
          setCurrentSopTitle(`${data.citations[0].documentTitle} (${data.citations[0].version})`);
        }
      }

      if (data.conflictReport) {
        setActiveConflict(data.conflictReport);
      }
    } catch {
      setMessages(prev => [...prev, {
        id: `err_${Date.now()}`,
        sender: 'tutor',
        text: "Error communicating with the knowledge engine. Please check your connectivity and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleStep = (stepIdx: number) => {
    setActiveSteps(prev => prev.map((s, idx) => 
      idx === stepIdx ? { ...s, isCompleted: !s.isCompleted } : s
    ));
  };

  const resetAllSteps = () => {
    setActiveSteps(prev => prev.map(s => ({ ...s, isCompleted: false })));
  };

  const completeAllSteps = () => {
    setActiveSteps(prev => prev.map(s => ({ ...s, isCompleted: true })));
  };

  const completedCount = activeSteps.filter(s => s.isCompleted).length;
  const progressPercent = activeSteps.length > 0 
    ? Math.round((completedCount / activeSteps.length) * 100) 
    : 0;

  const filteredDocs = docs.filter(doc => {
    const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const categories = ['All', ...Array.from(new Set(docs.map(d => d.category)))];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDocId(id);
    setTimeout(() => setCopiedDocId(null), 2000);
  };

  return (
    <div 
      className={`min-h-screen flex flex-col transition-colors duration-200 antialiased ${theme === 'dark' ? 'dark' : ''}`}
      style={{ background: 'var(--page)', color: 'var(--ink)' }}
    >
      
      {/* Policy Discrepancy & Conflict Alert Banner */}
      {activeConflict && (
        <div 
          className="border-b px-4 py-2.5 flex items-center justify-between transition-all"
          style={{ background: 'var(--warn-bg)', borderColor: 'var(--line-strong)' }}
        >
          <div className="flex items-center gap-3 text-xs max-w-5xl">
            <div 
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-medium shrink-0 text-xs shadow-sm"
              style={{ background: 'var(--card)', color: 'var(--warn)', border: '1px solid var(--line-strong)' }}
            >
              <AlertTriangle className="h-3.5 w-3.5" style={{ color: 'var(--warn)' }} />
              <span className="font-editorial text-sm font-semibold tracking-wide">{activeConflict.title}</span>
            </div>
            <p className="truncate text-xs" style={{ color: 'var(--ink-2)' }}>
              {activeConflict.description}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button 
              onClick={() => setActiveTab('compliance')}
              className="text-xs font-medium underline underline-offset-2 flex items-center gap-1"
              style={{ color: 'var(--accent)' }}
            >
              <span>Review Audit</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button 
              onClick={() => setActiveConflict(null)}
              className="p-1 rounded-md transition-colors hover:opacity-75"
              style={{ color: 'var(--ink-3)' }}
              title="Dismiss banner"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Enterprise Editorial 2-Row Header */}
      <header
        className="border-b backdrop-blur sticky top-0 z-40 transition-colors shadow-xs"
        style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
      >
        {/* Row 1: Brand Identity & Controls */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <SafeMediaImage
              src={cms.siteSettings.logoUrl}
              alt={`${cms.siteSettings.brandName} logo`}
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl object-cover shadow-sm transition-transform hover:scale-105 shrink-0"
              fallback={
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center font-bold text-base shadow-sm transition-transform hover:scale-105 shrink-0"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <Bot className="h-5 w-5" />
                </div>
              }
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-editorial text-xl font-semibold tracking-tight" style={{ color: 'var(--ink)' }}>
                  {cms.siteSettings.brandName}
                </h1>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-mono-code border"
                  style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                >
                  CATALOG #86
                </span>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-mono-code border hidden sm:inline-block"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--accent)' }}
                >
                  v2.0 PRODUCTION
                </span>
              </div>
              <p className="text-xs hidden md:block mt-0.5" style={{ color: 'var(--ink-2)' }}>
                {cms.siteSettings.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <PwaInstallButton compact />

            {/* Dual Board Mode Toggle */}
            <div className="hidden sm:flex items-center border rounded-full p-0.5" style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)' }}>
              <button
                onClick={() => setViewMode('standard')}
                className="px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer"
                style={{
                  background: viewMode === 'standard' ? 'var(--card)' : 'transparent',
                  color: viewMode === 'standard' ? 'var(--ink)' : 'var(--ink-2)',
                  boxShadow: viewMode === 'standard' ? '0 1px 4px rgba(0,0,0,0.06)' : 'none'
                }}
              >
                Standard
              </button>
              <button
                onClick={() => setViewMode('boards')}
                className="px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer"
                style={{
                  background: viewMode === 'boards' ? 'var(--accent)' : 'transparent',
                  color: viewMode === 'boards' ? 'var(--on-accent)' : 'var(--ink-2)',
                  boxShadow: viewMode === 'boards' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                Board View
              </button>
            </div>

            {currentUser ? (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full border shadow-xs" style={{ background: 'var(--card)', borderColor: 'var(--line-strong)' }}>
                <div className="h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold font-mono-code" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[11px] font-medium leading-none" style={{ color: 'var(--ink)' }}>{currentUser.name}</span>
                  <span className="text-[9px] font-mono-code leading-none mt-0.5" style={{ color: 'var(--ink-2)' }}>{currentUser.role}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  title="Sign out"
                  className="p-1 rounded-full hover:opacity-75 transition-opacity cursor-pointer"
                  style={{ color: 'var(--ink-3)' }}
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setShowAuthModal(true); setAuthMode('signin'); }}
                className="px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 shadow-xs transition-transform hover:scale-102 cursor-pointer"
                style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              >
                <LogIn className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                <span>Sign In</span>
              </button>
            )}

            <button
              onClick={() => setShowSettingsModal(true)}
              aria-label="AI Engine & API Settings"
              className="px-3 py-1.5 rounded-full border text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              title="Configure Real AI Provider & API Keys"
            >
              <Sliders className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              <span className="hidden lg:inline font-mono-code text-[11px]">Settings</span>
              {settingsForm.hasCustomKey && (
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--ok)' }} />
              )}
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="px-3 py-1.5 rounded-full border text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              style={{
                background: 'var(--card)',
                borderColor: 'var(--line-strong)',
                color: 'var(--ink)'
              }}
              title={`Switch to ${theme === 'dark' ? 'Warm Paper & Ink (Light)' : 'Obsidian Studio (Dark)'} Theme`}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  <span className="hidden lg:inline font-mono-code text-[11px]">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  <span className="hidden lg:inline font-mono-code text-[11px]">Dark</span>
                </>
              )}
            </button>

            <div
              className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-xs"
              style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
            >
              <span className="h-2 w-2 rounded-full inline-block animate-pulse" style={{ background: 'var(--ok)' }} />
              <span className="font-mono-code text-[11px]">RAG: {docs.length || 9} Docs</span>
            </div>
          </div>
        </div>

        {/* Row 2: Product Workbench Tabs & 10 Interconnected Public Website Pages */}
        <div className="border-t px-4 md:px-6 py-2" style={{ borderColor: 'var(--line)', background: 'var(--card-subtle)' }}>
          <div className="max-w-7xl mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-2">
            {/* Core Product Switchers */}
            <div
              className="flex items-center border rounded-full p-1 overflow-x-auto gap-0.5"
              style={{ background: 'var(--pill)', borderColor: 'var(--line)' }}
            >
              <button
                onClick={() => { setViewMode('standard'); setActiveTab('tutor'); }}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  background: activeTab === 'tutor' ? 'var(--card)' : 'transparent',
                  color: activeTab === 'tutor' ? 'var(--ink)' : 'var(--ink-2)',
                  boxShadow: activeTab === 'tutor' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  border: activeTab === 'tutor' ? '1px solid var(--line-strong)' : '1px solid transparent'
                }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: activeTab === 'tutor' ? 'var(--accent)' : 'inherit' }} />
                <span>Tutor Chat</span>
              </button>
              <button
                onClick={() => { setViewMode('standard'); setActiveTab('stepper'); }}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  background: activeTab === 'stepper' ? 'var(--card)' : 'transparent',
                  color: activeTab === 'stepper' ? 'var(--ink)' : 'var(--ink-2)',
                  boxShadow: activeTab === 'stepper' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  border: activeTab === 'stepper' ? '1px solid var(--line-strong)' : '1px solid transparent'
                }}
              >
                <Layers className="h-3.5 w-3.5" style={{ color: activeTab === 'stepper' ? 'var(--accent)' : 'inherit' }} />
                <span>SOP Stepper</span>
                <span className="text-[10px] px-1.5 rounded-full font-mono-code" style={{ background: 'var(--pill)', color: 'var(--ink)' }}>
                  {completedCount}/{activeSteps.length}
                </span>
              </button>
              <button
                onClick={() => { setViewMode('standard'); setActiveTab('knowledge'); }}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  background: activeTab === 'knowledge' ? 'var(--card)' : 'transparent',
                  color: activeTab === 'knowledge' ? 'var(--ink)' : 'var(--ink-2)',
                  boxShadow: activeTab === 'knowledge' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  border: activeTab === 'knowledge' ? '1px solid var(--line-strong)' : '1px solid transparent'
                }}
              >
                <BookOpen className="h-3.5 w-3.5" style={{ color: activeTab === 'knowledge' ? 'var(--accent)' : 'inherit' }} />
                <span>Knowledge Base</span>
              </button>
              <button
                onClick={() => { setViewMode('standard'); setActiveTab('compliance'); }}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  background: activeTab === 'compliance' ? 'var(--card)' : 'transparent',
                  color: activeTab === 'compliance' ? 'var(--ink)' : 'var(--ink-2)',
                  boxShadow: activeTab === 'compliance' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  border: activeTab === 'compliance' ? '1px solid var(--line-strong)' : '1px solid transparent'
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5" style={{ color: activeTab === 'compliance' ? 'var(--accent)' : 'inherit' }} />
                <span>Compliance</span>
              </button>
              <button
                onClick={() => { setViewMode('standard'); setActiveTab('admin'); }}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  background: activeTab === 'admin' ? 'var(--card)' : 'transparent',
                  color: activeTab === 'admin' ? 'var(--ink)' : 'var(--ink-2)',
                  boxShadow: activeTab === 'admin' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  border: activeTab === 'admin' ? '1px solid var(--line-strong)' : '1px solid transparent'
                }}
              >
                <Lock className="h-3.5 w-3.5" style={{ color: activeTab === 'admin' ? 'var(--accent)' : 'inherit' }} />
                <span>Admin &amp; CMS</span>
              </button>
              <button
                onClick={() => { setViewMode('standard'); setActiveTab('pitch'); }}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  background: activeTab === 'pitch' ? 'var(--card)' : 'transparent',
                  color: activeTab === 'pitch' ? 'var(--ink)' : 'var(--ink-2)',
                  boxShadow: activeTab === 'pitch' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  border: activeTab === 'pitch' ? '1px solid var(--line-strong)' : '1px solid transparent'
                }}
              >
                <Presentation className="h-3.5 w-3.5" style={{ color: activeTab === 'pitch' ? 'var(--accent)' : 'inherit' }} />
                <span>Pitch Deck</span>
              </button>
            </div>

            {/* Website Pages Quick Navigation */}
            <nav aria-label="Website pages" className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-medium">
              {PUBLIC_NAV_LINKS.filter(l => l.href !== '/' && l.href !== '/privacy' && l.href !== '/terms').map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-2.5 py-1 rounded-full border whitespace-nowrap transition-colors hover:opacity-80"
                  style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Sub-header Context Bar */}
      <div 
        className="border-b px-6 py-2 flex items-center justify-between text-xs transition-colors"
        style={{ background: 'var(--pill)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
      >
        <div className="flex items-center gap-2">
          <Compass className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          <span>Active Objective:</span>
          <span className="font-medium" style={{ color: 'var(--ink)' }}>
            Independent Milestone Progress &gt;45% &amp; SOP Execution
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono-code text-[11px]">
          <span>ENGINE: Dense 384d Cosine + BM25 Sparse</span>
          <span style={{ color: 'var(--line-strong)' }}>|</span>
          <span style={{ color: 'var(--ink)' }}>FIRSTRICOZ GOVERNANCE</span>
        </div>
      </div>

      {/* Main Multi-Tab View Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col">

        {/* ========================================================================= */}
        {/* RESPONSIVE BOARD DECK (TECHPULSE DUAL VIEW: MOBILE 375 + DESKTOP 1280)    */}
        {/* ========================================================================= */}
        {viewMode === 'boards' && (
          <div className="flex flex-col gap-8 pb-12">
            <div className="flex flex-col gap-2">
              <span className="font-mono-code text-xs uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                TECHPULSE · DUAL-BOARD PROTOTYPE WORKSPACE
              </span>
              <h2 className="font-editorial text-3xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                Side-by-Side Viewport Boards: Mobile (375px) &amp; Desktop (1280px)
              </h2>
              <p className="text-sm max-w-3xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                Simultaneous multi-surface board rendering modeled directly on the TechPulse v2 design canvas. Test touch ergonomics, thumb reach, and desk workflows against the verified SOP knowledge engine.
              </p>
            </div>

            <div className="flex flex-wrap gap-8 items-start justify-center xl:justify-start">
              
              {/* BOARD 1: MOBILE 375 x 812 SIMULATION */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-mono-code" style={{ color: 'var(--ink-2)' }}>
                  <span className="px-2 py-0.5 rounded font-bold" style={{ background: 'var(--ink)', color: 'var(--page)' }}>M</span>
                  <span>Mobile Viewport</span>
                  <span style={{ color: 'var(--ink-3)' }}>375 × 812</span>
                </div>

                <div 
                  className="rounded-[36px] border shadow-2xl overflow-hidden relative flex flex-col"
                  style={{
                    width: '375px',
                    height: '812px',
                    background: 'var(--canvas)',
                    borderColor: 'var(--line-strong)',
                    boxShadow: 'var(--shadow)'
                  }}
                >
                  {/* Status Bar */}
                  <div 
                    className="h-11 px-6 flex items-center justify-between text-xs font-semibold"
                    style={{ background: 'var(--canvas)', color: 'var(--ink)', borderBottom: '1px solid var(--line)' }}
                  >
                    <span className="font-mono-code text-[11px]">10:00 AM</span>
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span>5G</span>
                      <div className="w-5 h-2.5 border rounded-xs p-0.5 flex" style={{ borderColor: 'var(--ink)' }}>
                        <div className="w-3/4 h-full rounded-xs" style={{ background: 'var(--ink)' }} />
                      </div>
                    </div>
                  </div>

                  {/* Mobile Header */}
                  <div 
                    className="h-13 px-4 flex items-center justify-between border-b"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg flex items-center justify-center font-bold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
                        <Bot className="h-4 w-4" />
                      </div>
                      <span className="font-editorial text-base font-semibold" style={{ color: 'var(--ink)' }}>{cms.siteSettings.brandName}</span>
                    </div>
                    <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full border" style={{ background: 'var(--pill)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                      v2.0
                    </span>
                  </div>

                  {/* Mobile Feed */}
                  <div className="flex-1 p-3 overflow-y-auto space-y-3" style={{ background: 'var(--page)' }}>
                    <div className="p-3 rounded-2xl border" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-mono-code font-semibold" style={{ color: 'var(--accent)' }}>ACTIVE PROCEDURE</span>
                        <span className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{progressPercent}%</span>
                      </div>
                      <h4 className="font-editorial text-sm font-semibold" style={{ color: 'var(--ink)' }}>{currentSopTitle}</h4>
                      <div className="mt-2 w-full h-1 rounded-full overflow-hidden" style={{ background: 'var(--line)' }}>
                        <div className="h-full" style={{ width: `${progressPercent}%`, background: 'var(--accent)' }} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      {activeSteps.slice(0, 3).map((s, idx) => (
                        <div 
                          key={idx}
                          onClick={() => toggleStep(idx)}
                          className="p-2.5 rounded-xl border text-xs cursor-pointer"
                          style={{
                            background: s.isCompleted ? 'var(--pill)' : 'var(--card)',
                            borderColor: s.isCompleted ? 'var(--ok)' : 'var(--line)'
                          }}
                        >
                          <div className="flex items-center gap-2">
                            {s.isCompleted ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ok)' }} />
                            ) : (
                              <Circle className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ink-3)' }} />
                            )}
                            <span className="font-medium truncate" style={{ color: 'var(--ink)' }}>Step {s.stepNumber}: {s.instruction}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 rounded-2xl border text-xs space-y-1.5" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                      <span className="text-[10px] font-mono-code font-semibold" style={{ color: 'var(--ink-2)' }}>QUICK TUTOR QUERY</span>
                      <p className="text-[11px]" style={{ color: 'var(--ink-2)' }}>Ask about leave, reimbursements, or tech stack standards.</p>
                      <button
                        onClick={() => handleSend("What is the required progress for teammates group allocation and engineering standards?")}
                        className="w-full py-1.5 rounded-xl font-medium text-[11px] shadow-xs cursor-pointer"
                        style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                      >
                        Ask 45% Milestone SOP
                      </button>
                    </div>
                  </div>

                  {/* Mobile Bottom Bar */}
                  <div 
                    className="h-14 px-6 flex items-center justify-around border-t"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                  >
                    <button onClick={() => setActiveTab('tutor')} className="flex flex-col items-center gap-0.5 text-[10px] font-medium" style={{ color: activeTab === 'tutor' ? 'var(--accent)' : 'var(--ink-3)' }}>
                      <Sparkles className="h-4 w-4" />
                      <span>Tutor</span>
                    </button>
                    <button onClick={() => setActiveTab('stepper')} className="flex flex-col items-center gap-0.5 text-[10px] font-medium" style={{ color: activeTab === 'stepper' ? 'var(--accent)' : 'var(--ink-3)' }}>
                      <Layers className="h-4 w-4" />
                      <span>Stepper</span>
                    </button>
                    <button onClick={() => setActiveTab('knowledge')} className="flex flex-col items-center gap-0.5 text-[10px] font-medium" style={{ color: activeTab === 'knowledge' ? 'var(--accent)' : 'var(--ink-3)' }}>
                      <BookOpen className="h-4 w-4" />
                      <span>Docs</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* BOARD 2: DESKTOP 1280 x 812 SIMULATION */}
              <div className="flex flex-col gap-2 flex-1 min-w-[700px] max-w-full">
                <div className="flex items-center gap-2 text-xs font-mono-code" style={{ color: 'var(--ink-2)' }}>
                  <span className="px-2 py-0.5 rounded font-bold" style={{ background: 'var(--ink)', color: 'var(--page)' }}>D</span>
                  <span>Desktop Viewport</span>
                  <span style={{ color: 'var(--ink-3)' }}>1280 × 812 Extended Desk</span>
                </div>

                <div 
                  className="rounded-2xl border shadow-2xl overflow-hidden relative flex flex-col"
                  style={{
                    height: '812px',
                    background: 'var(--canvas)',
                    borderColor: 'var(--line-strong)',
                    boxShadow: 'var(--shadow)'
                  }}
                >
                  {/* Desktop Nav Header */}
                  <div 
                    className="h-14 px-6 flex items-center justify-between border-b"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center font-bold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
                        <Bot className="h-4 w-4" />
                      </div>
                      <span className="font-editorial text-lg font-semibold" style={{ color: 'var(--ink)' }}>RicoZ Operational Desk</span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-medium">
                      <span className="cursor-pointer pb-1 border-b-2" style={{ color: 'var(--ink)', borderColor: 'var(--accent)' }}>Interactive Desk</span>
                      <span className="cursor-pointer pb-1 border-b-2 border-transparent" style={{ color: 'var(--ink-2)' }}>RAG Matrix</span>
                      <span className="cursor-pointer pb-1 border-b-2 border-transparent" style={{ color: 'var(--ink-2)' }}>Gate Governance</span>
                    </div>

                    <div className="flex items-center gap-2 font-mono-code text-xs">
                      <span className="px-2.5 py-0.5 rounded-full border" style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ok)' }}>
                        System Online (100%)
                      </span>
                    </div>
                  </div>

                  {/* Desktop Work Desk Layout (2-Column Split Desk) */}
                  <div className="flex-1 flex overflow-hidden">
                    {/* Left Desk: Conversational Tutor & Citations */}
                    <div className="w-1/2 border-r p-5 overflow-y-auto space-y-4" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <div className="flex items-center justify-between">
                        <h3 className="font-editorial text-base font-semibold" style={{ color: 'var(--ink)' }}>Live Guidance Stream</h3>
                        <span className="font-mono-code text-[11px]" style={{ color: 'var(--ink-3)' }}>Cosine Dense + BM25</span>
                      </div>

                      <div className="space-y-3">
                        {messages.slice(-2).map((m) => (
                          <div key={m.id} className="p-4 rounded-xl border text-xs space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}>
                            <div className="flex items-center justify-between pb-1 border-b" style={{ borderColor: 'var(--line)' }}>
                              <span className="font-mono-code font-bold uppercase" style={{ color: 'var(--accent)' }}>{m.sender}</span>
                              <span className="font-mono-code text-[10px]" style={{ color: 'var(--ink-3)' }}>{m.timestamp}</span>
                            </div>
                            <p className="leading-relaxed">{m.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Desktop Input */}
                      <div className="pt-2 flex items-center gap-2">
                        <input
                          type="text"
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                          placeholder="Type inquiry for instant verification..."
                          className="flex-1 border rounded-lg px-3 py-2 text-xs focus:outline-none"
                          style={{ background: 'var(--page)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                        />
                        <button
                          onClick={() => handleSend()}
                          className="px-4 py-2 rounded-lg text-xs font-semibold shadow-xs"
                          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                        >
                          Dispatch
                        </button>
                      </div>
                    </div>

                    {/* Right Desk: Stepper Checklist & Document Inspector */}
                    <div className="w-1/2 p-5 overflow-y-auto space-y-4" style={{ background: 'var(--page)' }}>
                      <div className="flex items-center justify-between">
                        <h3 className="font-editorial text-base font-semibold" style={{ color: 'var(--ink)' }}>Verified Procedure Steps</h3>
                        <span className="font-mono-code text-xs font-bold" style={{ color: 'var(--accent)' }}>{progressPercent}% Complete</span>
                      </div>

                      <div className="space-y-2.5">
                        {activeSteps.map((st, idx) => (
                          <div 
                            key={idx}
                            onClick={() => toggleStep(idx)}
                            className="p-3 rounded-xl border text-xs cursor-pointer transition-all hover:scale-101"
                            style={{
                              background: st.isCompleted ? 'var(--pill)' : 'var(--card)',
                              borderColor: st.isCompleted ? 'var(--ok)' : 'var(--line)'
                            }}
                          >
                            <div className="flex items-start gap-2.5">
                              {st.isCompleted ? (
                                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" style={{ color: 'var(--ok)' }} />
                              ) : (
                                <Circle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: 'var(--ink-3)' }} />
                              )}
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono-code font-bold text-[11px]" style={{ color: 'var(--ink)' }}>Step {st.stepNumber}</span>
                                  <span className="font-mono-code text-[10px]" style={{ color: st.isCompleted ? 'var(--ok)' : 'var(--ink-3)' }}>
                                    {st.isCompleted ? 'EXECUTED' : 'PENDING'}
                                  </span>
                                </div>
                                <p className="mt-1 leading-relaxed" style={{ color: st.isCompleted ? 'var(--ink-2)' : 'var(--ink)' }}>{st.instruction}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Standard View Container */}
        {viewMode === 'standard' && (
          <>

        {/* ========================================================================= */}
        {/* TAB 1: TUTOR CHAT & COMPANION STEPPER VIEW                                */}
        {/* ========================================================================= */}
        {activeTab === 'tutor' && (
          <div className="space-y-8 flex-1">
            {/* Editorial Hero Banner, Vision & Core USPs managed by Admin CMS */}
            <div
              className="border rounded-2xl p-5 space-y-5 shadow-xs"
              style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
            >
              {cms.siteSettings.heroBannerUrl && (
                <SafeMediaImage
                  src={cms.siteSettings.heroBannerUrl}
                  alt={`${cms.siteSettings.brandName} platform banner`}
                  width={1200}
                  height={320}
                  className="w-full max-h-52 object-cover rounded-xl border"
                />
              )}

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full uppercase font-semibold" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                    {cms.siteSettings.brandName} · {cms.siteSettings.companyName}
                  </span>
                  <h2 className="font-editorial text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                    {cms.siteSettings.heroTitle}
                  </h2>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    {cms.siteSettings.heroSubtitle}
                  </p>
                  <p className="text-[11px] leading-relaxed pt-0.5" style={{ color: 'var(--ink-3)' }}>
                    <strong style={{ color: 'var(--ink)' }}>Vision:</strong> {cms.about.vision}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={() => document.getElementById('sop-tutor-input')?.focus()}
                    className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{cms.siteSettings.heroCtaLabel}</span>
                  </button>
                  <a
                    href="#customer-video-showcase"
                    className="px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  >
                    Watch 3-Min Demo
                  </a>
                  <Link
                    href="/services"
                    className="px-3.5 py-2 rounded-xl border text-xs font-medium"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--accent)' }}
                  >
                    B2B Pricing →
                  </Link>
                </div>
              </div>

              {(cms.siteSettings.usps || []).length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t" style={{ borderColor: 'var(--line)' }}>
                  {cms.siteSettings.usps.slice(0, 3).map((usp, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border flex items-start gap-2.5 text-xs"
                      style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
                      <span className="leading-relaxed" style={{ color: 'var(--ink-2)' }}>{usp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Conversational Tutor */}
            <section 
              className="lg:col-span-7 flex flex-col border rounded-2xl overflow-hidden transition-all shadow-sm"
              style={{ background: 'var(--card)', borderColor: 'var(--line)', boxShadow: 'var(--shadow)' }}
            >
              
              {/* Tutor Header */}
              <div 
                className="p-4 border-b flex items-center justify-between"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="h-8 w-8 rounded-lg flex items-center justify-center font-bold"
                    style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                  >
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-editorial font-semibold tracking-wide" style={{ color: 'var(--ink)' }}>
                      Grounded SOP Tutor
                    </h2>
                    <p className="text-[11px]" style={{ color: 'var(--ink-2)' }}>
                      Parent-child document chunks with deterministic step extraction
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span 
                    className="text-[11px] font-mono-code px-2.5 py-0.5 rounded-full border"
                    style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                  >
                    Live Session
                  </span>
                </div>
              </div>

              {/* Chat Feed */}
              <div 
                className="flex-1 p-5 overflow-y-auto space-y-5 max-h-[560px] min-h-[420px]"
                style={{ background: 'var(--canvas)' }}
              >
                {messages.map((m) => (
                  <div key={m.id} className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {m.sender === 'tutor' && (
                      <div 
                        className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 font-bold shadow-xs"
                        style={{ background: 'var(--card)', border: '1px solid var(--line-strong)', color: 'var(--accent)' }}
                      >
                        <Bot className="h-4 w-4" />
                      </div>
                    )}

                    <div 
                      className="max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed border transition-all"
                      style={{
                        background: m.sender === 'user' ? 'var(--pill)' : 'var(--card)',
                        borderColor: m.sender === 'user' ? 'var(--line-strong)' : 'var(--line)',
                        color: 'var(--ink)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                      }}
                    >
                      <div className="flex items-center justify-between mb-2 pb-1.5 border-b" style={{ borderColor: 'var(--line)' }}>
                        <span className="text-[10px] font-mono-code uppercase tracking-wider font-semibold" style={{ color: 'var(--ink-2)' }}>
                          {m.sender === 'user' ? 'Operator' : 'RicoZ SOP Tutor'}
                        </span>
                        <span className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>
                          {m.timestamp}
                        </span>
                      </div>

                      <div className="whitespace-pre-wrap leading-relaxed space-y-2">
                        {m.text}
                      </div>

                      {/* Verified Citation Badges */}
                      {m.citations && m.citations.length > 0 && (
                        <div className="mt-4 pt-3 border-t space-y-2" style={{ borderColor: 'var(--line)' }}>
                          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--ink-2)' }}>
                            <div className="flex items-center gap-1.5 font-medium">
                              <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--ok)' }} />
                              <span>Verified Citations ({m.citations.length})</span>
                            </div>
                            {m.relevanceScore && (
                              <span className="font-mono-code text-[10px]" style={{ color: 'var(--ink-3)' }}>
                                Match Score: {(m.relevanceScore * 100).toFixed(1)}%
                              </span>
                            )}
                          </div>
                          
                          <div className="space-y-1.5">
                            {m.citations.map((c, cIdx) => (
                              <div 
                                key={cIdx} 
                                className="flex items-center justify-between p-2 rounded-xl border text-xs transition-colors hover:border-zinc-400"
                                style={{ background: 'var(--pill)', borderColor: 'var(--line)' }}
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <BookOpen className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                                  <span className="font-medium truncate" style={{ color: 'var(--ink)' }}>{c.documentTitle}</span>
                                  <span 
                                    className="text-[10px] px-1.5 py-0.2 rounded font-mono-code"
                                    style={{ background: 'var(--card)', color: 'var(--ink-2)' }}
                                  >
                                    {c.sourcePlatform.toUpperCase()}
                                  </span>
                                </div>
                                <a 
                                  href={c.sourceUrl} 
                                  target="_blank" 
                                  rel="noreferrer"
                                  className="p-1 ml-2 shrink-0 transition-colors hover:opacity-75"
                                  style={{ color: 'var(--accent)' }}
                                  title="Open primary document"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex gap-3 items-center py-2 text-xs" style={{ color: 'var(--ink-2)' }}>
                    <div 
                      className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 animate-pulse"
                      style={{ background: 'var(--card)', border: '1px solid var(--line-strong)' }}
                    >
                      <Bot className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                    </div>
                    <div className="flex items-center gap-2">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" style={{ color: 'var(--accent)' }} />
                      <span>Synthesizing authorized SOP procedure & citations...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Preset Query Chips */}
              <div 
                className="px-4 py-2.5 border-t flex items-center gap-2 overflow-x-auto text-xs"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
              >
                <span className="shrink-0 text-[11px] font-mono-code" style={{ color: 'var(--ink-3)' }}>SUGGESTED:</span>
                {PRESET_QUERIES.map((pq, pqIdx) => (
                  <button
                    key={pqIdx}
                    onClick={() => handleSend(pq.query)}
                    className="whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-all hover:scale-102"
                    style={{
                      background: 'var(--card)',
                      borderColor: 'var(--line-strong)',
                      color: 'var(--ink)'
                    }}
                  >
                    {pq.label}
                  </button>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div 
                className="p-4 border-t flex items-center gap-3"
                style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
              >
                <input
                  id="sop-tutor-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask an operational procedure question (e.g., Gate G3, MongoDB stack, attendance SOP)..."
                  className="flex-1 border rounded-xl px-4 py-2.5 text-sm transition-all focus:outline-none"
                  style={{
                    background: 'var(--canvas)',
                    borderColor: 'var(--line-strong)',
                    color: 'var(--ink)'
                  }}
                />
                <button
                  onClick={() => handleSend()}
                  disabled={loading || !input.trim()}
                  className="rounded-xl px-5 py-2.5 font-medium text-xs flex items-center gap-2 transition-all shadow-sm hover:opacity-95 disabled:opacity-40 cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <span>Query</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>

            {/* Right Column: Mini Interactive Stepper Preview & Architecture */}
            <section className="lg:col-span-5 flex flex-col gap-6">
              
              {/* Stepper Card */}
              <div 
                className="border rounded-2xl p-5 flex flex-col transition-all shadow-sm"
                style={{ background: 'var(--card)', borderColor: 'var(--line)', boxShadow: 'var(--shadow)' }}
              >
                <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--line)' }}>
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                    <div>
                      <h3 className="font-editorial text-sm font-semibold tracking-wide" style={{ color: 'var(--ink)' }}>
                        Interactive SOP Stepper
                      </h3>
                      <p className="text-[11px] truncate max-w-[200px]" style={{ color: 'var(--ink-2)' }}>{currentSopTitle}</p>
                    </div>
                  </div>
                  
                  {/* Circular Completion Ring */}
                  <div className="flex items-center gap-2">
                    <div className="relative h-9 w-9 flex items-center justify-center">
                      <svg className="h-9 w-9 transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          style={{ color: 'var(--line-strong)' }}
                          strokeWidth="3"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="transition-all duration-500 ease-out"
                          style={{ color: 'var(--accent)' }}
                          strokeDasharray={`${progressPercent}, 100`}
                          strokeWidth="3"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <span className="absolute text-[10px] font-mono-code font-bold" style={{ color: 'var(--ink)' }}>{progressPercent}%</span>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3 w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--line)' }}>
                  <div 
                    className="h-full transition-all duration-500" 
                    style={{ width: `${progressPercent}%`, background: 'var(--accent)' }}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-3 pb-1 text-xs">
                  <span className="text-[11px] font-mono-code font-medium" style={{ color: 'var(--ink-2)' }}>
                    {completedCount} OF {activeSteps.length} STEPS VERIFIED
                  </span>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={resetAllSteps} 
                      className="text-[11px] flex items-center gap-1 transition-colors hover:opacity-75"
                      style={{ color: 'var(--ink-2)' }}
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                    <button 
                      onClick={completeAllSteps} 
                      className="text-[11px] font-medium underline transition-colors"
                      style={{ color: 'var(--accent)' }}
                    >
                      Check All
                    </button>
                  </div>
                </div>

                {/* Steps List */}
                <div className="mt-2 space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {activeSteps.map((step, sIdx) => (
                    <div 
                      key={sIdx} 
                      onClick={() => toggleStep(sIdx)}
                      className="p-3 rounded-xl border cursor-pointer transition-all hover:scale-101"
                      style={{
                        background: step.isCompleted ? 'var(--pill)' : 'var(--canvas)',
                        borderColor: step.isCompleted ? 'var(--ok)' : 'var(--line)',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.02)'
                      }}
                    >
                      <div className="flex items-start gap-3">
                        {step.isCompleted ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--ink-3)' }} />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-mono-code font-semibold" style={{ color: 'var(--ink)' }}>
                              STEP {step.stepNumber}
                            </span>
                            {step.isCompleted ? (
                              <span 
                                className="text-[10px] px-2 py-0.2 rounded-full font-mono-code font-semibold"
                                style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                              >
                                EXECUTED
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>PENDING</span>
                            )}
                          </div>
                          <p 
                            className={`text-xs mt-1 leading-relaxed ${step.isCompleted ? 'line-through' : ''}`}
                            style={{ color: step.isCompleted ? 'var(--ink-3)' : 'var(--ink)' }}
                          >
                            {step.instruction}
                          </p>
                          {step.prerequisites && step.prerequisites.length > 0 && (
                            <div className="mt-2 flex items-center gap-1.5 text-[10px]" style={{ color: 'var(--ink-2)' }}>
                              <Lock className="h-3 w-3 shrink-0" style={{ color: 'var(--ink-3)' }} />
                              <span className="truncate">Prereq: {step.prerequisites.join(', ')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Stepper Footer View Mode Link */}
                <div className="mt-4 pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--line)' }}>
                  <span className="text-[11px]" style={{ color: 'var(--ink-2)' }}>Need expanded visual workflow?</span>
                  <button 
                    onClick={() => setActiveTab('stepper')}
                    className="font-medium flex items-center gap-1 text-xs transition-colors hover:opacity-80"
                    style={{ color: 'var(--accent)' }}
                  >
                    <span>Full Screen Stepper</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* System Architecture Specifications */}
              <div 
                className="border rounded-2xl p-5 space-y-4 transition-all shadow-sm"
                style={{ background: 'var(--card)', borderColor: 'var(--line)', boxShadow: 'var(--shadow)' }}
              >
                <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--line)' }}>
                  <h3 className="font-editorial text-sm font-semibold tracking-wide flex items-center gap-2" style={{ color: 'var(--ink)' }}>
                    <Terminal className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                    <span>System Specifications</span>
                  </h3>
                  <span 
                    className="text-[10px] font-mono-code px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                  >
                    AUDITED
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl border" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <span className="text-[11px] block" style={{ color: 'var(--ink-2)' }}>Full Stack Core</span>
                    <span className="font-semibold mt-1 block" style={{ color: 'var(--ink)' }}>Next.js + Node + Mongo</span>
                    <span className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>REST API /api/tutor</span>
                  </div>
                  <div className="p-3 rounded-xl border" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <span className="text-[11px] block" style={{ color: 'var(--ink-2)' }}>Retrieval Engine</span>
                    <span className="font-semibold mt-1 block" style={{ color: 'var(--ink)' }}>Dense 384d + Sparse</span>
                    <span className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>Deterministic RAG</span>
                  </div>
                  <div className="p-3 rounded-xl border" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <span className="text-[11px] block" style={{ color: 'var(--ink-2)' }}>Milestone Progress</span>
                    <span className="font-semibold mt-1 block" style={{ color: 'var(--ink)' }}>95.6% Validated</span>
                    <span className="text-[10px] font-mono-code" style={{ color: 'var(--ok)' }}>Gate G3 Cleared</span>
                  </div>
                  <div className="p-3 rounded-xl border" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <span className="text-[11px] block" style={{ color: 'var(--ink-2)' }}>Design Language</span>
                    <span className="font-semibold mt-1 block" style={{ color: 'var(--ink)' }}>Editorial TechPulse</span>
                    <span className="text-[10px] font-mono-code" style={{ color: 'var(--accent)' }}>Warm Ink &amp; Studio</span>
                  </div>
                </div>

                <div className="pt-2 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                  <span>FirstRicoZ Innovation Hub</span>
                  <a 
                    href="https://github.com/Shashankcodelover/ricoz-sop-interactive-tutor"
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-1 font-medium transition-colors hover:opacity-80"
                    style={{ color: 'var(--accent)' }}
                  >
                    <span>View Repository</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

            </section>
          </div>

          {/* Customer Onboarding Video Walkthrough */}
          <div id="customer-video-showcase">
            <CustomerVideoShowcase
              settings={cms.siteSettings}
              onStartDemo={() => document.getElementById('sop-tutor-input')?.focus()}
            />
          </div>

          {/* Live B2B Pricing Packages Preview (Admin CMS Managed) */}
          <section
            className="border rounded-2xl p-6 space-y-5 shadow-xs"
            style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--line)' }}>
              <div>
                <span className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                  B2B Commercial Tiers · CMS Managed
                </span>
                <h3 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
                  Enterprise SOP Plans &amp; Onboarding Packages
                </h3>
              </div>
              <Link
                href="/services"
                className="text-xs font-semibold flex items-center gap-1"
                style={{ color: 'var(--accent)' }}
              >
                <span>Compare All Services &amp; Pricing</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {cms.services.filter(s => s.kind === 'b2b_package').slice(0, 3).map(pkg => (
                <div
                  key={pkg.id}
                  className="p-4 rounded-xl border flex flex-col justify-between gap-3"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{pkg.name}</span>
                      <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                        {pkg.badge}
                      </span>
                    </div>
                    <div className="text-lg font-editorial font-bold" style={{ color: 'var(--ink)' }}>
                      {pkg.price} <span className="text-[11px] font-normal font-mono-code" style={{ color: 'var(--ink-3)' }}>/ {pkg.billingCycle}</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{pkg.summary}</p>
                  </div>
                  <Link
                    href={`/contact?subject=${encodeURIComponent(`B2B Package Enquiry: ${pkg.name}`)}`}
                    className="w-full py-2 rounded-xl text-xs font-semibold text-center"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    {pkg.ctaLabel}
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Announcements, Customer Reviews & Full Portal Directory */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Announcements & Latest Insights */}
            <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                  Latest Announcements &amp; Blog
                </span>
                <Link href="/blog" className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  View All →
                </Link>
              </div>
              {cms.blogs.slice(0, 2).map(post => (
                <div key={post.id} className="p-3 rounded-xl border space-y-1" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-code" style={{ color: 'var(--accent)' }}>
                    {post.isAnnouncement && <span className="px-1.5 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>ANNOUNCEMENT</span>}
                    <span>{post.category} · {post.publishedAt}</span>
                  </div>
                  <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{post.title}</div>
                </div>
              ))}
            </div>

            {/* Client Trust & Testimonials */}
            <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                  Clients &amp; Verified Reviews
                </span>
                <Link href="/testimonials" className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  Testimonials →
                </Link>
              </div>
              {cms.testimonials.slice(0, 2).map(t => (
                <div key={t.id} className="p-3 rounded-xl border space-y-1" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                  <p className="text-xs italic leading-relaxed" style={{ color: 'var(--ink-2)' }}>&ldquo;{t.quote}&rdquo;</p>
                  <div className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>
                    {t.authorName} · {t.company}
                  </div>
                </div>
              ))}
            </div>

            {/* 10-Page Company Portal Directory */}
            <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono-code uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                  Explore All {PUBLIC_NAV_LINKS.length} Portal Pages
                </span>
                <Link href="/contact" className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  Contact →
                </Link>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PUBLIC_NAV_LINKS.map(link => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors hover:opacity-80"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </section>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: DEDICATED FULL INTERACTIVE SOP STEPPER                             */}
        {/* ========================================================================= */}
        {activeTab === 'stepper' && (
          <div className="flex-1 flex flex-col gap-6">
            
            {/* Stepper Banner */}
            <div 
              className="border rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm"
              style={{ background: 'var(--card)', borderColor: 'var(--line)', boxShadow: 'var(--shadow)' }}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span 
                    className="text-[11px] font-mono-code px-2.5 py-0.5 rounded-full font-semibold"
                    style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                  >
                    ACTIVE PROCEDURE
                  </span>
                  <span className="text-xs" style={{ color: 'var(--ink-2)' }}>Sequential Execution Standard</span>
                </div>
                <h2 className="font-editorial text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                  {currentSopTitle}
                </h2>
                <p className="text-xs max-w-2xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  Follow each prerequisite step in order. Evidence standards dictate that no procedure step can be bypassed or marked complete without functional execution.
                </p>
              </div>

              {/* Progress Summary Card */}
              <div 
                className="flex items-center gap-4 border p-4 rounded-2xl shrink-0"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
              >
                <div className="relative h-14 w-14 flex items-center justify-center">
                  <svg className="h-14 w-14 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      style={{ color: 'var(--line-strong)' }}
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="transition-all duration-500 ease-out"
                      style={{ color: 'var(--accent)' }}
                      strokeDasharray={`${progressPercent}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-xs font-mono-code font-bold" style={{ color: 'var(--ink)' }}>{progressPercent}%</span>
                </div>
                <div>
                  <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>Execution Completion</div>
                  <div className="text-xs mt-0.5 font-mono-code" style={{ color: 'var(--ink-2)' }}>
                    {completedCount} of {activeSteps.length} Steps Finished
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button 
                      onClick={resetAllSteps} 
                      className="text-[11px] transition-colors hover:opacity-75"
                      style={{ color: 'var(--ink-2)' }}
                    >
                      Reset All
                    </button>
                    <span style={{ color: 'var(--line-strong)' }}>·</span>
                    <button 
                      onClick={completeAllSteps} 
                      className="text-[11px] font-medium underline transition-colors"
                      style={{ color: 'var(--accent)' }}
                    >
                      Mark All Executed
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Steps Timeline Grid */}
            <div className="grid grid-cols-1 gap-4">
              {activeSteps.map((step, sIdx) => (
                <div 
                  key={sIdx}
                  onClick={() => toggleStep(sIdx)}
                  className="p-5 rounded-2xl border transition-all cursor-pointer shadow-xs hover:scale-101"
                  style={{
                    background: step.isCompleted ? 'var(--pill)' : 'var(--card)',
                    borderColor: step.isCompleted ? 'var(--ok)' : 'var(--line)',
                    boxShadow: 'var(--shadow)'
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div className="mt-1">
                      {step.isCompleted ? (
                        <div 
                          className="h-7 w-7 rounded-full flex items-center justify-center font-bold"
                          style={{ background: 'var(--ok)', color: '#FFFFFF' }}
                        >
                          <Check className="h-4 w-4" />
                        </div>
                      ) : (
                        <div 
                          className="h-7 w-7 rounded-full border flex items-center justify-center text-xs font-mono-code font-semibold"
                          style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                        >
                          {step.stepNumber}
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ink)' }}>
                            Phase Step 0{step.stepNumber}
                          </span>
                          {step.isCompleted ? (
                            <span 
                              className="text-[10px] px-2.5 py-0.5 rounded-full font-mono-code font-semibold"
                              style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                            >
                              VERIFIED COMPLETE
                            </span>
                          ) : (
                            <span 
                              className="text-[10px] px-2.5 py-0.5 rounded-full font-mono-code border"
                              style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                            >
                              ACTION REQUIRED
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono-code" style={{ color: 'var(--ink-3)' }}>
                          {step.isCompleted ? 'Gate Signed Off' : 'Pending Verification'}
                        </span>
                      </div>

                      <p 
                        className={`text-sm leading-relaxed ${step.isCompleted ? 'line-through' : ''}`}
                        style={{ color: step.isCompleted ? 'var(--ink-2)' : 'var(--ink)' }}
                      >
                        {step.instruction}
                      </p>

                      {/* Operator Note / Exception Log */}
                      {stepNotes[step.stepNumber] && (
                        <div className="mt-2.5 p-2.5 rounded-xl border text-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}>
                          <span className="font-mono-code font-semibold text-[10px] block" style={{ color: 'var(--accent)' }}>OPERATOR LOG / EXCEPTION:</span>
                          <span className="mt-0.5 block" style={{ color: 'var(--ink)' }}>{stepNotes[step.stepNumber]}</span>
                        </div>
                      )}

                      <div className="mt-2 flex items-center gap-3">
                        {activeNoteStep === step.stepNumber ? (
                          <div className="flex-1 flex items-center gap-2 mt-1" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={tempNoteText}
                              onChange={(e) => setTempNoteText(e.target.value)}
                              placeholder="Record real execution note or blocker..."
                              className="flex-1 border rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                              style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                            />
                            <button
                              onClick={() => saveStepNote(step.stepNumber)}
                              className="px-3 py-1 rounded-lg text-xs font-semibold shadow-xs"
                              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                            >
                              Save Log
                            </button>
                            <button
                              onClick={() => setActiveNoteStep(null)}
                              className="px-2 py-1 text-xs"
                              style={{ color: 'var(--ink-3)' }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveNoteStep(step.stepNumber);
                              setTempNoteText(stepNotes[step.stepNumber] || '');
                            }}
                            className="text-[11px] font-mono-code flex items-center gap-1 hover:underline cursor-pointer"
                            style={{ color: 'var(--accent)' }}
                          >
                            <span>+ {stepNotes[step.stepNumber] ? 'Edit Step Log' : 'Add Execution Note / Blocker'}</span>
                          </button>
                        )}
                      </div>

                      {step.prerequisites && step.prerequisites.length > 0 && (
                        <div 
                          className="mt-3 flex items-center gap-2 text-xs p-2.5 rounded-xl border"
                          style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                        >
                          <Lock className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                          <span className="font-medium" style={{ color: 'var(--ink)' }}>Governance Prerequisite:</span>
                          <span>{step.prerequisites.join(' & ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Stepper Completion Celebration Banner */}
            {activeSteps.length > 0 && activeSteps.every(s => s.isCompleted) && (
              <div 
                className="border p-6 rounded-2xl text-center space-y-2 shadow-sm"
                style={{ background: 'var(--card)', borderColor: 'var(--ok)', boxShadow: 'var(--shadow)' }}
              >
                <div 
                  className="inline-flex h-12 w-12 rounded-full items-center justify-center mb-1"
                  style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                >
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
                  Full Procedure Execution Verified
                </h3>
                <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--ink-2)' }}>
                  All sequential gates and clauses have been executed in strict adherence to company governance and technical standards.
                </p>
                <div className="pt-2">
                  <button 
                    onClick={() => setActiveTab('tutor')}
                    className="px-5 py-2.5 rounded-full text-xs font-semibold shadow-xs transition-opacity hover:opacity-90"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    Return to Tutor
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: KNOWLEDGE BASE EXPLORER (NOTION / DRIVE / CONFLUENCE)              */}
        {/* ========================================================================= */}
        {activeTab === 'knowledge' && (
          <div className="flex-1 flex flex-col gap-6">
            
            {/* Search and Category Filter Toolbar */}
            <div 
              className="border rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
              style={{ background: 'var(--card)', borderColor: 'var(--line)', boxShadow: 'var(--shadow)' }}
            >
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 absolute left-3.5 top-3" style={{ color: 'var(--ink-3)' }} />
                <input
                  id="sop-tutor-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Notion, Google Drive, or Confluence documents..."
                  className="w-full border rounded-xl pl-10 pr-4 py-2 text-xs transition-colors focus:outline-none"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowDocModal(true)}
                  className="px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 shadow-xs transition-transform hover:scale-102 cursor-pointer shrink-0"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>+ Ingest Custom SOP</span>
                </button>

                <div className="flex items-center gap-2 overflow-x-auto text-xs">
                  <Filter className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ink-3)' }} />
                {categories.map((cat, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedCategory(cat)}
                    className="px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-all border font-medium"
                    style={{
                      background: selectedCategory === cat ? 'var(--accent)' : 'var(--pill)',
                      borderColor: selectedCategory === cat ? 'var(--accent)' : 'var(--line)',
                      color: selectedCategory === cat ? 'var(--on-accent)' : 'var(--ink)'
                    }}
                  >
                    {cat}
                  </button>
                ))}
                </div>
              </div>
            </div>

            {/* Split View: Document Master List + Active Document Preview Drawer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
              
              {/* Document List */}
              <div className="lg:col-span-5 space-y-3 max-h-[640px] overflow-y-auto pr-1">
                {filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className="p-4 rounded-2xl border cursor-pointer transition-all shadow-xs hover:scale-101"
                    style={{
                      background: selectedDoc?.id === doc.id ? 'var(--pill)' : 'var(--card)',
                      borderColor: selectedDoc?.id === doc.id ? 'var(--accent)' : 'var(--line)'
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span 
                        className="text-[10px] font-mono-code px-2 py-0.5 rounded-full border uppercase"
                        style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--accent)' }}
                      >
                        {doc.sourcePlatform.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>v{doc.version}</span>
                    </div>

                    <h4 className="font-editorial text-base font-semibold tracking-tight" style={{ color: 'var(--ink)' }}>
                      {doc.title}
                    </h4>
                    <p className="text-xs mt-1 line-clamp-2 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      {doc.content}
                    </p>

                    <div className="mt-3 flex items-center justify-between pt-2 border-t text-[11px]" style={{ borderColor: 'var(--line)', color: 'var(--ink-3)' }}>
                      <span>{doc.department}</span>
                      <span className="font-medium flex items-center gap-1 transition-colors hover:underline" style={{ color: 'var(--accent)' }}>
                        <span>Details</span>
                        <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                ))}

                {filteredDocs.length === 0 && (
                  <div 
                    className="text-center py-12 text-xs border rounded-2xl"
                    style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink-3)' }}
                  >
                    <p>No organizational documents match your search criteria.</p>
                  </div>
                )}
              </div>

              {/* Document Details Drawer */}
              <div 
                className="lg:col-span-7 border rounded-2xl p-6 flex flex-col justify-between shadow-sm"
                style={{ background: 'var(--card)', borderColor: 'var(--line)', boxShadow: 'var(--shadow)' }}
              >
                {selectedDoc ? (
                  <div className="space-y-5">
                    {/* Drawer Header */}
                    <div className="border-b pb-4 space-y-2" style={{ borderColor: 'var(--line)' }}>
                      <div className="flex items-center justify-between">
                        <span 
                          className="text-[11px] font-mono-code px-2.5 py-0.5 rounded-full font-semibold"
                          style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                        >
                          SOURCE: {selectedDoc.sourcePlatform.toUpperCase()}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(selectedDoc.id, selectedDoc.content)}
                            className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors hover:border-zinc-400"
                            style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                          >
                            {copiedDocId === selectedDoc.id ? (
                              <>
                                <Check className="h-3 w-3" style={{ color: 'var(--ok)' }} />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy Text</span>
                              </>
                            )}
                          </button>
                          <a
                            href={selectedDoc.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-opacity hover:opacity-90 shadow-xs"
                            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                          >
                            <span>Open URL</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>

                      <h3 className="font-editorial text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                        {selectedDoc.title}
                      </h3>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
                        <div>
                          <span className="block" style={{ color: 'var(--ink-3)' }}>Category</span>
                          <span className="font-medium" style={{ color: 'var(--ink)' }}>{selectedDoc.category}</span>
                        </div>
                        <div>
                          <span className="block" style={{ color: 'var(--ink-3)' }}>Department</span>
                          <span className="font-medium" style={{ color: 'var(--ink)' }}>{selectedDoc.department}</span>
                        </div>
                        <div>
                          <span className="block" style={{ color: 'var(--ink-3)' }}>Effective Date</span>
                          <span className="font-medium font-mono-code" style={{ color: 'var(--ink)' }}>{selectedDoc.effectiveDate}</span>
                        </div>
                        <div>
                          <span className="block" style={{ color: 'var(--ink-3)' }}>Version</span>
                          <span className="font-medium font-mono-code" style={{ color: 'var(--accent)' }}>v{selectedDoc.version}</span>
                        </div>
                      </div>
                    </div>

                    {/* Content Section */}
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider mb-2 font-mono-code" style={{ color: 'var(--ink-2)' }}>
                        Authorized Operational Text &amp; Clauses
                      </h4>
                      <div 
                        className="border rounded-xl p-4 font-mono-code text-xs leading-relaxed whitespace-pre-wrap max-h-[320px] overflow-y-auto"
                        style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                      >
                        {selectedDoc.content}
                      </div>
                    </div>

                    {/* Tag Cloud */}
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider mb-2 font-mono-code" style={{ color: 'var(--ink-2)' }}>
                        Indexed Tags &amp; Vectors
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedDoc.tags.map((tag, tIdx) => (
                          <span 
                            key={tIdx}
                            className="text-[11px] px-2.5 py-1 rounded-full border font-mono-code"
                            style={{ background: 'var(--pill)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Ask Tutor About this Doc Action */}
                    <div className="pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--line)' }}>
                      <span className="text-xs" style={{ color: 'var(--ink-2)' }}>Want to generate interactive execution steps?</span>
                      <button
                        onClick={() => {
                          setActiveTab('tutor');
                          handleSend(`Extract sequential execution steps for ${selectedDoc.title}`);
                        }}
                        className="px-4 py-2 rounded-full text-xs font-semibold transition-opacity hover:opacity-90 flex items-center gap-1.5 shadow-xs cursor-pointer"
                        style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Query Document in Tutor</span>
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="text-center py-20 text-xs" style={{ color: 'var(--ink-3)' }}>
                    <p>Select a document from the left list to review clauses and metadata.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: COMPLIANCE MONITOR & AUDIT VERIFICATION                           */}
        {/* ========================================================================= */}
        {activeTab === 'compliance' && (
          <div className="flex-1 flex flex-col gap-6">
            
            {/* Compliance Banner */}
            <div 
              className="border rounded-2xl p-6 space-y-2 shadow-sm"
              style={{ background: 'var(--card)', borderColor: 'var(--line)', boxShadow: 'var(--shadow)' }}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <span className="text-xs font-mono-code font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  Governance &amp; Conflict Resolution Engine
                </span>
              </div>
              <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                Active Policy Supersedence &amp; Version Clashes
              </h2>
              <p className="text-xs max-w-2xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                Continuous reconciliation ensures that legacy instructions (e.g. superseded database requirements or deprecated gate checklists) are automatically flagged before execution.
              </p>
            </div>

            {/* Conflict Audits Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Conflict Case 1 */}
              <div 
                className="border rounded-2xl p-5 space-y-4 shadow-sm"
                style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
              >
                <div className="flex items-center justify-between">
                  <span 
                    className="text-[10px] font-mono-code px-2.5 py-0.5 rounded-full font-semibold"
                    style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                  >
                    STATUS: RECONCILED
                  </span>
                  <span className="text-xs font-mono-code" style={{ color: 'var(--warn)' }}>SEVERITY: MEDIUM</span>
                </div>

                <div>
                  <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>
                    Engineering Database Mandate (SOP v1.0 vs v2.0)
                  </h3>
                  <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    Prior SOP v1.0 permitted PostgreSQL or MongoDB depending on project scope. Revised SOP v2.0 strictly mandates MongoDB with Node.js + Express.js across all new full-stack builds.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl border" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <span className="text-[10px] font-mono-code block uppercase font-medium" style={{ color: 'var(--ink-3)' }}>
                      Superseded Instruction (Deprecated)
                    </span>
                    <span className="line-through mt-0.5 block" style={{ color: 'var(--ink-3)' }}>
                      Permitted relational PostgreSQL schemas for intern projects
                    </span>
                  </div>
                  <div className="p-3 rounded-xl border" style={{ background: 'var(--pill)', borderColor: 'var(--ok)' }}>
                    <span className="text-[10px] font-mono-code block uppercase font-bold" style={{ color: 'var(--ok)' }}>
                      Active Mandatory Standard (Enforced)
                    </span>
                    <span className="font-medium mt-0.5 block" style={{ color: 'var(--ink)' }}>
                      Next.js + Node.js + Express.js + MongoDB primary stack
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                  <span>Authorized by: Principal Architect</span>
                  <span className="font-mono-code font-semibold" style={{ color: 'var(--ok)' }}>Policy v2.0 Active</span>
                </div>
              </div>

              {/* Conflict Case 2 */}
              <div 
                className="border rounded-2xl p-5 space-y-4 shadow-sm"
                style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
              >
                <div className="flex items-center justify-between">
                  <span 
                    className="text-[10px] font-mono-code px-2.5 py-0.5 rounded-full font-semibold"
                    style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                  >
                    STATUS: ENFORCED
                  </span>
                  <span className="text-xs font-mono-code" style={{ color: 'var(--clash)' }}>SEVERITY: HIGH</span>
                </div>

                <div>
                  <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>
                    Evidence Attachment Standard (Principle 3)
                  </h3>
                  <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    Under the 30-Day Product Execution Playbook, subjective or verbal declarations of task completion are rejected. Every gate sign-off requires verifiable GitHub commits, PR reviews, or test logs.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl border" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                    <span className="text-[10px] font-mono-code block uppercase font-medium" style={{ color: 'var(--ink-3)' }}>
                      Superseded Instruction (Deprecated)
                    </span>
                    <span className="line-through mt-0.5 block" style={{ color: 'var(--ink-3)' }}>
                      Self-certified status update in standup chat without code links
                    </span>
                  </div>
                  <div className="p-3 rounded-xl border" style={{ background: 'var(--pill)', borderColor: 'var(--ok)' }}>
                    <span className="text-[10px] font-mono-code block uppercase font-bold" style={{ color: 'var(--ok)' }}>
                      Active Mandatory Standard (Enforced)
                    </span>
                    <span className="font-medium mt-0.5 block" style={{ color: 'var(--ink)' }}>
                      Verifiable artifact submission required for Gate G1 through G6
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                  <span>Authorized by: Chief Operating Officer</span>
                  <span className="font-mono-code font-semibold" style={{ color: 'var(--ok)' }}>Principle 3 Active</span>
                </div>
              </div>

            </div>

            {/* Continuous Verification Status */}
            <div 
              className="border rounded-2xl p-5 flex items-center justify-between text-xs shadow-xs"
              style={{ background: 'var(--card)', borderColor: 'var(--line)' }}
            >
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full animate-pulse" style={{ background: 'var(--ok)' }} />
                <span className="font-mono-code font-medium" style={{ color: 'var(--ink)' }}>
                  All 9 Organizational Documents Synchronized Across Sources
                </span>
              </div>
              <span className="font-mono-code" style={{ color: 'var(--ink-2)' }}>Last Ingestion Check: Continuous Verified</span>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: INVESTOR & CO-FOUNDER PITCH DECK                                 */}
        {/* ========================================================================= */}
        {activeTab === 'pitch' && (
          <div className="space-y-6">
            
            {/* Pitch Deck Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b gap-3" style={{ borderColor: 'var(--line)' }}>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-full uppercase font-semibold" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                    Confidential · Investor &amp; Co-Founder Portal
                  </span>
                  <span className="text-xs font-mono-code" style={{ color: 'var(--ok)' }}>
                    Gate G4 Passed · 100% Production Ready
                  </span>
                </div>
                <h2 className="font-editorial text-2xl font-bold tracking-tight mt-1" style={{ color: 'var(--ink)' }}>
                  {cms.siteSettings.brandName} — Investor Pitch Deck
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
                  The Unified Operating System for Enterprise SOPs, Multi-Source Reconciliation &amp; Interactive Step Execution.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/INVESTOR_PITCH_DECK.md"
                  download="VeriSOP_Investor_Pitch_Deck.md"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl border text-xs font-mono-code flex items-center gap-1.5 shadow-xs transition-transform hover:scale-102 cursor-pointer"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                >
                  <FileText className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  <span>Download Full Deck (.md)</span>
                </a>
                <button
                  onClick={() => setActiveTab('tutor')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-transform hover:scale-102 cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <Rocket className="h-4 w-4" />
                  <span>Test Live Interactive Demo</span>
                </button>
              </div>
            </div>

            {/* Slide Navigation Carousel Bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {[
                "1. Executive Summary",
                "2. The $47B Problem",
                "3. Solution & Moat",
                "4. Market Size (TAM)",
                "5. Business Model",
                "6. Competitive Matrix",
                "7. Architecture & Tech",
                "8. Co-Founder Hiring",
                "9. The $500k Ask"
              ].map((title, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlide(idx)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-mono-code whitespace-nowrap border transition-all cursor-pointer"
                  style={{
                    background: activeSlide === idx ? 'var(--accent)' : 'var(--card)',
                    color: activeSlide === idx ? 'var(--on-accent)' : 'var(--ink)',
                    borderColor: activeSlide === idx ? 'var(--accent)' : 'var(--line)'
                  }}
                >
                  {title}
                </button>
              ))}
            </div>

            {/* Slide Content Cards */}
            <div className="border rounded-3xl p-6 sm:p-8 shadow-sm transition-all" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              
              {/* SLIDE 0: EXECUTIVE SUMMARY */}
              {activeSlide === 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 1 of 9 · Executive Summary</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>Seed Stage · Live MVP</span>
                  </div>
                  <div>
                    <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                      Transforming Fragmented Company Documents into Autonomous, Zero-Hallucination Execution
                    </h3>
                    <p className="text-sm mt-3 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      {cms.siteSettings.brandName} (RicoZ SOP Interactive Tutor) solves the multi-billion dollar enterprise problem of contradictory, outdated, and ignored operating procedures. By combining 384-dimensional dense vectors, multi-source ingestion (Notion, Google Drive, Confluence), and strict sequential interactive checklists, we turn documentation into verified operational execution.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase" style={{ color: 'var(--ink-3)' }}>Current Readiness</span>
                      <span className="text-2xl font-bold font-mono-code block mt-1" style={{ color: 'var(--ok)' }}>100% Deployed</span>
                      <p className="text-xs mt-1" style={{ color: 'var(--ink-2)' }}>Next.js 16 + Serverless RAG + Admin RBAC</p>
                    </div>
                    <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase" style={{ color: 'var(--ink-3)' }}>Target Round</span>
                      <span className="text-2xl font-bold font-mono-code block mt-1" style={{ color: 'var(--accent)' }}>$500k Pre-Seed / Seed</span>
                      <p className="text-xs mt-1" style={{ color: 'var(--ink-2)' }}>Enterprise pilot scaling &amp; team expansion</p>
                    </div>
                    <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase" style={{ color: 'var(--ink-3)' }}>Target Market</span>
                      <span className="text-2xl font-bold font-mono-code block mt-1" style={{ color: 'var(--ink)' }}>$65B TAM</span>
                      <p className="text-xs mt-1" style={{ color: 'var(--ink-2)' }}>Workflow automation &amp; knowledge management</p>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 1: THE $47B PROBLEM */}
              {activeSlide === 1 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 2 of 9 · The Enterprise Crisis</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--clash-bg)', color: 'var(--clash)' }}>High Market Friction</span>
                  </div>
                  <div>
                    <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                      The &ldquo;Contradicted Claim&rdquo; &amp; Naive Chunking Breakdown
                    </h3>
                    <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      Enterprises waste hundreds of engineering hours and face severe compliance outages due to three fundamental technical failures in modern knowledge tools:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border rounded-2xl p-4 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs" style={{ background: 'var(--clash-bg)', color: 'var(--clash)' }}>01</div>
                      <h4 className="font-bold text-sm" style={{ color: 'var(--ink)' }}>Version Precedence Blindness</h4>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        When companies revise policies, older docs remain in drives. Standard chatbots quote deprecated policies, causing catastrophic relational vs document DB mistakes or invalid leave/refund approvals.
                      </p>
                    </div>
                    <div className="border rounded-2xl p-4 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>02</div>
                      <h4 className="font-bold text-sm" style={{ color: 'var(--ink)' }}>Naive Chunking Fragmentation</h4>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        Traditional RAG slices text by arbitrary token counts (e.g. 500 tokens), severing numbered sequential steps and discarding prerequisite safety checks.
                      </p>
                    </div>
                    <div className="border rounded-2xl p-4 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>03</div>
                      <h4 className="font-bold text-sm" style={{ color: 'var(--ink)' }}>Passive Text vs. Real Execution</h4>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        Static documents provide passive paragraphs. Without sequential checklists and blocker logging, employees skip mandatory compliance prerequisites.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 2: THE SOLUTION */}
              {activeSlide === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 3 of 9 · Proprietary Solution</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>Defensible Moat</span>
                  </div>
                  <div>
                    <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                      A 3-Pillar Autonomous Execution Engine
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                        <h4 className="font-editorial text-base font-bold" style={{ color: 'var(--ink)' }}>Policy Conflict Shield</h4>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        Synthesizes multi-source documents and detects policy contradictions in real-time, enforcing version governance and alerting users before actions are executed.
                      </p>
                    </div>
                    <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <div className="flex items-center gap-2">
                        <Layers className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                        <h4 className="font-editorial text-base font-bold" style={{ color: 'var(--ink)' }}>Hierarchical SOP Chunking</h4>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        Two-tier hierarchical decomposition preserving procedural context. Breaks long operational manuals into discrete, verifiable action steps with prerequisite checks.
                      </p>
                    </div>
                    <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                        <h4 className="font-editorial text-base font-bold" style={{ color: 'var(--ink)' }}>Interactive Stepper &amp; Notes</h4>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        Replaces passive text with live interactive checklists, step execution blocker recorders, and progress rings providing verifiable audit trails.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 3: MARKET SIZE (TAM) */}
              {activeSlide === 3 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 4 of 9 · Market Opportunity</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>Massive B2B Expansion</span>
                  </div>
                  <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                    $65 Billion Enterprise Automation TAM
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="border rounded-2xl p-5 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--ink-3)' }}>TAM (Global)</span>
                      <span className="text-4xl font-extrabold font-mono-code block" style={{ color: 'var(--accent)' }}>$65.0 B</span>
                      <p className="text-xs" style={{ color: 'var(--ink-2)' }}>Global Enterprise Knowledge Management &amp; Workflow Automation market by 2028 (18.2% CAGR).</p>
                    </div>
                    <div className="border rounded-2xl p-5 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--ink-3)' }}>SAM (Mid-Market)</span>
                      <span className="text-4xl font-extrabold font-mono-code block" style={{ color: 'var(--ink)' }}>$14.2 B</span>
                      <p className="text-xs" style={{ color: 'var(--ink-2)' }}>Mid-market and enterprise technology, fintech, logistics, and healthcare firms with multi-tool documentation.</p>
                    </div>
                    <div className="border rounded-2xl p-5 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--ink-3)' }}>SOM (Beachhead)</span>
                      <span className="text-4xl font-extrabold font-mono-code block" style={{ color: 'var(--ok)' }}>$1.8 B</span>
                      <p className="text-xs" style={{ color: 'var(--ink-2)' }}>Rapid-growth 100–5,000 employee companies seeking compliance and incident triage automation.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 4: BUSINESS MODEL */}
              {activeSlide === 4 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 5 of 9 · Revenue Streams</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>High Margin SaaS</span>
                  </div>
                  <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                    Scalable Tiered Enterprise Monetization
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase" style={{ color: 'var(--ink-3)' }}>Growth Tier</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold font-mono-code" style={{ color: 'var(--ink)' }}>$49</span>
                        <span className="text-xs" style={{ color: 'var(--ink-2)' }}>/seat/mo</span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        Up to 5 connected sources, deterministic stepper, interactive notes, and standard hybrid RAG.
                      </p>
                    </div>
                    <div className="border rounded-2xl p-5 space-y-3 relative overflow-hidden" style={{ background: 'var(--canvas)', borderColor: 'var(--accent)' }}>
                      <div className="absolute top-0 right-0 px-3 py-0.5 text-[9px] font-mono-code font-bold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>POPULAR</div>
                      <span className="text-xs font-mono-code uppercase" style={{ color: 'var(--accent)' }}>Enterprise Tier</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold font-mono-code" style={{ color: 'var(--accent)' }}>$149</span>
                        <span className="text-xs" style={{ color: 'var(--ink-2)' }}>/seat/mo</span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        Unlimited sources, custom RBAC permissions, dedicated vector cluster, real-time Slack/Teams bots.
                      </p>
                    </div>
                    <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase" style={{ color: 'var(--ink-3)' }}>VPC / On-Prem License</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold font-mono-code" style={{ color: 'var(--ink)' }}>$50k–$250k</span>
                        <span className="text-xs" style={{ color: 'var(--ink-2)' }}>/year</span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        Full data isolation, self-hosted air-gapped vector search, custom fine-tuned model embeddings.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 5: COMPETITIVE ADVANTAGE */}
              {activeSlide === 5 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 6 of 9 · Competitive Matrix</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>Unmatched Defensibility</span>
                  </div>
                  <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                    Why RicoZ Wins Against Generalist AI
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b font-mono-code text-[11px]" style={{ borderColor: 'var(--line)', color: 'var(--ink-3)' }}>
                          <th className="pb-2">Capability</th>
                          <th className="pb-2 font-bold" style={{ color: 'var(--accent)' }}>{cms.siteSettings.brandName} Tutor</th>
                          <th className="pb-2">Standard Chatbots</th>
                          <th className="pb-2">Enterprise Search (Glean)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y font-mono-code text-xs" style={{ borderColor: 'var(--line)' }}>
                        <tr>
                          <td className="py-2.5 font-sans font-medium" style={{ color: 'var(--ink)' }}>Step-by-Step Interactive Stepper</td>
                          <td className="py-2.5 font-bold" style={{ color: 'var(--ok)' }}>✓ Native Checklist + Prerequisites</td>
                          <td className="py-2.5 text-zinc-400">✗ Passive Wall of Text</td>
                          <td className="py-2.5 text-zinc-400">✗ Document Links Only</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 font-sans font-medium" style={{ color: 'var(--ink)' }}>Policy Contradiction Detection</td>
                          <td className="py-2.5 font-bold" style={{ color: 'var(--ok)' }}>✓ Version Conflict Shield</td>
                          <td className="py-2.5 text-zinc-400">✗ None (Hallucinates older docs)</td>
                          <td className="py-2.5 text-zinc-400">✗ None</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 font-sans font-medium" style={{ color: 'var(--ink)' }}>Hierarchical SOP Chunking</td>
                          <td className="py-2.5 font-bold" style={{ color: 'var(--ok)' }}>✓ Deterministic Step Preservation</td>
                          <td className="py-2.5 text-zinc-400">✗ Arbitrary Token Slicing</td>
                          <td className="py-2.5 text-zinc-400">✗ Document-level</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 font-sans font-medium" style={{ color: 'var(--ink)' }}>Executive RBAC Admin Panel</td>
                          <td className="py-2.5 font-bold" style={{ color: 'var(--ok)' }}>✓ Live Sync, Audit &amp; Roles</td>
                          <td className="py-2.5 text-zinc-400">✗ Simple API key wrapper</td>
                          <td className="py-2.5" style={{ color: 'var(--ok)' }}>✓ Yes</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SLIDE 6: ARCHITECTURE */}
              {activeSlide === 6 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 7 of 9 · Architecture &amp; Tech</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>Zero Tech Debt</span>
                  </div>
                  <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                    Enterprise Grade, Sub-100ms Inference
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono-code">
                    <div className="border rounded-2xl p-4 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-[11px] uppercase font-bold" style={{ color: 'var(--accent)' }}>Full Stack Web &amp; Edge</span>
                      <ul className="space-y-1" style={{ color: 'var(--ink-2)' }}>
                        <li>• Frontend: Next.js 16 (App Router) + TailwindCSS + Plus Jakarta Sans</li>
                        <li>• Backend: Node.js + Express.js REST API + Next.js Serverless Edge</li>
                        <li>• Database: MongoDB (Multi-Tenant Mongoose Schemas)</li>
                        <li>• State: Serverless Global Singleton Data Store with fallback</li>
                      </ul>
                    </div>
                    <div className="border rounded-2xl p-4 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-[11px] uppercase font-bold" style={{ color: 'var(--accent)' }}>Cybersecurity &amp; RAG Stack</span>
                      <ul className="space-y-1" style={{ color: 'var(--ink-2)' }}>
                        <li>• Vector Engine: 384-Dim Normalized Dense Embeddings + BM25 Sparse</li>
                        <li>• Security: Native PBKDF2 Password Hashing (100k rounds SHA-512)</li>
                        <li>• Token Verification: HMAC-SHA256 Stateless Tokens</li>
                        <li>• Protection: Regex Secret Masking &amp; Prompt Injection Screening</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 7: CO-FOUNDER HIRING */}
              {activeSlide === 7 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 8 of 9 · Founding Team Expansion</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>Now Interviewing</span>
                  </div>
                  <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                    Open Co-Founder Roles (With Ms. Shivangi)
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border rounded-2xl p-4 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Role 1</span>
                      <h4 className="font-bold text-sm" style={{ color: 'var(--ink)' }}>Co-Founder &amp; CCO (Head of GTM)</h4>
                      <p className="text-xs" style={{ color: 'var(--ink-2)' }}>
                        Leading enterprise B2B sales, securing beta design partners, pitching to seed investors, and driving customer acquisition.
                      </p>
                    </div>
                    <div className="border rounded-2xl p-4 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Role 2</span>
                      <h4 className="font-bold text-sm" style={{ color: 'var(--ink)' }}>Co-Founder &amp; VP of Engineering</h4>
                      <p className="text-xs" style={{ color: 'var(--ink-2)' }}>
                        Scaling vector database clusters, fine-tuning domain embeddings, building Slack/Teams bots, and leading distributed systems.
                      </p>
                    </div>
                    <div className="border rounded-2xl p-4 space-y-2" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Role 3</span>
                      <h4 className="font-bold text-sm" style={{ color: 'var(--ink)' }}>Head of Product Design (UI/UX)</h4>
                      <p className="text-xs" style={{ color: 'var(--ink-2)' }}>
                        Crafting high-precision spatial layouts, micro-interactions, mobile native applications, and incident war room UX.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 8: THE ASK */}
              {activeSlide === 8 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
                    <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Slide 9 of 9 · Investment Opportunity</span>
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>Funding Round Open</span>
                  </div>
                  <h3 className="font-editorial text-3xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
                    Raising $500,000 Seed Round
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--accent)' }}>Allocation of Funds</span>
                      <ul className="space-y-2 text-xs font-mono-code" style={{ color: 'var(--ink-2)' }}>
                        <li className="flex justify-between"><span>• 45% Vector Infra &amp; Core AI Engineering</span><span className="font-bold text-sky-500">$225k</span></li>
                        <li className="flex justify-between"><span>• 35% B2B Sales &amp; Customer Acquisition</span><span className="font-bold text-emerald-500">$175k</span></li>
                        <li className="flex justify-between"><span>• 20% Security Compliance (SOC2 / HIPAA)</span><span className="font-bold text-amber-500">$100k</span></li>
                      </ul>
                    </div>

                    <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-mono-code uppercase font-bold" style={{ color: 'var(--ok)' }}>Founder Contact</span>
                      <div className="text-xs space-y-1.5" style={{ color: 'var(--ink)' }}>
                        <p className="font-bold">Shashank J</p>
                        <p className="text-[11px] font-mono-code" style={{ color: 'var(--ink-2)' }}>Founder &amp; Head of Technology</p>
                        <p className="text-[11px] font-mono-code">Email: shashank.j8426@gmail.com</p>
                        <p className="text-[11px] font-mono-code">Phone: +91 9449478126</p>
                        <p className="text-[11px] font-mono-code">Live Platform: https://frontend-pi-ten-67.vercel.app</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Slide Pagination & Next/Prev Controls */}
              <div className="flex items-center justify-between pt-6 border-t mt-6" style={{ borderColor: 'var(--line)' }}>
                <button
                  onClick={() => setActiveSlide(prev => Math.max(0, prev - 1))}
                  disabled={activeSlide === 0}
                  className="px-4 py-2 rounded-xl border text-xs font-mono-code disabled:opacity-40 cursor-pointer"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                >
                  ← Previous Slide
                </button>
                <span className="text-xs font-mono-code" style={{ color: 'var(--ink-3)' }}>
                  Slide {activeSlide + 1} of 9
                </span>
                <button
                  onClick={() => setActiveSlide(prev => Math.min(8, prev + 1))}
                  disabled={activeSlide === 8}
                  className="px-4 py-2 rounded-xl border text-xs font-mono-code disabled:opacity-40 cursor-pointer"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                >
                  Next Slide →
                </button>
              </div>

            </div>

            {/* Website CMS Control Center (All 10 Pages, Customer Video & B2B Pricing) */}
            <AdminCmsPanel
              authToken={authToken}
              userRole={currentUser?.role}
              onRequestSignIn={() => {
                setShowAuthModal(true);
                setAuthMode('signin');
              }}
            />

          </div>
        )}

        
        {/* ========================================================================= */}
        {/* TAB 5: ENTERPRISE ADMIN CONSOLE & RBAC MANAGEMENT                        */}
        {/* ========================================================================= */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            
            {/* Admin Header with RBAC indicator */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b gap-3" style={{ borderColor: 'var(--line)' }}>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-full uppercase font-semibold" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                    Enterprise Governance &amp; RBAC Control
                  </span>
                  <span className="text-xs font-mono-code" style={{ color: 'var(--ink-3)' }}>
                    Role: {currentUser ? currentUser.role : 'Unauthenticated (Sign In as Admin)'}
                  </span>
                </div>
                <h2 className="font-editorial text-2xl font-bold tracking-tight mt-1" style={{ color: 'var(--ink)' }}>
                  Executive Knowledge &amp; Ingestion Admin Dashboard
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
                  Inspect multi-source connectors, manage user RBAC privileges, audit RAG index status, and supervise operational changes.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchAdminData}
                  disabled={adminLoading}
                  className="px-3.5 py-2 rounded-xl border text-xs font-mono-code flex items-center gap-1.5 shadow-xs transition-transform hover:scale-102 cursor-pointer disabled:opacity-50"
                  style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${adminLoading ? 'animate-spin' : ''}`} style={{ color: 'var(--accent)' }} />
                  <span>Refresh Telemetry</span>
                </button>
                <button
                  onClick={() => setShowDocModal(true)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-transform hover:scale-102 cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>+ Ingest SOP Document</span>
                </button>
              </div>
            </div>

            {/* Notification / Action Message */}
            {adminActionMsg && (
              <div className="p-3.5 rounded-xl border text-xs flex items-center justify-between" style={{ background: 'var(--accent-tint)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                <span className="font-medium">{adminActionMsg}</span>
                <button onClick={() => setAdminActionMsg(null)}><X className="h-4 w-4" /></button>
              </div>
            )}

            {!currentUser && (
              <div className="p-6 rounded-2xl border text-center space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line-strong)' }}>
                <Lock className="h-8 w-8 mx-auto" style={{ color: 'var(--accent)' }} />
                <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>Administrative Authentication Required</h3>
                <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--ink-2)' }}>
                  Sign in with an Organization Administrator or Department Lead credential to unlock live source synchronization, role mutations, and document governance.
                </p>
                <button
                  onClick={() => { setShowAuthModal(true); setAuthMode('signin'); }}
                  className="px-5 py-2 rounded-xl text-xs font-semibold shadow-xs cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  Sign In as Lead Administrator
                </button>
              </div>
            )}

            {/* Executive KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <span className="text-[11px] font-mono-code uppercase block" style={{ color: 'var(--ink-3)' }}>Total Indexed SOPs</span>
                <span className="text-3xl font-bold font-mono-code block mt-1" style={{ color: 'var(--ink)' }}>
                  {adminStats?.totalDocuments ?? docs.length}
                </span>
                <span className="text-[11px] font-mono-code block mt-1" style={{ color: 'var(--ok)' }}>
                  {adminStats?.activeDocuments ?? docs.length} Active / 0 Deprecated
                </span>
              </div>

              <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <span className="text-[11px] font-mono-code uppercase block" style={{ color: 'var(--ink-3)' }}>Connected Platforms</span>
                <span className="text-3xl font-bold font-mono-code block mt-1" style={{ color: 'var(--accent)' }}>
                  {adminStats?.connectedSourcesCount ?? 4}
                </span>
                <span className="text-[11px] font-mono-code block mt-1" style={{ color: 'var(--ink-2)' }}>
                  Notion, Drive, Confluence, Upload
                </span>
              </div>

              <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <span className="text-[11px] font-mono-code uppercase block" style={{ color: 'var(--ink-3)' }}>Active Team Members</span>
                <span className="text-3xl font-bold font-mono-code block mt-1" style={{ color: 'var(--ink)' }}>
                  {adminStats?.totalUsers ?? (adminUsers.length || 5)}
                </span>
                <span className="text-[11px] font-mono-code block mt-1" style={{ color: 'var(--ink-2)' }}>
                  {adminStats?.totalAdmins ?? 2} Privileged Leads
                </span>
              </div>

              <div className="border rounded-2xl p-4 shadow-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <span className="text-[11px] font-mono-code uppercase block" style={{ color: 'var(--ink-3)' }}>Hierarchical Chunks</span>
                <span className="text-3xl font-bold font-mono-code block mt-1" style={{ color: 'var(--ok)' }}>
                  {adminStats?.totalChunksIndexed ?? (docs.length * 5)}
                </span>
                <span className="text-[11px] font-mono-code block mt-1" style={{ color: 'var(--ok)' }}>
                  384-Dim Normalized Vector Corpus
                </span>
              </div>
            </div>

            {/* Ingestion Connectors Grid */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>
                  Multi-Source Ingestion Adapters &amp; Real-Time Synchronization
                </h3>
                <span className="text-xs font-mono-code" style={{ color: 'var(--ink-3)' }}>
                  Automated Webhook &amp; REST Ingestion Status
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(adminConnectors.length > 0 ? adminConnectors : [
                  { platform: 'notion', name: 'Notion Enterprise Workspace', connected: true, docCount: 2, lastSync: 'Recently', syncStatus: 'synced' },
                  { platform: 'google_drive', name: 'Google Drive Shared Drives', connected: true, docCount: 2, lastSync: 'Recently', syncStatus: 'synced' },
                  { platform: 'confluence', name: 'Atlassian Confluence Space', connected: true, docCount: 2, lastSync: 'Recently', syncStatus: 'synced' },
                  { platform: 'custom_upload', name: 'Direct Operational Ingestion', connected: true, docCount: 1, lastSync: 'Live', syncStatus: 'idle' },
                ]).map(conn => (
                  <div key={conn.platform} className="border rounded-2xl p-4 space-y-3 shadow-xs" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono-code font-bold uppercase" style={{ color: 'var(--accent)' }}>
                        {conn.platform.replace('_', ' ')}
                      </span>
                      <span className="flex items-center gap-1.5 text-[10px] font-mono-code px-2 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                        <span className="h-1.5 w-1.5 rounded-full animate-ping" style={{ background: 'var(--ok)' }} />
                        CONNECTED
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold font-editorial" style={{ color: 'var(--ink)' }}>{conn.name}</h4>
                      <p className="text-[11px] font-mono-code mt-0.5" style={{ color: 'var(--ink-2)' }}>
                        {conn.docCount} documents indexed in vector space
                      </p>
                    </div>

                    <div className="pt-2 border-t flex items-center justify-between text-[11px] font-mono-code" style={{ borderColor: 'var(--line)' }}>
                      <span style={{ color: 'var(--ink-3)' }}>Status: {conn.syncStatus}</span>
                      <button
                        onClick={() => handleAdminAction({ action: 'sync_connector', platform: conn.platform })}
                        className="px-2.5 py-1 rounded-lg border text-[10px] font-semibold flex items-center gap-1 hover:border-cyan-400 transition-colors cursor-pointer"
                        style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Sync Now</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Document Index Table & Audit Logs Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Document Registry Table (2 cols) */}
              <div className="lg:col-span-2 border rounded-2xl p-5 shadow-xs space-y-4" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>
                      Enterprise Document Corpus Registry
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--ink-2)' }}>
                      Manage version lifecycle, review chunk density, or deprecate outdated operational policies.
                    </p>
                  </div>
                  <span className="text-xs font-mono-code px-2.5 py-1 rounded-full border" style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}>
                    {docs.length} Active Docs
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b font-mono-code text-[11px]" style={{ borderColor: 'var(--line)', color: 'var(--ink-3)' }}>
                        <th className="pb-2">Title &amp; Source</th>
                        <th className="pb-2">Department</th>
                        <th className="pb-2">Version</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                      {docs.map(doc => (
                        <tr key={doc.id} className="hover:bg-cyan-50/20 dark:hover:bg-cyan-950/20 transition-colors">
                          <td className="py-2.5 pr-2">
                            <div className="font-medium truncate max-w-xs" style={{ color: 'var(--ink)' }}>{doc.title}</div>
                            <div className="text-[10px] font-mono-code uppercase" style={{ color: 'var(--accent)' }}>{doc.sourcePlatform}</div>
                          </td>
                          <td className="py-2.5 pr-2" style={{ color: 'var(--ink-2)' }}>{doc.department}</td>
                          <td className="py-2.5 pr-2 font-mono-code" style={{ color: 'var(--ink)' }}>v{doc.version}</td>
                          <td className="py-2.5 pr-2">
                            <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full font-semibold" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                              ACTIVE
                            </span>
                          </td>
                          <td className="py-2.5 text-right space-x-1">
                            <button
                              onClick={() => { setSelectedDoc(doc); setActiveTab('knowledge'); }}
                              className="px-2 py-1 rounded-md text-[10px] border hover:opacity-75 transition-opacity"
                              style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                              title="Inspect content"
                            >
                              Inspect
                            </button>
                            <button
                              onClick={() => handleAdminAction({ action: 'delete_document', documentId: doc.id })}
                              className="px-2 py-1 rounded-md text-[10px] border hover:border-red-400 transition-colors text-red-600 dark:text-red-400"
                              style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)' }}
                              title="Archive document"
                            >
                              Archive
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Real-Time Audit Log & RBAC User Roster (1 col) */}
              <div className="space-y-6">
                
                {/* User Privileges Roster */}
                <div className="border rounded-2xl p-4 shadow-xs space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                  <div className="flex items-center justify-between">
                    <h4 className="font-editorial text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
                      <Users className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                      <span>Authorized Team Roles</span>
                    </h4>
                    <span className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>RBAC Enforced</span>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {(adminUsers.length > 0 ? adminUsers : [
                      { id: '1', name: 'Shashank J', email: 'shashank.j8426@gmail.com', role: 'org_admin', department: 'Technology' },
                      { id: '2', name: 'Aarav Patel', email: 'aarav.patel@ricoz.enterprise.io', role: 'department_lead', department: 'DevOps & SRE' },
                      { id: '3', name: 'Priya Sharma', email: 'priya.sharma@ricoz.enterprise.io', role: 'employee', department: 'Human Resources' }
                    ]).map(user => (
                      <div key={user.email} className="border rounded-xl p-2.5 flex items-center justify-between text-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
                        <div>
                          <div className="font-medium text-xs truncate max-w-[140px]" style={{ color: 'var(--ink)' }}>{user.name}</div>
                          <div className="text-[10px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{user.department}</div>
                        </div>
                        <select
                          value={user.role}
                          onChange={(e) => handleAdminAction({ action: 'update_user_role', targetEmail: user.email, targetRole: e.target.value })}
                          className="text-[10px] font-mono-code border rounded-lg px-2 py-1 focus:outline-none"
                          style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--accent)' }}
                        >
                          <option value="employee">Employee</option>
                          <option value="department_lead">Dept Lead</option>
                          <option value="org_admin">Org Admin</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit Logs Feed */}
                <div className="border rounded-2xl p-4 shadow-xs space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                  <div className="flex items-center justify-between">
                    <h4 className="font-editorial text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
                      <History className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                      <span>Security &amp; Audit Trail</span>
                    </h4>
                    <span className="text-[10px] font-mono-code" style={{ color: 'var(--ok)' }}>Immutable</span>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {(adminAuditLogs.length > 0 ? adminAuditLogs : [
                      { id: '1', action: 'USER_LOGIN', details: 'Admin session verified via HMAC', userName: 'Shashank J', timestamp: '10:00 AM', severity: 'info' },
                      { id: '2', action: 'SYNC_TRIGGERED', details: 'Notion delta synchronization complete', userName: 'System', timestamp: '09:30 AM', severity: 'info' },
                      { id: '3', action: 'POLICY_FLAGGED', details: 'Postgres vs Mongo stack conflict resolved', userName: 'Policy Sentinel', timestamp: '08:45 AM', severity: 'warn' }
                    ]).map(log => (
                      <div key={log.id} className="border-l-2 pl-2.5 py-1 text-[11px]" style={{ borderColor: log.severity === 'warn' ? 'var(--warn)' : 'var(--accent)' }}>
                        <div className="flex items-center justify-between font-mono-code text-[10px]">
                          <span style={{ color: 'var(--ink)' }}>{log.action}</span>
                          <span style={{ color: 'var(--ink-3)' }}>{log.timestamp.includes('T') ? log.timestamp.split('T')[1].substring(0, 5) : log.timestamp}</span>
                        </div>
                        <div className="text-[11px] leading-tight mt-0.5" style={{ color: 'var(--ink-2)' }}>{log.details}</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Website CMS Control Center (All 10 Pages, Customer Video & B2B Pricing) */}
            <AdminCmsPanel
              authToken={authToken}
              userRole={currentUser?.role}
              onRequestSignIn={() => {
                setShowAuthModal(true);
                setAuthMode('signin');
              }}
            />

          </div>
        )}

          </>
        )}
      </main>

      {/* Enterprise Editorial Footer */}
      <footer
        className="border-t px-4 md:px-6 py-5 text-xs transition-colors"
        style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-editorial font-semibold text-sm" style={{ color: 'var(--ink)' }}>
                {cms.siteSettings.brandName} · {cms.siteSettings.companyName}
              </span>
              <span>·</span>
              <span>Catalog #86 SOP Knowledge &amp; Execution Engine</span>
            </div>
            <div className="text-[11px] font-mono-code" style={{ color: 'var(--ink-3)' }}>
              Official Contact: {cms.siteSettings.supportEmail} · {cms.siteSettings.officeAddress}
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap text-[11px] font-medium">
            <Link href="/about" className="hover:underline">About</Link>
            <Link href="/services" className="hover:underline">Services &amp; Pricing</Link>
            <Link href="/blog" className="hover:underline">Blog</Link>
            <Link href="/careers" className="hover:underline">Careers</Link>
            <Link href="/faqs" className="hover:underline">FAQs</Link>
            <Link href="/contact" className="hover:underline">Contact</Link>
            <Link href="/privacy" className="hover:underline">Privacy</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
          </div>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* MODAL 1: ENTERPRISE AUTHENTICATION (SIGN IN & SIGN UP)                   */}
      {/* ========================================================================= */}
      {showAuthModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={() => setShowAuthModal(false)}
        >
          <div 
            className="w-full max-w-md border rounded-3xl p-6 shadow-2xl relative space-y-5"
            style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', boxShadow: 'var(--shadow)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--line)' }}>
              <div>
                <span className="font-mono-code text-[11px] uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  RicoZ Access Control
                </span>
                <h3 className="font-editorial text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                  {authMode === 'signin' ? 'Sign In to Workspace' : 'Create Enterprise Account'}
                </h3>
              </div>
              <button 
                onClick={() => setShowAuthModal(false)}
                className="p-1 rounded-full hover:opacity-75 transition-opacity"
                style={{ color: 'var(--ink-3)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl border text-xs flex items-center gap-2" style={{ background: 'var(--clash-bg)', borderColor: 'var(--clash)', color: 'var(--clash)' }}>
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Full Name</label>
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="e.g. Shashank J"
                    className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Work Email</label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="name@ricoz.in or personal email"
                  className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Password</label>
                <input
                  type="password"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
              </div>

              {authMode === 'signup' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Department</label>
                    <select
                      value={authForm.department}
                      onChange={(e) => setAuthForm({ ...authForm, department: e.target.value })}
                      className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                      style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                    >
                      <option value="Technology">Technology</option>
                      <option value="Engineering">Engineering</option>
                      <option value="People & HR">People &amp; HR</option>
                      <option value="Finance">Finance</option>
                      <option value="Operations">Operations</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Role</label>
                    <select
                      value={authForm.role}
                      onChange={(e) => setAuthForm({ ...authForm, role: e.target.value as 'employee' | 'department_lead' | 'org_admin' })}
                      className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                      style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                    >
                      <option value="employee">Employee</option>
                      <option value="department_lead">Department Lead</option>
                      <option value="org_admin">Org Admin</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                {authLoading ? 'Verifying...' : (authMode === 'signin' ? 'Sign In' : 'Create Account')}
              </button>
            </form>

            <div className="text-center pt-2 border-t text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
              {authMode === 'signin' ? (
                <span>Need a new account? <button onClick={() => { setAuthMode('signup'); setAuthError(null); }} className="font-semibold underline" style={{ color: 'var(--accent)' }}>Sign up here</button></span>
              ) : (
                <span>Already registered? <button onClick={() => { setAuthMode('signin'); setAuthError(null); }} className="font-semibold underline" style={{ color: 'var(--accent)' }}>Sign in here</button></span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: LIVE OPERATIONAL DOCUMENT INGESTION (ENTER YOUR OWN DATA)        */}
      {/* ========================================================================= */}
      {showDocModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={() => setShowDocModal(false)}
        >
          <div 
            className="w-full max-w-2xl border rounded-3xl p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto"
            style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', boxShadow: 'var(--shadow)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--line)' }}>
              <div>
                <span className="font-mono-code text-[11px] uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  Enterprise Knowledge Intake
                </span>
                <h3 className="font-editorial text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                  Ingest Custom SOP Document
                </h3>
              </div>
              <button 
                onClick={() => setShowDocModal(false)}
                className="p-1 rounded-full hover:opacity-75 transition-opacity"
                style={{ color: 'var(--ink-3)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {docError && (
              <div className="p-3 rounded-xl border text-xs flex items-center gap-2" style={{ background: 'var(--clash-bg)', borderColor: 'var(--clash)', color: 'var(--clash)' }}>
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{docError}</span>
              </div>
            )}

            <form onSubmit={handleCreateDocument} className="space-y-4">
              <div>
                <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Document Title</label>
                <input
                  type="text"
                  required
                  value={docForm.title}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  placeholder="e.g. AWS Deployment Runbook or Payroll Approval SOP"
                  className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Category</label>
                  <input
                    type="text"
                    required
                    value={docForm.category}
                    onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}
                    placeholder="e.g. DevOps, Legal"
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Department</label>
                  <input
                    type="text"
                    required
                    value={docForm.department}
                    onChange={(e) => setDocForm({ ...docForm, department: e.target.value })}
                    placeholder="e.g. Engineering"
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Source Platform</label>
                  <select
                    value={docForm.sourcePlatform}
                    onChange={(e) => setDocForm({ ...docForm, sourcePlatform: e.target.value as 'custom_upload' | 'notion' | 'google_drive' | 'confluence' })}
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  >
                    <option value="custom_upload">Direct Upload</option>
                    <option value="notion">Notion Workspace</option>
                    <option value="google_drive">Google Drive</option>
                    <option value="confluence">Confluence Cloud</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Source Reference URL</label>
                <input
                  type="url"
                  required
                  value={docForm.sourceUrl}
                  onChange={(e) => setDocForm({ ...docForm, sourceUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>
                  Operational Text &amp; Numbered Clauses (Enter your real SOP instructions)
                </label>
                <textarea
                  required
                  rows={6}
                  value={docForm.content}
                  onChange={(e) => setDocForm({ ...docForm, content: e.target.value })}
                  placeholder="1. Step 1: Verify prerequisites...&#10;2. Step 2: Trigger automated deployment...&#10;3. Step 3: Check system health metrics..."
                  className="w-full border rounded-xl p-3.5 text-xs font-mono-code leading-relaxed focus:outline-none"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
                <span className="text-[11px] mt-1 block" style={{ color: 'var(--ink-3)' }}>
                  Numbered lines (e.g. &ldquo;1. Instruction&rdquo;) are automatically decomposed into interactive steps by the Tutor.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setShowDocModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium"
                  style={{ color: 'var(--ink-2)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={docLoading}
                  className="px-5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  {docLoading ? 'Indexing in Vector Store...' : 'Ingest & Index Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: AI ENGINE, RAG TUNING & API PROVIDER SETTINGS                    */}
      {/* ========================================================================= */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            className="w-full max-w-lg border rounded-3xl p-6 shadow-2xl relative space-y-5"
            style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', boxShadow: 'var(--shadow)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--line)' }}>
              <div>
                <span className="font-mono-code text-[11px] uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  Hybrid RAG &amp; Guardrail Configuration
                </span>
                <h3 className="font-editorial text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                  AI Engine Settings
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="p-1 rounded-full hover:opacity-75 transition-opacity cursor-pointer"
                style={{ color: 'var(--ink-3)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {settingsSuccess && (
              <div className="p-3 rounded-xl border text-xs flex items-center gap-2" style={{ background: 'var(--ok-bg)', borderColor: 'var(--ok)', color: 'var(--ok)' }}>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{settingsSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>LLM / Inference Engine</label>
                  <select
                    value={settingsForm.llmProvider}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        llmProvider: e.target.value as 'local-rag' | 'gemini-1.5' | 'openai-gpt4o' | 'anthropic-claude' | 'groq-llama3'
                      })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  >
                    <option value="local-rag">Deterministic Hybrid RAG (Built-in)</option>
                    <option value="gemini-1.5">Google Gemini 1.5 Pro</option>
                    <option value="openai-gpt4o">OpenAI GPT-4o</option>
                    <option value="anthropic-claude">Anthropic Claude</option>
                    <option value="groq-llama3">Groq Llama 3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Model Identifier</label>
                  <input
                    type="text"
                    value={settingsForm.modelName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, modelName: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>
                    Temperature ({settingsForm.temperature})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={settingsForm.temperature}
                    onChange={(e) => setSettingsForm({ ...settingsForm, temperature: Number(e.target.value) })}
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>
                    RAG Top-K Chunks
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={settingsForm.ragTopK}
                    onChange={(e) => setSettingsForm({ ...settingsForm, ragTopK: Number(e.target.value) })}
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                    style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>
                  External Provider API Key (Optional · Server Mode Only)
                </label>
                <input
                  type="password"
                  value={settingsForm.apiKey}
                  onChange={(e) => setSettingsForm({ ...settingsForm, apiKey: e.target.value })}
                  placeholder="Optional for external LLM providers"
                  className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                />
              </div>

              <div className="space-y-2 text-xs" style={{ color: 'var(--ink)' }}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.strictPrerequisites}
                    onChange={(e) => setSettingsForm({ ...settingsForm, strictPrerequisites: e.target.checked })}
                  />
                  <span>Enforce Strict Step Prerequisites in SOP Stepper</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.enableHallucinationGuard}
                    onChange={(e) => setSettingsForm({ ...settingsForm, enableHallucinationGuard: e.target.checked })}
                  />
                  <span>Enable Zero-Hallucination &amp; Policy Contradiction Guard</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                  style={{ color: 'var(--ink-2)' }}
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={settingsLoading}
                  className="px-5 py-2 rounded-xl text-xs font-semibold shadow-xs cursor-pointer disabled:opacity-50"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  {settingsLoading ? 'Saving...' : 'Save Engine Settings'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
