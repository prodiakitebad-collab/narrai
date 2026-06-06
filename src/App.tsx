import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  BookOpen,
  Download,
  Languages,
  RotateCcw,
  ArrowRight,
  AlertCircle,
  Wand2,
  Edit3,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BookOpenCheck,
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { Chapter, StorySettings, GENRE_OPTIONS } from "./types";

// Translation dictionary for rich multi-language UI support
const TRANSLATIONS = {
  FR: {
    heroTitle: "NarrAI",
    heroSubtitle: "Générateur d'histoires immersives propulsé par l'IA",
    configTitle: "Configurer votre Récit",
    titleLabel: "Titre de l'histoire (Optionnel)",
    titlePlaceholder: "Ex: Le Secret de l'Alchimiste, L'Ombre de Mars...",
    descLabel: "Prémisse de départ ou Description (Optionnel)",
    descPlaceholder: "Décrivez les personnages, le lieu ou le début d'intrigue pour guider l'IA...",
    genreLabel: "Choisissez un Genre",
    langLabel: "Langue de rédaction de l'histoire",
    chaptersLabel: "Nombre de chapitres",
    generateFirstBtn: "Générer le Chapitre 1",
    generating: "Création littéraire en cours...",
    generatingSubtitle: "Gemini 1.5 Flash tisse la trame de votre récit...",
    errorTitle: "Une erreur est survenue",
    errorRetry: "Réessayer la génération",
    by: "Par NarrAI",
    toc: "Table des Matières",
    chapterWord: "Chapitre",
    of: "sur",
    nextChapter: "Générer le Chapitre Suivant",
    customPromptLabel: "Orientation personnalisée pour ce chapitre (facultatif)",
    customPromptPlaceholder: "Ex: Introduire un traître, déclencher une tempête, révéler un secret historique...",
    congratulations: "Histoire Terminée !",
    congratsSubtitle: "Félicitations, votre manuscrit complet est maintenant achevé.",
    saveManuskript: "Sauvegarder l'histoire (.txt)",
    newStory: "Débuter une nouvelle histoire",
    confirmReset: "Êtes-vous sûr de vouloir abandonner cette histoire et recommencer ?",
    storyFinishedToast: "Fichier téléchargé avec succès !",
    emptyTitleWarning: "Veuillez entrer un titre ou laisser l'IA en choisir un.",
    selectGenreWarning: "Veuillez choisir un genre littéraire.",
    wordCount: "mots",
    backToReading: "Retour à la lecture",
    statusReady: "Prêt à écrire",
    characters: "Personnages",
    writingProcess: "Analyse du contexte & génération de la prose..."
  },
  EN: {
    heroTitle: "NarrAI",
    heroSubtitle: "Immersive story generator powered by Gemini AI",
    configTitle: "Configure Your Narrative",
    titleLabel: "Story Title (Optional)",
    titlePlaceholder: "E.g., The Alchemist's Legacy, Shadow of Red Sands...",
    descLabel: "Starting Premise or Synopsis (Optional)",
    descPlaceholder: "Describe characters, initial settings, or plot hooks to guide the AI...",
    genreLabel: "Select a Genre",
    langLabel: "Story Language",
    chaptersLabel: "Number of Chapters",
    generateFirstBtn: "Generate Chapter 1",
    generating: "Crafting literary prose...",
    generatingSubtitle: "Gemini 1.5 Flash is weaving your narrative threads...",
    errorTitle: "An error occurred",
    errorRetry: "Retry Generation",
    by: "By NarrAI",
    toc: "Table of Contents",
    chapterWord: "Chapter",
    of: "of",
    nextChapter: "Generate Next Chapter",
    customPromptLabel: "Custom direction for this chapter (Optional)",
    customPromptPlaceholder: "E.g., Introduce a mysterious ally, unleash a sudden storm, reveal a betrayal...",
    congratulations: "Story Completed!",
    congratsSubtitle: "Congratulations, your complete manuscript is now finished.",
    saveManuskript: "Save Manuscript (.txt)",
    newStory: "Begin a new story",
    confirmReset: "Are you sure you want to abandon this story and start over?",
    storyFinishedToast: "Manuscript downloaded successfully!",
    emptyTitleWarning: "Please enter a title or let the AI make one up.",
    selectGenreWarning: "Please select a story genre.",
    wordCount: "words",
    backToReading: "Back to reading",
    statusReady: "Ready to write",
    characters: "Characters",
    writingProcess: "Analyzing context & synthesizing literary prose..."
  }
};

