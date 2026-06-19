/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Copy, Check, RefreshCw, User, Mail, Lock, Calendar, ClipboardList, Instagram, 
  Sparkles, CheckCircle2, Circle, AlertCircle, Trash2, Save, Globe
} from 'lucide-react';
import { OFMProfile } from '../types';
import { generateRandomProfile } from '../utils/generator';

interface InteractiveProfileCardProps {
  currentProfile: OFMProfile;
  onChangeProfile: (profile: OFMProfile) => void;
  onValidateAndNext: () => void;
  onOpenAIModal: () => void;
  onOpenAICaptionsModal?: () => void;
  onResetActiveProfile: (nationality: 'US' | 'UK') => void;
}

export default function InteractiveProfileCard({
  currentProfile,
  onChangeProfile,
  onValidateAndNext,
  onOpenAIModal,
  onOpenAICaptionsModal,
  onResetActiveProfile
}: InteractiveProfileCardProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  // Local state for inline modifications of fields, synchronizing back to parent
  const handleFieldChange = (field: keyof OFMProfile, value: any) => {
    const updated = { ...currentProfile, [field]: value };
    
    // If DOB is edited, let's recalculate age dynamically!
    if (field === 'dob') {
      try {
        const parts = value.split('/');
        if (parts.length === 3) {
          const birthYear = parseInt(parts[2], 10);
          if (!isNaN(birthYear) && birthYear > 1900 && birthYear < 2027) {
            updated.age = 2026 - birthYear; // Based on local year 2026
          }
        }
      } catch (err) {
        console.warn('Erreur recalcul âge:', err);
      }
    }

    // Automatically fill in social URLs when username is modified
    if (field === 'instagramUsername') {
      const clean = value.trim().replace(/^@/, '');
      if (clean) {
        updated.instagramUrl = `https://www.instagram.com/${clean}/`;
        updated.threadsUrl = `https://www.threads.net/@${clean}`;
        updated.tiktokUrl = `https://www.tiktok.com/@${clean}`;
        updated.xUrl = `https://x.com/${clean}`;
      } else {
        updated.instagramUrl = '';
        updated.threadsUrl = '';
        updated.tiktokUrl = '';
        updated.xUrl = '';
      }
    }
    onChangeProfile(updated);
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 1800);
  };
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-zinc-100 flex flex-col h-full relative" id="profile-workshop-card">
      {/* Absolute sidebar feedback ribbon for Creator.OS style */}
      <div className="absolute top-0 left-0 w-1 h-full bg-pink-500"></div>

      {/* Card Header & Country Selector */}
      <div className="pl-7 p-5 border-b border-zinc-800 bg-zinc-950/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-500 flex items-center justify-center font-black">
            1
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-tight text-white flex items-center gap-1.5">
              Atelier de Génération de Profil
            </h2>
            <p className="text-[11px] text-zinc-400 font-medium">Configurez et enregistrez les informations de la créatrice</p>
          </div>
        </div>

        {/* Nationality Switcher */}
        <div className="flex items-center gap-1 bg-zinc-950 p-1 border border-zinc-800 rounded-xl">
          <button
            onClick={() => onResetActiveProfile('US')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1 transition-all ${
              currentProfile.nationality === 'US'
                ? 'bg-pink-500 text-white font-black'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
            id="national-us-btn"
          >
            🇺🇸 USA
          </button>
          <button
            onClick={() => onResetActiveProfile('UK')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1 transition-all ${
              currentProfile.nationality === 'UK'
                ? 'bg-pink-500 text-white font-black'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
            id="national-uk-btn"
          >
            🇬🇧 UK
          </button>
        </div>
      </div>

      {/* Main Form Fields */}
      <div className="pl-7 p-6 pr-6 space-y-4 flex-grow overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
          {/* Nom de profil / Display name */}
          <div className="col-span-1 md:col-span-2 bg-zinc-800/40 p-3 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-1.5-edit">
              <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 flex items-center gap-1">
                <Sparkles size={11} className="text-pink-500 animate-pulse" /> Nom d'affichage de profil
              </label>
              <button 
                onClick={() => copyToClipboard(currentProfile.displayName, 'displayName')}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800 rounded"
                title="Copier le nom de profil"
                id="copy-display-btn"
              >
                {copiedField === 'displayName' ? <Check size={13} className="text-green-400 font-bold" /> : <Copy size={13} />}
              </button>
            </div>
            <input
              type="text"
              value={currentProfile.displayName}
              onChange={(e) => handleFieldChange('displayName', e.target.value)}
              className="bg-transparent border-0 outline-none text-white font-black uppercase tracking-normal text-sm w-full focus:ring-0 focus:outline-none p-0 focus:border-b focus:border-pink-500/50 pb-0.5"
              placeholder="Ex: Luna Bunny 👯"
            />
          </div>

          {/* Prénom */}
          <div className="bg-zinc-800/40 p-3 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 flex items-center gap-1">
                <User size={11} className="text-zinc-500" /> Prénom
              </label>
              <button 
                onClick={() => copyToClipboard(currentProfile.firstName, 'firstName')}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800 rounded"
                title="Copier le prénom"
                id="copy-fname-btn"
              >
                {copiedField === 'firstName' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
              </button>
            </div>
            <input
              type="text"
              value={currentProfile.firstName}
              onChange={(e) => handleFieldChange('firstName', e.target.value)}
              className="bg-transparent border-0 outline-none text-zinc-200 font-bold text-sm w-full p-0"
              placeholder="Ex: Luna"
            />
          </div>

          {/* Nom */}
          <div className="bg-zinc-800/40 p-3 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 flex items-center gap-1">
                <User size={11} className="text-zinc-500" /> Nom de famille
              </label>
              <button 
                onClick={() => copyToClipboard(currentProfile.lastName, 'lastName')}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800 rounded"
                title="Copier le nom"
                id="copy-lname-btn"
              >
                {copiedField === 'lastName' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
              </button>
            </div>
            <input
              type="text"
              value={currentProfile.lastName}
              onChange={(e) => handleFieldChange('lastName', e.target.value)}
              className="bg-transparent border-0 outline-none text-zinc-200 font-bold text-sm w-full p-0"
              placeholder="Ex: Miller"
            />
          </div>

          {/* Instagram Username */}
          <div className="col-span-1 md:col-span-2 bg-zinc-800/40 p-3 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 flex items-center gap-1">
                <Instagram size={11} className="text-pink-500" /> Pseudo Instagram
              </label>
              <button 
                onClick={() => copyToClipboard(currentProfile.instagramUsername, 'instagramUsername')}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800 rounded"
                title="Copier pseudo"
                id="copy-instagram-btn"
              >
                {copiedField === 'instagramUsername' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
              </button>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-pink-500 font-extrabold">@</span>
              <input
                type="text"
                value={currentProfile.instagramUsername}
                onChange={(e) => handleFieldChange('instagramUsername', e.target.value)}
                className="bg-transparent border-0 outline-none text-pink-400 font-mono text-sm w-full p-0"
                placeholder="Ex: luna.cuttie.m"
              />
            </div>
          </div>

          {/* Date de naissance (18+) */}
          <div className="bg-zinc-800/40 p-3 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 flex items-center gap-1">
                <Calendar size={11} className="text-zinc-500" /> Date de Naissance (18+)
              </label>
              <button 
                onClick={() => copyToClipboard(currentProfile.dob, 'dob')}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800 rounded"
                title="Copier la DOB"
                id="copy-dob-btn"
              >
                {copiedField === 'dob' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <input
                type="text"
                value={currentProfile.dob}
                onChange={(e) => handleFieldChange('dob', e.target.value)}
                className="bg-transparent border-0 outline-none text-zinc-200 font-mono text-sm w-36 p-0"
                placeholder="JJ/MM/AAAA"
              />
              <span className="px-2 py-0.5 rounded bg-pink-500/10 text-pink-500 font-black text-[10px] border border-pink-500/25">
                {currentProfile.age} ANS (18+)
              </span>
            </div>
          </div>

          {/* Date de création */}
          <div className="bg-zinc-800/40 p-3 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 flex items-center gap-1">
                <ClipboardList size={11} className="text-zinc-500" /> Date de création
              </label>
              <button 
                onClick={() => copyToClipboard(currentProfile.createdAt, 'createdAt')}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800 rounded"
                title="Copier la date de création"
                id="copy-created-btn"
              >
                {copiedField === 'createdAt' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
              </button>
            </div>
            <input
              type="text"
              value={currentProfile.createdAt}
              onChange={(e) => handleFieldChange('createdAt', e.target.value)}
              className="bg-transparent border-0 outline-none text-zinc-400 font-mono text-xs w-full p-0"
              placeholder="Ex: 19/06/2026"
            />
          </div>

          {/* E-mail Suggéré */}
          <div className="col-span-1 md:col-span-2 bg-zinc-800/40 p-3 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 flex items-center gap-1">
                <Mail size={11} className="text-zinc-500" /> Adresse e-mail suggérée
              </label>
              <button 
                onClick={() => copyToClipboard(currentProfile.suggestedEmail, 'suggestedEmail')}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800 rounded"
                title="Copier l'email"
                id="copy-email-btn"
              >
                {copiedField === 'suggestedEmail' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
              </button>
            </div>
            <input
              type="email"
              value={currentProfile.suggestedEmail}
              onChange={(e) => handleFieldChange('suggestedEmail', e.target.value)}
              className="bg-transparent border-0 outline-none text-pink-400 font-bold text-sm w-full p-0"
              placeholder="Ex: lunabunny2006@outlook.com"
            />
          </div>

          {/* Mot de Passe Généré */}
          <div className="col-span-1 md:col-span-2 bg-zinc-800/40 p-3 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 flex items-center gap-1">
                <Lock size={11} className="text-zinc-500" /> Mot de passe automatique
              </label>
              <button 
                onClick={() => copyToClipboard(currentProfile.generatedPassword, 'generatedPassword')}
                className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800 rounded"
                title="Copier le mot de passe"
                id="copy-password-btn"
              >
                {copiedField === 'generatedPassword' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
              </button>
            </div>
            <input
              type="text"
              value={currentProfile.generatedPassword}
              onChange={(e) => handleFieldChange('generatedPassword', e.target.value)}
              className="bg-transparent border-0 outline-none text-zinc-100 font-mono text-sm w-full p-0 tracking-widest font-black"
              placeholder="Ex: luna246M1"
            />
          </div>
        </div>

        {/* Status toggles - Interactive switches */}
        <div className="grid grid-cols-2 gap-3.5 pt-2 border-t border-zinc-800">
          {/* Email Status Switcher */}
          <div className="bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-800 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest font-black text-zinc-500">Statut E-mail</span>
              <span className={`text-[11px] font-black uppercase ${currentProfile.statusEmail === 'Créé' ? 'text-green-400' : 'text-amber-500'}`}>
                {currentProfile.statusEmail}
              </span>
            </div>
            <button
              onClick={() => handleFieldChange('statusEmail', currentProfile.statusEmail === 'Créé' ? 'Non créé' : 'Créé')}
              className={`p-1.5 rounded-lg transition-all ${
                currentProfile.statusEmail === 'Créé' 
                  ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20' 
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
              title="Basculer statut email"
              id="toggle-email-status-btn"
            >
              {currentProfile.statusEmail === 'Créé' ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            </button>
          </div>

          {/* Instagram Status Switcher */}
          <div className="bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-800 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest font-black text-zinc-500">Statut Insta</span>
              <span className={`text-[11px] font-black uppercase ${currentProfile.statusInstagram === 'Créé' ? 'text-green-400' : 'text-amber-500'}`}>
                {currentProfile.statusInstagram}
              </span>
            </div>
            <button
              onClick={() => handleFieldChange('statusInstagram', currentProfile.statusInstagram === 'Créé' ? 'Non créé' : 'Créé')}
              className={`p-1.5 rounded-lg transition-all ${
                currentProfile.statusInstagram === 'Créé' 
                  ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20' 
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
              title="Basculer statut instagram"
              id="toggle-insta-status-btn"
            >
              {currentProfile.statusInstagram === 'Créé' ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            </button>
          </div>
        </div>

        {/* Creator Notes/Bio Section */}
        <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-800">
          <label className="text-[10px] uppercase tracking-widest font-black text-zinc-500 block mb-1">
            Notes / Biographie Marketing
          </label>
          <textarea
            value={currentProfile.notes}
            onChange={(e) => handleFieldChange('notes', e.target.value)}
            className="w-full text-xs text-zinc-200 bg-transparent border-0 outline-none focus:ring-0 focus:outline-none p-0 resize-none h-16 leading-relaxed placeholder:text-zinc-650"
            placeholder="Ex: Niche alternative gamer / Intérêts : Tennis, Yoga. (Utilisez l'option IA pour optimiser automatiquement ce paragraphe)."
          />
        </div>

        {/* Automatisation des Liens & Raccourcis Pratiques */}
        <div className="bg-zinc-950/50 p-4 border border-zinc-800 rounded-xl space-y-3.5">
          <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block border-b border-zinc-800 pb-1 flex items-center gap-1.5">
            <Globe size={11} className="text-zinc-500" /> Raccourcis Pratiques & Liens
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-zinc-900 border border-zinc-850 rounded-lg">
              <span className="text-[9px] uppercase font-bold text-zinc-500 block">Lien Instagram</span>
              <span className="font-mono text-[10px] text-zinc-300 break-all">{currentProfile.instagramUrl || 'Non renseigné'}</span>
            </div>
            <div className="p-2 bg-zinc-900 border border-zinc-850 rounded-lg">
              <span className="text-[9px] uppercase font-bold text-zinc-500 block">Lien Threads</span>
              <span className="font-mono text-[10px] text-zinc-300 break-all">{currentProfile.threadsUrl || 'Non renseigné'}</span>
            </div>
            <div className="p-2 bg-zinc-900 border border-zinc-850 rounded-lg">
              <span className="text-[9px] uppercase font-bold text-zinc-500 block">Lien TikTok</span>
              <span className="font-mono text-[10px] text-zinc-300 break-all">{currentProfile.tiktokUrl || 'Non renseigné'}</span>
            </div>
            <div className="p-2 bg-zinc-900 border border-zinc-850 rounded-lg">
              <span className="text-[9px] uppercase font-bold text-zinc-500 block">Lien X</span>
              <span className="font-mono text-[10px] text-zinc-300 break-all">{currentProfile.xUrl || 'Non renseigné'}</span>
            </div>
          </div>

          {/* Practical Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <a
              href={currentProfile.instagramUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 transition-all text-center border ${
                currentProfile.instagramUrl 
                  ? 'bg-zinc-800 hover:bg-zinc-750 border-zinc-700 text-green-400' 
                  : 'bg-zinc-900/50 border-zinc-850 text-zinc-650 pointer-events-none'
              }`}
              id="open-profile-instantly-btn"
            >
              <span>🟢 Ouvrir le profil</span>
            </a>

            <button
              onClick={() => copyToClipboard(currentProfile.instagramUrl || '', 'instagramUrl')}
              disabled={!currentProfile.instagramUrl}
              className={`px-3 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 transition-all border ${
                currentProfile.instagramUrl
                  ? 'bg-zinc-800 hover:bg-zinc-750 border-zinc-700 text-zinc-300 cursor-pointer'
                  : 'bg-zinc-900/50 border-zinc-850 text-zinc-650 pointer-events-none'
              }`}
              id="copy-profile-link-btn"
            >
              <span>🔗 {copiedField === 'instagramUrl' ? 'Lien Copié' : 'Copier le lien'}</span>
            </button>

            <button
              onClick={() => copyToClipboard(currentProfile.suggestedEmail, 'suggestedEmail')}
              className="px-3 py-2 text-[10px] font-black uppercase tracking-wider bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-zinc-300 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              id="copy-quick-email-btn"
            >
              <span>📋 {copiedField === 'suggestedEmail' ? 'E-mail Copié' : "Copier l'e-mail"}</span>
            </button>

            <button
              onClick={() => copyToClipboard(currentProfile.generatedPassword, 'generatedPassword')}
              className="px-3 py-2 text-[10px] font-black uppercase tracking-wider bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-zinc-300 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              id="copy-quick-password-btn"
            >
              <span>🔑 {copiedField === 'generatedPassword' ? 'Mot de passe Copié' : 'Copier le MDP'}</span>
            </button>
          </div>
        </div>

        {/* Kit Marketing IA de notre créatrice */}
        {(currentProfile.instagramBio || currentProfile.threadsBio || currentProfile.instagramCaptions || currentProfile.cta || currentProfile.hashtags) && (
          <div className="bg-zinc-950/50 p-4 border border-zinc-800 rounded-xl space-y-3.5">
            <span className="text-[10px] uppercase font-black tracking-widest text-pink-500 block border-b border-zinc-800 pb-1.5 flex items-center gap-1.5">
              <Sparkles size={11} className="text-pink-400" /> Kit Marketing IA Appliqué
            </span>
            
            {currentProfile.instagramBio && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[9px] uppercase text-zinc-500 font-bold">
                  <span>Instagram Bio (IA)</span>
                  <button 
                    onClick={() => copyToClipboard(currentProfile.instagramBio!, 'instagramBio')} 
                    className="text-zinc-400 hover:text-white flex items-center gap-0.5 font-bold cursor-pointer"
                    id="copy-card-insta-bio-btn"
                  >
                    {copiedField === 'instagramBio' ? <Check size={11} className="text-green-400 font-bold" /> : <Copy size={11} />}
                    <span>{copiedField === 'instagramBio' ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>
                <textarea
                  value={currentProfile.instagramBio}
                  onChange={(e) => handleFieldChange('instagramBio', e.target.value)}
                  className="w-full text-xs text-zinc-200 bg-zinc-900/60 p-2 border border-zinc-800 rounded-lg outline-none focus:border-pink-500/30 resize-none h-12 leading-relaxed"
                />
              </div>
            )}

            {currentProfile.threadsBio && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[9px] uppercase text-zinc-500 font-bold">
                  <span>Threads Bio (IA)</span>
                  <button 
                    onClick={() => copyToClipboard(currentProfile.threadsBio!, 'threadsBio')} 
                    className="text-zinc-400 hover:text-white flex items-center gap-0.5 font-bold cursor-pointer"
                    id="copy-card-threads-bio-btn"
                  >
                    {copiedField === 'threadsBio' ? <Check size={11} className="text-green-400 font-bold" /> : <Copy size={11} />}
                    <span>{copiedField === 'threadsBio' ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>
                <textarea
                  value={currentProfile.threadsBio}
                  onChange={(e) => handleFieldChange('threadsBio', e.target.value)}
                  className="w-full text-xs text-zinc-200 bg-zinc-900/60 p-2 border border-zinc-800 rounded-lg outline-none focus:border-pink-500/30 resize-none h-12 leading-relaxed"
                />
              </div>
            )}

            {currentProfile.instagramCaptions && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[9px] uppercase text-zinc-500 font-bold">
                  <span>Caption Post (IA)</span>
                  <button 
                    onClick={() => copyToClipboard(currentProfile.instagramCaptions!, 'instagramCaptions')} 
                    className="text-zinc-400 hover:text-white flex items-center gap-0.5 font-bold cursor-pointer"
                    id="copy-card-caption-btn"
                  >
                    {copiedField === 'instagramCaptions' ? <Check size={11} className="text-green-400 font-bold" /> : <Copy size={11} />}
                    <span>{copiedField === 'instagramCaptions' ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>
                <textarea
                  value={currentProfile.instagramCaptions}
                  onChange={(e) => handleFieldChange('instagramCaptions', e.target.value)}
                  className="w-full text-xs text-zinc-200 bg-zinc-900/60 p-2 border border-zinc-800 rounded-lg outline-none focus:border-pink-500/30 resize-none h-14 leading-relaxed"
                />
              </div>
            )}

            {currentProfile.cta && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[9px] uppercase text-zinc-500 font-bold">
                  <span>Call To Action (IA)</span>
                  <button 
                    onClick={() => copyToClipboard(currentProfile.cta!, 'cta')} 
                    className="text-zinc-400 hover:text-white flex items-center gap-0.5 font-bold cursor-pointer"
                    id="copy-card-cta-btn"
                  >
                    {copiedField === 'cta' ? <Check size={11} className="text-green-400 font-bold" /> : <Copy size={11} />}
                    <span>{copiedField === 'cta' ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={currentProfile.cta}
                  onChange={(e) => handleFieldChange('cta', e.target.value)}
                  className="w-full text-xs text-zinc-200 bg-zinc-900/60 p-2 border border-zinc-800 rounded-lg outline-none focus:border-pink-500/30 font-mono"
                />
              </div>
            )}

            {currentProfile.hashtags && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[9px] uppercase text-zinc-500 font-bold">
                  <span>Hashtags (IA)</span>
                  <button 
                    onClick={() => copyToClipboard(currentProfile.hashtags!, 'hashtags')} 
                    className="text-zinc-400 hover:text-white flex items-center gap-0.5 font-bold cursor-pointer"
                    id="copy-card-hashtags-btn"
                  >
                    {copiedField === 'hashtags' ? <Check size={11} className="text-green-400 font-bold" /> : <Copy size={11} />}
                    <span>{copiedField === 'hashtags' ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={currentProfile.hashtags}
                  onChange={(e) => handleFieldChange('hashtags', e.target.value)}
                  className="w-full text-xs text-pink-400 font-bold bg-zinc-900/60 p-2 border border-zinc-800 rounded-lg outline-none focus:border-pink-500/30 font-mono"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Primary workshop footer buttons */}
      <div className="pl-7 p-5 pr-6 border-t border-zinc-800 bg-zinc-950/50 space-y-2">
        {/* Optional AI generator tip banner */}
        <button
          onClick={onOpenAIModal}
          className="w-full py-2 bg-gradient-to-r from-pink-500/10 via-rose-500/10 to-transparent hover:from-pink-500/20 hover:via-rose-500/20 border border-pink-500/20 hover:border-pink-500/40 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer group"
          id="workshop-ai-enricher-btn"
        >
          <Sparkles size={14} className="text-pink-400 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-black uppercase tracking-wider text-pink-400">Enrichir / Générer biographie avec l'IA</span>
        </button>

        {onOpenAICaptionsModal && (
          <button
            onClick={onOpenAICaptionsModal}
            className="w-full py-2 bg-gradient-to-r from-pink-500/10 via-rose-500/10 to-transparent hover:from-pink-500/20 hover:via-rose-500/20 border border-pink-500/20 hover:border-pink-500/40 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer group"
            id="workshop-ai-captions-btn"
          >
            <Sparkles size={14} className="text-pink-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-black uppercase tracking-wider text-pink-400">Générateur illimité de Captions IA 📜</span>
          </button>
        )}

        <div className="grid grid-cols-3 gap-2.5">
          {/* Regene fields locally */}
          <button
            onClick={() => onResetActiveProfile(currentProfile.nationality)}
            className="px-3 py-3 border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 font-extrabold uppercase tracking-tight rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            title="Régénérer de nouvelles données locales"
            id="refresh-local-profile-btn"
          >
            <RefreshCw size={13} />
            Reset
          </button>

          {/* Valider et Suivant */}
          <button
            onClick={onValidateAndNext}
            className="col-span-2 px-5 py-3 bg-pink-500 hover:bg-pink-600 text-white font-black uppercase tracking-tighter text-sm rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-500/25 active:scale-95 cursor-pointer"
            id="validate-next-btn"
          >
            <CheckCircle2 size={14} />
            Valider et suivant <span className="text-xs">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
