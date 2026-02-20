import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Clock,
  FileStack,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Zap,
  Calendar,
  Star,
  Settings,
  LayoutGrid,
  History as HistoryIcon,
  Search,
  Filter,
  Shield,
  CreditCard,
  User,
  Mail,
  Bell,
  Globe,
  CheckCircle,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import SideMenu from "../components/SideMenu";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [customizationData, setCustomizationData] = useState({
    title: "",
    date: "",
    time: "",
    location: "",
    description: "",
    primaryColor: "#ffffff",
    secondaryColor: "#f0f0f0",
    fontFamily: "Outfit",
    bgType: "gradient", // 'gradient' | 'image'
    bgImage: null,
    bgPosition: "full",
    textColor: "#1a1a1a"
  });

  const getContrastYIQ = (hexcolor) => {
    if (!hexcolor || hexcolor.startsWith('linear')) return '#1a1a1a';
    hexcolor = hexcolor.replace("#", "");
    const r = parseInt(hexcolor.substr(0, 2), 16);
    const g = parseInt(hexcolor.substr(2, 2), 16);
    const b = parseInt(hexcolor.substr(4, 2), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#1a1a1a' : '#ffffff';
  };
  const canvasRef = useRef(null);
  const [userProfile, setUserProfile] = useState(null);
  const [userStats, setUserStats] = useState({ invitationsGénérées: 0, heuresGagnées: 0, precision: 100 });
  const [loading, setLoading] = useState(true);
  const [editForm, setEditForm] = useState({ firstName: "", lastName: "", email: "" });

  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const headers = { Authorization: `Bearer ${token}` };
      const [pRes, sRes] = await Promise.all([
        axios.get(`${API_BASE}/api/user/profile`, { headers }),
        axios.get(`${API_BASE}/api/user/stats`, { headers })
      ]);
      setUserProfile(pRes.data);
      setUserStats(sRes.data);
      setEditForm({
        firstName: pRes.data.firstName || "",
        lastName: pRes.data.lastName || "",
        email: pRes.data.email || ""
      });
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      await axios.put(`${API_BASE}/api/auth/profile`, editForm, { headers });
      fetchDashboardData();
      alert("Profil mis à jour avec succès !");
    } catch (err) {
      console.error("Failed to update profile:", err);
      alert("Erreur lors de la mise à jour du profil.");
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const templates = [
    {
      id: 1,
      name: "Rose Éternelle",
      category: "Mariage",
      colors: ["#fad0c4", "#ffd1ff"],
      bgStyle: "linear-gradient(135deg, #fad0c4 0%, #ffd1ff 100%)",
      icon: <Sparkles />,
      decor: "flowers",
      layout: "centered",
      defaultFont: "Great Vibes"
    },
    {
      id: 2,
      name: "Soirée Gold",
      category: "Gala",
      colors: ["#1a1a1a", "#434343"],
      bgStyle: "linear-gradient(to bottom, #1a1a1a, #434343)",
      icon: <Star />,
      decor: "geometric",
      layout: "split",
      defaultFont: "Outfit",
      primaryColor: "#1a1a1a"
    },
    {
      id: 3,
      name: "Anniversaire Fun",
      category: "Fête",
      colors: ["#84fab0", "#8fd3f4"],
      bgStyle: "linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%)",
      icon: <Zap />,
      decor: "confetti",
      layout: "modern",
      defaultFont: "Bebas Neue"
    },
    {
      id: 4,
      name: "Minimalist Modern",
      category: "Corporate",
      colors: ["#ffffff", "#f5f5f5"],
      bgStyle: "linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)",
      icon: <LayoutGrid />,
      decor: "none",
      layout: "centered",
      defaultFont: "Inter"
    },
    {
      id: 5,
      name: "Luxury Black",
      category: "VIP",
      colors: ["#000000", "#1a1a1a"],
      bgStyle: "linear-gradient(135deg, #000000 0%, #1a1a1a 100%)",
      icon: <Shield />,
      decor: "lines",
      layout: "split",
      defaultFont: "Cinzel"
    }
  ];

  const fonts = [
    "Alex Brush",
    "Great Vibes",
    "Dancing Script",
    "Playfair Display",
    "Cinzel",
    "Outfit",
    "Montserrat",
    "Lato",
    "Lora",
    "Cormorant Garamond",
    "Rochester",
    "Sacramento",
    "Pinyon Script",
    "Bodoni Moda"
  ];

  useEffect(() => {
    if (selectedTemplate && canvasRef.current) {
      renderCanvas();
    }
  }, [selectedTemplate, customizationData]);

  const renderCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = 800;
    const height = 600;
    canvas.width = width;
    canvas.height = height;

    // Clear everything first
    ctx.fillStyle = customizationData.bgType === 'image' ? (customizationData.primaryColor || "#ffffff") : "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Wait for fonts to be ready in the document
    await document.fonts.ready;

    const drawAll = (img = null) => {
      renderBackground(ctx, width, height, img);
      renderContent(ctx, width, height);
    };

    if (customizationData.bgType === 'image' && customizationData.bgImage) {
      const img = new Image();
      img.onload = () => drawAll(img);
      img.onerror = () => drawAll(null);
      img.src = customizationData.bgImage;
    } else {
      drawAll(null);
    }
  };

  const renderBackground = (ctx, width, height, loadedImg = null) => {
    if (customizationData.bgType === 'image' && (customizationData.bgImage || loadedImg)) {
      ctx.fillStyle = customizationData.primaryColor;
      ctx.fillRect(0, 0, width, height);

      const img = loadedImg || new Image();
      if (!loadedImg) img.src = customizationData.bgImage;

      if (img.complete || loadedImg) {
        if (customizationData.bgPosition === 'full' || customizationData.bgPosition === 'center') {
          const scale = Math.max(width / img.width, height / img.height);
          const x = (width / 2) - (img.width / 2) * scale;
          const y = (height / 2) - (img.height / 2) * scale;
          ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        } else {
          const drawWidth = width * 0.5;
          const scale = Math.max(drawWidth / img.width, height / img.height);
          const drawHeight = img.height * scale;
          const finalDrawWidth = img.width * scale;

          let dx = 0;
          if (customizationData.bgPosition === 'left') dx = 0;
          else if (customizationData.bgPosition === 'right') dx = width - finalDrawWidth;

          ctx.save();
          ctx.beginPath();
          if (customizationData.bgPosition === 'left') ctx.rect(0, 0, width / 2, height);
          else ctx.rect(width / 2, 0, width / 2, height);
          ctx.clip();
          ctx.drawImage(img, dx, (height - drawHeight) / 2, finalDrawWidth, drawHeight);
          ctx.restore();
        }
      }
    } else {
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, customizationData.primaryColor || "#ffffff");
      gradient.addColorStop(1, customizationData.secondaryColor || "#f5f5f5");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  };

  const renderContent = (ctx, width, height) => {
    const layout = selectedTemplate?.layout || "centered";
    const textColor = customizationData.textColor || getContrastYIQ(customizationData.primaryColor);

    // Determine content area based on layout
    let contentWidth = width * 0.8;
    let centerX = width / 2;
    let startY = 120;
    let textAlign = "center";

    // Adjust for image position if bgType is image
    if (customizationData.bgType === 'image') {
      if (customizationData.bgPosition === 'left') {
        contentWidth = width * 0.45;
        centerX = width * 0.75;
      } else if (customizationData.bgPosition === 'right') {
        contentWidth = width * 0.45;
        centerX = width * 0.25;
      }
    } else if (layout === "split") {
      contentWidth = width * 0.4;
      centerX = width * 0.7;
      textAlign = "left";
    }

    // Decor drawing
    ctx.save();
    if (selectedTemplate?.decor === 'flowers') {
      ctx.fillStyle = customizationData.primaryColor;
      ctx.globalAlpha = 0.15;
      for (let i = 0; i < 15; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * width, Math.random() * height, 30 + Math.random() * 50, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (selectedTemplate?.decor === 'geometric') {
      ctx.strokeStyle = textColor;
      ctx.globalAlpha = 0.15;
      ctx.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        ctx.strokeRect(20 * i, 20 * i, width - 40 * i, height - 40 * i);
      }
    } else if (selectedTemplate?.decor === 'lines') {
      ctx.strokeStyle = textColor;
      ctx.globalAlpha = 0.1;
      ctx.lineWidth = 1;
      for (let i = 0; i < 15; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * 40);
        ctx.lineTo(width, i * 40 + 100);
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.textAlign = textAlign;
    ctx.fillStyle = textColor;

    // 1. Title
    const titleSize = layout === "modern" ? 72 : 56;
    ctx.font = `bold ${titleSize}px "${customizationData.fontFamily}", sans-serif`;
    ctx.fillText(customizationData.title || "L'ÉVÉNEMENT", centerX, startY);

    // Separator
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.3;
    const sepX = textAlign === "center" ? centerX - 60 : centerX - 0;
    ctx.beginPath();
    ctx.moveTo(sepX, startY + 20);
    ctx.lineTo(sepX + 120, startY + 20);
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // 2. Date & Time
    ctx.font = `normal 28px "${customizationData.fontFamily}", sans-serif`;
    ctx.fillText((customizationData.date || "24 MARS 2026"), centerX, startY + 80);
    ctx.font = `300 20px "${customizationData.fontFamily}", sans-serif`;
    ctx.fillText(customizationData.time || "À PARTIR DE 19:00", centerX, startY + 115);

    // 3. Description
    ctx.font = `italic 18px "${customizationData.fontFamily}", sans-serif`;
    ctx.globalAlpha = 0.8;
    const descText = customizationData.description || "Nous avons l'immense honneur de vous inviter à célébrer ce moment unique à nos côtés. Votre présence est le plus beau des cadeaux.";
    const words = descText.split(' ');
    let line = '';
    let currY = startY + 180;
    const maxDescWidth = contentWidth * 0.9;

    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + ' ';
      let metrics = ctx.measureText(testLine);
      if (metrics.width > maxDescWidth && n > 0) {
        ctx.fillText(line.trim(), centerX, currY);
        line = words[n] + ' ';
        currY += 28;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), centerX, currY);

    // 4. Elegant Placeholders (Nom: .... et Table: ....)
    ctx.globalAlpha = 1.0;
    ctx.font = `bold 22px "${customizationData.fontFamily}", sans-serif`;
    const placeholderY = currY + 60;
    ctx.fillText("Invité : ........................................", centerX, placeholderY);
    ctx.fillText("Table N° : .........", centerX, placeholderY + 40);

    // 5. Signature App (Bottom Right)
    ctx.save();
    ctx.textAlign = "right";
    ctx.fillStyle = textColor;
    ctx.globalAlpha = 0.3;
    ctx.font = "bold 13px 'Outfit', sans-serif";
    ctx.fillText("Design by Namster", width - 20, height - 20);
    ctx.restore();

    // 6. Location
    ctx.globalAlpha = 1.0;
    ctx.font = `bold 22px "${customizationData.fontFamily}", sans-serif`;
    ctx.fillText(" " + (customizationData.location || "PARIS, FRANCE"), centerX, height - 60);
  };

  const handleFinalizeTemplate = async () => {
    const canvas = canvasRef.current;
    if (canvas) {
      await renderCanvas();
      canvas.toBlob((blob) => {
        const file = new File([blob], "invitation_template.png", { type: "image/png" });
        navigate('/app', {
          state: {
            preloadedModel: file,
            defaultSettings: {
              fontFamily: customizationData.fontFamily,
              color: customizationData.textColor,
              fontWeight: 'bold',
              fontSize: 24
            }
          }
        });
      });
    }
  };

  useEffect(() => {
    const path = location.pathname.replace("/", "") || "overview";
    if (path === "dashboard") setActiveTab("overview");
    else setActiveTab(path);
  }, [location]);

  const stats = [
    {
      label: "Invitations Générées",
      val: userStats.invitationsGénérées,
      icon: <FileStack className="w-5 h-5" />,
      color: "bg-blue-500",
      shadow: "shadow-blue-500/20",
    },
    {
      label: "Opérations Récentes",
      val: userStats.opérationsGénérations,
      icon: <Clock className="w-5 h-5" />,
      color: "bg-orange-500",
      shadow: "shadow-orange-500/20",
    },
    {
      label: "Précision de Design",
      val: `${userStats.precision}%`,
      icon: <TrendingUp className="w-5 h-5" />,
      color: "bg-purple-500",
      shadow: "shadow-purple-500/20",
    },
  ];

  const renderOverview = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -5 }}
            className="group bg-white dark:bg-white/5 p-8 rounded-[32px] border border-gray-100 dark:border-white/10 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-none transition-all cursor-pointer"
            onClick={() => navigate('/app')}
          >
            <div className="flex justify-between items-start mb-6">
              <div
                className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center text-white shadow-xl ${stat.shadow} group-hover:scale-110 transition-transform`}
              >
                {stat.icon}
              </div>
              <Zap className="w-5 h-5 text-gray-100 group-hover:text-primary transition-colors" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">
                {stat.label}
              </p>
              <p className="text-3xl font-black text-gray-900 dark:text-white">{stat.val}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-white dark:bg-white/5 p-8 rounded-[32px] border border-gray-100 dark:border-white/10 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-center mb-8 relative z-10">
            <div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                Activité Récente
              </h3>
              <p className="text-sm text-gray-400 dark:text-gray-500 font-bold">
                Vos 5 dernières générations
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/app"
                className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-black shadow-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Nouvelle
              </Link>
              <Link
                to="/history"
                className="bg-gray-50 dark:bg-white/5 p-2 rounded-xl group-hover:bg-primary transition-colors"
              >
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-white" />
              </Link>
            </div>
          </div>

          {userProfile?.history?.length > 0 ? (
            <div className="space-y-4 mt-8 relative z-10">
              {userProfile.history.slice(-5).reverse().map((h, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100/50 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-all">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-black text-gray-900 dark:text-white">{h.details}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase">{new Date(h.timestamp).toLocaleDateString()} • {new Date(h.timestamp).toLocaleTimeString()}</p>
                  </div>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center relative z-10">
              <div className="w-20 h-20 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                <Calendar className="w-8 h-8 text-gray-300 dark:text-gray-600" />
              </div>
              <p className="text-gray-900 dark:text-white font-black text-lg">
                Prêt à démarrer ?
              </p>
              <p className="text-gray-400 font-medium max-w-xs mx-auto mt-2">
                Générez votre première invitation pour voir vos statistiques
                apparaître ici.
              </p>

              <Link
                to="/app"
                className="mt-8 text-primary font-bold text-sm underline-offset-4 hover:underline"
              >
                Créer maintenant
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="bg-gray-900 p-8 rounded-[32px] border border-gray-800 shadow-2xl relative overflow-hidden group">
            <div className="flex justify-between items-center mb-8 relative z-10">
              <div>
                <h3 className="text-2xl font-black text-white">Profil & Statut</h3>
                <p className="text-sm text-gray-400 font-bold">
                  Votre évolution Namster
                </p>
              </div>
              <Star className={`w-6 h-6 ${userProfile?.isPremium ? 'text-amber-400 fill-amber-400 animate-pulse' : 'text-gray-600'}`} />
            </div>

            <div className="space-y-6 relative z-10">
              <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                <div className="flex justify-between text-[10px] font-black uppercase text-gray-400 mb-2">
                  <span>Niveau Utilisateur</span>
                  <span className="text-primary">{userStats.invitationsGénérées > 500 ? 'Expert' : userStats.invitationsGénérées > 100 ? 'Avancé' : 'Débutant'}</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (userStats.invitationsGénérées / 1000) * 100)}%` }}
                    className="h-full bg-linear-to-r from-primary to-accent"
                  />
                </div>
                <p className="text-[9px] text-gray-500 mt-2 font-bold uppercase tracking-wider">
                  {1000 - userStats.invitationsGénérées} invitations avant le niveau suivant
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/10 group-hover:bg-white/10 transition-colors">
                  <p className="text-[10px] font-black text-gray-500 uppercase mb-1">Impact Eco</p>
                  <p className="text-xl font-black text-white">{Math.round(userStats.invitationsGénérées * 0.5)}g CO2</p>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/10 group-hover:bg-white/10 transition-colors">
                  <p className="text-[10px] font-black text-gray-500 uppercase mb-1">Productivité</p>
                  <p className="text-xl font-black text-white">x2.5</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-white/5 p-8 rounded-[32px] border border-gray-100 dark:border-white/10 shadow-sm">
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <LayoutGrid className="w-6 h-6 text-primary" />
              Templates Favoris
            </h3>
            <div className="space-y-4">
              {templates.slice(0, 2).map((tpl, i) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-white/5 rounded-2xl hover:bg-gray-100 dark:hover:bg-white/10 transition-all cursor-pointer">
                  <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl shadow-sm flex items-center justify-center text-primary">
                    {tpl.icon}
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-900 dark:text-white">{tpl.name}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{tpl.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderTemplates = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          {/* Title removed as requested, handled by main header */}
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Rechercher..."
              className="pl-10 pr-4 py-3 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 shadow-sm rounded-xl text-sm w-full md:w-64 focus:ring-2 focus:ring-primary/20 outline-none text-gray-900 dark:text-white"
            />
          </div>
          <button className="p-3 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
            <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {templates.map((tpl) => (
          <motion.div
            key={tpl.id}
            whileHover={{ y: -5 }}
            className="bg-white dark:bg-white/5 rounded-[32px] border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden group relative"
          >
            <div
              className="aspect-[4/3] relative overflow-hidden flex items-center justify-center"
              style={{ background: tpl.bgStyle }}
            >
              <div className="text-white opacity-90 scale-150 transform">
                {tpl.icon}
              </div>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />

              <div className="absolute bottom-4 right-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                <button
                  onClick={() => {
                    setSelectedTemplate(tpl);
                    setCustomizationData({
                      ...customizationData,
                      primaryColor: tpl.colors[0],
                      secondaryColor: tpl.colors[1],
                      fontFamily: tpl.defaultFont || "Outfit",
                      textColor: getContrastYIQ(tpl.colors[0])
                    });
                  }}
                  className="px-6 py-3 bg-white dark:bg-primary text-gray-900 dark:text-white rounded-xl text-xs font-black shadow-lg hover:scale-105 transition-transform"
                >
                  Personnaliser
                </button>
              </div>
            </div>
            <div className="p-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                {tpl.name}
              </h4>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                {tpl.category}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );

  const renderHistory = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white dark:bg-white/5 rounded-[40px] border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden"
    >
      <div className="p-8 border-b border-gray-50 dark:border-white/10 flex justify-between items-center">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white">
          Historique des Générations
        </h2>
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-white/10 rounded-xl text-xs font-bold text-gray-500 dark:text-gray-400">
          <HistoryIcon className="w-4 h-4" />
          Toute l'activité
        </div>
      </div>
      <div className="divide-y divide-gray-50 dark:divide-white/10">
        {userProfile?.history?.length > 0 ? (
          userProfile.history.slice().reverse().map((h, i) => (
            <div
              key={i}
              className="p-8 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
            >
              <div className="flex items-center gap-6">
                <div className={`w-16 h-16 ${h.action === 'generation' ? 'bg-blue-50 text-blue-500' : 'bg-green-50 text-green-500'} rounded-2xl flex items-center justify-center`}>
                  {h.action === 'generation' ? <FileStack className="w-8 h-8" /> : <Shield className="w-8 h-8" />}
                </div>
                <div>
                  <h4 className="font-black text-gray-900 dark:text-white text-lg">
                    {h.details}
                  </h4>
                  <div className="flex items-center gap-3 text-sm text-gray-400 font-medium">
                    <span>{new Date(h.timestamp).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{new Date(h.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button className="px-6 py-2 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-white dark:hover:bg-white/5 transition-all">
                  Détails
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-20 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
              Pas encore d'activité
            </h3>
            <p className="text-gray-400 font-medium max-w-sm mx-auto">
              Toutes vos invitations générées apparaîtront ici pour un accès rapide.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );

  const renderSettings = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl space-y-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
          <h3 className="text-xl font-black text-gray-900 dark:text-white">Mon Profil</h3>
          <p className="text-sm text-gray-400 font-medium">
            Gérez vos informations personnelles et votre avatar.
          </p>
        </div>
        <div className="md:col-span-2 bg-white dark:bg-white/5 p-8 rounded-[32px] border border-gray-100 dark:border-white/10 shadow-sm space-y-6">
          <div className="flex items-center gap-6 pb-6 border-b border-gray-50 dark:border-white/10">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-4 border-white dark:border-slate-800 shadow-lg">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-primary" />
              )}
            </div>
            <button className="px-4 py-2 bg-gray-900 dark:bg-primary text-white rounded-xl text-xs font-black shadow-lg">
              Changer l'avatar
            </button>
            <button className="px-4 py-2 border border-gray-200 dark:border-white/10 rounded-xl text-xs font-black text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
              Supprimer
            </button>
          </div>
          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">
                  Prénom
                </label>
                <input
                  type="text"
                  value={editForm.firstName}
                  onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                  className="w-full p-4 bg-gray-50 dark:bg-white/5 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none text-gray-900 dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">
                  Nom
                </label>
                <input
                  type="text"
                  value={editForm.lastName}
                  onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                  className="w-full p-4 bg-gray-50 dark:bg-white/5 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none text-gray-900 dark:text-white"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 dark:text-gray-600" />
                <input
                  type="email"
                  value={editForm.email}
                  disabled
                  className="w-full p-4 pl-12 bg-gray-100 dark:bg-white/5 border-none rounded-2xl text-sm font-bold text-gray-400 dark:text-gray-600 cursor-not-allowed"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary py-4 px-8 rounded-xl font-bold ml-auto block">
              Enregistrer les modifications
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-gray-50 dark:border-white/10">
        <div className="md:col-span-1 space-y-4">
          <h3 className="text-xl font-black text-gray-900 dark:text-white">Abonnement</h3>
          <p className="text-sm text-gray-400 font-medium">
            Consultez votre plan actuel et vos factures.
          </p>
        </div>
        <div className="md:col-span-2 space-y-4">
          <div className="p-8 bg-linear-to-br from-gray-900 to-black rounded-[32px] text-white relative overflow-hidden">
            <Star className="absolute -right-4 -top-4 w-24 h-24 opacity-10 fill-white" />
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="px-3 py-1 bg-primary text-white text-[10px] font-black rounded-lg uppercase tracking-tight">
                  Actif
                </span>
                <h4 className="text-2xl font-black mt-2">Namster Premium</h4>
              </div>
              <CreditCard className="w-10 h-10 text-primary" />
            </div>
            <p className="text-gray-400 text-sm font-medium mb-8">
              Accès illimité à tous les templates et outils pro.
            </p>
            <div className="flex items-center gap-4">
              <button className="px-6 py-3 bg-white dark:bg-primary text-gray-900 dark:text-white rounded-xl text-sm font-black hover:bg-gray-100 dark:hover:bg-primary/90 transition-all">
                Gérer l'abonnement
              </button>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-bold">
                Prochain prélèvement le 24/02
              </span>
            </div>
          </div>
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-center gap-4 text-amber-800">
            <Bell className="w-5 h-5" />
            <p className="text-xs font-bold">
              Votre plan sera renouvelé automatiquement.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[var(--dashboard-bg)] flex transition-all duration-300 font-outfit">
      <SideMenu isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      <main
        className={`flex-1 transition-all duration-300 p-8 ml-0 ${isCollapsed ? "lg:ml-20" : "lg:ml-[280px]"}`}
      >
        {/* Dashboard Header - Unified without tabs */}
        <div className="mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-2 text-primary font-bold text-sm mb-3">
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span className="uppercase tracking-[0.2em] text-[10px]">
                Namster Experience
              </span>
            </div>
            <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
              {activeTab === "overview"
                ? `Bonjour, ${user?.firstName}`
                : activeTab === "templates"
                  ? "Bibliothèque de Templates"
                  : activeTab === "history"
                    ? "Historique des Campagnes"
                    : "Paramètres du Profil"}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 font-medium mt-2">
              {activeTab === "overview"
                ? "Gérez vos invitations et optimisez votre flux de travail."
                : activeTab === "templates"
                  ? "Choisissez un design premium pour votre prochaine campagne."
                  : activeTab === "history"
                    ? "Retrouvez toutes vos précédentes générations."
                    : "Gérez vos informations de compte et votre abonnement."}
            </p>
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "overview" && renderOverview()}
          {activeTab === "templates" && renderTemplates()}
          {activeTab === "history" && renderHistory()}
          {activeTab === "settings" && renderSettings()}
        </AnimatePresence>
      </main>


      {/* Template Customization Modal */}
      <AnimatePresence>
        {selectedTemplate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
              onClick={() => setSelectedTemplate(null)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden relative z-10 flex flex-col md:flex-row"
            >
              {/* Left: Inputs */}
              <div className="w-full md:w-1/3 p-8 bg-gray-50 dark:bg-white/5 border-r border-gray-100 dark:border-white/10 overflow-y-auto">
                <div className="mb-8">
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Personnalisation</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Remplissez les détails de votre événement.</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 mb-1 block">Titre de l'événement</label>
                    <input
                      type="text"
                      className="w-full p-4 bg-white dark:bg-white/5 dark:text-white rounded-xl border-none shadow-sm text-sm font-bold placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:ring-2 focus:ring-primary/20 outline-none"
                      placeholder="Ex: Mariage de Sarah & Tom"
                      value={customizationData.title}
                      onChange={(e) => setCustomizationData({ ...customizationData, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 mb-1 block">Date</label>
                      <input
                        type="date"
                        className="w-full p-4 bg-white dark:bg-white/5 dark:text-white rounded-xl border-none shadow-sm text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                        value={customizationData.date}
                        onChange={(e) => setCustomizationData({ ...customizationData, date: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 mb-1 block">Heure</label>
                      <input
                        type="time"
                        className="w-full p-4 bg-white dark:bg-white/5 dark:text-white rounded-xl border-none shadow-sm text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                        value={customizationData.time}
                        onChange={(e) => setCustomizationData({ ...customizationData, time: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 mb-1 block">Lieu</label>
                    <input
                      type="text"
                      className="w-full p-4 bg-white dark:bg-white/5 dark:text-white rounded-xl border-none shadow-sm text-sm font-bold placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:ring-2 focus:ring-primary/20 outline-none"
                      placeholder="Ex: Château de Versailles"
                      value={customizationData.location}
                      onChange={(e) => setCustomizationData({ ...customizationData, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 mb-1 block">Message / Description</label>
                    <textarea
                      rows={4}
                      className="w-full p-4 bg-white dark:bg-white/5 dark:text-white rounded-xl border-none shadow-sm text-sm font-medium resize-none placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:ring-2 focus:ring-primary/20 outline-none"
                      placeholder="Nous serions ravis de vous compter parmi nous..."
                      value={customizationData.description}
                      onChange={(e) => setCustomizationData({ ...customizationData, description: e.target.value })}
                    />
                  </div>

                  <div className="pt-4 space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 block">Style d'Arrière-plan</label>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCustomizationData({ ...customizationData, bgType: 'gradient' })}
                          className={`flex-1 py-3 rounded-xl text-xs font-bold border-2 transition-all ${customizationData.bgType === 'gradient' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 dark:border-white/10 text-gray-400'}`}
                        >
                          Dégradé
                        </button>
                        <button
                          onClick={() => setCustomizationData({ ...customizationData, bgType: 'image' })}
                          className={`flex-1 py-3 rounded-xl text-xs font-bold border-2 transition-all ${customizationData.bgType === 'image' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 dark:border-white/10 text-gray-400'}`}
                        >
                          Image
                        </button>
                      </div>

                      {customizationData.bgType === 'image' ? (
                        <div className="space-y-4 p-4 bg-white dark:bg-white/5 rounded-2xl shadow-sm border border-gray-100 dark:border-white/10">
                          <input
                            type="file"
                            accept="image/*"
                            className="text-xs w-full file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (re) => setCustomizationData({ ...customizationData, bgImage: re.target.result });
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                          <div className="space-y-2">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Position de l'image</label>
                            <div className="flex gap-1">
                              {['full', 'left', 'right'].map(pos => (
                                <button
                                  key={pos}
                                  onClick={() => setCustomizationData({ ...customizationData, bgPosition: pos })}
                                  className={`flex-1 py-2 rounded-lg text-[10px] font-bold border transition-all ${customizationData.bgPosition === pos ? 'bg-gray-900 dark:bg-primary text-white border-transparent' : 'bg-gray-50 dark:bg-white/5 text-gray-400 border-gray-100 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'}`}
                                >
                                  {pos === 'full' ? 'FULL COVER' : pos.toUpperCase()}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex flex-col gap-3">
                            <div className="flex-1">
                              <label className="text-[10px] text-gray-400 font-bold mb-1 block">Couleur Départ</label>
                              <input
                                type="color"
                                className="w-full h-12 p-1 bg-white rounded-xl shadow-sm border-none cursor-pointer"
                                value={customizationData.primaryColor}
                                onChange={(e) => setCustomizationData({ ...customizationData, primaryColor: e.target.value })}
                              />
                            </div>
                            <div className="flex-1">
                              <label className="text-[10px] text-gray-400 font-bold mb-1 block">Couleur Fin</label>
                              <input
                                type="color"
                                className="w-full h-12 p-1 bg-white rounded-xl shadow-sm border-none cursor-pointer"
                                value={customizationData.secondaryColor}
                                onChange={(e) => setCustomizationData({ ...customizationData, secondaryColor: e.target.value })}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 block">Typographie & Couleurs</label>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] text-gray-400 font-bold mb-1 block">Police</label>
                            <select
                              className="w-full p-4 bg-white dark:bg-white/5 dark:text-white rounded-xl border-none shadow-sm text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                              value={customizationData.fontFamily}
                              onChange={(e) => setCustomizationData({ ...customizationData, fontFamily: e.target.value })}
                            >
                              {fonts.map(font => (
                                <option key={font} value={font}>{font}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 font-bold mb-1 block">Couleur Texte</label>
                            <input
                              type="color"
                              className="w-full h-12 p-1 bg-white rounded-xl shadow-sm border-none cursor-pointer"
                              value={customizationData.textColor}
                              onChange={(e) => setCustomizationData({ ...customizationData, textColor: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-200">
                  <button
                    onClick={handleFinalizeTemplate}
                    className="w-full py-4 bg-primary text-white rounded-2xl font-black shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-5 h-5" />
                    Terminer & Ajouter les Invités
                  </button>
                  <button
                    onClick={() => setSelectedTemplate(null)}
                    className="w-full py-4 mt-3 text-gray-400 dark:text-gray-500 font-bold hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </div>

              {/* Right: Live Preview */}
              <div className="w-full md:w-2/3 bg-gray-200/50 p-8 flex items-center justify-center relative">
                <div className="absolute top-8 right-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 pointer-events-none">
                  Aperçu en temps réel
                </div>
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-[80vh] shadow-2xl rounded-sm bg-white dark:ring-4 dark:ring-white/10"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
