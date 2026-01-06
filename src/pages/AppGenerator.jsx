import React, { useState, useEffect, useRef } from 'react';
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
  ChevronRight
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

function AppGenerator() {
  const [modelFile, setModelFile] = useState(null);
  const [listFile, setListFile] = useState(null);

  const [sessionId, setSessionId] = useState(null);
  const [coordsName, setCoordsName] = useState(null);
  const [coordsTable, setCoordsTable] = useState(null);
  const [selectionMode, setSelectionMode] = useState('name'); // 'name' or 'table'
  const [useTable, setUseTable] = useState(false);

  const [settings, setSettings] = useState({
    fontFamily: 'Arial',
    fontSize: 48,
    color: '#000000',
  });

  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [namesTotal, setNamesTotal] = useState(null);

  const [modelPreviewSrc, setModelPreviewSrc] = useState(null);
  const [testPreviewSrc, setTestPreviewSrc] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState(null);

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
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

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
        x: coordsName.x,
        y: coordsName.y,
        tx: useTable ? coordsTable?.x : null,
        ty: useTable ? coordsTable?.y : null,
        useTable,
        ...settings,
      });
      setTestPreviewSrc(response.data.preview);
      setStatus('Test généré avec succès.');
    } catch (error) {
      console.error(error);
      setStatus('Erreur durant le rendu du test.');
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
    setDownloadUrl(null);

    try {
      const batchSize = 50;
      let offset = 0;
      let currentTotal = namesTotal;
      let lastDownloadUrl = null;

      while (true) {
        const response = await axios.post(`${API_BASE}/api/generate`, {
          sessionId,
          x: coordsName.x,
          y: coordsName.y,
          tx: useTable ? coordsTable?.x : null,
          ty: useTable ? coordsTable?.y : null,
          useTable,
          offset,
          limit: batchSize,
          ...settings
        });

        lastDownloadUrl = response.data.downloadUrl;
        currentTotal = response.data.total ?? currentTotal;
        const processed = response.data.processed ?? batchSize;
        offset += processed;

        const pct = Math.min(100, Math.round((offset / currentTotal) * 100));
        setProgress(pct);

        if (currentTotal != null && offset >= currentTotal) break;
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      setStatus('Génération terminée !');
      if (lastDownloadUrl) {
        setDownloadUrl(`${API_BASE}${lastDownloadUrl}`);
        window.location.href = `${API_BASE}${lastDownloadUrl}`;
      }
    } catch (error) {
      console.error(error);
      setStatus('Erreur lors de la génération groupée.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 pb-24 md:pb-8">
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
              <p className="text-gray-500 font-medium">L'excellence de l'invitation personnalisée</p>
            </div>
          </motion.div>
          <nav>
            <a href="/" className="px-6 py-2 glass-card hover:bg-white/80 transition-all font-semibold text-primary flex items-center gap-2">
              <ChevronRight className="w-4 h-4 rotate-180" /> Accueil
            </a>
          </nav>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-4 space-y-6">
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-6">
                <Upload className="w-5 h-5 text-primary" /> Configuration
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Modèle d'invitation</label>
                  <div className="relative group">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setModelFile(e.target.files[0])}
                      className="hidden"
                      id="model-upload"
                    />
                    <label htmlFor="model-upload" className="flex items-center justify-center gap-3 p-4 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group-hover:scale-[1.01]">
                      {modelFile ? <ImageIcon className="text-primary" /> : <Upload className="text-gray-400" />}
                      <span className="text-sm font-semibold text-gray-600 truncate max-w-[200px]">
                        {modelFile ? modelFile.name : "Choisir un modèle"}
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Liste des invités</label>
                  <div className="relative group">
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls,.docx,.pdf,.txt"
                      onChange={(e) => setListFile(e.target.files[0])}
                      className="hidden"
                      id="list-upload"
                    />
                    <label htmlFor="list-upload" className="flex items-center justify-center gap-3 p-4 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group-hover:scale-[1.01]">
                      {listFile ? <FileText className="text-primary" /> : <Upload className="text-gray-400" />}
                      <span className="text-sm font-semibold text-gray-600 truncate max-w-[200px]">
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

                  <p className="text-[10px] text-gray-400 font-medium italic">
                    Format recommandé : <span className="text-primary">Nom = Table</span> (CSV, PDF, DOCX...)
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Police</label>
                    <select
                      className="w-full glass-input px-3 py-2 rounded-lg text-sm font-medium"
                      value={settings.fontFamily}
                      onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value })}
                    >
                      <optgroup label="Calligraphie & Script">
                        <option>Alex Brush</option>
                        <option>Great Vibes</option>
                        <option>Pinyon Script</option>
                        <option>Dancing Script</option>
                        <option>Sacramento</option>
                        <option>Rochester</option>
                      </optgroup>
                      <optgroup label="Sérif Élégant">
                        <option>Playfair Display</option>
                        <option>Cinzel</option>
                        <option>Cormorant Garamond</option>
                        <option>Bodoni Moda</option>
                        <option>Lora</option>
                        <option>Garamond</option>
                      </optgroup>
                      <optgroup label="Moderne & Propre">
                        <option>Outfit</option>
                        <option>Montserrat</option>
                        <option>Lato</option>
                        <option>Arial</option>
                      </optgroup>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Taille (px)</label>
                    <input
                      type="number"
                      className="w-full glass-input px-3 py-2 rounded-lg text-sm font-medium"
                      value={settings.fontSize}
                      onChange={(e) => setSettings({ ...settings, fontSize: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Couleur</label>
                  <div className="flex gap-3">
                    <input
                      type="color"
                      className="w-12 h-10 p-1 rounded-lg glass-input cursor-pointer"
                      value={settings.color}
                      onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                    />
                    <input
                      type="text"
                      className="flex-1 glass-input px-3 py-2 rounded-lg text-sm font-mono"
                      value={settings.color}
                      onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                    />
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
                  <div className="hidden sm:flex gap-2">
                    <span className={`text-[10px] px-2 py-1 rounded-full font-bold transition-all ${selectionMode === 'name' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-gray-100 text-gray-400'}`}>
                      CURSOR: NOM
                    </span>
                    {useTable && (
                      <span className={`text-[10px] px-2 py-1 rounded-full font-bold transition-all ${selectionMode === 'table' ? 'bg-accent text-white shadow-lg shadow-accent/30' : 'bg-gray-100 text-gray-400'}`}>
                        CURSOR: TABLE
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-xs font-bold text-gray-500 flex items-center gap-3">
                  {coordsName && <span className="flex items-center gap-1 text-primary"><Type className="w-3 h-3" /> {coordsName.x}, {coordsName.y}</span>}
                  {useTable && coordsTable && <span className="flex items-center gap-1 text-accent"><Hash className="w-3 h-3" /> {coordsTable.x}, {coordsTable.y}</span>}
                </div>
              </div>

              <div className="relative group min-h-[500px] flex items-center justify-center bg-gray-50/50">
                {!modelPreviewSrc ? (
                  <div className="text-center p-12">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <ImageIcon className="w-10 h-10 text-gray-300" />
                    </div>
                    <p className="text-gray-400 font-medium">Veuillez uploader un modèle pour commencer le positionnement</p>
                  </div>
                ) : (
                  <div className="relative cursor-crosshair overflow-hidden w-full h-full flex items-center justify-center">
                    <img
                      src={modelPreviewSrc}
                      ref={modelImgRef}
                      onClick={handleImageClick}
                      className="max-w-full max-h-[75vh] shadow-2xl rounded-sm select-none"
                      alt="Work in progress"
                    />

                    {/* Position Markers */}
                    {coordsName && (
                      <div
                        className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none"
                        style={{
                          left: `${(coordsName.x / modelImgRef.current?.naturalWidth) * 100}%`,
                          top: `${(coordsName.y / modelImgRef.current?.naturalHeight) * 100}%`
                        }}
                      >
                        <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                        <div className="relative bg-primary text-white p-1 rounded-full shadow-lg border-2 border-white">
                          <Type className="w-3 h-3" />
                        </div>
                      </div>
                    )}

                    {useTable && coordsTable && (
                      <div
                        className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none"
                        style={{
                          left: `${(coordsTable.x / modelImgRef.current?.naturalWidth) * 100}%`,
                          top: `${(coordsTable.y / modelImgRef.current?.naturalHeight) * 100}%`
                        }}
                      >
                        <div className="absolute inset-0 bg-accent/20 rounded-full animate-ping" />
                        <div className="relative bg-accent text-white p-1 rounded-full shadow-lg border-2 border-white">
                          <Hash className="w-3 h-3" />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>

            <AnimatePresence>
              {testPreviewSrc && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-500" /> Aperçu du Rendu Final
                    </h2>
                    {downloadUrl && (
                      <a href={downloadUrl} className="flex items-center gap-2 text-primary font-bold hover:underline">
                        <Download className="w-4 h-4" /> Télécharger le Pack ZIP
                      </a>
                    )}
                  </div>
                  <div className="bg-gray-100 rounded-xl overflow-hidden shadow-inner border border-gray-200">
                    <img src={testPreviewSrc} alt="Test Result" className="max-w-full mx-auto" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <footer className="mt-16 text-center text-sm font-medium text-gray-400">
        <p>© {new Date().getFullYear()} <span className="text-primary">Namster</span> Premium. Développé par Nisan-Galilée Kazadi.</p>
        <p className="mt-1 opacity-50">Génération sécurisée et ultra-rapide</p>
      </footer>

      {/* Select Mode Floating Tooltip */}
      {modelPreviewSrc && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-4 z-50">
          <div className="flex items-center gap-2">
            <MousePointer2 className="w-4 h-4 text-accent" />
            <span className="text-sm font-bold">Mode: </span>
          </div>
          <div className="flex bg-white/10 rounded-lg p-1">
            <button
              onClick={() => setSelectionMode('name')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${selectionMode === 'name' ? 'bg-primary text-white' : 'hover:bg-white/5'}`}
            >
              Position Nom
            </button>
            {useTable && (
              <button
                onClick={() => setSelectionMode('table')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${selectionMode === 'table' ? 'bg-accent text-white' : 'hover:bg-white/5'}`}
              >
                Position Table
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AppGenerator;

