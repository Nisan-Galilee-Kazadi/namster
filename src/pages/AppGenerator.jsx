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
  Underline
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

  const modelImgRef = useRef(null);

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

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoomLevel(prev => Math.min(Math.max(prev + delta, 0.5), 3));
  };

  const handleUpload = async () => {
    if (!modelFile || !listFile) {
      setStatus('Veuillez sélectionner un modèle et une liste.');
      return;
    }

    setIsLoading(true);
    setStatus('Upload en cours...');

    const formData = new FormData();
    formData.append('model', modelFile);
    formData.append('list', listFile);

    // Ajouter les paramètres de style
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
      setStatus(`Session créée. ${namesTotal} entrées détectées.`);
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
    if (!coordsName) return setStatus("Définissez la position du nom.");

    setIsLoading(true);
    setStatus('Génération du test...');

    try {
      const response = await axios.post(`${API_BASE}/api/test`, {
        sessionId,
      });
      setTestPreviewSrc(response.data.preview);
      setStatus('Test généré avec succès.');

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
    if (!coordsName) return setStatus("Définissez la position du nom.");

    setIsLoading(true);
    setStatus('Génération en cours...');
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
      setStatus('Génération terminée !');
      setProgress(100);

      // Enregistrer l'historique
      if (user && token) {
        try {
          await axios.post(`${API_BASE}/api/user/history`, {
            action: "generation",
            details: `Génération de ${namesTotal} invitations.`
          }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (err) {
          console.error("Erreur historique:", err);
        }
      }
    } catch (error) {
      console.error(error);
      setStatus("Erreur lors de la génération.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--dashboard-bg)] transition-colors duration-500 p-4 md:p-8 pb-24 md:pb-8">
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        title="Continuer l'aventure ?"
      />

      <div className="max-w-7xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-linear-to-r from-primary to-accent rounded-xl blur opacity-25"></div>
              <img src="/images/logo.png" alt="Namster" className="relative w-16 h-16 rounded-xl shadow-2xl glass-card p-1" />
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-black bg-clip-text text-transparent bg-linear-to-r from-primary to-accent">Namster</h1>
              <p className="text-gray-500 dark:text-gray-400 font-medium tracking-tight">L'excellence de l'invitation personnalisée</p>
            </div>
          </motion.div>
          <nav className="flex items-center gap-4">
            <a href="/" className="px-6 py-2 glass-card hover:bg-white/80 transition-all font-semibold text-primary flex items-center gap-2">
              <ChevronRight className="w-4 h-4 rotate-180" /> Accueil
            </a>
            {user ? (
              <a href="/dashboard" className="px-6 py-2 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 font-bold flex items-center gap-2">
                <UserIcon className="w-4 h-4" /> {user.firstName}
              </a>
            ) : (
              <a href="/login" className="px-6 py-2 bg-gray-900 text-white rounded-xl font-bold flex items-center gap-2">
                Connexion
              </a>
            )}
          </nav>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-linear-to-br from-primary to-accent p-6 rounded-3xl text-white shadow-xl mb-6 relative overflow-hidden group">
              <Star className="absolute -right-2 -top-2 w-16 h-16 opacity-20 group-hover:rotate-12 transition-transform fill-white" />
              <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-1 opacity-80">Premium Edition</p>
              <h3 className="text-lg font-black leading-tight">Générez vos invitations avec élégance et précision.</h3>
            </div>

            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-6">
                <Upload className="w-5 h-5 text-primary" /> Configuration
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">1. Votre Modèle (Image)</label>
                  <p className="text-[10px] text-gray-400 mb-2 font-medium">L'image de base de votre invitation.</p>
                  <div className="relative group">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setModelFile(file);
                          setFileFormat(detectFileFormat(file));
                        }
                      }}
                      className="hidden"
                      id="model-upload"
                    />
                    <label htmlFor="model-upload" className="flex items-center justify-center gap-3 p-4 border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 dark:hover:bg-primary/10 transition-all group-hover:scale-[1.01]">
                      {modelFile ? <ImageIcon className="text-primary" /> : <Upload className="text-gray-400 dark:text-gray-500" />}
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-300 truncate max-w-[200px]">
                        {modelFile ? modelFile.name : "Choisir un modèle"}
                      </span>
                      {modelFile && (
                        <span className="flex items-center gap-1 px-2 py-1 bg-green-50 text-green-600 rounded-lg text-[10px] font-black">
                          <FileImage className="w-3 h-3" />
                          {detectFileFormat(modelFile)}
                        </span>
                      )}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">2. Votre Liste (Fichier)</label>
                  <p className="text-[10px] text-gray-400 mb-2 font-medium">Excel, CSV, Word ou PDF contenant les noms.</p>
                  <div className="relative group">
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls,.docx,.pdf,.txt"
                      onChange={(e) => setListFile(e.target.files[0])}
                      className="hidden"
                      id="list-upload"
                    />
                    <label htmlFor="list-upload" className="flex items-center justify-center gap-3 p-4 border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 dark:hover:bg-primary/10 transition-all group-hover:scale-[1.01]">
                      {listFile ? <FileText className="text-primary" /> : <Upload className="text-gray-400 dark:text-gray-500" />}
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-300 truncate max-w-[200px]">
                        {listFile ? listFile.name : "Importer (.csv, .xlsx, ...)"}
                      </span>
                    </label>
                  </div>
                </div>

                <button
                  onClick={handleUpload}
                  disabled={isLoading}
                  className={`w-full btn-primary py-4 rounded-xl font-bold flex items-center justify-center gap-2 ${isLoading ? 'btn-loading' : ''}`}
                >
                  <span className="btn-text">Initialiser le Projet</span>
                </button>

                <AnimatePresence>
                  {status && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/10 overflow-hidden"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-primary">
                        {isLoading ? <div className="w-2 h-2 bg-primary rounded-full animate-pulse" /> : <CheckCircle2 className="w-3 h-3" />}
                        {status}
                      </div>
                      {progress > 0 && (
                        <div className="mt-2">
                          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              className="h-full bg-primary"
                            />
                          </div>
                          <p className="text-[10px] text-right mt-1 text-gray-500 font-bold">{progress}%</p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-6">
                <Settings className="w-5 h-5 text-primary" /> Style & Options
              </h2>

              <div className="space-y-4">
                <div className="flex flex-col gap-3 p-3 bg-white/50 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-primary" />
                      <span className="text-sm font-bold text-gray-700">Mode Dual (Nom + Table)</span>
                    </div>
                    <button
                      onClick={() => {
                        const next = !useTable;
                        setUseTable(next);
                        if (next) setSelectionMode('name');
                      }}
                      className={`w-11 h-6 rounded-full transition-all relative ${useTable ? 'bg-primary' : 'bg-gray-200'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${useTable ? 'left-6' : 'left-1'}`} />
                    </button>
                  </div>

                  {useTable && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="grid grid-cols-2 gap-2 mt-1"
                    >
                      <button
                        onClick={() => setSelectionMode('name')}
                        className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all ${selectionMode === 'name' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 text-gray-400 opacity-60'}`}
                      >
                        <span className="text-[9px] font-black uppercase">Étape 1</span>
                        <span className="text-xs font-bold">Pos. Nom</span>
                      </button>
                      <button
                        onClick={() => setSelectionMode('table')}
                        className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all ${selectionMode === 'table' ? 'border-accent bg-accent/5 text-accent' : 'border-gray-100 text-gray-400 opacity-60'}`}
                      >
                        <span className="text-[9px] font-black uppercase">Étape 2</span>
                        <span className="text-xs font-bold">Pos. Table</span>
                      </button>
                    </motion.div>
                  )}
                </div>

                <div className="flex flex-col gap-5">
                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-300 uppercase mb-1 block">Police</label>
                    <select
                      className="w-full glass-input bg-white dark:bg-slate-800 px-3 py-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none text-gray-900 dark:text-white border border-gray-100 dark:border-white/10"
                      value={settings.fontFamily}
                      onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value })}
                    >
                      <optgroup label="Style">
                        <option value="Alex Brush" style={{ fontFamily: 'Alex Brush' }}>Alex Brush</option>
                        <option value="Great Vibes" style={{ fontFamily: 'Great Vibes' }}>Great Vibes</option>
                        <option value="Dancing Script" style={{ fontFamily: 'Dancing Script' }}>Dancing Script</option>
                        <option value="Playfair Display" style={{ fontFamily: 'Playfair Display' }}>Playfair Display</option>
                        <option value="Cinzel" style={{ fontFamily: 'Cinzel' }}>Cinzel</option>
                        <option value="Outfit" style={{ fontFamily: 'Outfit' }}>Outfit</option>
                        <option value="Montserrat" style={{ fontFamily: 'Montserrat' }}>Montserrat</option>
                        <option value="Lato" style={{ fontFamily: 'Lato' }}>Lato</option>
                        <option value="Lora" style={{ fontFamily: 'Lora' }}>Lora</option>
                        <option value="Cormorant Garamond" style={{ fontFamily: 'Cormorant Garamond' }}>Cormorant Garamond</option>
                        <option value="Rochester" style={{ fontFamily: 'Rochester' }}>Rochester</option>
                        <option value="Sacramento" style={{ fontFamily: 'Sacramento' }}>Sacramento</option>
                        <option value="Pinyon Script" style={{ fontFamily: 'Pinyon Script' }}>Pinyon Script</option>
                        <option value="Bodoni Moda" style={{ fontFamily: 'Bodoni Moda' }}>Bodoni Moda</option>
                        <option value="Arial" style={{ fontFamily: 'Arial' }}>Arial</option>
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-300 uppercase mb-1 block">Taille (px)</label>
                    <input
                      type="number"
                      className="w-full glass-input bg-white dark:bg-white/5 px-4 py-3 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none text-gray-900 dark:text-white"
                      value={settings.fontSize}
                      onChange={(e) => setSettings({ ...settings, fontSize: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-300 uppercase mb-1 block">Épaisseur</label>
                    <select
                      className="w-full glass-input bg-white dark:bg-white/5 px-3 py-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none text-gray-900 dark:text-white border border-gray-100 dark:border-white/10"
                      value={settings.fontWeight}
                      onChange={(e) => setSettings({ ...settings, fontWeight: e.target.value })}
                    >
                      <option value="normal">Normal</option>
                      <option value="bold">Gras (Bold)</option>
                      <option value="100">Très Fin (100)</option>
                      <option value="300">Fin (300)</option>
                      <option value="500">Médium (500)</option>
                      <option value="700">Semi-Gras (700)</option>
                      <option value="900">Ultra-Gras (900)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase mb-2 block">Style de Texte</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSettings({ ...settings, fontWeight: settings.fontWeight === 'bold' ? 'normal' : 'bold' })}
                        className={`flex-1 p-3 rounded-xl border-2 transition-all font-bold ${settings.fontWeight === 'bold' ? 'bg-primary text-white border-primary' : 'bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                        title="Gras"
                      >
                        <Bold className="w-4 h-4 mx-auto" />
                      </button>
                      <button
                        onClick={() => setSettings({ ...settings, fontStyle: settings.fontStyle === 'italic' ? 'normal' : 'italic' })}
                        className={`flex-1 p-3 rounded-xl border-2 transition-all italic ${settings.fontStyle === 'italic' ? 'bg-primary text-white border-primary' : 'bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                        title="Italique"
                      >
                        <Italic className="w-4 h-4 mx-auto" />
                      </button>
                      <button
                        onClick={() => setSettings({ ...settings, textDecoration: settings.textDecoration === 'underline' ? 'none' : 'underline' })}
                        className={`flex-1 p-3 rounded-xl border-2 transition-all underline ${settings.textDecoration === 'underline' ? 'bg-primary text-white border-primary' : 'bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                        title="Souligné"
                      >
                        <Underline className="w-4 h-4 mx-auto" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 dark:text-gray-300 uppercase mb-1 block">Couleur</label>
                    <div className="flex gap-3">
                      <div className="relative w-12 h-12 shrink-0">
                        <input
                          type="color"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          value={settings.color}
                          onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                        />
                        <div
                          className="w-full h-full rounded-xl border-2 border-white shadow-sm"
                          style={{ backgroundColor: settings.color }}
                        />
                      </div>
                      <input
                        type="text"
                        className="flex-1 glass-input px-4 py-3 rounded-xl text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 outline-none uppercase"
                        value={settings.color}
                        onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleTest}
                  disabled={isLoading || !sessionId || !coordsName}
                  className="w-full py-3 bg-white border-2 border-primary text-primary hover:bg-primary/5 transition-all rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Play className="w-4 h-4" /> Tester le Rendu
                </button>
                <p className="text-[10px] text-center text-gray-400 font-medium">NB: Le résultat du test apparaîtra dans une carte plus bas.</p>
                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !sessionId || !coordsName}
                  className="w-full btn-primary py-4 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Download className="w-5 h-5" /> Générer Tout le Dossier
                </button>
              </div>
            </motion.section>
          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-8 space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="glass-card overflow-hidden"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white/40">
                <div className="flex items-center gap-4">
                  <h2 className="text-gray-800 font-bold flex items-center gap-2">
                    <Layout className="w-5 h-5 text-primary" /> Visualiseur de Position
                  </h2>
                  {fileFormat && (
                    <span className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black">
                      <FileImage className="w-3 h-3" />
                      {fileFormat}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <ThemeToggle />
                  <div className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest border border-gray-100 dark:border-white/10 rounded-md px-2 py-1">v2.0</div>
                  {modelPreviewSrc && (
                    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                      <button
                        onClick={handleZoomOut}
                        className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                        title="Zoom arrière"
                      >
                        <ZoomOut className="w-4 h-4 text-gray-600" />
                      </button>
                      <span className="text-xs font-bold text-gray-600 px-2">
                        {Math.round(zoomLevel * 100)}%
                      </span>
                      <button
                        onClick={handleZoomIn}
                        className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                        title="Zoom avant"
                      >
                        <ZoomIn className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={handleResetZoom}
                        className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                        title="Réinitialiser zoom"
                      >
                        <Search className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  )}
                  <div className="text-xs font-bold text-gray-500 flex items-center gap-3">
                    {coordsName && <span className="flex items-center gap-1 text-primary"><Type className="w-3 h-3" /> {coordsName.x}, {coordsName.y}</span>}
                    {useTable && coordsTable && <span className="flex items-center gap-1 text-accent"><Hash className="w-3 h-3" /> {coordsTable.x}, {coordsTable.y}</span>}
                  </div>
                </div>
              </div>

              <div className="relative group min-h-[500px] flex items-center justify-center bg-gray-50/50">
                {!modelPreviewSrc ? (
                  <div className="text-center p-12">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <ImageIcon className="w-10 h-10 text-gray-300" />
                    </div>
                    <p className="text-gray-400 font-medium italic flex items-center justify-center gap-2">
                      Commencez par uploader un modèle à gauche <ArrowLeft className="w-4 h-4 animate-pulse" />
                    </p>
                  </div>
                ) : (
                  <div
                    className="relative cursor-crosshair overflow-hidden w-full h-full flex items-center justify-center"
                    onWheel={handleWheel}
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

            <AnimatePresence>
              {testPreviewSrc && (
                <motion.div
                  id="result-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-card p-8 border-2 border-green-500/20 shadow-2xl shadow-green-500/5"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                        <CheckCircle2 className="w-7 h-7 text-green-500" /> Aperçu du Rendu Final
                      </h2>
                      <p className="text-gray-500 dark:text-gray-400 font-medium ml-10">Vérifiez le positionnement avant de générer tout le dossier.</p>
                    </div>
                    {downloadUrl && (
                      <a href={downloadUrl} className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
                        <Download className="w-5 h-5" /> Télécharger mon ZIP
                      </a>
                    )}
                  </div>
                  <div className="bg-gray-100 dark:bg-white/5 rounded-2xl overflow-hidden shadow-inner border border-gray-200 dark:border-white/10 p-4">
                    <img src={testPreviewSrc} alt="Test Result" className="max-w-full mx-auto rounded-lg shadow-sm" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <footer className="mt-16 text-center text-sm font-medium text-gray-400">
        <p>© {new Date().getFullYear()} <span className="text-primary font-bold">Namster</span> Premium.</p>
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
