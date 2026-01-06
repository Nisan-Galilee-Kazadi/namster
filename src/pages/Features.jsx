import React, { useState } from 'react';
import axios from 'axios';

import { motion } from 'framer-motion';
import {
    Shield,
    Layers,
    MousePointer2,
    Type,
    Download,
    Send,
    MessageSquare,
    Sparkles
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';

const Features = () => {
    const [feedback, setFeedback] = useState({ name: '', email: '', message: '' });
    const [status, setStatus] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const WEB3FORMS_KEY = "00b59229-53c0-4777-9e71-8a937ab48a60";

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!feedback.message) {
            setStatus('Merci de renseigner votre message.');
            return;
        }

        setIsLoading(true);
        setStatus('Envoi en cours...');
        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    access_key: WEB3FORMS_KEY,
                    name: feedback.name,
                    email: feedback.email,
                    message: feedback.message,
                    subject: `Nouveau message Namster de ${feedback.name || 'Anonyme'}`,
                    from_name: 'Namster Premium'
                })
            });

            const data = await response.json();

            if (data.success) {
                setStatus('Merci pour votre feedback ! Notre équipe vous répondra bientôt.');
                setFeedback({ name: '', email: '', message: '' });
            } else {
                throw new Error(data.message || 'Erreur lors de l\'envoi');
            }
        } catch (error) {
            console.error(error);
            setStatus(error.message || "Erreur lors de l'envoi du message. Veuillez réessayer.");
        } finally {
            setIsLoading(false);
        }
    };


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

    const featuresList = [
        {
            title: "Téléversement polyvalent",
            desc: "Importez un modèle d'invitation au format PNG/JPG/PDF et une liste de noms depuis CSV, XLSX, DOCX ou PDF.",
            icon: <Layers className="w-6 h-6 text-primary" />
        },
        {
            title: "Positionnement Précis",
            desc: "Cliquez sur l'image pour définir la position exacte du texte. Supporte désormais le Nom et la Table simultanément.",
            icon: <MousePointer2 className="w-6 h-6 text-accent" />
        },
        {
            title: "Style Personnalisé",
            desc: "Choix de la police, de la taille et de la couleur avec un rendu SVG haute fidélité pour une netteté absolue.",
            icon: <Type className="w-6 h-6 text-purple-500" />
        },
        {
            title: "Génération par lots",
            desc: "Traitement ultra-rapide avec suivi de progression et export automatique en archive ZIP sécurisée.",
            icon: <Download className="w-6 h-6 text-green-500" />
        }
    ];

    return (
        <div className="min-h-screen p-4 md:p-8 pb-24 md:pb-8">
            <div className="max-w-6xl mx-auto">
                <Navbar />

                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="space-y-12"
                >
                    <header className="text-center max-w-3xl mx-auto">
                        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-bold uppercase tracking-widest mb-6">
                            <Shield className="w-3.5 h-3.5" /> Puissance & Sécurité
                        </motion.div>
                        <motion.h1 variants={itemVariants} className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
                            Des fonctionnalités <span className="text-primary tracking-tight">pensées pour vous.</span>
                        </motion.h1>
                        <motion.p variants={itemVariants} className="text-lg text-gray-500 font-medium">
                            Namster combine simplicité d'utilisation et puissance de traitement pour vous offrir le meilleur générateur d'invitations du marché.
                        </motion.p>
                    </header>

                    <section className="grid md:grid-cols-2 gap-6">
                        {featuresList.map((f, i) => (
                            <motion.div key={i} variants={itemVariants}>
                                <Card className="h-full group hover:bg-white/60 transition-all duration-500">
                                    <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                                        {f.icon}
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900 mb-3">{f.title}</h2>
                                    <p className="text-gray-500 font-medium leading-relaxed">{f.desc}</p>
                                </Card>
                            </motion.div>
                        ))}
                    </section>

                    <section className="relative">
                        <div className="absolute inset-0 bg-primary/5 rounded-3xl -rotate-1" />
                        <motion.div
                            variants={itemVariants}
                            className="relative glass-card p-8 md:p-12 border border-white/60 shadow-2xl overflow-hidden"
                        >
                            <div className="grid lg:grid-cols-2 gap-12 items-center">
                                <div>
                                    <h2 className="text-3xl font-black text-gray-900 mb-6 flex items-center gap-3">
                                        <MessageSquare className="w-8 h-8 text-primary" /> Un Feedback ?
                                    </h2>
                                    <p className="text-gray-500 font-medium mb-8">
                                        Votre avis nous aide à faire évoluer Namster. Une idée de fonctionnalité ou un bug à signaler ? Utilisez ce formulaire.
                                    </p>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 text-sm font-bold text-primary">
                                            <Sparkles className="w-4 h-4" /> Réponse sous 24h garantie
                                        </div>
                                        <div className="flex items-center gap-3 text-sm font-bold text-gray-400">
                                            <Shield className="w-4 h-4" /> Vos données restent privées
                                        </div>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <input
                                            type="text"
                                            value={feedback.name}
                                            onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
                                            className="glass-input px-4 py-3 rounded-xl text-sm font-medium w-full"
                                            placeholder="Nom complet"
                                        />
                                        <input
                                            type="email"
                                            value={feedback.email}
                                            onChange={(e) => setFeedback({ ...feedback, email: e.target.value })}
                                            className="glass-input px-4 py-3 rounded-xl text-sm font-medium w-full"
                                            placeholder="Email"
                                        />
                                    </div>
                                    <textarea
                                        rows="4"
                                        value={feedback.message}
                                        onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
                                        className="glass-input px-4 py-4 rounded-xl text-sm font-medium w-full resize-none"
                                        placeholder="Comment pouvons-nous vous aider ?"
                                    />
                                    <Button
                                        type="submit"
                                        className={`w-full py-4 flex items-center justify-center gap-2 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Envoi...' : 'Envoyer le Message'} <Send className="w-4 h-4" />
                                    </Button>

                                    {status && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="p-3 bg-primary/10 border border-primary/20 rounded-lg text-xs font-bold text-primary text-center"
                                        >
                                            {status}
                                        </motion.div>
                                    )}
                                </form>
                            </div>
                        </motion.div>
                    </section>
                </motion.div>

                <footer className="mt-20 py-8 border-t border-gray-100 text-center text-sm font-medium text-gray-400">
                    <p>© {new Date().getFullYear()} <span className="text-primary">Namster</span> Premium. Développé par Nisan-Galilée Kazadi.</p>
                </footer>
            </div>
        </div>
    );
};

export default Features;

