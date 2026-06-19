/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, Trash2, Download, Copy, Check, Edit3, Trash, RefreshCw, Eye, EyeOff,
  User, Mail, Globe, Calendar, Instagram, CheckSquare, PlusCircle, CheckCircle2,
  X, HelpCircle, ServerCrash, LayoutGrid, List, FileSpreadsheet, Lock, AlertCircle, Sparkles
} from 'lucide-react';
import { OFMProfile } from '../types';
import ProfileDetailsModal from './ProfileDetailsModal';

interface DashboardProps {
  profiles: OFMProfile[];
  onDeleteProfile: (id: string) => void;
  onClearAll: () => void;
  onAddBulkMock: () => void;
  onUpdateProfile: (updatedProfile: OFMProfile) => void;
  onSelectProfile: (profile: OFMProfile) => void;
  onDuplicateProfile: (profile: OFMProfile) => void;
}

export default function Dashboard({
  profiles,
  onDeleteProfile,
  onClearAll,
  onAddBulkMock,
  onUpdateProfile,
  onSelectProfile,
  onDuplicateProfile
}: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'cards'>('cards');
  const [nationalityFilter, setNationalityFilter] = useState<'ALL' | 'US' | 'UK'>('ALL');
  const [emailStatusFilter, setEmailStatusFilter] = useState<'ALL' | 'Créé' | 'Non créé'>('ALL');
  const [instaStatusFilter, setInstaStatusFilter] = useState<'ALL' | 'Créé' | 'Non créé'>('ALL');

  // Selected profile for deep-dive detail sheet
  const [selectedDetailedProfile, setSelectedDetailedProfile] = useState<OFMProfile | null>(null);

  // Helper date matches for today: Let's extract current local date from JS date
  const todayStr = useMemo(() => {
    // Current date format matches 'DD/MM/YYYY'
    const today = new Date();
    const d = String(today.getDate()).padStart(2, '0');
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const y = today.getFullYear();
    return `${d}/${m}/${y}`;
  }, []);

  // Compute Statistics Row
  const stats = useMemo(() => {
    const total = profiles.length;
    const emailsCount = profiles.filter(p => p.suggestedEmail && p.statusEmail === 'Créé').length;
    const activeCount = profiles.filter(p => p.statusInstagram === 'Créé').length;
    
    // Created today calculation matching created date
    const createdToday = profiles.filter(p => p.createdAt === todayStr || p.createdAt === "19/06/2026").length;

    return {
      total,
      emailsCount,
      activeCount,
      createdToday
    };
  }, [profiles, todayStr]);

  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      // Full text search: Display name, first name, last name, username, email, creation date
      const textMatch = 
        p.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.instagramUsername.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.suggestedEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.createdAt.includes(searchTerm);

      // Nationality Match
      const nationMatch = nationalityFilter === 'ALL' || p.nationality === nationalityFilter;

      // Status Match
      const emailMatch = emailStatusFilter === 'ALL' || p.statusEmail === emailStatusFilter;
      const instaMatch = instaStatusFilter === 'ALL' || p.statusInstagram === instaStatusFilter;

      return textMatch && nationMatch && emailMatch && instaMatch;
    });
  }, [profiles, searchTerm, nationalityFilter, emailStatusFilter, instaStatusFilter]);

  const handleCopy = (e: React.MouseEvent, text: string, id: string, fieldLabel: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(`${id}-${fieldLabel}`);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleExportCSV = () => {
    if (filteredProfiles.length === 0) return;

    // Use standard high-quality comma-separated format
    const headers = [
      "ID",
      "Nom d'affichage",
      "Prenom",
      "Nom",
      "Username Instagram",
      "Date de naissance",
      "Age",
      "Adresse email",
      "Mot de passe",
      "Date de creation",
      "Statut email",
      "Statut Instagram",
      "Lien Instagram",
      "Lien Threads",
      "Lien TikTok",
      "Lien X",
      "Notes"
    ];

    const rows = filteredProfiles.map((p) => [
      `"${p.id}"`,
      `"${p.displayName.replace(/"/g, '""')}"`,
      `"${p.firstName.replace(/"/g, '""')}"`,
      `"${p.lastName.replace(/"/g, '""')}"`,
      `"${p.instagramUsername.replace(/"/g, '""')}"`,
      `"${p.dob}"`,
      p.age,
      `"${p.suggestedEmail.replace(/"/g, '""')}"`,
      `"${p.generatedPassword.replace(/"/g, '""')}"`,
      `"${p.createdAt}"`,
      `"${p.statusEmail}"`,
      `"${p.statusInstagram}"`,
      `"${p.instagramUrl || ''}"`,
      `"${p.threadsUrl || ''}"`,
      `"${p.tiktokUrl || ''}"`,
      `"${p.xUrl || ''}"`,
      `"${p.notes.replace(/"/g, '""').slice(0, 150)}"`
    ]);

    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Creator_OS_Profiles_Export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    // Generate simulated Excel layout by utilizing tab-separated spreadsheet values format
    if (filteredProfiles.length === 0) return;
    
    const headers = [
      "ID DU PROFILE",
      "NOM CREATRICE",
      "PRENOM",
      "NOM DE FAMILLE",
      "NOM D'UTILISATEUR",
      "DATE NAISSANCE",
      "AGE COMPUTE",
      "ADRESSE EMAIL REGISTERED",
      "CREDENX PASSWORD",
      "DATE CREATION",
      "STATUS COMPTE EMAIL",
      "STATUS PROFILE INSTAGRAM",
      "REMARQUES"
    ];

    const rows = filteredProfiles.map((p) => [
      p.id,
      p.displayName,
      p.firstName,
      p.lastName,
      p.instagramUsername,
      p.dob,
      p.age,
      p.suggestedEmail,
      p.generatedPassword,
      p.createdAt,
      p.statusEmail,
      p.statusInstagram,
      p.notes.slice(0, 80)
    ]);

    const lineSeparator = '\r\n';
    const spreadsheetContent = "\uFEFF" + [headers.join('\t'), ...rows.map(e => e.join('\t'))].join(lineSeparator);
    const blob = new Blob([spreadsheetContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Creator_OS_Spreadsheet_${new Date().toISOString().slice(0,10)}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full text-zinc-100 space-y-5" id="profiles-manager-dashboard">
      
      {/* Bento Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total stats */}
        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">Total Créatrices</span>
            <span className="text-2xl font-black text-white">{stats.total}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-zinc-800 flex items-center justify-center font-bold text-pink-500 text-sm">
            👥
          </div>
        </div>

        {/* Emails Count */}
        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">Emails Enregistrés</span>
            <span className="text-2xl font-black text-green-400">{stats.emailsCount}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-zinc-800 flex items-center justify-center font-bold text-green-400 text-sm">
            📧
          </div>
        </div>

        {/* Active profiles */}
        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">Créatrices Actives</span>
            <span className="text-2xl font-black text-pink-500">{stats.activeCount}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-zinc-800 flex items-center justify-center font-bold text-pink-500 text-sm">
            ✨
          </div>
        </div>

        {/* Created today */}
        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block font-sans">Créations Aujourd'hui</span>
            <span className="text-2xl font-black text-amber-400">{stats.createdToday}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-zinc-800 flex items-center justify-center font-bold text-amber-400 text-sm">
            🔥
          </div>
        </div>
      </div>

      {/* Database Container Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl shadow-xl overflow-hidden flex flex-col flex-1">
        
        {/* Toolbar header */}
        <div className="p-5 border-b border-zinc-800 bg-zinc-950/35 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-pink-500/10 text-pink-500 flex items-center justify-center font-black">
                🔍
              </div>
              <div>
                <h2 className="text-sm font-black uppercase tracking-tight text-white mb-0.5">
                  Fichier des Profils ({filteredProfiles.length})
                </h2>
                <p className="text-[11px] text-zinc-400 font-medium">Filtres multicritères progressifs et actions globales</p>
              </div>
            </div>

            {/* Layout switchers & Excel/CSV download */}
            <div className="flex items-center gap-2">
              {/* Display mode buttons */}
              <div className="flex bg-zinc-950 rounded-xl border border-zinc-800 p-1">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'cards' ? 'bg-pink-500 text-white' : 'text-zinc-500 hover:text-zinc-200'}`}
                  title="Grille de cartes"
                  id="tab-view-grid"
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-pink-500 text-white' : 'text-zinc-500 hover:text-zinc-200'}`}
                  title="Tableau interactif"
                  id="tab-view-list"
                >
                  <List size={14} />
                </button>
              </div>

              {/* Export Actions */}
              <div className="flex items-center bg-zinc-950 rounded-xl border border-zinc-800 p-1">
                <button
                  onClick={handleExportCSV}
                  disabled={filteredProfiles.length === 0}
                  className="p-1.5 text-zinc-400 hover:text-green-400 disabled:opacity-40 transition-colors cursor-pointer"
                  title="Exporter en CSV"
                  id="export-csv-action-btn"
                >
                  <Download size={14} />
                </button>
                <button
                  onClick={handleExportExcel}
                  disabled={filteredProfiles.length === 0}
                  className="p-1.5 text-zinc-400 hover:text-pink-400 disabled:opacity-40 transition-colors cursor-pointer"
                  title="Exporter en Excel pour Microsoft spreadsheets"
                  id="export-excel-action-btn"
                >
                  <FileSpreadsheet size={15} />
                </button>
              </div>

              {/* Utilities */}
              {profiles.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm("Voulez-vous supprimer TOUS les profils de la base locale ?")) {
                      onClearAll();
                    }
                  }}
                  className="px-3 py-2 border border-red-950/40 bg-red-950/25 hover:bg-red-900/30 text-red-500 hover:text-red-400 font-extrabold uppercase tracking-wider text-[10px] transition-all cursor-pointer rounded-xl flex items-center gap-1.5"
                  title="Vider la bdd"
                  id="clear-db-btn"
                >
                  <Trash size={12} />
                  Réinitialiser
                </button>
              )}
            </div>
          </div>

          {/* Filtering row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-zinc-950/40 border border-zinc-850 p-3.5 rounded-2xl">
            {/* Live Search context bar */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-zinc-500" size={13} />
              <input
                type="text"
                placeholder="Rechercher nom, pseudo, email ou date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 focus:border-pink-500/50 rounded-xl text-xs text-zinc-300 w-full outline-none focus:ring-0"
                id="profiles-search-field"
              />
            </div>

            {/* Filter 1: Nationality */}
            <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 justify-between">
              <span className="text-[9px] text-zinc-500 uppercase font-black tracking-widest">Origine</span>
              <select
                value={nationalityFilter}
                onChange={(e: any) => setNationalityFilter(e.target.value)}
                className="bg-transparent border-none text-xs text-zinc-200 font-bold focus:ring-0 outline-none p-0 max-w-28 text-right cursor-pointer"
              >
                <option value="ALL">Toutes</option>
                <option value="US">🇺🇸 USA</option>
                <option value="UK">🇬🇧 UK</option>
              </select>
            </div>

            {/* Filter 2: Email status */}
            <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 justify-between">
              <span className="text-[9px] text-zinc-500 uppercase font-black tracking-widest">Email</span>
              <select
                value={emailStatusFilter}
                onChange={(e: any) => setEmailStatusFilter(e.target.value)}
                className="bg-transparent border-none text-xs text-zinc-200 font-bold focus:ring-0 outline-none p-0 max-w-28 text-right cursor-pointer"
              >
                <option value="ALL">Tous les statuts</option>
                <option value="Créé">Créé 🟢</option>
                <option value="Non créé">Non créé 🟡</option>
              </select>
            </div>

            {/* Filter 3: Instagram status */}
            <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 justify-between">
              <span className="text-[9px] text-zinc-500 uppercase font-black tracking-widest">Instagram</span>
              <select
                value={instaStatusFilter}
                onChange={(e: any) => setInstaStatusFilter(e.target.value)}
                className="bg-transparent border-none text-xs text-zinc-200 font-bold focus:ring-0 outline-none p-0 max-w-28 text-right cursor-pointer"
              >
                <option value="ALL">Tous les statuts</option>
                <option value="Créé">Créé 🟢</option>
                <option value="Non créé">Non créé 🟡</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-grow overflow-x-auto overflow-y-auto">
          {filteredProfiles.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <HelpCircle size={48} className="text-zinc-700 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-xs font-black uppercase tracking-widest text-zinc-300">Aucune créatrice indexée</h3>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto font-medium">
                  {profiles.length === 0 
                    ? "Votre base de données locale est vide. Utilisez l'atelier de gauche pour générer votre premier profil et cliquez sur 'Valider et suivant'!"
                    : "Votre filtre de recherche n'a retourné aucun profil. Réduisez les critères de recherche."}
                </p>
              </div>
              {profiles.length === 0 && (
                <button
                  onClick={onAddBulkMock}
                  className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-750 text-white font-extrabold uppercase text-[11px] tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-1.5 mx-auto"
                >
                  <PlusCircle size={14} />
                  Peupler la base de démo
                </button>
              )}
            </div>
          ) : viewMode === 'list' ? (
            /* Traditional Tabular List View */
            <table className="w-full text-left text-xs border-collapse relative">
              <thead className="bg-zinc-950/70 p-3 select-none text-[9px] uppercase tracking-widest font-black text-zinc-500 sticky top-0 z-10 border-b border-zinc-850">
                <tr>
                  <th className="p-4 pl-5">Nom / Pseudo</th>
                  <th className="p-4">Identité Civile</th>
                  <th className="p-4">Âge (DOB)</th>
                  <th className="p-4">Adresse E-mail suggérée / MDP</th>
                  <th className="p-4">Réseaux Sociaux</th>
                  <th className="p-4">Création</th>
                  <th className="p-4 text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {filteredProfiles.map((p) => (
                  <tr 
                    key={p.id}
                    onClick={() => setSelectedDetailedProfile(p)}
                    className="hover:bg-zinc-950/30 transition-colors group cursor-pointer align-middle"
                  >
                    {/* Display name handle */}
                    <td className="p-4 pl-5">
                      <div className="space-y-0.5">
                        <div className="font-extrabold text-zinc-100 flex items-center gap-1.5">
                          <span>{p.displayName}</span>
                          <span className="text-[10px]">{p.nationality === 'US' ? '🇺🇸' : '🇬🇧'}</span>
                        </div>
                        <div className="text-[11px] text-pink-500 font-mono font-bold flex items-center gap-1">
                          <span>@{p.instagramUsername}</span>
                          <button
                            onClick={(e) => handleCopy(e, p.instagramUsername, p.id, 'insta')}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-zinc-800 rounded text-zinc-400"
                            title="Copier le pseudo"
                          >
                            {copiedId === `${p.id}-insta` ? <Check size={10} className="text-green-400 animate-bounce" /> : <Copy size={10} />}
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Full Name Civile */}
                    <td className="p-4 font-bold text-zinc-200">
                      {p.firstName} {p.lastName}
                    </td>

                    {/* Age and DOB */}
                    <td className="p-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-zinc-200">{p.dob}</div>
                      <div className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-wide">{p.age} ans (Majeure)</div>
                    </td>

                    {/* Email suggested & password box */}
                    <td className="p-4 max-w-[220px]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-zinc-200 font-bold break-all select-all">{p.suggestedEmail}</span>
                          <button
                            onClick={(e) => handleCopy(e, p.suggestedEmail, p.id, 'email')}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-zinc-800 rounded text-zinc-400"
                          >
                            {copiedId === `${p.id}-email` ? <Check size={10} className="text-green-400" /> : <Copy size={10} />}
                          </button>
                        </div>
                        <div className="flex items-center gap-1 text-[11px]/none font-mono">
                          <span className="bg-zinc-950/80 border border-zinc-850 px-1 py-0.5 rounded text-zinc-350">{p.generatedPassword}</span>
                          <button
                            onClick={(e) => handleCopy(e, p.generatedPassword, p.id, 'password')}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-zinc-800 rounded text-zinc-500"
                          >
                            {copiedId === `${p.id}-password` ? <Check size={10} className="text-green-400" /> : <Copy size={10} />}
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Network quick statuses */}
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-500">Email:</span>
                          <span className={`px-1 rounded text-[9px] font-black tracking-wider uppercase ${p.statusEmail === 'Créé' ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-500'}`}>
                            {p.statusEmail}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-500">Insta:</span>
                          <span className={`px-1 rounded text-[9px] font-black tracking-wider uppercase ${p.statusInstagram === 'Créé' ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-500'}`}>
                            {p.statusInstagram}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* creation date */}
                    <td className="p-4 whitespace-nowrap font-mono text-zinc-400">
                      {p.createdAt}
                    </td>

                    {/* Interactive quick triggers */}
                    <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-2">
                        {/* Selected profile editor link */}
                        <button
                          onClick={() => onSelectProfile(p)}
                          className="p-1 hover:bg-zinc-800 rounded text-zinc-300 hover:text-white transition-colors cursor-pointer"
                          title="Modifier dans l'atelier generator"
                        >
                          <Edit3 size={12} />
                        </button>
                        {/* Delete profile */}
                        <button
                          onClick={() => {
                            if (confirm(`Supprimer le profil de ${p.firstName} ?`)) {
                              onDeleteProfile(p.id);
                            }
                          }}
                          className="p-1 hover:bg-zinc-800 rounded text-red-500 hover:text-red-400 transition-colors cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            /* Cards View Layout - highly interactive bento style */
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredProfiles.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedDetailedProfile(p)}
                  className="bg-zinc-950/25 border border-zinc-850 hover:border-zinc-700/80 transition-all rounded-2xl p-4.5 space-y-4 group cursor-pointer relative shadow-md flex flex-col justify-between"
                >
                  {/* Card head: displays name and nationality */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-pink-500/10 text-pink-500 font-extrabold flex items-center justify-center border border-pink-500/20">
                        {p.firstName[0]}{p.lastName[0]}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white text-xs uppercase tracking-tight group-hover:text-pink-400 transition-colors">
                          {p.displayName}
                        </h4>
                        <span className="text-[10px] text-pink-500 font-mono">@{p.instagramUsername}</span>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 uppercase font-black">
                      {p.nationality === 'US' ? '🇺🇸 USA' : '🇬🇧 UK'}
                    </span>
                  </div>

                  {/* Body elements container */}
                  <div className="space-y-2 text-xs border-t border-zinc-850 pt-3">
                    {/* Civil name & age */}
                    <div className="flex justify-between">
                      <span className="text-zinc-550">Identité:</span>
                      <span className="font-bold text-zinc-200">{p.firstName} {p.lastName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-550">Naissance:</span>
                      <span className="font-mono text-zinc-300">{p.dob} ({p.age} ans)</span>
                    </div>

                    {/* Email with direct copy trigger */}
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-zinc-550">E-mail:</span>
                      <div className="flex items-center gap-1">
                        <span className="font-medium text-zinc-350 truncate max-w-[130px]">{p.suggestedEmail}</span>
                        <button
                          onClick={(e) => handleCopy(e, p.suggestedEmail, p.id, 'cardEmail')}
                          className="text-zinc-500 hover:text-white"
                        >
                          {copiedId === `${p.id}-cardEmail` ? <Check size={11} className="text-green-500" /> : <Copy size={11} />}
                        </button>
                      </div>
                    </div>

                    {/* Password display with direct copy */}
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-zinc-550">MDP:</span>
                      <div className="flex items-center gap-1 font-mono">
                        <span className="bg-zinc-900 px-1 py-0.5 rounded text-[10px] text-zinc-400">{p.generatedPassword}</span>
                        <button
                          onClick={(e) => handleCopy(e, p.generatedPassword, p.id, 'cardPwd')}
                          className="text-zinc-500 hover:text-white"
                        >
                          {copiedId === `${p.id}-cardPwd` ? <Check size={11} className="text-green-500" /> : <Copy size={11} />}
                        </button>
                      </div>
                    </div>

                    {/* Creation Date tracking */}
                    <div className="flex justify-between text-[11px] text-zinc-500 pt-0.5">
                      <span>Créé le:</span>
                      <span>{p.createdAt}</span>
                    </div>
                  </div>

                  {/* Footer status buttons and edit triggers */}
                  <div className="border-t border-zinc-850 pt-3.5 flex items-center justify-between">
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 text-[9px] uppercase tracking-wider font-extrabold rounded-lg ${p.statusEmail === 'Créé' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                        Email: {p.statusEmail}
                      </span>
                      <span className={`px-2 py-0.5 text-[9px] uppercase tracking-wider font-extrabold rounded-lg ${p.statusInstagram === 'Créé' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                        Insta: {p.statusInstagram}
                      </span>
                    </div>

                    <div className="flex gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                      {/* Edit */}
                      <button
                        onClick={() => onSelectProfile(p)}
                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-pink-400 cursor-pointer"
                        title="Éditer en atelier"
                      >
                        <Edit3 size={12} />
                      </button>
                      {/* Delete */}
                      <button
                        onClick={() => {
                          if (confirm(`Voulez-vous supprimer le profil de ${p.firstName} ?`)) {
                            onDeleteProfile(p.id);
                          }
                        }}
                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-red-500 hover:text-red-400 cursor-pointer"
                        title="Effacer"
                      >
                        <Trash size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Profile Details Sheet Modal container */}
      {selectedDetailedProfile && (
        <ProfileDetailsModal
          profile={selectedDetailedProfile}
          isOpen={!!selectedDetailedProfile}
          onClose={() => setSelectedDetailedProfile(null)}
          onUpdateProfile={(updated) => {
            onUpdateProfile(updated);
            setSelectedDetailedProfile(updated);
          }}
          onDeleteProfile={onDeleteProfile}
          onDuplicateProfile={onDuplicateProfile}
        />
      )}
    </div>
  );
}
