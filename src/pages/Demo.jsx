import React from 'react';
import { motion } from 'framer-motion';
import { Play, CheckCircle2, Sparkles, Zap, ShieldCheck, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';

const Demo = () => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen p-4 md:p-8 pb-24 md:pb-8">
            <div className="max-w-7xl mx-auto">
                <Navbar />

                <main className="mt-12 lg:mt-20">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                        className="text-center mb-16"
                    >
                        <motion.h1 variants={itemVariants} className="text-4xl sm:text-6xl font-black mb-6 leading-tight text-gray-900 dark:text-white">
                            L'art de la saisie <span className="bg-clip-text text-transparent bg-linear-to-r from-primary to-accent">multiple automatisée</span>
                        </motion.h1>
                        <motion.p variants={itemVariants} className="text-lg text-muted dark:text-white font-medium max-w-2xl mx-auto">
                            Découvrez comment réaliser l'insertion automatique de vos noms sur vos badges ou invitations en moins de 2 minutes. Simple, rapide et d'une précision inégalée.
                        </motion.p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="relative max-w-5xl mx-auto mb-24"
                    >
                        <div className="absolute -inset-1 bg-linear-to-r from-primary/30 to-accent/30 rounded-[2rem] blur-2xl opacity-50" />
                        <div className="relative glass-card overflow-hidden border border-white/40 dark:border-white/10 shadow-2xl rounded-3xl">
                            <div className="aspect-video bg-gray-900 flex items-center justify-center group cursor-pointer relative">
                                {/* Placeholder for Video - Can be replaced with an <iframe> if a URL is provided */}
                                <img
                                    src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=2070"
                                    alt="Video Preview"
                                    className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <motion.div
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        className="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-2xl shadow-primary/50 text-white"
                                    >
                                        <Play className="w-8 h-8 fill-current translate-x-1" />
                                    </motion.div>
                                </div>

                                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-white/80 text-sm font-bold uppercase tracking-widest backdrop-blur-md bg-black/20 p-4 rounded-2xl border border-white/10">
                                    <span>Aperçu de la Version 2.0</span>
                                    <div className="flex gap-2">
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                        LIVE DEMO
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8 mb-20">
                        {[
                            {
                                title: "Vitesse Éclaire",
                                desc: "Traitez des centaines de noms en quelques secondes.",
                                icon: <Zap className="w-6 h-6" />,
                                color: "text-yellow-500"
                            },
                            {
                                title: "Précision Visuelle",
                                desc: "Visualisation en temps réel du placement sur vos documents.",
                                icon: <Play className="w-6 h-6" />,
                                color: "text-primary"
                            },
                            {
                                title: "Sécurité Totale",
                                desc: "Vos données sont traitées localement et ne sont jamais stockées.",
                                icon: <ShieldCheck className="w-6 h-6" />,
                                color: "text-green-500"
                            }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                                className="glass-card p-8 border border-white/40 dark:border-white/10"
                            >
                                <div className={`w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-lg mb-6 ${feature.color}`}>
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">{feature.title}</h3>
                                <p className="text-muted dark:text-white text-sm leading-relaxed">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="glass-card p-12 text-center bg-linear-to-br from-primary/5 to-accent/5 border border-primary/20 relative overflow-hidden"
                    >
                        <div className="relative z-10">
                            <h2 className="text-3xl font-black mb-6 text-gray-900 dark:text-white">Prêt à transformer votre workflow ?</h2>
                            <p className="text-muted dark:text-white mb-10 max-w-xl mx-auto">
                                Rejoignez des milliers d'utilisateurs qui gagnent du temps chaque jour avec Namster Premium.
                            </p>
                            <div className="flex flex-col sm:flex-row justify-center gap-4">
                                <Button className="px-10 py-4 flex items-center gap-2 group">
                                    Essayer Maintenant <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Button>
                                <Button variant="secondary" className="px-10 py-4">
                                    Contacter le support
                                </Button>
                            </div>
                        </div>

                        {/* Background blobs */}
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
                        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-accent/10 rounded-full blur-3xl" />
                    </motion.div>
                </main>

                <footer className="mt-20 py-8 border-t border-gray-100 dark:border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm font-medium text-muted dark:text-white">
                    <p>© {new Date().getFullYear()} Namster Premium. Tous droits réservés.</p>
                    <div className="flex items-center gap-6">
                        <span className="hover:text-primary transition-colors cursor-pointer">Confidentialité</span>
                        <span className="hover:text-primary transition-colors cursor-pointer">Conditions</span>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default Demo;
