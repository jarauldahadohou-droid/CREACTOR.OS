/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  X, Copy, Check, ExternalLink, Trash2, CopyPlus, Edit2, Save, 
  User, Mail, Phone, Lock, Calendar, Globe, Sparkles, BookOpen, Clock, Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { OFMProfile } from '../types';

interface ProfileDetailsModalProps {
  profile: OFMProfile;
  isOpen: boolean;
  onClose: () => void;
  onUpdateProfile: (p: OFMProfile) => void;
  onDeleteProfile: (id: string) => void;
  onDuplicateProfile: (p: OFMProfile) => void;
}

export default function ProfileDetailsModal({
  profile,
  isOpen,
  onClose,
  onUpdateProfile,
  onDeleteProfile,
  onDuplicateProfile
}: ProfileDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'marketing' | 'history'>('info');
  const [isEditing, setIsEditing] = useState(false);
  const [editedForm, setEditedForm] = useState<OFMProfile>({ ...profile });
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Sync edits when profile prop changes
  React.useEffect(() => {
    setEditedForm({ ...profile });
  }, [profile]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleSave = () => {
    onUpdateProfile(editedForm);
    setIsEditing(false);
  };

  const handleDuplicate = () => {
    onDuplicateProfile(profile);
    onClose();
  };

  const handleDelete = () => {
    if (confirm(`Voulez-vous vraiment supprimer définitivement le profil de ${profile.firstName} ?`)) {
      onDeleteProfile(profile.id);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden text-zinc-100 flex flex-col max-h-[92vh]"
          id="profile-details-sheet-modal"
        >
          {/* Header */}
          <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/45 relative">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-pink-500"></div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-pink-500/10 text-pink-500 flex items-center justify-center font-bold relative overflow-hidden select-none">
                {profile.firstName[0]}{profile.lastName[0]}
                <div className="absolute bottom-0 inset-x-0 h-1 bg-pink-500"></div>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-black text-white text-sm uppercase tracking-tight">{profile.displayName}</h3>
                  <span className="text-xs">{profile.nationality === 'US' ? '🇺🇸' : '🇬🇧'}</span>
                </div>
                <p className="text-[11px] text-zinc-400 font-medium font-mono">ID: {profile.id.slice(0, 8)}...</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white transition-colors p-1.5 bg-zinc-800/40 rounded-xl hover:bg-zinc-800 cursor-pointer"
              id="details-modal-close-btn"
            >
              <X size={16} />
            </button>
          </div>

          {/* Tab switches */}
          <div className="flex px-4 py-2 bg-zinc-950/20 border-b border-zinc-850 gap-1.5 text-xs font-black select-none uppercase tracking-wider">
            <button
              onClick={() => setActiveTab('info')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'info' ? 'bg-pink-500 text-white' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              Infos Primaires
            </button>
            <button
              onClick={() => setActiveTab('marketing')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'marketing' ? 'bg-pink-500 text-white' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              Marketing & Réseaux
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                activeTab === 'history' ? 'bg-pink-500 text-white' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              Historique d'IA 📜
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 select-none">
            {activeTab === 'info' && (
              <div className="space-y-4">
                {/* Credentials Copy Block */}
                <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1 bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-800 relative">
                    <span className="text-[9px] font-black uppercase text-zinc-500 block">Adresse E-mail</span>
                    {isEditing ? (
                      <input
                        type="email"
                        value={editedForm.suggestedEmail}
                        onChange={(e) => setEditedForm({ ...editedForm, suggestedEmail: e.target.value })}
                        className="bg-zinc-950 text-xs text-pink-400 font-bold p-1 border border-zinc-800 rounded outline-none w-full"
                      />
                    ) : (
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs text-zinc-200 font-bold font-sans break-all select-all">{profile.suggestedEmail}</span>
                        <button
                          onClick={() => handleCopy(profile.suggestedEmail, 'email')}
                          className="text-zinc-400 hover:text-white"
                        >
                          {copiedField === 'email' ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-800 relative">
                    <span className="text-[9px] font-black uppercase text-zinc-500 block">Mot de passe sécurisé</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedForm.generatedPassword}
                        onChange={(e) => setEditedForm({ ...editedForm, generatedPassword: e.target.value })}
                        className="bg-zinc-950 text-xs font-mono text-white p-1 border border-zinc-800 rounded outline-none w-full"
                      />
                    ) : (
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-mono text-zinc-200 select-all">{profile.generatedPassword}</span>
                        <button
                          onClick={() => handleCopy(profile.generatedPassword, 'password')}
                          className="text-zinc-400 hover:text-white"
                        >
                          {copiedField === 'password' ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Primary Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Prénom */}
                  <div className="bg-zinc-950/30 border border-zinc-800 p-3 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-zinc-500 block">Prénom</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedForm.firstName}
                        onChange={(e) => setEditedForm({ ...editedForm, firstName: e.target.value })}
                        className="bg-zinc-950 text-xs font-bold text-white p-1.5 border border-zinc-800 rounded outline-none w-full mt-1"
                      />
                    ) : (
                      <span className="text-xs text-zinc-100 font-bold block mt-1">{profile.firstName}</span>
                    )}
                  </div>

                  {/* Nom */}
                  <div className="bg-zinc-950/30 border border-zinc-800 p-3 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-zinc-500 block">Nom</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedForm.lastName}
                        onChange={(e) => setEditedForm({ ...editedForm, lastName: e.target.value })}
                        className="bg-zinc-950 text-xs font-bold text-white p-1.5 border border-zinc-800 rounded outline-none w-full mt-1"
                      />
                    ) : (
                      <span className="text-xs text-zinc-100 font-bold block mt-1">{profile.lastName}</span>
                    )}
                  </div>

                  {/* DOB */}
                  <div className="bg-zinc-950/30 border border-zinc-800 p-3 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-zinc-500 block">Date de Naissance</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedForm.dob}
                        onChange={(e) => setEditedForm({ ...editedForm, dob: e.target.value })}
                        className="bg-zinc-950 text-xs font-mono text-zinc-200 p-1.5 border border-zinc-800 rounded outline-none w-full mt-1"
                        placeholder="JJ/MM/AAAA"
                      />
                    ) : (
                      <span className="text-xs text-zinc-200 font-mono block mt-1 font-bold">{profile.dob} ({profile.age} ans)</span>
                    )}
                  </div>

                  {/* Date de création */}
                  <div className="bg-zinc-950/30 border border-zinc-800 p-3 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-zinc-500 block">Créé le</span>
                    <span className="text-xs text-zinc-400 font-mono block mt-1 font-bold">{profile.createdAt}</span>
                  </div>

                  {/* Notes / description */}
                  <div className="col-span-1 sm:col-span-2 bg-zinc-950/30 border border-zinc-800 p-3 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-zinc-500 block mb-1">Notes / Remarques</span>
                    {isEditing ? (
                      <textarea
                        value={editedForm.notes}
                        onChange={(e) => setEditedForm({ ...editedForm, notes: e.target.value })}
                        className="bg-zinc-950 text-xs text-zinc-200 p-2 border border-zinc-800 rounded outline-none w-full h-16 resize-none"
                      />
                    ) : (
                      <p className="text-xs text-zinc-300 italic whitespace-normal leading-relaxed">{profile.notes || 'Pas de notes d\'accompagnement.'}</p>
                    )}
                  </div>
                </div>

                {/* Account Status Switchers */}
                <div className="bg-zinc-950/20 border border-zinc-800 p-4 rounded-xl grid grid-cols-2 gap-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[9px] uppercase font-black tracking-wider text-zinc-500 block">Compte E-mail</span>
                      <span className={`text-xs font-black uppercase ${profile.statusEmail === 'Créé' ? 'text-green-400' : 'text-amber-500'}`}>
                        {profile.statusEmail === 'Créé' ? '🟢 Créé' : '🟡 En attente'}
                      </span>
                    </div>
                    {isEditing && (
                      <button
                        onClick={() => setEditedForm({ ...editedForm, statusEmail: editedForm.statusEmail === 'Créé' ? 'Non créé' : 'Créé' })}
                        className="px-2 py-1 bg-zinc-800 text-xs rounded-lg hover:bg-zinc-700"
                      >
                        Basculer
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[9px] uppercase font-black tracking-wider text-zinc-500 block">Compte Instagram</span>
                      <span className={`text-xs font-black uppercase ${profile.statusInstagram === 'Créé' ? 'text-green-400' : 'text-amber-500'}`}>
                        {profile.statusInstagram === 'Créé' ? '🟢 Créé' : '🟡 En attente'}
                      </span>
                    </div>
                    {isEditing && (
                      <button
                        onClick={() => setEditedForm({ ...editedForm, statusInstagram: editedForm.statusInstagram === 'Créé' ? 'Non créé' : 'Créé' })}
                        className="px-2 py-1 bg-zinc-800 text-xs rounded-lg hover:bg-zinc-700"
                      >
                        Basculer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'marketing' && (
              <div className="space-y-4">
                {/* Social links handles & triggers */}
                <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-2xl space-y-3">
                  <span className="text-[9px] uppercase font-black tracking-widest text-zinc-400 block pb-1 border-b border-zinc-800">
                    🔗 Liens Réseaux Sociaux & Accès Direct
                  </span>

                  {/* Username context input */}
                  {isEditing && (
                    <div className="space-y-1">
                      <span className="text-[9px] font-black uppercase text-zinc-400">Nom d'utilisateur Instagram</span>
                      <input
                        type="text"
                        value={editedForm.instagramUsername}
                        onChange={(e) => {
                          const val = e.target.value.trim().replace(/^@/, '');
                          setEditedForm({
                            ...editedForm,
                            instagramUsername: val,
                            instagramUrl: `https://www.instagram.com/${val}/`,
                            threadsUrl: `https://www.threads.net/@${val}`,
                            tiktokUrl: `https://www.tiktok.com/@${val}`,
                            xUrl: `https://x.com/${val}`
                          });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-mono p-2 text-pink-400"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <a
                      href={profile.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-zinc-900 hover:bg-zinc-850 transition-colors border border-zinc-800/80 rounded-xl flex items-center justify-between group"
                    >
                      <div>
                        <span className="text-[9px] font-bold text-zinc-500 uppercase block">Instagram</span>
                        <span className="text-zinc-200 font-mono text-[11px]">@{profile.instagramUsername || 'non-configuré'}</span>
                      </div>
                      <ExternalLink size={12} className="text-zinc-500 group-hover:text-pink-400 transition-colors" />
                    </a>

                    <a
                      href={profile.threadsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-zinc-900 hover:bg-zinc-850 transition-colors border border-zinc-800/80 rounded-xl flex items-center justify-between group"
                    >
                      <div>
                        <span className="text-[9px] font-bold text-zinc-500 uppercase block">Threads</span>
                        <span className="text-zinc-200 font-mono text-[11px]">@{profile.instagramUsername || 'non-configuré'}</span>
                      </div>
                      <ExternalLink size={12} className="text-zinc-500 group-hover:text-pink-400 transition-colors" />
                    </a>

                    <a
                      href={profile.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-zinc-900 hover:bg-zinc-850 transition-colors border border-zinc-800/80 rounded-xl flex items-center justify-between group"
                    >
                      <div>
                        <span className="text-[9px] font-bold text-zinc-500 uppercase block">TikTok</span>
                        <span className="text-zinc-200 font-mono text-[11px]">@{profile.instagramUsername || 'non-configuré'}</span>
                      </div>
                      <ExternalLink size={12} className="text-zinc-500 group-hover:text-pink-400 transition-colors" />
                    </a>

                    <a
                      href={profile.xUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 bg-zinc-900 hover:bg-zinc-850 transition-colors border border-zinc-800/80 rounded-xl flex items-center justify-between group"
                    >
                      <div>
                        <span className="text-[9px] font-bold text-zinc-500 uppercase block">X / Twitter</span>
                        <span className="text-zinc-200 font-mono text-[11px]">@{profile.instagramUsername || 'non-configuré'}</span>
                      </div>
                      <ExternalLink size={12} className="text-zinc-500 group-hover:text-pink-400 transition-colors" />
                    </a>
                  </div>
                </div>

                {/* Active AI Copy Kits */}
                {(profile.instagramBio || profile.threadsBio || profile.instagramCaptions || profile.cta || profile.hashtags) ? (
                  <div className="space-y-3">
                    {/* Bio Insta */}
                    {profile.instagramBio && (
                      <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-800 space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-black text-pink-500">
                          <span>BIO INSTAGRAM ACTIVE</span>
                          <button
                            onClick={() => handleCopy(profile.instagramBio || '', 'activeBio')}
                            className="flex items-center gap-0.5 hover:text-white"
                          >
                            {copiedField === 'activeBio' ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                          </button>
                        </div>
                        <p className="text-xs text-zinc-350 italic">"{profile.instagramBio}"</p>
                      </div>
                    )}

                    {/* Bio Threads */}
                    {profile.threadsBio && (
                      <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-800 space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-black text-pink-500">
                          <span>BIO THREADS ACTIVE</span>
                          <button
                            onClick={() => handleCopy(profile.threadsBio || '', 'activeThreads')}
                            className="flex items-center gap-0.5 hover:text-white"
                          >
                            {copiedField === 'activeThreads' ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                          </button>
                        </div>
                        <p className="text-xs text-zinc-350 italic">"{profile.threadsBio}"</p>
                      </div>
                    )}

                    {/* Caption captions */}
                    {profile.instagramCaptions && (
                      <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-800 space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-black text-pink-500">
                          <span>Dernière Caption active</span>
                          <button
                            onClick={() => handleCopy(profile.instagramCaptions || '', 'activeCaption')}
                            className="flex items-center gap-0.5 hover:text-white"
                          >
                            {copiedField === 'activeCaption' ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                          </button>
                        </div>
                        <p className="text-xs text-zinc-300 italic whitespace-normal leading-relaxed">"{profile.instagramCaptions}"</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-zinc-950/20 border border-zinc-850 rounded-2xl space-y-2">
                    <Sparkles size={24} className="text-zinc-600 mx-auto" />
                    <p className="text-xs text-zinc-550 font-bold">L'IA n'a pas encore garni de bio ou de légendes pour ce profil.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                {profile.generationHistory && profile.generationHistory.length > 0 ? (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {profile.generationHistory.map((item) => (
                      <div key={item.id} className="bg-zinc-950/30 border border-zinc-850 p-3.5 rounded-xl space-y-2 relative hover:border-zinc-805 transition-colors">
                        <div className="flex items-center justify-between border-b border-zinc-850/80 pb-1.5 text-[9px] font-mono">
                          <span className={`px-1.5 py-0.5 rounded text-white font-extrabold uppercase ${
                            item.type === 'bio' 
                              ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' 
                              : 'bg-green-500/10 text-green-400 border border-green-500/20'
                          }`}>
                            {item.type}
                          </span>
                          <span className="text-zinc-500">{item.timestamp}</span>
                        </div>
                        <p className="text-xs text-zinc-300 italic whitespace-pre-wrap select-text">"{item.text}"</p>
                        <div className="flex items-center justify-between text-[10px] text-zinc-500 font-medium">
                          <span>Contexte: {item.styleOrContext}</span>
                          <button
                            onClick={() => handleCopy(item.text, item.id)}
                            className="text-zinc-400 hover:text-white flex items-center gap-0.5"
                          >
                            {copiedField === item.id ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                            <span>Copier</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-zinc-950/20 border border-zinc-850 rounded-2xl space-y-2">
                    <Clock size={32} className="text-zinc-650 mx-auto animate-pulse" />
                    <p className="text-xs text-zinc-500 font-bold">Aucune génération historisée pour ce profil.</p>
                    <p className="text-[11px] text-zinc-500 max-w-sm mx-auto">
                      Dès que vous appliquez des légendes ou biographies issues de nos ateliers de marketing d'IA, l'historique sera automatiquement indexé ici.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-5 border-t border-zinc-800 bg-zinc-950/60 flex flex-wrap gap-2.5 items-center justify-between">
            {/* Left side dangerous / utility triggers */}
            <div className="flex items-center gap-1.5">
              {/* Delete */}
              <button
                onClick={handleDelete}
                className="p-2.5 bg-red-950/20 hover:bg-red-900/30 border border-red-900/40 text-red-400 hover:text-red-300 rounded-xl transition-all cursor-pointer"
                title="Supprimer ce profil"
              >
                <Trash2 size={15} />
              </button>

              {/* Duplicate */}
              <button
                onClick={handleDuplicate}
                className="px-3.5 py-2.5 bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-zinc-300 hover:text-white font-extrabold uppercase text-[10px] tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                title="Dupliquer avec un nouvel identifiant"
              >
                <CopyPlus size={14} />
                <span>Dupliquer</span>
              </button>
            </div>

            {/* Right side edit / save */}
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-xs font-bold font-sans cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4.5 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-black uppercase flex items-center gap-1 cursor-pointer"
                  >
                    <Save size={13} />
                    Enregistrer
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-5 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-pink-500/15 cursor-pointer"
                >
                  <Edit2 size={13} />
                  Modifier le profil
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
