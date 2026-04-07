/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, X, Plus, Trash2, ArrowRight, ArrowLeft, LogOut, LogIn, AlertCircle } from 'lucide-react';
import { 
  auth, db, googleProvider, signInWithPopup, signOut, onAuthStateChanged, 
  collection, doc, setDoc, deleteDoc, onSnapshot, query, orderBy, 
  handleFirestoreError, OperationType, User 
} from './firebase';
import { GoogleGenAI } from "@google/genai";
import { HexColorPicker } from "react-colorful";

// --- Types ---

interface Project {
  id: string;
  name: string;
  name_en?: string;
  description: string;
  description_en?: string;
  tags: string[];
  thumb: string;
  images: string[];
}

interface Skill {
  id: string;
  name: string;
  icon: string;
  color: string;
  bg: string;
  special?: boolean;
}

interface Experience {
  id: string;
  period: string;
  title: string;
  title_en?: string;
  company: string;
  desc: string;
  desc_en?: string;
}

interface EditableTexts {
  [key: string]: string;
}

interface Theme {
  bg: string;
  fg: string;
  accent: string;
  accent2: string;
  border: string;
  muted: string;
}

interface GlobalSettings {
  siteTitle: string;
  siteTitleEn: string;
  role: string;
  roleEn: string;
  specialist: string;
  specialistEn: string;
  hello: string;
  helloEn: string;
  letsCreate: string;
  letsCreateEn: string;
}

// --- Constants ---

const ADMIN_PASSWORD = 'nath2025';
const TAG_OPTIONS = [
  'Branding', 'Social Media', 'Website', 'Identidade Visual', 
  'Campanha', 'Motion', 'Editorial', 'KV'
];

const TRANSLATIONS = {
  pt: {
    home: 'Home',
    about: 'Sobre',
    contact: 'Contato',
    role: 'Designer Gráfica',
    specialist: 'Especialista em Identidade Visual, Branding e Design Freelancer para Agências',
    drag: 'Arraste para explorar',
    skills: 'Habilidades & Ferramentas',
    education: 'Formação Acadêmica',
    experiences: 'Experiências',
    hello: 'Olá, sou <em class="not-italic text-accent">Nath</em>.<br />Crio identidades<br />que ficam na<br />memória.',
    letsCreate: 'Vamos<br />criar algo<br /><em class="not-italic text-accent">juntos.</em>',
    back: 'Voltar',
    admin: 'Painel Admin',
    login: 'Login Admin',
    logout: 'Sair',
    addProject: 'Adicionar Projeto',
    addSkill: 'Adicionar Skill',
    addExp: 'Adicionar Experiência',
    save: 'Salvar',
    cancel: 'Cancelar',
    delete: 'Excluir',
    edit: 'Editar',
    projectName: 'Nome do Projeto',
    projectDesc: 'Descrição do Projeto',
    tags: 'Tags (separadas por vírgula)',
    images: 'Imagens (URLs separadas por vírgula)',
    thumb: 'Thumbnail (URL)',
    generateAI: 'Gerar Capas com IA',
    generating: 'Gerando...',
    selectThumb: 'Selecione uma miniatura gerada pela IA:',
    eduPeriod: '2019 — 2022',
    eduTitle: 'Bacharelado em Design Gráfico',
    eduSchool: 'Universidade / Instituição',
    eduDesc: 'Descrição da formação.',
    bioPlaceholder: 'Escreva aqui sua apresentação. Clique para editar quando o painel admin estiver aberto.',
    appearance: 'Aparência',
    colors: 'Cores do Tema',
    globalTexts: 'Textos Globais',
    bg: 'Fundo',
    fg: 'Texto Principal',
    accent: 'Destaque (Accent)',
    accent2: 'Destaque Secundário',
    border: 'Bordas',
    muted: 'Texto Secundário',
    siteTitle: 'Título do Site',
    helloText: 'Texto de Saudação (HTML)',
    letsCreateText: 'Texto de Contato (HTML)'
  },
  en: {
    home: 'Home',
    about: 'About',
    contact: 'Contact',
    role: 'Graphic Designer',
    specialist: 'Visual Identity Specialist, Branding & Freelance Designer for Agencies',
    drag: 'Drag to explore',
    skills: 'Skills & Tools',
    education: 'Academic Background',
    experiences: 'Experience',
    hello: 'Hi, I\'m <em class="not-italic text-accent">Nath</em>.<br />I create identities<br />that stick in the<br />memory.',
    letsCreate: 'Let\'s<br />create something<br /><em class="not-italic text-accent">together.</em>',
    back: 'Back',
    admin: 'Admin Panel',
    login: 'Admin Login',
    logout: 'Logout',
    addProject: 'Add Project',
    addSkill: 'Add Skill',
    addExp: 'Add Experience',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    projectName: 'Project Name',
    projectDesc: 'Project Description',
    tags: 'Tags (comma separated)',
    images: 'Images (comma separated URLs)',
    thumb: 'Thumbnail (URL)',
    generateAI: 'Generate AI Covers',
    generating: 'Generating...',
    selectThumb: 'Select an AI-generated thumbnail:',
    eduPeriod: '2019 — 2022',
    eduTitle: 'BA in Graphic Design',
    eduSchool: 'University / Institution',
    eduDesc: 'Academic description.',
    bioPlaceholder: 'Write your bio here. Click to edit when the admin panel is open.',
    appearance: 'Appearance',
    colors: 'Theme Colors',
    globalTexts: 'Global Texts',
    bg: 'Background',
    fg: 'Main Text',
    accent: 'Accent Color',
    accent2: 'Secondary Accent',
    border: 'Borders',
    muted: 'Secondary Text',
    siteTitle: 'Site Title',
    helloText: 'Hello Text (HTML)',
    letsCreateText: 'Contact Text (HTML)'
  }
};

// --- Components ---