export default function App() {
  // Application global language toggle (FR / EN). Defaults to FR in sync with user prompt.
  const [uiLang, setUiLang] = useState<"FR" | "EN">("FR");

  // Config parameters
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("Aventure");
  const [storyLanguage, setStoryLanguage] = useState<"FR" | "EN">("FR");
  const [numChapters, setNumChapters] = useState<number>(5);

  // App phase state: 'config' | 'generating' | 'reading' | 'completed'
  const [phase, setPhase] = useState<'config' | 'reading' | 'completed'>('config');
  
  // Active story manuscript state
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  
  // Custom suggestion option for next chapter
  const [customPrompt, setCustomPrompt] = useState("");
  
  // Loading and error indicators
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const t = TRANSLATIONS[uiLang];

  // Sync selected story language to UI language choice automatically for fluid setup
  const handleStoryLanguageChange = (lang: "FR" | "EN") => {
    setStoryLanguage(lang);
    setUiLang(lang); // Keep user interface in line with the requested narrative language
  };

  // Safe wrapper for scroll to top on chapter changes
  const mainContentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
  }, [activeChapterIndex, phase]);

  // Handle first chapter generation trigger
  const handleLaunchStory = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setChapters([]);
    
    const finalTitle = title.trim() || (storyLanguage === "FR" ? "Une Nouvelle Légende" : "A Brand New Legend");
    
    try {
      const response = await fetch("/api/generate-chapter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: finalTitle,
          description: description,
          genre: selectedGenre,
          language: storyLanguage === "FR" ? "Français" : "English",
          numChapters: numChapters,
          currentChapterIndex: 1,
          previousChapters: [],
          customPrompt: description, // Pass the initial description as start catalyst
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || t.errorTitle);
      }

      const data = await response.json();
      
      const newChapter: Chapter = {
        title: data.title || (storyLanguage === "FR" ? `Récit I` : `Act I`),
        content: data.content,
        chapterNumber: 1
      };

      setChapters([newChapter]);
      setActiveChapterIndex(0);
      setPhase('reading');
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || String(err));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle generation of sequential chapters
  const handleGenerateNextChapter = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    const nextIndex = chapters.length + 1;

    try {
      const response = await fetch("/api/generate-chapter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim() || (storyLanguage === "FR" ? "Une Nouvelle Légende" : "A Brand New Legend"),
          description: description,
          genre: selectedGenre,
          language: storyLanguage === "FR" ? "Français" : "English",
          numChapters: numChapters,
          currentChapterIndex: nextIndex,
          previousChapters: chapters.map(c => ({
            title: c.title,
            content: c.content
          })),
          customPrompt: customPrompt,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed request");
      }

      const data = await response.json();

      const newChapter: Chapter = {
        title: data.title || (storyLanguage === "FR" ? `Chapitre ${nextIndex}` : `Chapter ${nextIndex}`),
        content: data.content,
        chapterNumber: nextIndex
      };

      const updatedChapters = [...chapters, newChapter];
      setChapters(updatedChapters);
      setActiveChapterIndex(updatedChapters.length - 1);
      setCustomPrompt(""); // clear input box for subsequent chapter

      // If we just generated the last requested chapter, mark the story as completed
      if (nextIndex >= numChapters) {
        setPhase('completed');
      } else {
        setPhase('reading');
      }

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || String(err));
    } finally {
      setIsLoading(false);
    }
  };

  // Download entire story as a structured TXT manuscript
  const handleDownloadStory = () => {
    const finalTitle = title.trim() || (storyLanguage === "FR" ? "NarrAI - Légende" : "NarrAI - Masterpiece");
    let textContent = `========================================================================\n`;
    textContent += `MANUSCRIT : ${finalTitle.toUpperCase()}\n`;
    textContent += `GENRE : ${selectedGenre.toUpperCase()} | LANGUE : ${storyLanguage} | NARRATEUR: NarrAI\n`;
    textContent += `========================================================================\n\n`;
    
    if (description.trim()) {
      textContent += `PRÉMISSE DE DÉPART :\n${description.trim()}\n\n`;
      textContent += `------------------------------------------------------------------------\n\n`;
    }

    chapters.forEach((ch) => {
      textContent += `CHAPITRE ${ch.chapterNumber} : ${ch.title.toUpperCase()}\n`;
      textContent += `------------------------------------------------------------------------\n\n`;
      // Process standard prose linebreaks
      textContent += `${ch.content}\n\n\n`;
    });

    textContent += `========================================================================\n`;
    textContent += `FIN DU MANUSCRIT - Généré par NarrAI via Google Gemini AI.\n`;
    textContent += `========================================================================\n`;

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${finalTitle.toLowerCase().replace(/\s+/g, "_")}_manuscrit.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Return key to fresh slate
  const handleNewStory = () => {
    if (window.confirm(t.confirmReset)) {
      setTitle("");
      setDescription("");
      setChapters([]);
      setActiveChapterIndex(0);
      setCustomPrompt("");
      setErrorMessage(null);
      setPhase('config');
    }
  };

  // Count words helper for the display chapter
  const getWordCount = (text: string) => {
    if (!text) return 0;
    return text.trim().split(/\s+/).length;
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0f] text-gray-100 transition-colors duration-300">
      
      {/* Header bar */}
      <header className="border-b border-[#1f1f2e] bg-[#0c0c14]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-[#7c3aed] to-[#9d50ff] p-2.5 rounded-xl shadow-lg border border-[#a78bfa]/20 shadow-purple-900/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 id="brand-title" className="text-xl md:text-2xl font-bold tracking-wider bg-gradient-to-r from-white via-indigo-200 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
                NarrAI
              </h1>
              <p className="text-[10px] uppercase text-purple-400/80 font-mono tracking-widest">{t.heroSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Lang switcher on navbar */}
            <div className="bg-[#141423] border border-[#232338] px-2.5 py-1.5 rounded-lg flex items-center gap-2">
              <Languages className="w-4 h-4 text-purple-400" />
              <button 
                onClick={() => setUiLang("FR")}
                className={`text-xs px-1.5 py-0.5 rounded transition ${uiLang === "FR" ? "bg-purple-600 text-white font-medium" : "text-gray-400 hover:text-white"}`}
              >
                FR
              </button>
              <span className="text-gray-600">|</span>
              <button 
                onClick={() => setUiLang("EN")}
                className={`text-xs px-1.5 py-0.5 rounded transition ${uiLang === "EN" ? "bg-purple-600 text-white font-medium" : "text-gray-400 hover:text-white"}`}
              >
                EN
              </button>
            </div>

            {phase !== 'config' && (
              <button
                onClick={handleNewStory}
                className="bg-[#141423] hover:bg-[#1a1a2e] border border-red-900/30 text-red-300 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium flex items-center gap-1.5 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.newStory}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-10 flex flex-col justify-center">
        
        {/* State 1: Configuration Form */}
        {phase === 'config' && !isLoading && (
          <div className="bg-[#10101c] border border-[#1f1f35] rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden max-w-4xl mx-auto w-full">
            <div className="p-6 md:p-10 border-b border-[#1f1f35] bg-gradient-to-r from-[#10101c] via-[#141425] to-[#10101c]">
              <h2 className="text-2xl md:text-3xl font-serif text-white tracking-wide font-semibold text-center md:text-left flex items-center gap-3 justify-center md:justify-start">
                <BookOpen className="w-7 h-7 text-[#7c3aed]" />
                {t.configTitle}
              </h2>
              <p className="text-gray-400 text-sm mt-2 text-center md:text-left">
                {t.heroSubtitle}
              </p>
            </div>

            <div className="p-6 md:p-10 space-y-8">
              {/* Error warning if any */}
              {errorMessage && (
                <div className="p-4 bg-red-950/40 border border-red-500/30 rounded-xl text-red-200 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-semibold">{t.errorTitle}</h4>
                    <p className="text-sm opacity-90 mt-1">{errorMessage}</p>
                  </div>
                </div>
              )}

              {/* Grid 1: Title & Language */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="story-title" className="block text-sm font-medium text-purple-300">
                    {t.titleLabel}
                  </label>
                  <input
                    id="story-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.titlePlaceholder}
                    className="w-full bg-[#0a0a12] border border-[#27273f] rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#7c3aed] transition-all placeholder:text-gray-600"
                  />
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-medium text-purple-300">
                    {t.langLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t.langLabel}>
                    <button
                      type="button"
                      onClick={() => handleStoryLanguageChange("FR")}
                      className={`py-3 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                        storyLanguage === "FR"
                          ? "bg-purple-600/20 border-[#7c3aed] text-white shadow-lg shadow-purple-950/20"
                          : "bg-[#0a0a12] border-[#27273f] text-gray-400 hover:text-white"
                      }`}
                    >
                      <span className="text-base">🇫🇷</span> Français
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStoryLanguageChange("EN")}
                      className={`py-3 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                        storyLanguage === "EN"
                          ? "bg-purple-600/20 border-[#7c3aed] text-white shadow-lg shadow-purple-950/20"
                          : "bg-[#0a0a12] border-[#27273f] text-gray-400 hover:text-white"
                      }`}
                    >
                      <span className="text-base">🇬🇧</span> English
                    </button>
                  </div>
                </div>
              </div>

              {/* Grid 2: Starts with Description premise */}
              <div className="space-y-2">
                <label htmlFor="story-desc" className="block text-sm font-medium text-purple-300">
                  {t.descLabel}
                </label>
                <textarea
                  id="story-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.descPlaceholder}
                  className="w-full bg-[#0a0a12] border border-[#27273f] rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#7c3aed] transition-all placeholder:text-gray-600 resize-none"
                />
              </div>

              {/* Grid 3: Genre Selector (10 beautiful styled options) */}
              <div className="space-y-3">
                <span className="block text-sm font-medium text-purple-300">
                  {t.genreLabel}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3" role="group" aria-label="Genre list">
                  {GENRE_OPTIONS.map((g) => {
                    const isSelected = selectedGenre === g.value;
                    const labelStr = g.label[uiLang];
                    return (
                      <button
                        key={g.value}
                        type="button"
                        onClick={() => setSelectedGenre(g.value)}
                        className={`py-3 px-2 rounded-xl border text-xs md:text-sm font-medium text-center transition-all ${
                          isSelected
                            ? "bg-gradient-to-b from-[#7c3aed] to-[#6d28d9] border-[#a78bfa] text-white shadow-lg shadow-purple-900/30 font-bold scale-[1.03]"
                            : "bg-[#0a0a12] border-[#1f1f35] text-gray-400 hover:bg-[#141424] hover:text-white"
                        }`}
                      >
                        {labelStr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grid 4: Chapter count count choice */}
              <div className="space-y-3">
                <span className="block text-sm font-medium text-purple-300">
                  {t.chaptersLabel}
                </span>
                <div className="grid grid-cols-4 gap-3 max-w-md" role="radiogroup" aria-label="Chapter choices">
                  {[3, 5, 10, 15].map((chaptersNum) => {
                    const isSelected = numChapters === chaptersNum;
                    return (
                      <button
                        key={chaptersNum}
                        type="button"
                        onClick={() => setNumChapters(chaptersNum)}
                        className={`py-3 text-sm font-semibold rounded-xl border transition-all ${
                          isSelected
                            ? "bg-purple-600/25 border-[#7c3aed] text-white shadow-lg shadow-purple-950/20 scale-[1.02]"
                            : "bg-[#0a0a12] border-[#1f1f35] text-gray-400 hover:text-white"
                        }`}
                      >
                        {chaptersNum}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Action */}
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleLaunchStory}
                  className="w-full bg-gradient-to-r from-[#7c3aed] to-[#5b21b6] hover:from-[#8b5cf6] hover:to-[#6d28d9] text-white py-4.5 px-6 rounded-xl font-bold tracking-wider flex items-center justify-center gap-3 shadow-xl shadow-purple-950/40 transition-all cursor-pointer select-none active:scale-[0.99]"
                >
                  <Wand2 className="w-5 h-5" />
                  {t.generateFirstBtn}
                </button>
              </div>

            </div>
          </div>
        )}

        {/* State 2: Reading View */}
        {(phase === 'reading' || phase === 'completed') && !isLoading && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
            
            {/* Left Sidebar Table of Contents */}
            <div className="lg:col-span-4 bg-[#10101c] border border-[#1f1f35] rounded-2xl p-5 space-y-6">
              
              <div className="pb-4 border-b border-[#1f1f35]">
                <span className="text-[11px] font-mono uppercase tracking-widest text-purple-400 font-semibold block mb-1">
                  {selectedGenre} — {storyLanguage}
                </span>
                <h3 className="text-xl font-bold text-white line-clamp-2">
                  {title || (storyLanguage === "FR" ? "Une Nouvelle Légende" : "A Brand New Legend")}
                </h3>
              </div>

              {/* ProgressBar */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                  <span>Progression</span>
                  <span className="font-mono text-purple-400">
                    {chapters.length} / {numChapters} {t.chapterWord}s
                  </span>
                </div>
                <div className="w-full bg-[#0a0a12] h-2.5 rounded-full overflow-hidden border border-[#1e1e32]">
                  <div 
                    className="bg-gradient-to-r from-[#7c3aed] to-[#a78bfa] h-full rounded-full transition-all duration-500"
                    style={{ width: `${(chapters.length / numChapters) * 100}%` }}
                  />
                </div>
              </div>

              {/* Chapter navigation List */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                  <BookOpenCheck className="w-3.5 h-3.5 text-purple-400/80" />
                  {t.toc}
                </h4>
                
                <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1">
                  {chapters.map((ch, idx) => {
                    const isActive = idx === activeChapterIndex;
                    return (
                      <button
                        key={idx}
                        onClick={() => setActiveChapterIndex(idx)}
                        className={`w-full text-left p-3 rounded-lg text-sm transition-all flex items-center gap-3.5 border ${
                          isActive
                            ? "bg-purple-950/30 border-[#7c3aed] text-white font-medium"
                            : "bg-[#0c0c14] hover:bg-[#141424] border-transparent text-gray-400"
                        }`}
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs ${
                          isActive ? "bg-[#7c3aed] text-white" : "bg-[#18182a] text-gray-500"
                        }`}>
                          {idx + 1}
                        </span>
                        <div className="truncate flex-1">
                          <p className="font-semibold text-xs opacity-70 leading-none mb-1">
                            {t.chapterWord} {idx + 1}
                          </p>
                          <p className="truncate text-sm">{ch.title}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Utility actions inside sidebar */}
              <div className="pt-2 flex flex-col sm:flex-row lg:flex-col gap-2">
                <button
                  onClick={handleDownloadStory}
                  className="flex-1 bg-[#151526] hover:bg-[#1c1c34] border border-[#27273f] text-purple-200 py-3 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4 text-purple-400" />
                  {t.saveManuskript}
                </button>

                <button
                  onClick={handleNewStory}
                  className="flex-1 bg-transparent hover:bg-red-950/20 border border-red-900/30 hover:border-red-800/40 text-red-400/90 py-3 px-4 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.newStory}
                </button>
              </div>

            </div>

            {/* Right Main Chapter Reader */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Top alert if completed */}
              {phase === 'completed' && (
                <div className="bg-gradient-to-r from-[#17102e] to-[#0f1d16] border border-[#7c3aed]/30 p-5 rounded-2xl flex items-center gap-4 shadow-xl">
                  <div className="bg-emerald-600 text-white p-2.5 rounded-xl">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-lg">{t.congratulations}</h4>
                    <p className="text-gray-300 text-xs mt-0.5">{t.congratsSubtitle}</p>
                  </div>
                </div>
              )}

              {/* Active Chapter Book Reader */}
              <div 
                ref={mainContentRef}
                className="bg-[#10101c] border border-[#1f1f35] rounded-2xl shadow-xl overflow-hidden flex flex-col min-h-[450px]"
              >
                
                {/* Book header */}
                <div className="px-6 py-4 border-b border-[#1f1f35] bg-[#141424] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    <span className="text-xs uppercase tracking-widest text-purple-300 font-semibold">
                      {t.chapterWord} {activeChapterIndex + 1} {t.of} {chapters.length}
                    </span>
                  </div>

                  <div className="text-xs text-gray-400 font-mono">
                    ~{getWordCount(chapters[activeChapterIndex]?.content)} {t.wordCount}
                  </div>
                </div>

                {/* Book Text Area (Typeset in Georgia for premium book readability) */}
                <div id="story-content-container" className="p-6 md:p-12 flex-1 flex flex-col justify-start space-y-6 select-text selection:bg-[#7c3aed]/30">
                  <h2 className="text-2xl md:text-3.5xl font-serif text-white tracking-wide font-bold line-clamp-3 md:leading-relaxed text-center py-2 border-b border-purple-900/10 mb-4 bg-gradient-to-r from-transparent via-[#18182b] to-transparent">
                    {chapters[activeChapterIndex]?.title}
                  </h2>
                  
                  {/* Long literature content with paragraph tracking */}
                  <div className="font-serif text-gray-200 text-[17px] md:text-[19px] leading-relaxed space-y-5 antialiased prose prose-invert max-w-none">
                    {chapters[activeChapterIndex]?.content ? (
                      chapters[activeChapterIndex].content.split("\n\n").map((para, pIdx) => {
                        const trimmed = para.trim();
                        if (!trimmed) return null;
                        
                        // Give beautiful drop cap styling to paragraph 1
                        if (pIdx === 0 && trimmed.length > 5) {
                          const firstLetter = trimmed[0];
                          const remaining = trimmed.substring(1);
                          return (
                            <p key={pIdx} className="first-letter:text-4.5xl first-letter:font-bold first-letter:text-[#7c3aed] first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-serif leading-relaxed">
                              {remaining}
                            </p>
                          );
                        }
                        
                        return (
                          <p key={pIdx} className="indent-4 md:indent-6">
                            {trimmed}
                          </p>
                        );
                      })
                    ) : (
                      <p className="text-gray-500 italic text-center">Rien à afficher</p>
                    )}
                  </div>
                </div>

                {/* Book Footer Pagination bar */}
                <div className="px-6 py-4 bg-[#141424] border-t border-[#1f1f35] flex justify-between items-center text-xs">
                  <button
                    onClick={() => setActiveChapterIndex(prev => Math.max(0, prev - 1))}
                    disabled={activeChapterIndex === 0}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1f1f35] transition ${
                      activeChapterIndex === 0 ? "opacity-30 cursor-not-allowed" : "bg-[#0a0a14] hover:bg-purple-950/20 text-gray-300"
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Précédent
                  </button>

                  <span className="font-mono text-purple-400">
                    {activeChapterIndex + 1} / {chapters.length}
                  </span>

                  <button
                    onClick={() => setActiveChapterIndex(prev => Math.min(chapters.length - 1, prev + 1))}
                    disabled={activeChapterIndex === chapters.length - 1}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1f1f35] transition ${
                      activeChapterIndex === chapters.length - 1 ? "opacity-30 cursor-not-allowed" : "bg-[#0a0a14] hover:bg-purple-950/20 text-gray-300"
                    }`}
                  >
                    Suivant
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>

              {/* Next Chapter Guidance Input section (Only displays if story not fully generated) */}
              {chapters.length < numChapters && (
                <div className="bg-[#10101c] border border-[#1f1f35] rounded-2xl p-6 space-y-4">
                  <label htmlFor="chapter-direction" className="block text-sm font-semibold text-purple-300 flex items-center gap-1.5">
                    <Edit3 className="w-4 h-4 text-purple-400" />
                    {t.customPromptLabel}
                  </label>
                  
                  <textarea
                    id="chapter-direction"
                    rows={2}
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder={t.customPromptPlaceholder}
                    className="w-full bg-[#0a0a12] border border-[#27273f] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#7c3aed] transition-all resize-none placeholder:text-gray-600"
                  />

                  {/* Main generate button */}
                  <button
                    onClick={handleGenerateNextChapter}
                    className="w-full bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#8b5cf6] hover:to-[#7c3aed] text-white py-3.5 px-6 rounded-xl font-bold tracking-wider flex items-center justify-center gap-2.5 shadow-lg shadow-purple-950/30 transition-all select-none cursor-pointer active:scale-[0.99]"
                  >
                    <Sparkles className="w-4.5 h-4.5 text-purple-200" />
                    {t.nextChapter} (C{chapters.length + 1})
                  </button>
                </div>
              )}

              {/* Back to reading options if story finished */}
              {chapters.length >= numChapters && (
                <div className="bg-[#10101c] border border-emerald-950/30 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span className="text-sm text-gray-300 font-medium font-serif">
                      {storyLanguage === "FR" ? "Manuscrit complet prêt au partage." : "Complete manuscript ready for publishing."}
                    </span>
                  </div>
                  <button
                    onClick={handleDownloadStory}
                    className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 text-white rounded-xl py-3 px-6 font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
                  >
                    <Download className="w-4 h-4" />
                    {t.saveManuskript}
                  </button>
                </div>
              )}

            </div>

          </div>
        )}

        {/* State 3: Generating Loading Animation screen */}
        {isLoading && (
          <div className="max-w-xl mx-auto w-full bg-[#10101c] border border-[#1f1f35] rounded-3xl p-8 md:p-12 text-center shadow-2xl relative overflow-hidden">
            
            {/* Ambient radiant backdrop glow */}
            <div className="absolute inset-0 bg-radial-gradient from-purple-900/10 via-transparent to-transparent pointer-events-none" />

            <div className="space-y-8 relative z-10">
              
              {/* Creative spinner simulation */}
              <div className="relative w-24 h-24 mx-auto">
                {/* Pulse wave behind icon */}
                <span className="absolute inset-0 rounded-full bg-purple-900/45 animate-ping" />
                <div className="absolute inset-0 rounded-full border-4 border-dashed border-purple-500/20 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="w-10 h-10 text-[#7c3aed] animate-spin" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-serif text-white tracking-wide font-bold">
                  {t.generating}
                </h3>
                <p className="text-sm text-purple-300 font-mono">
                  {t.chapterWord} {chapters.length + 1} {t.of} {numChapters}
                </p>
                <p className="text-gray-400 text-xs max-w-sm mx-auto">
                  {t.generatingSubtitle}
                </p>
              </div>

              {/* Progress visual list of generated chapters */}
              {chapters.length > 0 && (
                <div className="bg-[#0a0a14] border border-[#1d1d2e] rounded-xl p-4 text-left max-w-xs mx-auto">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 font-bold block mb-2">
                    {t.toc} ({chapters.length})
                  </span>
                  <div className="space-y-1.5">
                    {chapters.map((ch, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-gray-400">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="truncate flex-1">{idx + 1}. {ch.title}</span>
                      </div>
                    ))}
                    <div className="flex items-center gap-2 text-xs text-white font-semibold">
                      <Loader2 className="w-3.5 h-3.5 text-[#7c3aed] animate-spin shrink-0" />
                      <span className="truncate italic flex-1">{t.writingProcess}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Static visual cue indicating system is active */}
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/40 border border-purple-800/20 text-xs text-purple-300 font-mono">
                  <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                  Model: gemini-3.5-flash
                </span>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Footer information */}
      <footer className="border-t border-[#131320] bg-[#08080d] py-6 text-center text-xs text-gray-600 font-serif">
        <p>© {new Date().getFullYear()} NarrAI. Propulsé par Google Gemini. Tous droits de création réservés.</p>
      </footer>
    </div>
  );
}
