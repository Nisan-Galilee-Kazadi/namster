import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Settings,
  Play,
  Download,
  MousePointer2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Image as ImageIcon,
  Layout,
  Type,
  Hash,
  ChevronRight,
  User as UserIcon,
  Star,
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  Search,
  FileImage,
  Bold,
  Italic,
  Underline,
  HelpCircle,
  X,
  FileSpreadsheet,
  MousePointer,
  DownloadCloud,
  Check,
  Grid,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import AuthModal from '../components/AuthModal';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

function AppGenerator() {
  const { user, token } = useAuth();
  const location = useLocation();
  const [modelFile, setModelFile] = useState(null);
  const [listFile, setListFile] = useState(null);

  const [sessionId, setSessionId] = useState(null);
  const [coordsName, setCoordsName] = useState(null);
  const [coordsTable, setCoordsTable] = useState(null);
  const [selectionMode, setSelectionMode] = useState('name');
  const [useTable, setUseTable] = useState(false);

  const [settings, setSettings] = useState({
    fontFamily: 'Arial',
    fontSize: 48,
    fontWeight: 'normal',
    fontStyle: 'normal',
    textDecoration: 'none',
    color: '#000000',
  });

  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [namesTotal, setNamesTotal] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [modelPreviewSrc, setModelPreviewSrc] = useState(null);
  const [testPreviewSrc, setTestPreviewSrc] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Zoom states
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // File format detection
  const [fileFormat, setFileFormat] = useState(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Tutorial states
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  // 0: Welcome/Upload, 1: Position/Test, 2: Review/Generate, 3: Success
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [statusPulse, setStatusPulse] = useState(false);

  useEffect(() => {
    const hidden = localStorage.getItem('namster_hide_tutorial') === 'true';
    if (!hidden) {
      setShowTutorial(true);
    }
    setDontShowAgain(hidden);
  }, []);

  const saveTutorialPreference = (val) => {
    localStorage.setItem('namster_hide_tutorial', val);
    setDontShowAgain(val);
  };

  const handleNextStep = () => setTutorialStep(prev => prev + 1);
  const handleCloseTutorial = () => setShowTutorial(false);

  const modelImgRef = useRef(null);
  const containerRef = useRef(null);
  const statusRef = useRef(null);

  useEffect(() => {
    if (!status) return;

    setStatusPulse(true);
    const pulseTimer = setTimeout(() => setStatusPulse(false), 1500);

    const shouldFocusStatus =
      status.includes('Session') ||
      status.includes('Test') ||
      status.includes('Erreur') ||
      status.toLowerCase().includes('termin');

    if (shouldFocusStatus && statusRef.current) {
      statusRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return () => clearTimeout(pulseTimer);
  }, [status]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleNativeWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoomLevel(prev => Math.min(Math.max(prev + delta, 0.5), 3));
    };

    container.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleNativeWheel);
  }, [modelPreviewSrc]);

  useEffect(() => {
    if (modelFile) {
      const reader = new FileReader();
      reader.onload = (e) => setModelPreviewSrc(e.target.result);
      reader.readAsDataURL(modelFile);
    } else {
      setModelPreviewSrc(null);
    }
  }, [modelFile]);

  useEffect(() => {
    if (location.state?.preloadedModel) {
      setModelFile(location.state.preloadedModel);
    }
    if (location.state?.defaultSettings) {
      setSettings(prev => ({
        ...prev,
        ...location.state.defaultSettings
      }));
    }
  }, [location.state]);

  // File format detection function
  const detectFileFormat = (file) => {
    const extension = file.name.split('.').pop().toLowerCase();
    const formatMap = {
      'jpg': 'JPEG',
      'jpeg': 'JPEG',
      'png': 'PNG',
      'gif': 'GIF',
      'bmp': 'BMP',
      'webp': 'WebP',
      'svg': 'SVG',
      'tiff': 'TIFF',
      'tif': 'TIFF'
    };
    return formatMap[extension] || 'Inconnu';
  };

  // Zoom functions
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };


  const handleUpload = async () => {
    if (!modelFile || !listFile) {
      setStatus('Veuillez sÃ©lectionner un modÃ¨le et une liste.');
      return;
    }

    setIsLoading(true);
    setStatus('Upload en cours...');

    const formData = new FormData();
    formData.append('model', modelFile);
    formData.append('list', listFile);

    // Ajouter les paramÃ¨tres de style
    formData.append('settings', JSON.stringify(settings));
    formData.append('coordsName', JSON.stringify(coordsName));
    formData.append('coordsTable', JSON.stringify(coordsTable));
    formData.append('useTable', useTable);

    try {
      const response = await axios.post(`${API_BASE}/api/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const { sessionId, namesTotal } = response.data;
      setSessionId(sessionId);
      setNamesTotal(namesTotal);
      setStatus(`Session crÃ©Ã©e. ${namesTotal} entrÃ©es dÃ©tectÃ©es.`);

      // Advance tutorial if on step 0 and show it
      if (showTutorial && tutorialStep === 0) {
        setTutorialStep(1);
        setShowTutorial(true);
      }
    } catch (error) {
      console.error(error);
      setStatus("Erreur lors de l'upload.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageClick = (e) => {
    if (!modelImgRef.current) return;
    const img = modelImgRef.current;
    const rect = img.getBoundingClientRect();

    // Prendre en compte le zoom et le pan
    const x = (e.clientX - rect.left) / zoomLevel;
    const y = (e.clientY - rect.top) / zoomLevel;

    const naturalX = Math.round(x * (img.naturalWidth / rect.width));
    const naturalY = Math.round(y * (img.naturalHeight / rect.height));

    if (selectionMode === 'name') {
      setCoordsName({ x: naturalX, y: naturalY });
      if (useTable) setSelectionMode('table');
    } else {
      setCoordsTable({ x: naturalX, y: naturalY });
      setSelectionMode('name');
    }
  };

  const handleTest = async () => {
    if (!sessionId) return setStatus('Session manquante.');
    if (!coordsName) return setStatus("DÃ©finissez la position du nom.");

    setIsLoading(true);
    setStatus('GÃ©nÃ©ration du test...');

    try {
      const response = await axios.post(`${API_BASE}/api/test`, {
        sessionId,
      });
      setTestPreviewSrc(response.data.preview);
      setStatus('Test gÃ©nÃ©rÃ© avec succÃ¨s.');

      // Advance tutorial if on step 1 and show it
      if (showTutorial && tutorialStep === 1) {
        setTutorialStep(2);
        setShowTutorial(true);
      }

      // Scroll to result card
      setTimeout(() => {
        const card = document.getElementById('result-card');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } catch (error) {
      console.error(error);
      setStatus("Erreur lors du test.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!sessionId) return setStatus('Session manquante.');
    if (!coordsName) return setStatus("DÃ©finissez la position du nom.");

    setIsLoading(true);
    setStatus('GÃ©nÃ©ration en cours...');
    setProgress(0);

    try {
      const response = await axios.post(`${API_BASE}/api/generate`, {
        sessionId,
        offset: 0,
        limit: namesTotal,
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        },
      });

      setDownloadUrl(response.data.downloadUrl);
      setStatus('GÃ©nÃ©ration terminÃ©e !');
      setProgress(100);

      // Advance tutorial if on step 2 and show it
      if (showTutorial && tutorialStep === 2) {
        setTutorialStep(3);
        setShowTutorial(true);
      }

      // Enregistrer l'historique
      if (user && token) {
        try {
          await axios.post(`${API_BASE}/api/user/history`, {
            action: "generation",
            details: `GÃ©nÃ©ration de ${namesTotal} invitations.`
          }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (err) {
          console.error("Erreur historique:", err);
        }
      }
    } catch (error) {
      console.error(error);
      setStatus("Erreur lors de la gÃ©nÃ©ration.");
    } finally {
      setIsLoading(false);
    }
  };

  const TutorialModal = () => (
    <AnimatePresence>
      {showTutorial && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseTutorial}
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl overflow-hidden max-w-lg w-full p-8 border border-gray-100 dark:border-white/10"
          >
            <button onClick={handleCloseTutorial} className="absolute top-6 right-6 p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>

            <div className="space-y-6">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>

              {tutorialStep === 0 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white">Bienvenue dans l'App !</h2>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">Commencez par uploader votre <b>modÃ¨le d'invitation</b> (ou badge) et votre <b>liste de noms</b>.</p>
                </div>
              )}

              {tutorialStep === 1 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-green-500" /> Ã‰tape 1 RÃ©ussie !
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 font-medium leading-relaxed">Le projet est initialisÃ© ! Maintenant, utilisez le <b>Visualiseur</b> Ã  gauche pour dÃ©finir la position du texte, puis ajustez le style dans le <b>Panneau de Droite</b>.</p>
                  <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl">
                    <p className="text-xs text-primary font-bold leading-relaxed">
                      ðŸ’¡ Astuce : Si vous avez besoin de deux positions (ex: Nom + Table), activez le <b>Pointeur T</b> en haut.
                    </p>
                  </div>
                </div>
              )}

              {tutorialStep === 2 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white">Parfait !</h2>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">Regardez le rendu. Si c'est bon, cliquez sur <b>GÃ©nÃ©rer le ZIP</b> pour finaliser votre produit.</p>
                </div>
              )}

              {tutorialStep === 3 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white">Excellent !</h2>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">Vous avez rÃ©alisÃ© votre premier projet by Namster !</p>

                  <div className="pt-4 border-t border-gray-100 dark:border-white/10">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={dontShowAgain}
                          onChange={(e) => saveTutorialPreference(e.target.checked)}
                          className="sr-only"
                        />
                        <div className={`w-6 h-6 rounded-lg border-2 transition-all ${dontShowAgain ? 'bg-primary border-primary' : 'border-gray-200 dark:border-white/20'}`}>
                          {dontShowAgain && <Check className="w-4 h-4 text-white mx-auto mt-0.5" />}
                        </div>
                      </div>
                      <span className="text-sm font-bold text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-white transition-colors">
                        Ne plus afficher ce guide
                      </span>
                    </label>
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  if (tutorialStep < 3) {
                    handleNextStep();
                    return;
                  }
                  handleCloseTutorial();
                }}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
              >
                {tutorialStep === 3 ? "Terminer" : "Suivant"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="min-h-screen dashboard-bg transition-colors duration-500 pb-12">
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} title="Continuer l'aventure ?" />
      <TutorialModal />

      {/* Ribbon Topbar */}
      <div className="sticky top-0 z-[100] bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-white/10 shadow-sm">
        <div className="max-w-[1600px] mx-auto flex items-center gap-8 px-8 py-2 overflow-x-auto no-scrollbar border-b border-gray-50 dark:border-white/5">
          {/* Logo Section */}
          <div className="flex items-center gap-3 shrink-0 py-2 border-r border-gray-100 dark:border-white/10 pr-8">
            <img src="/images/logo.png" className="w-10 h-10 rounded-xl" alt="Namster" />
            <span className="text-xl font-black bg-clip-text text-transparent bg-linear-to-r from-primary to-accent">Namster</span>
          </div>

          {/* Quick Actions Ribbon */}
          <div className="flex items-center gap-6 py-1">
            <div className="flex flex-col gap-1.5 min-w-[120px]">
              <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">Importation</span>
              <div className="flex items-center gap-2">
                <input type="file" id="top-model" className="hidden" accept="image/*" onChange={(e) => setModelFile(e.target.files[0])} />
                <label htmlFor="top-model" className="p-2.5 bg-gray-50 dark:bg-white/5 rounded-xl text-primary hover:bg-primary hover:text-white transition-all cursor-pointer" title="Uploader ModÃ¨le">
                  <ImageIcon className="w-5 h-5" />
                </label>
                <input type="file" id="top-list" className="hidden" accept=".csv,.xlsx,.doc,.docx,.pdf" onChange={(e) => setListFile(e.target.files[0])} />
                <label htmlFor="top-list" className="p-2.5 bg-gray-50 dark:bg-white/5 rounded-xl text-primary hover:bg-primary hover:text-white transition-all cursor-pointer" title="Uploader Liste (CSV, XLS, DOC, PDF)">
                  <FileSpreadsheet className="w-5 h-5" />
                </label>
                <button
                  onClick={handleUpload}
                  disabled={isLoading || !modelFile || !listFile}
                  className="p-2.5 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale disabled:scale-100 disabled:cursor-not-allowed"
                >
                  <Upload className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="w-px h-12 bg-gray-100 dark:border-white/10 shrink-0" />

            <div className="flex flex-col gap-1.5 min-w-[200px]">
              <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">Selecteurs & Mode</span>
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-white/5 p-1 rounded-xl border border-gray-100 dark:border-white/10">
                <button
                  onClick={() => setSelectionMode('name')}
                  disabled={!modelPreviewSrc}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-black transition-all disabled:opacity-20 disabled:cursor-not-allowed ${selectionMode === 'name' ? 'bg-primary text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                  title="Position du Nom"
                >
                  <Type className="w-4 h-4" /> Pointeur N
                </button>
                <button
                  onClick={() => setUseTable(!useTable)}
                  disabled={!modelPreviewSrc}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-black transition-all disabled:opacity-20 disabled:cursor-not-allowed ${useTable ? 'bg-accent text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                  title="Activer Mode Table"
                >
                  <Hash className="w-4 h-4" /> Pointeur T
                </button>
                <button
                  onClick={() => selectionMode === 'table' ? setSelectionMode('name') : setSelectionMode('table')}
                  disabled={!useTable}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-black transition-all disabled:opacity-30 ${selectionMode === 'table' ? 'bg-accent/20 text-accent' : 'text-gray-400'}`}
                >
                  <MousePointer className="w-4 h-4" /> Selecteur
                </button>
              </div>
            </div>

            <div className="w-px h-12 bg-gray-100 dark:border-white/10 shrink-0" />

            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">Production</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleTest}
                  disabled={isLoading || !sessionId || !coordsName}
                  className="px-5 py-2.5 bg-white dark:bg-white/5 border-2 border-primary text-primary dark:text-white rounded-xl text-xs font-black hover:bg-primary hover:text-white transition-all flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Play className="w-4 h-4" /> TEST RENDU
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !sessionId || !coordsName || !testPreviewSrc}
                  className="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-black shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-30 disabled:grayscale disabled:scale-100 disabled:cursor-not-allowed"
                >
                  <DownloadCloud className="w-4 h-4" /> GÃ‰NÃ‰RER LE ZIP
                </button>
              </div>
            </div>

            <div className="w-px h-12 bg-gray-100 dark:border-white/10 shrink-0" />

            <div className="flex items-center gap-4 py-2 border-l border-gray-100 dark:border-white/10 pl-6">
              <button
                onClick={() => setShowTutorial(true)}
                className="p-3 text-gray-400 hover:text-primary transition-colors flex flex-col items-center gap-1 group"
                title="Aide & Tutoriel"
              >
                <HelpCircle className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                <span className="text-[8px] font-black uppercase">Guide</span>
              </button>
              <div className="w-px h-8 bg-gray-100 dark:border-white/10" />
              <ThemeToggle />
            </div>
          </div>

          {/* Dynamic Status Bar (Restored Functionality) - Separated Row */}
          <div
            ref={statusRef}
            className={`max-w-[1600px] mx-auto px-8 py-1.5 flex items-center justify-between bg-gray-50/50 dark:bg-slate-950/20 transition-all ${statusPulse ? 'ring-2 ring-primary/40 shadow-lg shadow-primary/20 rounded-xl' : ''}`}
          >
            <div className="flex items-center gap-3">
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest">{status || 'Chargement...'}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${status.includes('Erreur') ? 'bg-red-500' : status.includes('succÃ¨s') || status.includes('terminÃ©e') ? 'bg-green-500' : 'bg-gray-300'}`} />
                  <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{status || 'PrÃªt pour un nouveau projet'}</span>
                </div>
              )}
            </div>

            {progress > 0 && progress < 100 && (
              <div className="flex items-center gap-4 min-w-[300px]">
                <div className="flex-1 h-1.5 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.5)]"
                  />
                </div>
                <span className="text-[10px] font-black text-primary">{progress}%</span>
              </div>
            )}

          </div>
        </div>

        <div className="max-w-[1600px] mx-auto px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,65%)_minmax(0,35%)] gap-8 items-start">
            {/* Main Preview Area */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="glass-card overflow-hidden"
              >
                <div className="p-4 border-b border-gray-100 dark:border-white/10 flex items-center justify-between bg-white/40 dark:bg-white/5">
                  <div className="flex items-center gap-4">
                    <h2 className="text-gray-800 font-bold flex items-center gap-2">
                      <Layout className="w-5 h-5 text-primary" /> Visualiseur de Position
                    </h2>
                    {fileFormat && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] font-black">
                        <FileImage className="w-3 h-3" />
                        {fileFormat}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-[10px] font-black text-white bg-primary px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-primary/20">v2.0 Premium</div>
                    {modelPreviewSrc && (
                      <div className="flex items-center gap-1 bg-gray-100 dark:bg-white/10 rounded-lg p-1">
                        <button
                          onClick={handleZoomOut}
                          className="p-1.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded transition-colors"
                          title="Zoom arriÃ¨re"
                        >
                          <ZoomOut className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </button>
                        <span className="text-xs font-bold text-gray-600 dark:text-gray-300 px-2">
                          {Math.round(zoomLevel * 100)}%
                        </span>
                        <button
                          onClick={handleZoomIn}
                          className="p-1.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded transition-colors"
                          title="Zoom avant"
                        >
                          <ZoomIn className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </button>
                        <button
                          onClick={handleResetZoom}
                          className="p-1.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded transition-colors"
                          title="RÃ©initialiser zoom"
                        >
                          <Search className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </button>
                      </div>
                    )}
                    <div className="text-xs font-bold text-gray-500 flex items-center gap-3">
                      {coordsName && <span className="flex items-center gap-1 text-primary"><Type className="w-3 h-3" /> {coordsName.x}, {coordsName.y}</span>}
                      {useTable && coordsTable && <span className="flex items-center gap-1 text-accent"><Hash className="w-3 h-3" /> {coordsTable.x}, {coordsTable.y}</span>}
                    </div>
                  </div>
                </div>

                <div className="relative group min-h-[750px] flex items-center justify-center bg-gray-100/30 dark:bg-slate-950/40 m-4 rounded-[40px] border-2 border-dashed border-gray-100 dark:border-white/5 shadow-inner overflow-hidden">
                  {!modelPreviewSrc ? (
                    <div className="text-center p-12">
                      <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ImageIcon className="w-10 h-10 text-gray-300 dark:text-gray-700" />
                      </div>
                      <p className="text-gray-400 dark:text-gray-500 font-medium italic flex items-center justify-center gap-2">
                        Commencez par uploader un modÃ¨le Ã  gauche <ArrowLeft className="w-4 h-4 animate-pulse" />
                      </p>
                    </div>
                  ) : (
                    <div
                      ref={containerRef}
                      className="relative cursor-crosshair overflow-hidden w-full h-full flex items-center justify-center"
                    >
                      <div
                        style={{
                          transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                          transformOrigin: 'center',
                          transition: isDragging ? 'none' : 'transform 0.2s ease-out'
                        }}
                      >
                        <img
                          src={modelPreviewSrc}
                          ref={modelImgRef}
                          onClick={handleImageClick}
                          className="max-w-full max-h-[75vh] shadow-2xl rounded-sm select-none"
                          alt="Work in progress"
                          draggable={false}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Controls & Result Area */}
            <div className="space-y-6">
              <motion.section
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-6"
              >
                <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-6">
                  <Settings className="w-5 h-5 text-primary" /> Typographie
                </h2>

                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-300 uppercase mb-2 block">Police</label>
                    <select
                      className="w-full glass-input bg-white dark:bg-white/5 px-3 py-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none text-gray-900 dark:text-white border border-gray-100 dark:border-white/10"
                      value={settings.fontFamily}
                      onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value })}
                    >
                      <optgroup label="Style">
                        <option value="Alex Brush">Alex Brush</option>
                        <option value="Great Vibes">Great Vibes</option>
                        <option value="Dancing Script">Dancing Script</option>
                        <option value="Playfair Display">Playfair Display</option>
                        <option value="Outfit">Outfit</option>
                        <option value="Montserrat">Montserrat</option>
                        <option value="Arial">Arial</option>
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-gray-400 dark:text-gray-300 uppercase">Taille</label>
                      <span className="text-xs font-black text-primary">{settings.fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="200"
                      step="1"
                      className="w-full accent-primary"
                      value={settings.fontSize}
                      onChange={(e) => setSettings({ ...settings, fontSize: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-300 uppercase mb-2 block">Style</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSettings({ ...settings, fontWeight: settings.fontWeight === 'bold' ? 'normal' : 'bold' })}
                        className={`flex-1 p-3 rounded-xl border transition-all ${settings.fontWeight === 'bold' ? 'bg-primary text-white border-primary shadow-lg' : 'bg-white/50 dark:bg-white/5 text-gray-600 dark:text-gray-400 border-gray-100 dark:border-white/10'}`}
                      >
                        <Bold className="w-4 h-4 mx-auto" />
                      </button>
                      <button
                        onClick={() => setSettings({ ...settings, fontStyle: settings.fontStyle === 'italic' ? 'normal' : 'italic' })}
                        className={`flex-1 p-3 rounded-xl border transition-all ${settings.fontStyle === 'italic' ? 'bg-primary text-white border-primary shadow-lg' : 'bg-white/50 dark:bg-white/5 text-gray-600 dark:text-gray-400 border-gray-100 dark:border-white/10'}`}
                      >
                        <Italic className="w-4 h-4 mx-auto" />
                      </button>
                      <button
                        onClick={() => setSettings({ ...settings, textDecoration: settings.textDecoration === 'underline' ? 'none' : 'underline' })}
                        className={`flex-1 p-3 rounded-xl border transition-all ${settings.textDecoration === 'underline' ? 'bg-primary text-white border-primary shadow-lg' : 'bg-white/50 dark:bg-white/5 text-gray-600 dark:text-gray-400 border-gray-100 dark:border-white/10'}`}
                      >
                        <Underline className="w-4 h-4 mx-auto" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-300 uppercase mb-2 block">Couleur</label>
                    <div className="flex gap-3">
                      <div className="relative w-12 h-12 shrink-0 group">
                        <input
                          type="color"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          value={settings.color}
                          onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                        />
                        <div
                          className="w-full h-full rounded-xl border-2 border-white dark:border-slate-800 shadow-md transition-transform group-hover:scale-105"
                          style={{ backgroundColor: settings.color }}
                        />
                      </div>
                      <input
                        type="text"
                        className="flex-1 glass-input bg-white dark:bg-white/5 px-4 py-3 rounded-xl text-sm font-mono font-bold uppercase text-gray-900 dark:text-white"
                        value={settings.color}
                        onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </motion.section>

              {/* Test Result moved here */}
              <AnimatePresence mode="wait">
                {testPreviewSrc && (
                  <motion.div
                    id="result-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass-card p-6 border-2 border-green-500/20 shadow-2xl"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-black text-gray-900 dark:text-white flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-500" /> Rendu Final
                      </h2>
                      {downloadUrl && (
                        <a href={downloadUrl} className="p-2 bg-primary text-white rounded-lg hover:scale-105 transition-transform">
                          <Download className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    <div className="bg-white dark:bg-slate-950 rounded-2xl overflow-hidden border border-gray-100 dark:border-white/10 p-2 shadow-inner">
                      <img src={testPreviewSrc} alt="Test Result" className="w-full h-auto rounded-lg shadow-sm" />
                    </div>
                    <p className="mt-4 text-[10px] text-gray-400 font-medium text-center italic">
                      Utilisez le rÃ©sultat pour valider vos rÃ©glages.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-16 text-center text-sm font-medium text-gray-400 dark:text-gray-500">
        <p>Â© {new Date().getFullYear()} <span className="text-primary font-bold">Namster</span> Premium.</p>
      </footer>

      {modelPreviewSrc && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-4 z-50 border border-white/10">
          <div className="flex items-center gap-2">
            <MousePointer2 className="w-4 h-4 text-accent" />
            <span className="text-sm font-bold opacity-60">Selection : </span>
          </div>
          <div className="flex bg-white/10 rounded-xl p-1">
            <button
              onClick={() => setSelectionMode('name')}
              className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${selectionMode === 'name' ? 'bg-primary text-white shadow-lg' : 'hover:bg-white/5 opacity-60'}`}
            >
              NOM
            </button>
            {useTable && (
              <button
                onClick={() => setSelectionMode('table')}
                className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${selectionMode === 'table' ? 'bg-accent text-white shadow-lg' : 'hover:bg-white/5 opacity-60'}`}
              >
                TABLE
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AppGenerator;