export default function App() {
  const [lang, setLang] = useState<'pt' | 'en'>('pt');
  const [currentPage, setCurrentPage] = useState<'home' | 'about' | 'contact'>('home');
  const t = TRANSLATIONS[lang];
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [editableTexts, setEditableTexts] = useState<EditableTexts>({});
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>({
    bg: '#0a0a0a',
    fg: '#ffffff',
    accent: '#c8f564',
    accent2: '#ff4d4d',
    border: '#1c1c1c',
    muted: '#666666'
  });
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings>({
    siteTitle: 'Nath Ferreira',
    siteTitleEn: 'Nath Ferreira',
    role: 'Designer Gráfica',
    roleEn: 'Graphic Designer',
    specialist: 'Especialista em Identidade Visual, Branding e Design Freelancer para Agências',
    specialistEn: 'Visual Identity Specialist, Branding & Freelance Designer for Agencies',
    hello: 'Olá, sou <em class="not-italic text-accent">Nath</em>.<br />Crio identidades<br />que ficam na<br />memória.',
    helloEn: 'Hi, I\'m <em class="not-italic text-accent">Nath</em>.<br />I create identities<br />that stick in the<br />memory.',
    letsCreate: 'Vamos<br />criar algo<br /><em class="not-italic text-accent">juntos.</em>',
    letsCreateEn: 'Let\'s<br />create something<br /><em class="not-italic text-accent">together.</em>'
  });
  
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isPasswordGateOpen, setIsPasswordGateOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showLoginTrigger, setShowLoginTrigger] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      if (currentUser) {
        // If logged in, we can enable editing if the user is the admin
        // For now, any logged in user in this dev environment is treated as admin if they match the email
        if (currentUser.email === 'sofiadarko@gmail.com') {
          setIsEditing(true);
        }
      } else {
        setIsEditing(false);
        setIsAdminOpen(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Firestore Listeners
  useEffect(() => {
    // Projects
    const qProjects = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
    const unsubProjects = onSnapshot(qProjects, (snapshot) => {
      const projs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(projs);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'projects'));

    // Skills
    const unsubSkills = onSnapshot(collection(db, 'skills'), (snapshot) => {
      const sks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Skill));
      setSkills(sks);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'skills'));

    // Experiences
    const unsubExp = onSnapshot(collection(db, 'experiences'), (snapshot) => {
      const exps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
      setExperiences(exps);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'experiences'));

    // Settings
    const unsubSettings = onSnapshot(doc(db, 'settings', 'global'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.userPhoto) setUserPhoto(data.userPhoto);
        if (data.editableTexts) setEditableTexts(data.editableTexts);
        if (data.theme) setTheme(prev => ({ ...prev, ...data.theme }));
        if (data.globalSettings) setGlobalSettings(prev => ({ ...prev, ...data.globalSettings }));
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'settings/global'));

    return () => {
      unsubProjects();
      unsubSkills();
      unsubExp();
      unsubSettings();
    };
  }, []);

  useEffect(() => {
    // Update document title and meta description for SEO
    document.title = lang === 'en' 
      ? 'Nath Ferreira | Visual Identity & Branding Specialist | UK Freelancer' 
      : 'Nath Ferreira | Identidade Visual & Branding | Freelancer para Agências';
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', lang === 'en' 
        ? 'Professional Visual Identity and Branding specialist. Helping UK agencies and businesses create impactful brand experiences. Freelance Graphic Designer.'
        : 'Especialista em Identidade Visual e Branding. Criando marcas de impacto para empresas e agências. Designer Gráfico Freelancer.');
    }

    // Update lang attribute
    document.documentElement.lang = lang;
  }, [lang]);

  const handleTextChange = async (id: string, html: string) => {
    const newTexts = { ...editableTexts, [id]: html };
    setEditableTexts(newTexts);
    if (user) {
      try {
        await setDoc(doc(db, 'settings', 'global'), { editableTexts: newTexts }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'settings/global');
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsAdminOpen(false);
    setIsEditing(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg text-fg font-body">
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --bg: ${theme.bg};
          --fg: ${theme.fg};
          --accent: ${theme.accent};
          --accent2: ${theme.accent2};
          --border: ${theme.border};
          --muted: ${theme.muted};
        }
        .bg-bg { background-color: var(--bg); }
        .text-fg { color: var(--fg); }
        .text-accent { color: var(--accent); }
        .text-accent2 { color: var(--accent2); }
        .border-border { border-color: var(--border); }
        .text-muted { color: var(--muted); }
        .bg-accent { background-color: var(--accent); }
        .bg-accent2 { background-color: var(--accent2); }
        .border-accent { border-color: var(--accent); }
        .border-accent2 { border-color: var(--accent2); }
        .ring-accent { --tw-ring-color: var(--accent); }
        .bg-accent\/15 { background-color: color-mix(in srgb, var(--accent) 15%, transparent); }
        .bg-accent\/10 { background-color: color-mix(in srgb, var(--accent) 10%, transparent); }
        .bg-accent\/5 { background-color: color-mix(in srgb, var(--accent) 5%, transparent); }
        .bg-accent\/2 { background-color: color-mix(in srgb, var(--accent) 2%, transparent); }
        .border-accent\/25 { border-color: color-mix(in srgb, var(--accent) 25%, transparent); }
        .border-accent\/20 { border-color: color-mix(in srgb, var(--accent) 20%, transparent); }
        .border-accent\/10 { border-color: color-mix(in srgb, var(--accent) 10%, transparent); }
        .text-fg\/55 { color: color-mix(in srgb, var(--fg) 55%, transparent); }
        .text-fg\/60 { color: color-mix(in srgb, var(--fg) 60%, transparent); }
        .text-fg\/50 { color: color-mix(in srgb, var(--fg) 50%, transparent); }
        .text-fg\/70 { color: color-mix(in srgb, var(--fg) 70%, transparent); }
      `}} />
      {/* Sidebar */}
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        onAdminClick={() => {
          if (user) {
            setIsAdminOpen(true);
          } else {
            setIsPasswordGateOpen(true);
          }
        }} 
        user={user}
        onLogout={handleLogout}
        t={t}
        showLogin={showLoginTrigger || !!user}
        onLogoClick={() => {
          const newClicks = logoClicks + 1;
          setLogoClicks(newClicks);
          if (newClicks >= 5) {
            setShowLoginTrigger(true);
          }
        }}
      />

      {/* Language Switcher */}
      <div className="fixed top-6 right-8 z-[100] flex gap-3">
        <button 
          onClick={() => setLang('pt')}
          className={`w-7 h-7 rounded-full overflow-hidden border-2 transition-all hover:scale-110 ${lang === 'pt' ? 'border-accent' : 'border-transparent opacity-50'}`}
          title="Português"
        >
          <img src="https://flagcdn.com/w40/br.png" alt="Brasil" className="w-full h-full object-cover" />
        </button>
        <button 
          onClick={() => setLang('en')}
          className={`w-7 h-7 rounded-full overflow-hidden border-2 transition-all hover:scale-110 ${lang === 'en' ? 'border-accent' : 'border-transparent opacity-50'}`}
          title="English (UK)"
        >
          <img src="https://flagcdn.com/w40/gb.png" alt="United Kingdom" className="w-full h-full object-cover" />
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {currentPage === 'home' && (
            <HomePage 
              key="home" 
              projects={projects} 
              onProjectClick={setSelectedProject} 
              t={t}
              lang={lang}
              globalSettings={globalSettings}
            />
          )}
          {currentPage === 'about' && (
            <AboutPage 
              key="about" 
              isEditing={isEditing} 
              editableTexts={editableTexts} 
              onTextChange={handleTextChange}
              userPhoto={userPhoto}
              skills={skills}
              experiences={experiences}
              t={t}
              lang={lang}
              globalSettings={globalSettings}
            />
          )}
          {currentPage === 'contact' && (
            <ContactPage 
              key="contact" 
              isEditing={isEditing} 
              editableTexts={editableTexts} 
              onTextChange={handleTextChange} 
              t={t}
              lang={lang}
              globalSettings={globalSettings}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Modals & Overlays */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal 
            project={selectedProject} 
            onClose={() => setSelectedProject(null)} 
            t={t}
            lang={lang}
          />
        )}
        {isPasswordGateOpen && (
          <PasswordGate 
            onSuccess={() => {
              setIsPasswordGateOpen(false);
              setIsAdminOpen(true);
              setIsEditing(true);
            }} 
            onClose={() => setIsPasswordGateOpen(false)} 
          />
        )}
        {isAdminOpen && (
          <AdminPanel 
            projects={projects} 
            setProjects={setProjects} 
            onClose={() => {
              setIsAdminOpen(false);
              setIsEditing(false);
            }} 
            setUserPhoto={setUserPhoto}
            skills={skills}
            setSkills={setSkills}
            experiences={experiences}
            setExperiences={setExperiences}
            editableTexts={editableTexts}
            onTextChange={handleTextChange}
            t={t}
            lang={lang}
            theme={theme}
            setTheme={setTheme}
            globalSettings={globalSettings}
            setGlobalSettings={setGlobalSettings}
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-4 right-5 font-display text-[8px] tracking-[0.15em] uppercase text-[#1c1c1c] z-10 pointer-events-none">
        NF · Portfolio
      </div>
    </div>
  );
}

// --- Sub-components ---

function Sidebar({ currentPage, setCurrentPage, onAdminClick, user, onLogout, t, showLogin, onLogoClick }: { 
  currentPage: string, 
  setCurrentPage: (p: any) => void, 
  onAdminClick: () => void,
  user: User | null,
  onLogout: () => void,
  t: any,
  showLogin: boolean,
  onLogoClick: () => void
}) {
  return (
    <aside className="w-16 min-w-16 bg-bg border-r border-border flex flex-col items-center justify-between py-7 z-50">
      <div 
        className="w-9 h-9 border-2 border-accent rounded-full flex items-center justify-center font-display text-xs font-bold text-accent cursor-pointer hover:bg-accent hover:text-bg transition-colors"
        onClick={() => {
          setCurrentPage('home');
          onLogoClick();
        }}
      >
        NF
      </div>
      
      <nav className="flex flex-col items-center">
        {[
          { id: 'home', label: t.home, aria: 'Ir para a página inicial' },
          { id: 'about', label: t.about, aria: 'Conheça mais sobre Nath Ferreira' },
          { id: 'contact', label: t.contact, aria: 'Entre em contato para orçamentos' }
        ].map((page) => (
          <div 
            key={page.id}
            className={`writing-vertical transform rotate-180 font-display text-[10px] font-normal tracking-[0.18em] uppercase cursor-pointer py-6 px-3.5 transition-all border border-b-0 last:border-b ${currentPage === page.id ? 'bg-accent text-[#2a2a2a] border-accent z-10' : 'text-muted border-border hover:bg-accent hover:text-[#2a2a2a] hover:border-accent hover:z-10'}`}
            onClick={() => setCurrentPage(page.id)}
            aria-label={page.aria}
            role="button"
          >
            {page.label}
          </div>
        ))}
      </nav>

      <div className="flex flex-col items-center gap-3">
        {user ? (
          <button 
            className="w-8 h-8 border border-accent rounded-md flex items-center justify-center cursor-pointer transition-colors text-accent hover:bg-accent hover:text-bg"
            onClick={onLogout}
            title={t.logout}
          >
            <LogOut size={14} />
          </button>
        ) : null}
        {showLogin && (
          <button 
            className={`w-8 h-8 border rounded-md flex items-center justify-center cursor-pointer transition-colors ${user ? 'border-accent text-accent hover:bg-accent/10' : 'border-border text-muted hover:border-accent hover:text-accent'}`}
            onClick={onAdminClick}
            title={user ? t.admin : t.login}
          >
            {user ? <Settings size={14} /> : <LogIn size={14} />}
          </button>
        )}
        <div className="w-px h-10 bg-border" />
      </div>
    </aside>
  );
}

function HomePage({ projects, onProjectClick, t, lang, globalSettings }: { projects: Project[], onProjectClick: (p: Project) => void, t: any, lang: string, key?: string, globalSettings: GlobalSettings }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.pageX - (trackRef.current?.offsetLeft || 0));
    setScrollLeft(trackRef.current?.scrollLeft || 0);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - (trackRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 1.5;
    if (trackRef.current) trackRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUp = () => setIsDragging(false);

  const siteTitle = lang === 'en' ? globalSettings.siteTitleEn : globalSettings.siteTitle;
  const role = lang === 'en' ? globalSettings.roleEn : globalSettings.role;
  const specialist = lang === 'en' ? globalSettings.specialistEn : globalSettings.specialist;

  return (
    <motion.section 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="h-full flex flex-col"
    >
      <div className="px-15 pt-10 flex-shrink-0 relative z-10">
        <h1 className="font-display text-[100px] font-normal leading-[0.95] tracking-tight text-fg">
          {siteTitle}
        </h1>
        <p className="font-body text-[20px] font-light text-fg/55 mt-3.5 tracking-wide" aria-label={specialist}>
          {role} &nbsp;<span className="text-accent">|</span>&nbsp; {specialist}
        </p>
        <div className="w-full h-px bg-border mt-7" />
      </div>

      <div 
        className={`flex-1 overflow-x-auto overflow-y-hidden relative px-15 py-7 cursor-grab active:cursor-grabbing no-scrollbar`}
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="flex gap-5 h-full w-max items-stretch">
          {projects.length === 0 ? (
            // Empty state placeholders
            Array.from({ length: 7 }).map((_, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                className="relative rounded-2xl overflow-hidden bg-[#161616] min-h-[160px] min-w-[220px] max-w-[380px] flex items-center justify-center font-display text-[10px] text-[#252525] uppercase tracking-widest flex-col gap-2.5"
                style={{ flex: i % 3 === 0 ? '2.2' : '1' }}
              >
                <div className="text-2xl text-[#222]">◼</div>
                <span>{lang === 'pt' ? 'Adicione projetos' : 'Add projects'}</span>
              </motion.div>
            ))
          ) : (
            projects.map((proj, i) => (
              <ProjectCard key={proj.id} project={proj} onClick={() => onProjectClick(proj)} index={i} lang={lang} />
            ))
          )}
        </div>
        <div className="absolute bottom-5 right-7 flex items-center gap-2 font-body text-[11px] text-muted tracking-widest uppercase opacity-50 pointer-events-none">
          <span className="animate-arrow-pulse">→</span>
          <span>{t.drag}</span>
        </div>
      </div>
    </motion.section>
  );
}

function ProjectCard({ project, onClick, index, lang }: { project: Project, onClick: () => void, index: number, lang: string, key?: string }) {
  const name = lang === 'en' && project.name_en ? project.name_en : project.name;
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
      className="group relative rounded-2xl overflow-hidden cursor-pointer bg-[#161616] min-h-[160px] min-w-[280px] max-w-[380px] transition-all duration-300 hover:ring-2 hover:ring-accent"
      onClick={onClick}
      onContextMenu={(e) => e.preventDefault()}
    >
      <img 
        src={project.thumb} 
        alt={name} 
        className="w-full h-full object-cover block transition-all duration-600 group-hover:blur-sm group-hover:brightness-[0.45] group-hover:scale-105 pointer-events-none select-none"
        referrerPolicy="no-referrer"
        onDragStart={(e) => e.preventDefault()}
      />
      <div className="absolute inset-0 flex flex-col items-start justify-end p-5 opacity-0 transition-opacity duration-350 group-hover:opacity-100">
        <div className="font-display text-sm font-bold text-fg mb-2 tracking-tight">{name}</div>
        <div className="flex flex-wrap gap-1.5">
          {project.tags.map(tag => (
            <span key={tag} className="font-body text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 rounded-full bg-accent/15 text-accent border border-accent/25">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function AboutPage({ isEditing, editableTexts, onTextChange, userPhoto, skills, experiences, t, lang, globalSettings }: { 
  isEditing: boolean, 
  editableTexts: EditableTexts, 
  onTextChange: (id: string, html: string) => void,
  userPhoto: string | null,
  skills: Skill[],
  experiences: Experience[],
  t: any,
  lang: string,
  key?: string,
  globalSettings: GlobalSettings
}) {
  const [panel, setPanel] = useState(0);
  const totalPanels = 3;

  const nextPanel = () => setPanel(p => Math.min(totalPanels - 1, p + 1));
  const prevPanel = () => setPanel(p => Math.max(0, p - 1));

  const role = lang === 'en' ? globalSettings.roleEn : globalSettings.role;
  const hello = lang === 'en' ? globalSettings.helloEn : globalSettings.hello;

  return (
    <motion.section 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="h-full relative overflow-hidden"
    >
      <div 
        className="flex h-full w-max items-stretch transition-transform duration-550 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
        style={{ transform: `translateX(-${panel * (100 / totalPanels)}%)` }}
      >
        {/* Panel 1: Photo + Intro */}
        <div className="w-[calc(100vw-64px)] h-full p-20 flex flex-col justify-center overflow-y-auto">
          <div className="flex items-center gap-20">
            <div className="w-80 min-w-80 h-[440px] rounded-2xl overflow-hidden border border-border bg-[#141414] relative flex items-center justify-center">
              {userPhoto ? (
                <img 
                  src={userPhoto} 
                  alt="Nath Ferreira" 
                  className="w-full h-full object-cover pointer-events-none select-none" 
                  referrerPolicy="no-referrer" 
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                />
              ) : (
                <div className="font-body text-xs text-[#2a2a2a] text-center p-5 leading-relaxed">
                  {lang === 'pt' ? 'Adicione sua foto no painel admin' : 'Add your photo in the admin panel'}<br />(PNG recomendado)
                </div>
              )}
              <div className="absolute bottom-3.5 left-3.5 font-display text-[9px] tracking-[0.15em] uppercase text-muted border border-border px-2.5 py-1 rounded-full bg-bg/80">
                {role}
              </div>
            </div>
            <div className="max-w-xl">
              <h2 className="font-display text-[clamp(28px,3.5vw,52px)] font-normal leading-[1.08] tracking-tight mb-6" dangerouslySetInnerHTML={{ __html: hello }} />
              <EditableText 
                id={`about-bio-${lang}`} 
                isEditing={isEditing} 
                value={editableTexts[`about-bio-${lang}`] || t.bioPlaceholder} 
                onChange={onTextChange}
                className="text-sm leading-relaxed text-fg/60 max-w-[480px]"
              />
            </div>
          </div>
        </div>

        {/* Panel 2: Skills */}
        <div className="w-[calc(100vw-64px)] h-full p-20 flex flex-col justify-center overflow-y-auto">
          <div className="font-display text-[10px] font-normal tracking-[0.22em] uppercase text-accent mb-9">— {t.skills}</div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3.5 max-w-[660px] mb-12">
            {skills.map((skill, i) => {
              const isFigma = skill.icon === 'Figma';
              return (
                <motion.div 
                  key={skill.id} 
                  initial={isFigma ? false : { opacity: 0, scale: 0.8 }}
                  whileInView={isFigma ? false : { opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={isFigma ? {} : { duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
                  className="flex flex-col items-center gap-2.5 p-4.5 border border-border rounded-xl font-body text-[10px] text-muted tracking-wider uppercase transition-colors hover:border-accent hover:text-fg"
                >
                  {skill.special ? (
                    skill.icon === 'Figma' ? (
                      <svg className="w-6.5 h-6.5" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill="#0d0d0d"/><circle cx="22" cy="10" r="4" fill="#a259ff"/><circle cx="16" cy="22" r="3" fill="#0acf83"/><path d="M8 24L16 8l8 16" stroke="#1abcfe" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
                    ) : (
                      <svg className="w-6.5 h-6.5" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill="#141414"/><path d="M16 6l2.5 7.5h7.5l-6 4.5 2.5 7.5-6-4.5-6 4.5 2.5-7.5-6-4.5h7.5z" fill="#c8f564"/></svg>
                    )
                  ) : (
                    <svg className="w-6.5 h-6.5" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill={skill.bg}/><text x="5" y="23" fontFamily="sans-serif" fontSize="12" fill={skill.color} fontWeight="bold">{skill.icon}</text></svg>
                  )}
                  {skill.name}
                </motion.div>
              );
            })}
          </div>
          <div className="font-display text-[10px] font-normal tracking-[0.22em] uppercase text-accent mb-9">— {t.education}</div>
          <div className="flex flex-col gap-7 max-w-[680px]">
            <div className="grid grid-cols-[130px,1fr] gap-7 pb-7 border-b border-border last:border-0">
              <EditableText id={`edu-period-${lang}`} isEditing={isEditing} value={editableTexts[`edu-period-${lang}`] || t.eduPeriod} onChange={onTextChange} className="font-display text-[10px] text-muted tracking-wide pt-1" />
              <div>
                <EditableText id={`edu-title-${lang}`} isEditing={isEditing} value={editableTexts[`edu-title-${lang}`] || t.eduTitle} onChange={onTextChange} className="font-display text-[15px] font-normal mb-1 tracking-tight" />
                <EditableText id={`edu-school-${lang}`} isEditing={isEditing} value={editableTexts[`edu-school-${lang}`] || t.eduSchool} onChange={onTextChange} className="text-xs text-accent mb-2 font-medium tracking-wide" />
                <EditableText id={`edu-desc-${lang}`} isEditing={isEditing} value={editableTexts[`edu-desc-${lang}`] || t.eduDesc} onChange={onTextChange} className="text-[13px] leading-relaxed text-fg/55" />
              </div>
            </div>
          </div>
        </div>

        {/* Panel 3: Experience */}
        <div className="w-[calc(100vw-64px)] h-full p-20 flex flex-col justify-center overflow-y-auto">
          <div className="font-display text-[10px] font-normal tracking-[0.22em] uppercase text-accent mb-9">— {t.experiences}</div>
          <div className="flex flex-col gap-7 max-w-[680px]">
            {experiences.map((exp) => {
              const title = lang === 'en' && exp.title_en ? exp.title_en : exp.title;
              const desc = lang === 'en' && exp.desc_en ? exp.desc_en : exp.desc;
              return (
                <div key={exp.id} className="grid grid-cols-[130px,1fr] gap-7 pb-7 border-b border-border last:border-0">
                  <div className="font-display text-[10px] text-muted tracking-wide pt-1">{exp.period}</div>
                  <div>
                    <div className="font-display text-[15px] font-normal mb-1 tracking-tight">{title}</div>
                    <div className="text-xs text-accent mb-2 font-medium tracking-wide">{exp.company}</div>
                    <div className="text-[13px] leading-relaxed text-fg/55">{desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {Array.from({ length: totalPanels }).map((_, i) => (
          <div 
            key={i} 
            className={`w-1.5 h-1.5 rounded-full cursor-pointer transition-all duration-200 ${panel === i ? 'bg-accent scale-150' : 'bg-border'}`}
            onClick={() => setPanel(i)}
          />
        ))}
      </div>
      <div className="absolute top-1/2 -translate-y-1/2 right-8 flex gap-3 z-10">
        <button className="w-10 h-10 border border-border rounded-full flex items-center justify-center cursor-pointer text-fg transition-colors hover:border-accent hover:text-accent bg-bg/50 backdrop-blur-sm" onClick={prevPanel}><ArrowLeft size={16} /></button>
        <button className="w-10 h-10 border border-border rounded-full flex items-center justify-center cursor-pointer text-fg transition-colors hover:border-accent hover:text-accent bg-bg/50 backdrop-blur-sm" onClick={nextPanel}><ArrowRight size={16} /></button>
      </div>
    </motion.section>
  );
}

function ContactPage({ isEditing, editableTexts, onTextChange, t, lang, globalSettings }: { 
  isEditing: boolean, 
  editableTexts: EditableTexts, 
  onTextChange: (id: string, html: string) => void,
  t: any,
  lang: string,
  key?: string,
  globalSettings: GlobalSettings
}) {
  const letsCreate = lang === 'en' ? globalSettings.letsCreateEn : globalSettings.letsCreate;
  return (
    <motion.section 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="h-full flex items-center justify-center p-15"
    >
      <div className="max-w-lg w-full">
        <h2 className="font-display text-[clamp(40px,5vw,72px)] font-normal leading-none tracking-tight mb-10" dangerouslySetInnerHTML={{ __html: letsCreate }} />
        <div className="flex flex-col">
          {[
            { label: 'Email', id: 'contact-email', default: 'seu@email.com' },
            { label: 'LinkedIn', id: 'contact-linkedin', default: 'linkedin.com/in/nathferreira' },
            { label: 'Instagram', id: 'contact-instagram', default: '@nathferreira' },
            { label: 'Behance', id: 'contact-behance', default: 'behance.net/nathferreira' },
          ].map((link) => (
            <div key={link.id} className="group flex items-center justify-between py-5.5 border-b border-border transition-colors hover:text-accent">
              <div>
                <div className="font-semibold mb-0.5 text-[13px] tracking-wide uppercase">{link.label}</div>
                <EditableText 
                  id={`${link.id}-${lang}`} 
                  isEditing={isEditing} 
                  value={editableTexts[`${link.id}-${lang}`] || link.default} 
                  onChange={onTextChange} 
                  className="text-sm text-muted"
                />
              </div>
              <ArrowRight className="text-muted transition-transform duration-200 group-hover:text-accent group-hover:translate-x-1 -rotate-45" size={18} />
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function EditableText({ id, isEditing, value, onChange, className }: { 
  id: string, 
  isEditing: boolean, 
  value: string, 
  onChange: (id: string, html: string) => void,
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
    }
  }, [value]);

  return (
    <div 
      ref={ref}
      contentEditable={isEditing}
      onBlur={(e) => onChange(id, e.currentTarget.innerHTML)}
      className={`${className} outline-none transition-all ${isEditing ? 'cursor-text focus:ring-2 focus:ring-accent focus:ring-offset-4 rounded' : 'cursor-default'}`}
      title={isEditing ? 'Clique para editar' : ''}
      dangerouslySetInnerHTML={{ __html: value }}
    />
  );
}

function ProjectModal({ project, onClose, t, lang }: { project: Project, onClose: () => void, t: any, lang: string }) {
  const [imgIdx, setImgIdx] = useState(0);

  const next = () => setImgIdx(i => (i + 1) % project.images.length);
  const prev = () => setImgIdx(i => (i - 1 + project.images.length) % project.images.length);

  const name = lang === 'en' && project.name_en ? project.name_en : project.name;
  const description = lang === 'en' && project.description_en ? project.description_en : project.description;

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex"
    >
      <div className="absolute inset-0 bg-black/88 backdrop-blur-3xl" onClick={onClose} />
      <div className="relative z-10 flex w-full h-full">
        <motion.div 
          initial={{ x: -24, opacity: 0 }} 
          animate={{ x: 0, opacity: 1 }}
          className="w-[38%] p-15 flex flex-col justify-center border-r border-border bg-bg/50"
        >
          <div className="font-display text-[10px] tracking-[0.15em] uppercase text-muted cursor-pointer mb-10 flex items-center gap-2 hover:text-fg transition-colors" onClick={onClose}>
            <ArrowLeft size={12} /> {t.back}
          </div>
          <h2 className="font-display text-[clamp(24px,3vw,48px)] font-normal leading-[1.05] tracking-tight mb-6">{name}</h2>
          <p className="font-body text-sm leading-relaxed text-fg/60 mb-8 whitespace-pre-wrap">{description}</p>
          <div className="flex flex-wrap gap-2">
            {project.tags.map(tag => (
              <span key={tag} className="font-body text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 rounded-full bg-accent/15 text-accent border border-accent/25">
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
        <div className="flex-1 flex items-center justify-center p-10 relative overflow-hidden">
          <div className="w-full h-full relative flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.img 
                key={imgIdx}
                src={project.images[imgIdx]} 
                alt={`${name} - ${lang === 'pt' ? 'Detalhe do Projeto' : 'Project Detail'} ${imgIdx + 1}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.4 }}
                className="max-w-full max-h-full rounded-xl object-contain shadow-2xl pointer-events-none select-none"
                referrerPolicy="no-referrer"
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              />
            </AnimatePresence>
          </div>
          {project.images.length > 1 && (
            <>
              <div className="absolute bottom-11 left-10 font-display text-[10px] tracking-widest text-muted">
                {imgIdx + 1} / {project.images.length}
              </div>
              <div className="absolute bottom-9 right-10 flex gap-2.5 z-10">
                <button className="w-10.5 h-10.5 border border-border rounded-full flex items-center justify-center cursor-pointer text-fg transition-colors hover:border-accent hover:text-accent bg-bg/70 backdrop-blur-md" onClick={prev}><ArrowLeft size={16} /></button>
                <button className="w-10.5 h-10.5 border border-border rounded-full flex items-center justify-center cursor-pointer text-fg transition-colors hover:border-accent hover:text-accent bg-bg/70 backdrop-blur-md" onClick={next}><ArrowRight size={16} /></button>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function PasswordGate({ onSuccess, onClose }: { onSuccess: () => void, onClose: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.email === 'sofiadarko@gmail.com') {
        onSuccess();
      } else {
        await signOut(auth);
        setError('Acesso negado. Apenas o proprietário pode acessar.');
      }
    } catch (err: any) {
      setError('Erro ao fazer login. Tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { e.key === 'Escape' && onClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[400] bg-bg flex items-center justify-center"
    >
      <div className="text-center max-w-[320px] w-full px-5">
        <h3 className="font-display text-[11px] tracking-[0.2em] uppercase text-accent mb-7">— Acesso Restrito —</h3>
        
        <button 
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 bg-fg text-bg py-3.5 rounded-lg font-display text-[11px] uppercase tracking-widest hover:bg-accent hover:text-fg transition-all disabled:opacity-50"
        >
          {isLoading ? 'Conectando...' : (
            <>
              <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Entrar com Google
            </>
          )}
        </button>

        <div className="mt-4 text-accent2 text-xs h-4 font-body">{error}</div>
        <div className="mt-4 text-[10px] text-[#444] font-body tracking-wider leading-relaxed">
          Apenas o administrador autenticado pode acessar o painel de controle.
        </div>
        <button onClick={onClose} className="mt-6 text-[10px] text-muted hover:text-fg uppercase tracking-widest">Cancelar</button>
      </div>
    </motion.div>
  );
}

const resizeImage = (base64Str: string, maxWidth = 1200, maxHeight = 1200): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.7)); // Compress to JPEG with 0.7 quality
    };
  });
};

