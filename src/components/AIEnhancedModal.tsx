/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, X, Copy, Check, RefreshCw, FileText, Compass, Heart, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { OFMProfile } from '../types';

interface MarketingKit {
  instagramBio: string;
  threadsBio: string;
  instagramCaptions: string;
  cta: string;
  hashtags: string;
}

interface AIEnhancedModalProps {
  profile: OFMProfile;
  isOpen: boolean;
  onClose: () => void;
  onApplyKit: (kit: MarketingKit) => void;
}

export default function AIEnhancedModal({ profile, isOpen, onClose, onApplyKit }: AIEnhancedModalProps) {
  // Input settings
  const [profileStyle, setProfileStyle] = useState('lifestyle');
  const [tone, setTone] = useState('enjoué / playful');
  const [language, setLanguage] = useState('Français 🇫🇷');
  const [seductionLevel, setSeductionLevel] = useState('playful hot girl');

  const [loading, setLoading] = useState(false);
  const [variants, setVariants] = useState<MarketingKit[] | null>(null);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleGenerateKit = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/generate-marketing-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: profile.firstName,
          displayName: profile.displayName,
          instagramUsername: profile.instagramUsername,
          profileStyle,
          tone,
          language,
          seductionLevel,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'La génération a échoué');
      }

      const resData = await response.json();
      if (resData && Array.isArray(resData.variants)) {
        setVariants(resData.variants);
        setActiveVariantIdx(0);
      } else {
        throw new Error("Format de réponse de l'IA invalide.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Impossible de générer le kit de communication pour l'instant. Assurez-vous que la clé GEMINI_API_KEY est configurée dans vos secrets.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSaveToProfile = () => {
    if (variants && variants[activeVariantIdx]) {
      onApplyKit(variants[activeVariantIdx]);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden text-zinc-100 flex flex-col max-h-[92vh]"
          id="ai-marketing-kit-modal"
        >
          {/* Modal Header */}
          <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/40 relative">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-pink-500"></div>
            <div className="flex items-center gap-2.5 pl-1">
              <div className="p-2 bg-pink-500/10 text-pink-500 rounded-xl">
                <Sparkles size={18} className="animate-pulse" />
              </div>
              <div>
                <h3 className="font-black text-white text-sm uppercase tracking-tight">Atelier IA de Marketing</h3>
                <p className="text-[11px] text-zinc-400 font-medium">Générez des Bios, Captions, CTAs et Hashtags avec Gemini 3.5</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white transition-colors p-1.5 bg-zinc-800/40 rounded-xl hover:bg-zinc-800 cursor-pointer"
              id="close-marketing-modal-btn"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-6 flex-1 select-none">
            
            {/* Input choices - grid of options */}
            <div className="bg-zinc-950/30 border border-zinc-800/80 p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Style of Profile */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-500 block">Style du Profil</label>
                <select
                  value={profileStyle}
                  onChange={(e) => setProfileStyle(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl text-xs text-zinc-200 p-2 font-bold focus:border-pink-500/50 outline-none cursor-pointer"
                >
                  <option value="lifestyle">Zen & Lifestyle 🧘</option>
                  <option value="fashion">Blogger Fashion / Mode de vie dress check 👗</option>
                  <option value="fitness">Active Fitness / Squats & Healthy life 👟</option>
                  <option value="glamour">Glamour chic / Modèle Esthétique 💄</option>
                  <option value="sexy playgirl">Divertissement Sexy & Playgirl Spicy 🔥</option>
                </select>
              </div>

              {/* Communication Tone */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-500 block">Ton de communication</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl text-xs text-zinc-200 p-2 font-bold focus:border-pink-500/50 outline-none cursor-pointer"
                >
                  <option value="enjoué / playful / complice">Enjoué / Playful / Complice 🍒</option>
                  <option value="mystérieux et intrigant">Mystérieux & Captivant 🤫</option>
                  <option value="provocateur et audacieux">Provocateur & Audacieux 🔥</option>
                  <option value="mignon et coquet / babydoll">Coquet / Babydoll mignon 🎀</option>
                  <option value="sophistiqué et luxueux">Sophistiqué & High-Class ✨</option>
                </select>
              </div>

              {/* Language */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-500 block">Langue du Kit</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl text-xs text-zinc-200 p-2 font-bold focus:border-pink-500/50 outline-none cursor-pointer"
                >
                  <option value="Français 🇫🇷">Français 🇫🇷</option>
                  <option value="Anglais 🇬🇧">Anglais 🇬🇧</option>
                  <option value="Espagnol 🇪🇸">Espagnol 🇪🇸</option>
                </select>
              </div>

              {/* Seduction level */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-500 block">Niveau de Séduction</label>
                <select
                  value={seductionLevel}
                  onChange={(e) => setSeductionLevel(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl text-xs text-zinc-200 p-2 font-bold focus:border-pink-500/50 outline-none cursor-pointer"
                >
                  <option value="soft">Soft & Cozy (Sûr pour tout réseau) 🧸</option>
                  <option value="glamour">Glamour (Allusion douce et esthétique) 💎</option>
                  <option value="luxury">Luxury (Princesse gâtée / Haute gamme) 💅</option>
                  <option value="playful hot girl">Playful Hot Girl (Provocatrice et sexy) 🍓</option>
                </select>
              </div>
            </div>

            {/* If no data and not loading, show start prompt */}
            {!variants && !loading && !error && (
              <div className="text-center py-10 space-y-4">
                <div className="w-14 h-14 bg-pink-500/10 text-pink-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Sparkles size={26} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-black uppercase tracking-widest text-zinc-300">Générez un Kit de Communication Complet</h4>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto font-medium">
                    Créez des textes de profil séduisants et des hashtags organiques qui respectent scrupuleusement les conditions générales d'Instagram pour {profile.firstName}.
                  </p>
                </div>
                <button
                  onClick={handleGenerateKit}
                  className="px-6 py-3 bg-pink-500 hover:bg-pink-600 font-extrabold uppercase text-[11px] tracking-widest rounded-xl flex items-center gap-2 mx-auto transition-all shadow-lg shadow-pink-500/20 active:scale-95 cursor-pointer"
                  id="trigger-kit-generation-btn"
                >
                  <Sparkles size={14} />
                  Générer le Kit de Communication
                </button>
              </div>
            )}

            {/* Loading state spinner */}
            {loading && (
              <div className="text-center py-16 space-y-4">
                <div className="relative w-12 h-12 mx-auto">
                  <div className="absolute inset-0 rounded-full border-t-2 border-pink-500 animate-spin"></div>
                  <div className="absolute inset-1.5 rounded-full border-b-2 border-rose-400 animate-spin duration-300"></div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-widest text-pink-500">Consultation de la Muse Gemini 3.5...</p>
                  <p className="text-xs text-zinc-500 font-medium font-sans">Rédaction des bios, des guides de captions et des hashtags pertinents...</p>
                </div>
              </div>
            )}

            {/* Error display */}
            {error && (
              <div className="p-5 bg-red-950/20 border border-red-900/40 rounded-2xl space-y-3 text-center">
                <p className="text-xs text-red-200 font-bold leading-relaxed">{error}</p>
                <button
                  onClick={handleGenerateKit}
                  className="px-4 py-2 bg-red-900/30 hover:bg-red-900/55 rounded-xl text-xs font-extrabold uppercase tracking-wider text-red-100 flex items-center gap-1.5 mx-auto transition-colors cursor-pointer"
                  id="retry-kit-gen-btn"
                >
                  <RefreshCw size={12} />
                  Réessayer la génération
                </button>
              </div>
            )}

            {/* AI Generated Variants Output Block */}
            {variants && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5"
                id="ai-kit-results-block"
              >
                {/* Variants Switcher tabs */}
                <div className="flex bg-zinc-950/65 p-1 rounded-2xl border border-zinc-800">
                  {variants.map((v, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveVariantIdx(idx)}
                      className={`flex-1 py-2 text-center text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        activeVariantIdx === idx
                          ? 'bg-pink-500 text-white font-black'
                          : 'text-zinc-500 hover:text-zinc-200'
                      }`}
                      id={`tab-variant-${idx}`}
                    >
                      Variante {idx + 1}
                    </button>
                  ))}
                </div>

                {/* Sub Asset cards of Selected Variant */}
                <div className="space-y-4">
                  {/* Instagram Bio */}
                  <div className="bg-zinc-950/20 border border-zinc-800 p-4 rounded-2xl space-y-1.5 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-black tracking-widest text-pink-500">🌸 Bio Instagram d'accroche</span>
                      <button
                        onClick={() => handleCopy(variants[activeVariantIdx].instagramBio, 'instaBio')}
                        className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800/80 rounded-lg cursor-pointer"
                        title="Copier la bio"
                        id="copy-kit-insta-bio-btn"
                      >
                        {copiedField === 'instaBio' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                      </button>
                    </div>
                    <p className="text-xs bg-zinc-950/50 p-2.5 rounded-xl text-zinc-100 italic leading-relaxed border border-zinc-850">
                      "{variants[activeVariantIdx].instagramBio}"
                    </p>
                  </div>

                  {/* Threads Bio */}
                  <div className="bg-zinc-950/20 border border-zinc-800 p-4 rounded-2xl space-y-1.5 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-black tracking-widest text-pink-500">💬 Bio Threads exclusive</span>
                      <button
                        onClick={() => handleCopy(variants[activeVariantIdx].threadsBio, 'threadsBio')}
                        className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800/80 rounded-lg cursor-pointer"
                        title="Copier la bio Threads"
                        id="copy-kit-threads-bio-btn"
                      >
                        {copiedField === 'threadsBio' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                      </button>
                    </div>
                    <p className="text-xs bg-zinc-950/50 p-2.5 rounded-xl text-zinc-100 italic leading-relaxed border border-zinc-850">
                      "{variants[activeVariantIdx].threadsBio}"
                    </p>
                  </div>

                  {/* Caption post - post text */}
                  <div className="bg-zinc-950/20 border border-zinc-800 p-4 rounded-2xl space-y-1.5 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-black tracking-widest text-pink-500">📸 Caption de Publication (Engageant)</span>
                      <button
                        onClick={() => handleCopy(variants[activeVariantIdx].instagramCaptions, 'caption')}
                        className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800/80 rounded-lg cursor-pointer"
                        title="Copier la légende"
                        id="copy-kit-caption-btn"
                      >
                        {copiedField === 'caption' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                      </button>
                    </div>
                    <p className="text-xs bg-zinc-950/50 p-2.5 rounded-xl text-zinc-100 italic leading-relaxed border border-zinc-850">
                      "{variants[activeVariantIdx].instagramCaptions}"
                    </p>
                  </div>

                  {/* CTA */}
                  <div className="bg-zinc-950/20 border border-zinc-800 p-4 rounded-2xl space-y-1.5 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-black tracking-widest text-pink-500">🔗 CTA (Call to Action / Lien Bio)</span>
                      <button
                        onClick={() => handleCopy(variants[activeVariantIdx].cta, 'cta')}
                        className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800/80 rounded-lg cursor-pointer"
                        title="Copier le CTA"
                        id="copy-kit-cta-btn"
                      >
                        {copiedField === 'cta' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                      </button>
                    </div>
                    <p className="text-xs bg-zinc-950/50 p-2.5 rounded-xl text-zinc-100 italic font-mono leading-relaxed border border-zinc-850">
                      {variants[activeVariantIdx].cta}
                    </p>
                  </div>

                  {/* Hashtags */}
                  <div className="bg-zinc-950/20 border border-zinc-800 p-4 rounded-2xl space-y-1.5 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-black tracking-widest text-pink-500">🏷️ Hashtags Instagram</span>
                      <button
                        onClick={() => handleCopy(variants[activeVariantIdx].hashtags, 'hashtags')}
                        className="text-zinc-400 hover:text-white transition-colors p-1 hover:bg-zinc-800/80 rounded-lg cursor-pointer"
                        title="Copier les tags"
                        id="copy-kit-hashtags-btn"
                      >
                        {copiedField === 'hashtags' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                      </button>
                    </div>
                    <p className="text-xs bg-zinc-950/50 p-2.5 rounded-xl text-pink-400 font-bold font-mono tracking-wide leading-relaxed border border-zinc-850">
                      {variants[activeVariantIdx].hashtags}
                    </p>
                  </div>
                </div>

                {/* Save selected variant and regenerate trigger button */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-zinc-800">
                  <button
                    onClick={handleGenerateKit}
                    className="flex-1 px-4 py-3 bg-zinc-800 hover:bg-zinc-750 font-black uppercase text-[10px] tracking-widest text-zinc-300 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    id="regenerate-kit-variants-btn"
                  >
                    <RefreshCw size={13} />
                    Régénérer d'autres variantes
                  </button>

                  <button
                    onClick={handleSaveToProfile}
                    className="flex-1 px-4 py-3 bg-pink-500 hover:bg-pink-600 font-black uppercase text-[10px] tracking-widest text-white rounded-xl shadow-lg shadow-pink-500/15 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    id="apply-kit-to-profile-btn"
                  >
                    <Check size={13} />
                    Sauvegarder dans le profil
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
