/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, CheckCircle, Database, HelpCircle, FileText, Smartphone, Laptop,
  Lock, Globe, Users, HeartHandshake, Eye, ListFilter, RotateCcw, Moon, Sun
} from 'lucide-react';
import { OFMProfile } from './types';
import { generateRandomProfile } from './utils/generator';

// Import our modular custom components
import InteractiveProfileCard from './components/InteractiveProfileCard';
import Dashboard from './components/Dashboard';
import AIEnhancedModal from './components/AIEnhancedModal';
import AICaptionsGeneratorModal from './components/AICaptionsGeneratorModal';

export default function App() {
  // Stored list of profiles inside the "base locale" (localStorage)
  const [profiles, setProfiles] = useState<OFMProfile[]>([]);
  
  // The profile currently being generated / worked on in the active editor
  const [activeProfile, setActiveProfile] = useState<OFMProfile | null>(null);

  // Theme switcher state: dark or light
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return (localStorage.getItem('creator_os_theme') as 'dark' | 'light') || 'dark';
    } catch {
      return 'dark';
    }
  });

  // Modal open managers
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isAICaptionsModalOpen, setIsAICaptionsModalOpen] = useState(false);

  // Status feedback alert banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronize theme setting with browser document body element classes
  useEffect(() => {
    try {
      const root = window.document.body;
      if (theme === 'light') {
        root.classList.add('light-mode');
      } else {
        root.classList.remove('light-mode');
      }
      localStorage.setItem('creator_os_theme', theme);
    } catch (err) {
      console.error(err);
    }
  }, [theme]);

  // Load initial profiles from local database on assembly
  useEffect(() => {
    try {
      const stored = localStorage.getItem('ofm_profiles');
      if (stored) {
        setProfiles(JSON.parse(stored));
      } else {
        // Start empty
        setProfiles([]);
      }
    } catch (err) {
      console.error("Erreur de récupération de la base locale:", err);
    }

    // Initialize our first active workspace profile
    setActiveProfile(generateRandomProfile('US'));
  }, []);

  // Save changes to localStorage on any updates
  const saveToLocalDB = (updatedProfiles: OFMProfile[]) => {
    setProfiles(updatedProfiles);
    try {
      localStorage.setItem('ofm_profiles', JSON.stringify(updatedProfiles));
    } catch (err) {
      console.error("Erreur d'écriture dans la base locale:", err);
    }
  };

  // Status visual feedback triggers
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Toggle application theme function
  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    showToast(`Mode sémantique ${theme === 'dark' ? 'Clair ☀️' : 'Sombre 🌙'} actif`);
  };

  // Reset or recreate the current active workspace profile
  const handleResetActiveProfile = (nationality: 'US' | 'UK' = 'US') => {
    setActiveProfile(generateRandomProfile(nationality));
    showToast(`Nouveau profil de départ généré (${nationality}) !`);
  };

  // Validates current profile, inserts into local database, and auto-generates the NEXT one
  const handleValidateAndNext = () => {
    if (!activeProfile) return;

    // Fast check
    if (!activeProfile.displayName.trim() || !activeProfile.firstName.trim()) {
      showToast("Veuillez renseigner au moins un Nom d'affichage de profil et un Prénom.");
      return;
    }

    // Insert new profile into local lists
    const updated = [activeProfile, ...profiles];
    saveToLocalDB(updated);

    // Keep nationality of the saved profile for the next generation
    const currentNationality = activeProfile.nationality;
    
    // Automatically generate a brand new one
    setActiveProfile(generateRandomProfile(currentNationality));
    
    showToast(`Profil de ${activeProfile.firstName} enregistré avec succès !`);
  };

  // Bulk mock generator for initial user preview
  const handleAddBulkMock = () => {
    const list: OFMProfile[] = [
      {
        id: 'mock-1',
        displayName: 'Luna Bunny 👯',
        firstName: 'Luna',
        lastName: 'Miller',
        instagramUsername: 'luna.cuttie.m',
        dob: '14/08/2002',
        age: 23,
        suggestedEmail: 'lunabunny2006@outlook.com',
        generatedPassword: 'luna246M1',
        createdAt: '19/06/2026',
        statusEmail: 'Créé',
        statusInstagram: 'Créé',
        notes: 'Theme: Cali Cheerleader. Loves high-energy content, loves pastel outfits.',
        nationality: 'US',
        generationHistory: []
      },
      {
        id: 'mock-2',
        displayName: 'Chloe Sweet ✨',
        firstName: 'Chloe',
        lastName: 'Taylor',
        instagramUsername: 'its.chloe.xo',
        dob: '05/11/2004',
        age: 21,
        suggestedEmail: 'chloetaylor2004@gmail.com',
        generatedPassword: 'chloe749P3',
        createdAt: '19/06/2026',
        statusEmail: 'Créé',
        statusInstagram: 'Non créé',
        notes: 'Theme: Cosy Gaming girlfriend. streams on Twitch, takes cute selfies with kitty headbands.',
        nationality: 'US',
        generationHistory: []
      },
      {
        id: 'mock-3',
        displayName: 'Amelia Peach 🍑',
        firstName: 'Amelia',
        lastName: 'Evans',
        instagramUsername: 'amelia_peach',
        dob: '29/01/2001',
        age: 25,
        suggestedEmail: 'ameliaevans2001@outlook.com',
        generatedPassword: 'amelia192K9',
        createdAt: '19/06/2026',
        statusEmail: 'Non créé',
        statusInstagram: 'Non créé',
        notes: 'Theme: London High-street fashion blogger. Aesthetic minimalist looks, neutral colors.',
        nationality: 'UK',
        generationHistory: []
      }
    ];
    saveToLocalDB([...list, ...profiles]);
    showToast("Base de données locale enrichie de 3 créatrices types !");
  };

  // Handle edit of profile inside the dashboard lists
  const handleUpdateProfileFromDashboard = (updatedProfile: OFMProfile) => {
    const nextList = profiles.map(p => p.id === updatedProfile.id ? updatedProfile : p);
    saveToLocalDB(nextList);
    showToast(`Profil de ${updatedProfile.firstName} mis à jour.`);
  };

  // Delete profile from db
  const handleDeleteProfile = (id: string) => {
    const nextList = profiles.filter(p => p.id !== id);
    saveToLocalDB(nextList);
    showToast("Profil supprimé de la base de données.");
  };

  // Duplicate a profile profile
  const handleDuplicateProfile = (profile: OFMProfile) => {
    const duplicated: OFMProfile = {
      ...profile,
      id: `dupe-${Math.random().toString(36).substring(2, 11)}`,
      displayName: `${profile.displayName} (Clone)`,
      createdAt: '19/06/2026',
      generationHistory: profile.generationHistory ? [...profile.generationHistory] : []
    };
    saveToLocalDB([duplicated, ...profiles]);
    showToast(`Profil de ${profile.firstName} dupliqué avec un nouvel identifiant !`);
  };

  // Clear entire DB
  const handleClearAll = () => {
    saveToLocalDB([]);
    showToast("Base de données locale réinitialisée.");
  };

  // Handles loading a profile card from table into main active editor/workshop
  const handleLoadToMainEditor = (profile: OFMProfile) => {
    setActiveProfile({ ...profile });
    showToast(`Profil de ${profile.firstName} chargé dans l'atelier.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Apply new social marketing kit returned from AI and save historical trails
  const handleApplyAIEnhancedMarketingKit = (kit: {
    instagramBio: string;
    threadsBio: string;
    instagramCaptions: string;
    cta: string;
    hashtags: string;
  }) => {
    if (activeProfile) {
      const timestampStr = new Date().toLocaleString('fr-FR', { timeZone: 'UTC' });
      // Create new history bundle
      const bioTextCombined = `Insta Bio: ${kit.instagramBio} | Threads Bio: ${kit.threadsBio}`;
      const historyItem = {
        id: `hist-${Math.random().toString(36).substring(2, 9)}`,
        type: 'bio' as const,
        text: bioTextCombined,
        styleOrContext: 'Atelier IA Marketing complet',
        timestamp: timestampStr
      };

      const updatedHistory = activeProfile.generationHistory 
        ? [historyItem, ...activeProfile.generationHistory]
        : [historyItem];

      const nextProfile: OFMProfile = {
        ...activeProfile,
        instagramBio: kit.instagramBio,
        threadsBio: kit.threadsBio,
        instagramCaptions: kit.instagramCaptions,
        cta: kit.cta,
        hashtags: kit.hashtags,
        generationHistory: updatedHistory
      };

      setActiveProfile(nextProfile);
      
      // Update the profile in DB list automatically if it exists there
      const exists = profiles.some(p => p.id === activeProfile.id);
      if (exists) {
        const nextList = profiles.map(p => p.id === activeProfile.id ? nextProfile : p);
        saveToLocalDB(nextList);
      }

      showToast("Kit de marketing d'IA enregistré & indexé dans l'historique !");
    }
  };

  // Set active captions generated from AICaptionsGeneratorModal
  const handleAddAICaptionHistoryAndSave = (type: 'bio' | 'caption' | 'cta' | 'all', text: string, style: string) => {
    if (activeProfile) {
      const timestampStr = new Date().toLocaleString('fr-FR', { timeZone: 'UTC' });
      const historyItem = {
        id: `hist-${Math.random().toString(36).substring(2, 9)}`,
        type,
        text,
        styleOrContext: style,
        timestamp: timestampStr
      };

      const updatedHistory = activeProfile.generationHistory 
        ? [historyItem, ...activeProfile.generationHistory]
        : [historyItem];

      const nextProfile: OFMProfile = {
        ...activeProfile,
        generationHistory: updatedHistory
      };

      setActiveProfile(nextProfile);

      // Save list update on database sync as well
      const exists = profiles.some(p => p.id === activeProfile.id);
      if (exists) {
        const nextList = profiles.map(p => p.id === activeProfile.id ? nextProfile : p);
        saveToLocalDB(nextList);
      }
    }
  };

  const handleApplyCaptionText = (capText: string) => {
    if (activeProfile) {
      const nextProfile: OFMProfile = {
        ...activeProfile,
        instagramCaptions: capText
      };
      setActiveProfile(nextProfile);

      const exists = profiles.some(p => p.id === activeProfile.id);
      if (exists) {
        const nextList = profiles.map(p => p.id === activeProfile.id ? nextProfile : p);
        saveToLocalDB(nextList);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F12] text-zinc-100 flex flex-col font-sans selection:bg-pink-500/30 selection:text-white transition-colors duration-150" id="main-application-root">
      
      {/* Visual background gradient blurs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Top Header Navigation */}
      <header className="border-b border-zinc-800/80 bg-[#0F0F12]/85 backdrop-blur-md sticky top-0 z-40 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-pink-500 p-2.5 rounded-xl text-white shadow-lg shadow-pink-500/25">
              <Users size={20} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-pink-500 uppercase">
                Creator.OS
              </h1>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-500">
                OFM Creator Database Platform
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Dark Light mode toggle button */}
            <button
              onClick={toggleTheme}
              className="p-2 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl transition-all cursor-pointer"
              title={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
              id="theme-toggler-btn"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <div className="hidden sm:flex items-center gap-3.5 text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                DB Connectée
              </div>
              <div className="text-zinc-800">|</div>
              <div>Hôte: local.runner</div>
            </div>

            {profiles.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-red-500 transition-colors flex items-center gap-1 bg-zinc-900 px-3 py-2 border border-zinc-800 rounded-xl cursor-pointer"
                id="reset-db-btn-top"
              >
                <RotateCcw size={11} />
                Réinitialiser tout
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Primary Container layout */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-6 space-y-6 flex flex-col justify-start">
        
        {/* Floating Success Notification Toast */}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 p-4 bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up backdrop-blur-md">
            <div className="w-6 h-6 rounded-full bg-pink-500/10 text-pink-400 flex items-center justify-center">
              <CheckCircle size={14} className="animate-pulse" />
            </div>
            <span className="text-xs font-bold uppercase tracking-tight">{toastMessage}</span>
          </div>
        )}

        {/* Dynamic Warning Alert Banner if DB is empty */}
        {profiles.length === 0 && (
          <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-pink-500"></div>
            <div className="space-y-1 pl-3">
              <h4 className="text-[11px] font-black text-pink-500 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles size={12} /> Bienvenue sur Creator.OS
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-2xl font-medium">
                Générez des fiches de jeunes filles américaines (USA) ou britanniques (UK) avec tous les champs nécessaires pour créer les boîtes e-mails et comptes sociaux. Modifiez les champs librement, puis cliquez sur <strong className="text-white">Valider et suivant</strong> pour sauvegarder.
              </p>
            </div>
            <button
              onClick={handleAddBulkMock}
              className="px-4 py-2 text-xs bg-pink-500 text-white font-black uppercase tracking-tighter rounded-xl transition-all cursor-pointer self-start sm:self-auto shadow-md"
              id="init-bulk-banner-btn"
            >
              Exemple de démarrage
            </button>
          </div>
        )}

        {/* Secondary Dual Column Layout Grid: Forms + Database */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Form Creator Section (Left block) */}
          <section className="lg:col-span-5 flex flex-col h-full min-h-[500px]">
            {activeProfile ? (
              <InteractiveProfileCard
                currentProfile={activeProfile}
                onChangeProfile={setActiveProfile}
                onValidateAndNext={handleValidateAndNext}
                onOpenAIModal={() => setIsAIModalOpen(true)}
                onOpenAICaptionsModal={() => setIsAICaptionsModalOpen(true)}
                onResetActiveProfile={handleResetActiveProfile}
              />
            ) : (
              <div className="h-full flex items-center justify-center p-8 bg-zinc-900 border border-zinc-800 rounded-2xl">
                <div className="text-center space-y-2">
                  <div className="w-10 h-10 rounded-full border-2 border-pink-500 border-t-transparent animate-spin mx-auto"></div>
                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Préparation de l'atelier...</p>
                </div>
              </div>
            )}
          </section>

          {/* Database & Export Manager Dashboard (Right block) */}
          <section className="lg:col-span-7 flex flex-col h-full min-h-[500px]">
            <Dashboard
              profiles={profiles}
              onDeleteProfile={handleDeleteProfile}
              onClearAll={handleClearAll}
              onAddBulkMock={handleAddBulkMock}
              onUpdateProfile={handleUpdateProfileFromDashboard}
              onSelectProfile={handleLoadToMainEditor}
              onDuplicateProfile={handleDuplicateProfile}
            />
          </section>
        </div>
      </main>

      {/* Modals & Overlays */}
      {activeProfile && isAIModalOpen && (
        <AIEnhancedModal
          profile={activeProfile}
          isOpen={isAIModalOpen}
          onClose={() => setIsAIModalOpen(false)}
          onApplyKit={handleApplyAIEnhancedMarketingKit}
        />
      )}

      {activeProfile && isAICaptionsModalOpen && (
        <AICaptionsGeneratorModal
          profile={activeProfile}
          isOpen={isAICaptionsModalOpen}
          onClose={() => setIsAICaptionsModalOpen(false)}
          onSaveCaptions={handleApplyCaptionText}
          onAddHistory={handleAddAICaptionHistoryAndSave}
        />
      )}

      {/* Simple Aesthetic footer */}
      <footer className="mt-auto py-6 border-t border-zinc-800 bg-[#0F0F12] text-center text-[10px] text-zinc-550 flex flex-col items-center justify-center font-mono select-none uppercase tracking-widest gap-1">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-between items-center gap-3 w-full">
          <div>
            19/06/2026 UTC • Creator.OS OnlyFans Management Helper
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-zinc-400 transition-colors">Confidentialité</a>
            <span>•</span>
            <a href="#" className="hover:text-zinc-400 transition-colors">Documentation</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