function AdminPanel({ 
  projects, setProjects, onClose, setUserPhoto, skills, setSkills, experiences, setExperiences, editableTexts, onTextChange, t, lang, theme, setTheme, globalSettings, setGlobalSettings 
}: { 
  projects: Project[], 
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>, 
  onClose: () => void,
  setUserPhoto: (s: string) => void,
  skills: Skill[],
  setSkills: React.Dispatch<React.SetStateAction<Skill[]>>,
  experiences: Experience[],
  setExperiences: React.Dispatch<React.SetStateAction<Experience[]>>,
  editableTexts: EditableTexts,
  onTextChange: (id: string, html: string) => void,
  t: any,
  lang: string,
  theme: Theme,
  setTheme: React.Dispatch<React.SetStateAction<Theme>>,
  globalSettings: GlobalSettings,
  setGlobalSettings: React.Dispatch<React.SetStateAction<GlobalSettings>>
}) {
  const [activeTab, setActiveTab] = useState<'projects' | 'about' | 'appearance' | 'globalTexts'>('projects');
  
  // Project Form State
  const [name, setName] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [desc, setDesc] = useState('');
  const [descEn, setDescEn] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [thumb, setThumb] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [generatedThumbs, setGeneratedThumbs] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (images.length > 1 && !thumb && name && !isGenerating && generatedThumbs.length === 0) {
      generateAIThumbnails();
    }
  }, [images.length, thumb, name]);

  const generateAIThumbnails = async () => {
    if (!name) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
      const prompt = `Crie uma miniatura (thumbnail) de design gráfico profissional, minimalista e artística para um projeto chamado "${name}". 
      Descrição: ${desc || 'Um projeto de design criativo'}. 
      O estilo deve ser limpo, moderno e adequado para um portfólio de alto nível. 
      Gere 3 opções diversas e visualmente impactantes.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "1K"
          }
        }
      });

      const newThumbs: string[] = [];
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          newThumbs.push(`data:image/png;base64,${part.inlineData.data}`);
        }
      }
      setGeneratedThumbs(newThumbs);
    } catch (err) {
      console.error("Erro ao gerar thumbnails:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Skill Form State
  const [skillName, setSkillName] = useState('');
  const [skillIcon, setSkillIcon] = useState('');
  const [skillColor, setSkillColor] = useState('');
  const [skillBg, setSkillBg] = useState('');
  const [skillSpecial, setSkillSpecial] = useState(false);

  // Experience Form State
  const [expPeriod, setExpPeriod] = useState('');
  const [expTitle, setExpTitle] = useState('');
  const [expTitleEn, setExpTitleEn] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expDescEn, setExpDescEn] = useState('');

  const handleThumbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const result = ev.target?.result as string;
        if (result) {
          const resized = await resizeImage(result, 800, 800);
          setThumb(resized);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveGlobalSettings = async (newSettings: Partial<GlobalSettings>) => {
    const updated = { ...globalSettings, ...newSettings };
    setGlobalSettings(updated);
    try {
      await setDoc(doc(db, 'settings', 'global'), { globalSettings: updated }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/global');
    }
  };

  const handleImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = (Array.from(e.target.files || []) as File[]).sort((a, b) => a.name.localeCompare(b.name));
    files.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const result = ev.target?.result as string;
        if (result) {
          const resized = await resizeImage(result);
          setImages(prev => [...prev, resized]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSaveTheme = async (newTheme: Partial<Theme>) => {
    const updated = { ...theme, ...newTheme };
    setTheme(updated);
    try {
      await setDoc(doc(db, 'settings', 'global'), { theme: updated }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/global');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const src = ev.target?.result as string;
        if (src) {
          const resized = await resizeImage(src, 600, 600);
          setUserPhoto(resized);
          try {
            await setDoc(doc(db, 'settings', 'global'), { userPhoto: resized }, { merge: true });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, 'settings/global');
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const saveProject = async () => {
    if (!name || images.length === 0) return;
    const newProject: Project = {
      id: Date.now().toString(),
      name,
      name_en: nameEn,
      description: desc,
      description_en: descEn,
      tags: selectedTags,
      thumb: thumb || images[0],
      images,
      createdAt: new Date().toISOString()
    } as any;

    try {
      await setDoc(doc(db, 'projects', newProject.id), newProject);
      setName(''); setNameEn(''); setDesc(''); setDescEn(''); setSelectedTags([]); setThumb(null); setImages([]);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'projects');
    }
  };

  const deleteProject = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'projects');
    }
  };

  const saveSkill = async () => {
    if (!skillName || (!skillSpecial && (!skillIcon || !skillColor || !skillBg))) return;
    const newSkill: Skill = {
      id: Date.now().toString(),
      name: skillName,
      icon: skillIcon,
      color: skillColor,
      bg: skillBg,
      special: skillSpecial
    };
    try {
      await setDoc(doc(db, 'skills', newSkill.id), newSkill);
      setSkillName(''); setSkillIcon(''); setSkillColor(''); setSkillBg(''); setSkillSpecial(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'skills');
    }
  };

  const deleteSkill = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'skills', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'skills');
    }
  };

  const saveExperience = async () => {
    if (!expPeriod || !expTitle || !expCompany) return;
    const newExp: Experience = {
      id: Date.now().toString(),
      period: expPeriod,
      title: expTitle,
      title_en: expTitleEn,
      company: expCompany,
      desc: expDesc,
      desc_en: expDescEn
    };
    try {
      await setDoc(doc(db, 'experiences', newExp.id), newExp);
      setExpPeriod(''); setExpTitle(''); setExpTitleEn(''); setExpCompany(''); setExpDesc(''); setExpDescEn('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'experiences');
    }
  };

  const deleteExperience = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'experiences', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'experiences');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] flex"
    >
      <div className="absolute inset-0 bg-black/96 backdrop-blur-[30px]" />
      <div className="relative z-10 w-full h-full flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-10 py-5.5 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-10">
            <h2 className="font-display text-xs font-normal tracking-[0.18em] uppercase text-accent">— {t.admin}</h2>
            <div className="flex gap-6">
              <button 
                onClick={() => setActiveTab('projects')}
                className={`font-display text-[10px] tracking-widest uppercase transition-colors ${activeTab === 'projects' ? 'text-fg' : 'text-muted hover:text-fg'}`}
              >
                {lang === 'pt' ? 'Projetos' : 'Projects'}
              </button>
              <button 
                onClick={() => setActiveTab('about')}
                className={`font-display text-[10px] tracking-widest uppercase transition-colors ${activeTab === 'about' ? 'text-fg' : 'text-muted hover:text-fg'}`}
              >
                {t.about}
              </button>
              <button 
                onClick={() => setActiveTab('appearance')}
                className={`font-display text-[10px] tracking-widest uppercase transition-colors ${activeTab === 'appearance' ? 'text-fg' : 'text-muted hover:text-fg'}`}
              >
                {t.appearance}
              </button>
              <button 
                onClick={() => setActiveTab('globalTexts')}
                className={`font-display text-[10px] tracking-widest uppercase transition-colors ${activeTab === 'globalTexts' ? 'text-fg' : 'text-muted hover:text-fg'}`}
              >
                {t.globalTexts}
              </button>
            </div>
          </div>
          <div className="w-8.5 h-8.5 border border-border rounded-lg flex items-center justify-center cursor-pointer text-muted transition-colors hover:text-accent2 hover:border-accent2" onClick={onClose}>
            <X size={16} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10">
          {activeTab === 'projects' && (
            <div className="grid grid-cols-2 gap-10 items-start">
              <div className="flex flex-col gap-5.5">
                <h3 className="font-display text-[10px] tracking-[0.18em] uppercase text-muted mb-5.5">{t.addProject}</h3>
                
                <div className="bg-accent2/10 border border-accent2/20 p-4 rounded-lg mb-6 text-[11px] text-accent2 flex items-start gap-3">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <p className="leading-relaxed">
                    <strong className="block mb-1">Atenção: Limite de Armazenamento</strong>
                    O Firestore tem um limite de 1MB por projeto. Se subir muitas imagens ou imagens muito pesadas, o projeto pode não ser salvo. 
                    O sistema agora redimensiona as imagens automaticamente, mas evite subir mais de 5-6 imagens por projeto.
                  </p>
                </div>
                <div className="flex flex-col gap-4.5">
                  <div className="flex flex-col gap-2">
                    <label className="font-body text-[11px] tracking-widest uppercase text-muted">{t.projectName} (PT)</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Branding Studio X" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-body text-[11px] tracking-widest uppercase text-muted">{t.projectName} (EN)</label>
                    <input type="text" value={nameEn} onChange={e => setNameEn(e.target.value)} placeholder="Ex: Branding Studio X" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-body text-[11px] tracking-widest uppercase text-muted">{t.projectDesc} (PT)</label>
                    <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Descreva o projeto..." className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent transition-colors min-h-[80px] resize-y" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-body text-[11px] tracking-widest uppercase text-muted">{t.projectDesc} (EN)</label>
                    <textarea value={descEn} onChange={e => setDescEn(e.target.value)} placeholder="Describe the project..." className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent transition-colors min-h-[80px] resize-y" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-body text-[11px] tracking-widest uppercase text-muted">{t.tags}</label>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {TAG_OPTIONS.map(tag => (
                        <div 
                          key={tag} 
                          onClick={() => toggleTag(tag)}
                          className={`font-body text-[11px] tracking-wide uppercase px-3 py-1.5 rounded-full border border-border cursor-pointer transition-all ${selectedTags.includes(tag) ? 'bg-accent text-bg border-accent font-semibold' : 'text-muted hover:text-fg'}`}
                        >
                          {tag}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-body text-[11px] tracking-widest uppercase text-muted">{t.thumb}</label>
                    <div className="border border-dashed border-border rounded-xl p-7 text-center cursor-pointer hover:border-accent hover:bg-accent/2 transition-all relative">
                      <input type="file" accept="image/*" onChange={handleThumbUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                      <p className="text-[13px] text-muted leading-relaxed">{lang === 'pt' ? 'Clique ou arraste' : 'Click or drag'}<br /><span className="text-accent font-medium">{lang === 'pt' ? 'imagem de capa' : 'cover image'}</span></p>
                    </div>
                    {thumb && (
                      <div className="mt-2.5 relative w-18 h-18 rounded-lg overflow-hidden border border-border">
                        <img 
                          src={thumb} 
                          className="w-full h-full object-cover pointer-events-none select-none" 
                          referrerPolicy="no-referrer" 
                          onContextMenu={(e) => e.preventDefault()}
                          onDragStart={(e) => e.preventDefault()}
                        />
                        <div className="absolute top-1 right-1 w-4.5 h-4.5 bg-accent2/90 rounded-full flex items-center justify-center cursor-pointer text-white text-[11px] font-bold" onClick={() => setThumb(null)}>✕</div>
                      </div>
                    )}
                    {images.length > 1 && !thumb && (
                      <div className="mt-3">
                        <button 
                          onClick={generateAIThumbnails}
                          disabled={isGenerating}
                          className="w-full bg-accent/10 text-accent border border-accent/20 rounded-lg py-2.5 px-4 font-display text-[9px] font-bold tracking-widest uppercase cursor-pointer transition-all hover:bg-accent/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {isGenerating ? (
                            <>
                              <div className="w-3 h-3 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                              {t.generating}
                            </>
                          ) : (
                            <>
                              <Plus size={12} />
                              {t.generateAI}
                            </>
                          )}
                        </button>
                        {generatedThumbs.length > 0 && (
                          <div className="mt-3">
                            <p className="text-[10px] text-muted uppercase tracking-wider mb-2">{t.selectThumb}</p>
                            <div className="flex flex-wrap gap-2">
                              {generatedThumbs.map((gThumb, idx) => (
                                <div 
                                  key={idx} 
                                  className="relative w-16 h-16 rounded-lg overflow-hidden border border-border cursor-pointer hover:border-accent transition-colors"
                                  onClick={() => {
                                    setThumb(gThumb);
                                    setGeneratedThumbs([]);
                                  }}
                                >
                                  <img src={gThumb} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-body text-[11px] tracking-widest uppercase text-muted">{t.images}</label>
                    <div className="border border-dashed border-border rounded-xl p-7 text-center cursor-pointer hover:border-accent hover:bg-accent/2 transition-all relative">
                      <input type="file" accept="image/*" multiple onChange={handleImagesUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                      <p className="text-[13px] text-muted leading-relaxed">{lang === 'pt' ? 'Clique ou arraste' : 'Click or drag'}<br /><span className="text-accent font-medium">{lang === 'pt' ? 'múltiplas imagens' : 'multiple images'}</span></p>
                    </div>
                    <div className="flex flex-wrap gap-2.5 mt-2.5">
                      {images.map((img, i) => (
                        <div key={i} className="relative w-18 h-18 rounded-lg overflow-hidden border border-border">
                          <img 
                            src={img} 
                            className="w-full h-full object-cover pointer-events-none select-none" 
                            referrerPolicy="no-referrer" 
                            onContextMenu={(e) => e.preventDefault()}
                            onDragStart={(e) => e.preventDefault()}
                          />
                          <div className="absolute top-1 right-1 w-4.5 h-4.5 bg-accent2/90 rounded-full flex items-center justify-center cursor-pointer text-white text-[11px] font-bold" onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}>✕</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button className="bg-accent text-bg border-none rounded-lg py-3.5 px-7 font-display text-[10px] font-bold tracking-[0.14em] uppercase cursor-pointer transition-opacity hover:opacity-80 mt-1" onClick={saveProject}>{lang === 'pt' ? 'Publicar Projeto →' : 'Publish Project →'}</button>
                </div>
              </div>
              <div className="flex flex-col gap-5.5">
                <h3 className="font-display text-[10px] tracking-[0.18em] uppercase text-muted mb-5.5">{lang === 'pt' ? 'Projetos Publicados' : 'Published Projects'}</h3>
                <div className="flex flex-col gap-2.5">
                  {projects.length === 0 ? (
                    <p className="text-xs text-muted">{lang === 'pt' ? 'Nenhum projeto publicado ainda.' : 'No projects published yet.'}</p>
                  ) : (
                    projects.map((p) => (
                      <div key={p.id} className="flex items-center gap-3.5 p-3.5 border border-border rounded-xl transition-colors hover:border-[#3a3a3a]">
                        <img 
                          src={p.thumb} 
                          className="w-12 h-12 rounded-lg object-cover bg-muted flex-shrink-0 pointer-events-none select-none" 
                          referrerPolicy="no-referrer" 
                          onContextMenu={(e) => e.preventDefault()}
                          onDragStart={(e) => e.preventDefault()}
                        />
                        <div className="flex-1">
                          <h4 className="font-display text-[13px] font-normal mb-1 tracking-tight">{p.name}</h4>
                          <p className="text-[11px] text-muted tracking-wide">{p.images.length} img · {p.tags.slice(0, 2).join(', ') || '—'}</p>
                        </div>
                        <button className="bg-transparent text-accent2 border border-accent2/40 rounded-md py-1.5 px-3 font-body text-[11px] cursor-pointer transition-all hover:bg-accent2 hover:text-white hover:border-accent2" onClick={() => deleteProject(p.id)}>{t.delete}</button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="grid grid-cols-2 gap-10 items-start">
              <div className="flex flex-col gap-8">
                <div>
                  <h3 className="font-display text-[10px] tracking-[0.18em] uppercase text-muted mb-5.5">{lang === 'pt' ? 'Sua Foto' : 'Your Photo'}</h3>
                  <div className="border border-dashed border-border rounded-xl p-7 text-center cursor-pointer hover:border-accent hover:bg-accent/2 transition-all relative">
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                    <p className="text-[13px] text-muted leading-relaxed">{lang === 'pt' ? 'Clique ou arraste' : 'Click or drag'}<br /><span className="text-accent font-medium">{lang === 'pt' ? 'sua foto em PNG' : 'your photo in PNG'}</span></p>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-[10px] tracking-[0.18em] uppercase text-muted mb-5.5">{t.addSkill}</h3>
                  <div className="flex flex-col gap-4">
                    <input type="text" value={skillName} onChange={e => setSkillName(e.target.value)} placeholder="Nome (ex: Figma)" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent" />
                    <input type="text" value={skillIcon} onChange={e => setSkillIcon(e.target.value)} placeholder="Ícone (ex: Figma, Ps, Ai)" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent" />
                    <div className="flex gap-3">
                      <input type="text" value={skillColor} onChange={e => setSkillColor(e.target.value)} placeholder="Cor Texto (#FFF)" className="flex-1 bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent" />
                      <input type="text" value={skillBg} onChange={e => setSkillBg(e.target.value)} placeholder="Cor Fundo (#000)" className="flex-1 bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent" />
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={skillSpecial} onChange={e => setSkillSpecial(e.target.checked)} className="accent-accent" />
                      <span className="text-xs text-muted">Ícone Especial (SVG customizado)</span>
                    </label>
                    <button className="bg-accent text-bg border-none rounded-lg py-3 px-6 font-display text-[10px] font-bold tracking-widest uppercase cursor-pointer hover:opacity-80" onClick={saveSkill}>{t.save}</button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-6">
                    {skills.map(s => (
                      <div key={s.id} className="group relative flex items-center gap-2 px-3 py-1.5 bg-[#111] border border-border rounded-full text-[10px] text-muted">
                        {s.name}
                        <Trash2 size={10} className="text-accent2 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteSkill(s.id)} />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-[10px] tracking-[0.18em] uppercase text-muted mb-5.5">{t.addExp}</h3>
                  <div className="flex flex-col gap-4">
                    <input type="text" value={expPeriod} onChange={e => setExpPeriod(e.target.value)} placeholder="Período (ex: 2022 — Atualmente)" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent" />
                    <input type="text" value={expTitle} onChange={e => setExpTitle(e.target.value)} placeholder="Título (PT)" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent" />
                    <input type="text" value={expTitleEn} onChange={e => setExpTitleEn(e.target.value)} placeholder="Title (EN)" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent" />
                    <input type="text" value={expCompany} onChange={e => setExpCompany(e.target.value)} placeholder="Empresa" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent" />
                    <textarea value={expDesc} onChange={e => setExpDesc(e.target.value)} placeholder="Descrição (PT)" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent min-h-[80px]" />
                    <textarea value={expDescEn} onChange={e => setExpDescEn(e.target.value)} placeholder="Description (EN)" className="w-full bg-[#111] border border-border rounded-lg text-fg font-body text-sm p-3 outline-none focus:border-accent min-h-[80px]" />
                    <button className="bg-accent text-bg border-none rounded-lg py-3 px-6 font-display text-[10px] font-bold tracking-widest uppercase cursor-pointer hover:opacity-80" onClick={saveExperience}>{t.save}</button>
                  </div>
                  <div className="flex flex-col gap-3 mt-6">
                    {experiences.map(e => (
                      <div key={e.id} className="flex items-center justify-between p-3 bg-[#111] border border-border rounded-lg">
                        <div className="text-[11px] text-muted">{e.title} @ {e.company}</div>
                        <Trash2 size={12} className="text-accent2 cursor-pointer hover:text-accent2/80" onClick={() => deleteExperience(e.id)} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-5.5">
                <h3 className="font-display text-[10px] tracking-[0.18em] uppercase text-muted mb-5.5">{lang === 'pt' ? 'Textos Editáveis' : 'Editable Texts'}</h3>
                <div className="flex flex-col gap-4">
                  <p className="text-[11px] text-muted leading-relaxed">
                    {lang === 'pt' ? 'Os textos abaixo podem ser editados diretamente nas páginas "Sobre" e "Contato" clicando sobre eles.' : 'The texts below can be edited directly on the "About" and "Contact" pages by clicking on them.'}
                  </p>
                  <div className="p-4 bg-accent/5 border border-accent/10 rounded-xl">
                    <p className="text-[10px] text-accent uppercase tracking-widest font-bold mb-2">Dica:</p>
                    <p className="text-[11px] text-fg/70 leading-relaxed">
                      {lang === 'pt' ? 'Mude o idioma no topo do site para editar as versões em Português ou Inglês separadamente.' : 'Change the language at the top of the site to edit the Portuguese or English versions separately.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-10">
              <div>
                <h3 className="font-display text-[10px] tracking-[0.18em] uppercase text-muted mb-6">— {t.colors}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[
                    { key: 'bg', label: t.bg },
                    { key: 'fg', label: t.fg },
                    { key: 'accent', label: t.accent },
                    { key: 'accent2', label: t.accent2 },
                    { key: 'border', label: t.border },
                    { key: 'muted', label: t.muted },
                  ].map((item) => (
                    <div key={item.key} className="space-y-3">
                      <label className="block text-[10px] uppercase tracking-widest text-muted">{item.label}</label>
                      <HexColorPicker 
                        color={(theme as any)[item.key]} 
                        onChange={(color) => handleSaveTheme({ [item.key]: color })} 
                      />
                      <input 
                        type="text" 
                        value={(theme as any)[item.key]} 
                        onChange={(e) => handleSaveTheme({ [item.key]: e.target.value })}
                        className="w-full bg-[#111] border border-border rounded-lg px-3 py-2 text-xs font-mono text-fg focus:outline-none focus:border-accent"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'globalTexts' && (
            <div className="space-y-8">
              <h3 className="font-display text-[10px] tracking-[0.18em] uppercase text-muted mb-6">— {t.globalTexts}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.siteTitle} (PT)</label>
                  <input 
                    type="text" 
                    value={globalSettings.siteTitle} 
                    onChange={(e) => handleSaveGlobalSettings({ siteTitle: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent"
                  />
                </div>
                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.siteTitle} (EN)</label>
                  <input 
                    type="text" 
                    value={globalSettings.siteTitleEn} 
                    onChange={(e) => handleSaveGlobalSettings({ siteTitleEn: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent"
                  />
                </div>
                
                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.role} (PT)</label>
                  <input 
                    type="text" 
                    value={globalSettings.role} 
                    onChange={(e) => handleSaveGlobalSettings({ role: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent"
                  />
                </div>
                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.role} (EN)</label>
                  <input 
                    type="text" 
                    value={globalSettings.roleEn} 
                    onChange={(e) => handleSaveGlobalSettings({ roleEn: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.specialist} (PT)</label>
                  <textarea 
                    value={globalSettings.specialist} 
                    onChange={(e) => handleSaveGlobalSettings({ specialist: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent h-24"
                  />
                </div>
                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.specialist} (EN)</label>
                  <textarea 
                    value={globalSettings.specialistEn} 
                    onChange={(e) => handleSaveGlobalSettings({ specialistEn: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent h-24"
                  />
                </div>

                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.helloText} (PT)</label>
                  <textarea 
                    value={globalSettings.hello} 
                    onChange={(e) => handleSaveGlobalSettings({ hello: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent h-32 font-mono"
                  />
                </div>
                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.helloText} (EN)</label>
                  <textarea 
                    value={globalSettings.helloEn} 
                    onChange={(e) => handleSaveGlobalSettings({ helloEn: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent h-32 font-mono"
                  />
                </div>

                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.letsCreateText} (PT)</label>
                  <textarea 
                    value={globalSettings.letsCreate} 
                    onChange={(e) => handleSaveGlobalSettings({ letsCreate: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent h-32 font-mono"
                  />
                </div>
                <div className="space-y-4">
                  <label className="block text-[10px] uppercase tracking-widest text-muted">{t.letsCreateText} (EN)</label>
                  <textarea 
                    value={globalSettings.letsCreateEn} 
                    onChange={(e) => handleSaveGlobalSettings({ letsCreateEn: e.target.value })}
                    className="w-full bg-[#111] border border-border rounded-lg px-4 py-3 text-sm text-fg focus:outline-none focus:border-accent h-32 font-mono"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
