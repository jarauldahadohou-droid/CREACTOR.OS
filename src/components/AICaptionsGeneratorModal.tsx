/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, X, Copy, Check, RefreshCw, Layers, Languages, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { OFMProfile } from '../types';

interface AICaptionsGeneratorModalProps {
  profile: OFMProfile;
  isOpen: boolean;
  onClose: () => void;
  onSaveCaptions: (captions: string) => void;
  onAddHistory: (type: 'bio' | 'caption' | 'cta' | 'all', text: string, style: string) => void;
}

export default function AICaptionsGeneratorModal({
  profile,
  isOpen,
  onClose,
  onSaveCaptions,
  onAddHistory
}: AICaptionsGeneratorModalProps) {
  // Option selectors
  const [count, setCount] = useState<number>(5);
  const [style, setStyle] = useState<string>('engagement');
  const [postType, setPostType] = useState<string>('Photo Feed');
  const [language, setLanguage] = useState<string>('French');
  const [lengthSetting, setLengthSetting] = useState<string>('Medium');

  const [loading, setLoading] = useState(false);
  const [captions, setCaptions] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [appliedIndex, setAppliedIndex] = useState<number | null>(null);

  const handleGenerateCaptions = async () => {
    setLoading(true);
    setError(null);
    setCaptions(null);
    setAppliedIndex(null);

    // Human friendly descriptions to pass to Gemini
    let mappedStyleLabel = style;
    switch (style) {
      case 'lifestyle': mappedStyleLabel = 'vlog lifestyle, daily routine vibe'; break;
      case 'fashion': mappedStyleLabel = 'fashion look, OOTD dress check'; break;
      case 'fitness': mappedStyleLabel = 'fitness routine, motivation, gym workout checks'; break;
      case 'glamour': mappedStyleLabel = 'glamour elegant model snapshot, classy high value allure'; break;
      case 'engagement': mappedStyleLabel = 'high organic reach engagement booster'; break;
      case 'citations': mappedStyleLabel = 'deep or cute quote/citation that is relatable'; break;
      case 'questions-commentaires': mappedStyleLabel = 'trigger comments with a highly specific interactive question'; break;
      case 'cta-suivi': mappedStyleLabel = 'strong Call to action requesting profile follow immediately'; break;
      case 'cta-commentaires': mappedStyleLabel = 'caption highly optimized requesting immediate feedback in comments'; break;
      case 'cta-dm': mappedStyleLabel = 'exclusive teaser prompting readers to send a direct message (DM) chat'; break;
    }

    try {
      const response = await fetch('/api/generate-captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: profile.firstName,
          displayName: profile.displayName,
          instagramUsername: profile.instagramUsername,
          count,
          style: mappedStyleLabel,
          postType,
          language,
          length: lengthSetting
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'La génération de légendes a échoué.');
      }

      const resData = await response.json();
      if (resData && Array.isArray(resData.captions)) {
        setCaptions(resData.captions);
      } else {
        throw new Error("Format de réponse de légendes invalide.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Impossible de joindre Gemini pour la génération de captions. Vérifiez votre clé d'API.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const handleApplyCaptionToProfile = (text: string, idx: number) => {
    onSaveCaptions(text);
    // Add current generation to the history logger!
    onAddHistory('caption', text, `${postType} | Style: ${style} | Lang: ${language}`);
    setAppliedIndex(idx);
    setTimeout(() => {
      setAppliedIndex(null);
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden text-zinc-100 flex flex-col max-h-[94vh]"
          id="ai-captions-generator-modal"
        >
          {/* Header */}
          <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/45 relative">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400"></div>
            <div className="flex items-center gap-2.5 pl-1">
              <div className="p-2 bg-pink-500/10 text-pink-500 rounded-xl">
                <Layers size={18} className="animate-spin duration-1000" />
              </div>
              <div>
                <h3 className="font-black text-white text-sm uppercase tracking-tight">Générateur de Légendes IA</h3>
                <p className="text-[11px] text-zinc-400 font-medium">Génération illimitée avec Gemini 3.5 — Évitement des répétitions</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white transition-colors p-1.5 bg-zinc-800/40 rounded-xl hover:bg-zinc-800 cursor-pointer"
              id="close-captions-modal-btn"
            >
              <X size={16} />
            </button>
          </div>

          {/* Form setup */}
          <div className="p-6 overflow-y-auto space-y-5 flex-1 select-none">
            
            <div className="bg-zinc-950/30 border border-zinc-800 p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {/* Count of Variants */}
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-black tracking-widest text-zinc-500 block">Nbre de variantes</label>
                <select
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl text-xs text-zinc-200 p-2 font-bold focus:border-pink-500/50 outline-none cursor-pointer"
                >
                  <option value={1}>1 variante</option>
                  <option value={5}>5 variantes</option>
                  <option value={10}>10 variantes</option>
                  <option value={20}>20 variantes 🔥</option>
                </select>
              </div>

              {/* Style / Category */}
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-black tracking-widest text-zinc-500 block">Style / Cible</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl text-xs text-zinc-200 p-2 font-bold focus:border-pink-500/50 outline-none cursor-pointer"
                >
                  <option value="lifestyle">Lifestyle & Stories Vlog 🧘</option>
                  <option value="fashion">Blogger Fashion / Mode 👗</option>
                  <option value="fitness">Fitness & Motivation Workout Check 👟</option>
                  <option value="glamour">Glamour Modeling chic 💎</option>
                  <option value="engagement">Engagement & Rétention 💖</option>
                  <option value="citations">Citations / Humour / Relatable 🧸</option>
                  <option value="questions-commentaires">Booster de Commentaires 💬</option>
                  <option value="cta-suivi">CTA Suivi de Compte direct 👥</option>
                  <option value="cta-commentaires">CTA Boîte aux questions 🤫</option>
                  <option value="cta-dm">CTA Teaser de message privé (DM) 🍒</option>
                </select>
              </div>

              {/* Format type */}
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-black tracking-widest text-zinc-500 block">Type de Post</label>
                <select
                  value={postType}
                  onChange={(e) => setPostType(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl text-xs text-zinc-200 p-2 font-bold focus:border-pink-500/50 outline-none cursor-pointer"
                >
                  <option value="Photo Feed">Publication Photo Classique</option>
                  <option value="Reels">Reels / TikTok Vidéo</option>
                  <option value="Stories">Interactive Stories Teaser</option>
                </select>
              </div>

              {/* Language selection */}
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-black tracking-widest text-zinc-500 block">Langue de sortie</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-xl text-xs text-zinc-200 p-2 font-bold focus:border-pink-500/50 outline-none cursor-pointer"
                >
                  <option value="French">Français 🇫🇷</option>
                  <option value="American English">Anglais Américain 🇺🇸</option>
                  <option value="Spanish">Espagnol 🇪🇸</option>
                </select>
              </div>

              {/* Length of Captions */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[9px] uppercase font-black tracking-widest text-zinc-500 block">Longueur de la légende</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Short', 'Medium', 'Long'].map((L) => (
                    <button
                      key={L}
                      type="button"
                      onClick={() => setLengthSetting(L)}
                      className={`py-1.5 text-center text-xs font-black uppercase tracking-wider rounded-lg border transition-all cursor-pointer ${
                        lengthSetting === L
                          ? 'bg-pink-500/10 text-pink-400 border-pink-500/50 font-black'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {L === 'Short' ? 'Courte ⚡' : L === 'Medium' ? 'Moyenne ✨' : 'Longue 📜'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Prompt call action before generating */}
            {!captions && !loading && !error && (
              <div className="text-center py-12 space-y-4 bg-zinc-950/20 border border-zinc-850 rounded-2xl">
                <div className="w-14 h-14 bg-pink-500/10 text-pink-500 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Sparkles size={24} />
                </div>
                <div className="space-y-1 px-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-300">Générer des Captions Multi-Variantes</h4>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto font-medium">
                    Configurez vos options pour créer jusqu'à 20 versions de légendes uniques, adaptées aux réseaux Instagram et TikTok de {profile.firstName}.
                  </p>
                </div>
                <button
                  onClick={handleGenerateCaptions}
                  className="px-6 py-3 bg-pink-500 hover:bg-pink-600 font-extrabold uppercase text-[11px] tracking-widest rounded-xl flex items-center gap-2 mx-auto transition-all shadow-lg shadow-pink-500/20 cursor-pointer"
                  id="trigger-captions-gen-btn"
                >
                  <Sparkles size={14} />
                  Générer {count} captions uniques
                </button>
              </div>
            )}

            {/* Loading state spinner */}
            {loading && (
              <div className="text-center py-16 space-y-4">
                <div className="relative w-12 h-12 mx-auto">
                  <div className="absolute inset-0 rounded-full border-t-2 border-pink-500 animate-spin"></div>
                  <div className="absolute inset-1.5 rounded-full border-b-2 border-amber-400 animate-spin duration-500"></div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-widest text-pink-500">Inspiration créative en cours...</p>
                  <p className="text-xs text-zinc-500 font-medium font-sans">Rédaction de {count} variantes uniques de légendes sans répétition...</p>
                </div>
              </div>
            )}

            {/* Errors */}
            {error && (
              <div className="p-5 bg-red-950/20 border border-red-900/40 rounded-2xl space-y-3 text-center">
                <p className="text-xs text-red-200 font-bold leading-relaxed">{error}</p>
                <button
                  onClick={handleGenerateCaptions}
                  className="px-4 py-2 bg-red-900/40 hover:bg-red-900/60 rounded-xl text-xs font-extrabold uppercase tracking-wider text-red-100 flex items-center gap-1.5 mx-auto transition-colors cursor-pointer"
                >
                  <RefreshCw size={12} />
                  Réessayer
                </button>
              </div>
            )}

            {/* Caption results output */}
            {captions && !loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
                id="captions-results-output"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-black tracking-widest text-zinc-500 block">✨ Variantes créées ({captions.length})</span>
                  <button
                    onClick={handleGenerateCaptions}
                    className="text-xs text-pink-500 hover:text-pink-400 font-black uppercase flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    Tout Régénérer (Illimité)
                  </button>
                </div>

                <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                  {captions.map((cap, idx) => (
                    <div key={idx} className="bg-zinc-950/45 border border-zinc-850 p-4 rounded-2xl space-y-2 relative hover:border-zinc-800 transition-colors">
                      <div className="flex items-center justify-between border-b border-zinc-850 pb-1.5">
                        <span className="text-[10px] uppercase font-bold text-pink-500">Option {idx + 1}</span>
                        <div className="flex items-center gap-2">
                          {/* Copy btn */}
                          <button
                            onClick={() => handleCopy(cap, idx)}
                            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors cursor-pointer"
                            title="Copier cette légende"
                          >
                            {copiedIndex === idx ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                          </button>

                          {/* Save to active profile */}
                          <button
                            onClick={() => handleApplyCaptionToProfile(cap, idx)}
                            className="px-2 py-0.5 bg-pink-500/10 hover:bg-pink-500/20 text-pink-500 text-[9px] font-black uppercase tracking-wider rounded-lg border border-pink-500/20 transition-all cursor-pointer"
                          >
                            {appliedIndex === idx ? 'Enregistré! 🟢' : 'Appliquer ✅'}
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-300 font-sans leading-relaxed whitespace-pre-wrap select-text italic">
                        "{cap}"
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
