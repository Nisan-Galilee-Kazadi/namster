import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowRight,
    CheckCircle2,
    Zap,
    ShieldCheck,
    Cpu,
    Sparkles,
    ChevronRight,
    ChevronLeft,
    Star
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';

const Home = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    const steps = [
        {
            title: 'Importez vos documents',
            desc: 'Déposez votre modèle (Image ou PDF) et votre liste d’invités. Namster s’occupe d’extraire les données intelligemment.',
            icon: <Zap className="w-8 h-8 text-primary" />
        },
        {
            title: 'Positionnement Précis',
            desc: 'Définissez l’emplacement exact du Nom et de la Table par un simple clic sur le visualiseur haute résolution.',
            icon: <Cpu className="w-8 h-8 text-accent" />
        },
        {
            title: 'Exportation Instantanée',
            desc: 'Générez des centaines d’invitations uniques en quelques secondes et téléchargez-les dans une archive ZIP sécurisée.',
            icon: <ShieldCheck className="w-8 h-8 text-green-500" />
        },
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % steps.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen p-4 md:p-8 pb-24 md:pb-8 overflow-hidden bg-[var(--dashboard-bg)] transition-colors duration-500">
            <div className="max-w-7xl mx-auto">
                <Navbar />

                <main className="relative">
                    {/* Hero Section */}
                    <div className="flex flex-col lg:flex-row items-center gap-12 py-12 lg:py-20">
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={containerVariants}
                            className="flex-1 text-center lg:text-left z-10"
                        >
                            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-6">
                                <Sparkles className="w-3.5 h-3.5" /> Nouvelle Version 2.0
                            </motion.div>
                            <motion.h2 variants={itemVariants} className="text-4xl sm:text-6xl lg:text-7xl font-black text-gray-900 dark:text-white leading-[1.1] mb-6">
                                L'art de la saisie <span className="bg-clip-text text-transparent bg-linear-to-r from-primary to-accent">multiple automatisée.</span>
                            </motion.h2>
                            <motion.p variants={itemVariants} className="text-lg text-gray-500 dark:text-white font-medium mb-10 max-w-2xl mx-auto lg:mx-0">
                                Libérez-vous des tâches répétitives. Namster réalise l'insertion automatique de vos listes de noms sur vos badges et invitations avec une précision chirurgicale.
                            </motion.p>
                            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                                <Link to="/demo">
                                    <Button className="px-10 py-4 text-lg flex items-center gap-2 group">
                                        Voir la démo <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </Link>
                                <Link to="/app">
                                    <Button variant="secondary" className="px-8 py-4 text-lg">
                                        Commencer Gratuitement
                                    </Button>
                                </Link>
                            </motion.div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="flex-1 relative"
                        >
                            {/* Decorative Elements */}
                            <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse" />
                            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-accent/20 rounded-full blur-3xl animate-pulse" />

                            <div className="relative glass-card p-4 border border-white/60 dark:border-white/10 shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700 overflow-hidden group">
                                <div className="absolute translate-y-full group-hover:translate-y-0 inset-0 bg-linear-to-t from-primary/20 to-transparent transition-transform duration-700 pointer-events-none" />
                                <div className="aspect-4/3 bg-gray-50 dark:bg-slate-800/50 rounded-lg flex items-center justify-center border border-gray-100 dark:border-white/5 overflow-hidden">
                                    <div className="text-center p-8">
                                        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                            {steps[currentSlide].icon}
                                        </div>
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={currentSlide}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="space-y-2"
                                            >
                                                <h3 className="text-xl font-bold text-gray-800 dark:text-white">{steps[currentSlide].title}</h3>
                                                <p className="text-sm text-gray-500 dark:text-white font-medium">{steps[currentSlide].desc}</p>
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between px-2">
                                    <div className="flex gap-1.5">
                                        {steps.map((_, idx) => (
                                            <div
                                                key={idx}
                                                className={`h-1.5 rounded-full transition-all duration-500 ${currentSlide === idx ? 'w-8 bg-primary' : 'w-2 bg-gray-200 dark:bg-gray-700'}`}
                                            />
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => setCurrentSlide(prev => (prev - 1 + steps.length) % steps.length)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors">
                                            <ChevronLeft className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                        </button>
                                        <button onClick={() => setCurrentSlide(prev => (prev + 1) % steps.length)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors">
                                            <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Problem/Solution Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="py-12 md:py-24 border-t border-gray-100 dark:border-white/10"
                    >
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="space-y-6">
                                <h3 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white">
                                    Fatigué de perdre des heures en <span className="text-red-500 dark:text-white">saisie manuelle interminable ?</span>
                                </h3>
                                <p className="text-lg text-gray-500 dark:text-white font-medium leading-relaxed">
                                    La création d'invitations personnalisées pour des centaines d'invités est souvent un cauchemar logistique : erreurs de frappe, décalages visuels et répétition épuisante. Comment garantir une qualité premium sans y passer des nuits entières ?
                                </p>
                            </div>
                            <div className="glass-card p-8 border border-primary/20 bg-primary/5 relative">
                                <div className="absolute -top-4 -left-4 w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
                                    <Sparkles className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold text-primary mb-4">La Solution Namster</h3>
                                <p className="text-gray-600 dark:text-gray-300 font-medium leading-relaxed">
                                    Namster transforme ce chaos en un processus fluide. Notre technologie de saisie multiple automatisée insère vos noms et données instantanément sur vos badges ou invitations. Un seul réglage, mille résultats parfaits.
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Trust/Stats Section */}
                    <motion.section
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-6 py-12 md:py-20 border-t border-gray-100 dark:border-white/10"
                    >
                        {[
                            { label: "Invitations/min", val: "500+" },
                            { label: "Précision", val: "100%" },
                            { label: "Formats supportés", val: "10+" },
                            { label: "Évaluation", val: <Star className="w-8 h-8 text-primary fill-primary mx-auto" /> }
                        ].map((stat, i) => (
                            <div key={i} className="text-center">
                                <div className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-1">{stat.val}</div>
                                <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{stat.label}</div>
                            </div>
                        ))}
                    </motion.section>
                </main>

                <footer className="mt-12 py-8 border-t border-gray-100 dark:border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm font-medium text-gray-400 dark:text-white">
                    <p>© {new Date().getFullYear()} <span className="text-primary">Namster</span> Premium. Tous droits réservés.</p>
                    <div className="flex items-center gap-6">
                        <a href="https://galileokazadidev.netlify.app" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors italic">Nisan-Galilée Kazadi</a>
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-green-500" /> Infrastructure Sécurisée
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default Home;

