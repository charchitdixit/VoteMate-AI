import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import axios from 'axios';
import { Send, X, Cpu, Zap, Trash2, Shield, ExternalLink, Settings, Moon, Sun, Monitor, Maximize, Copy, Check, Mic, MicOff, ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Quick-start options shown in the welcome card ──────────────────────────
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const QUICK_OPTIONS = [
    { icon: '📝', label: 'How do I register to vote?', query: 'How do I register to vote?' },
    { icon: '📄', label: 'Documents required', query: 'Documents required for voting' },
    { icon: '🗓️', label: 'Upcoming elections', query: 'Upcoming elections' },
];

// ── Standalone Welcome Card ────────────────────────────────────────────────
const WelcomeCard = ({ onOptionClick }) => (
    <div className="welcome-card animate-fade-in">
        <div className="welcome-avatar">
            <span>🗳️</span>
        </div>
        <h2 className="welcome-title">Hi there! 👋</h2>
        <p className="welcome-subtitle">
            I can help you with voting &amp; elections in India.<br />
            What would you like to do today?
        </p>

        <div className="welcome-options" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {QUICK_OPTIONS.map((opt) => (
                <button
                    key={opt.label}
                    className="welcome-option-btn"
                    onClick={() => onOptionClick(opt.query)}
                >
                    <span className="welcome-option-icon">{opt.icon}</span>
                    <span className="welcome-option-label">{opt.label}</span>
                </button>
            ))}
        </div>

        <a
            href="https://www.nvsp.in"
            target="_blank"
            rel="noopener noreferrer"
            className="welcome-nvsp-btn"
        >
            <ExternalLink size={13} />
            Visit NVSP Portal
        </a>
    </div>
);

// ── Main Chatbot Component ────────────────────────────────────────────────
const Chatbot = ({ isOpen, onClose }) => {
    const [showWelcome, setShowWelcome] = useState(true);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [theme, setTheme] = useState('system');
    const [chatSize, setChatSize] = useState('medium');
    const [copiedIndex, setCopiedIndex] = useState(null);
    const [agentMode, setAgentMode] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(false);
    const voiceEnabledRef = useRef(voiceEnabled);

    useEffect(() => {
        voiceEnabledRef.current = voiceEnabled;
    }, [voiceEnabled]);

    const [isListening, setIsListening] = useState(false);
    const [sourcesExpanded, setSourcesExpanded] = useState(false);

    const chatContainerRef = useRef(null);
    const textareaRef = useRef(null);
    const recognitionRef = useRef(null);

    // Initialize Theme and Voices
    useEffect(() => {
        const savedTheme = localStorage.getItem('voterai-theme') || 'system';
        setTheme(savedTheme);
        applyTheme(savedTheme);

        // Pre-load voices for TTS
        if ('speechSynthesis' in window) {
            window.speechSynthesis.getVoices();
            const handleVoicesChanged = () => window.speechSynthesis.getVoices();
            window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
            return () => {
                window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
                window.speechSynthesis.cancel();
            };
        }
    }, []);

    const applyTheme = (t) => {
        if (t === 'dark') {
            document.documentElement.removeAttribute('data-theme');
        } else if (t === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
        } else {
            // System
            const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
            if (prefersLight) {
                document.documentElement.setAttribute('data-theme', 'light');
            } else {
                document.documentElement.removeAttribute('data-theme');
            }
        }
    };

    const handleThemeChange = (newTheme) => {
        setTheme(newTheme);
        localStorage.setItem('voterai-theme', newTheme);
        applyTheme(newTheme);
    };

    // Voice Assistant Functions
    const startListening = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert('Speech recognition not supported in this browser.');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onstart = () => {
            setIsListening(true);
        };

        recognitionRef.current.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
        };

        recognitionRef.current.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current.start();
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    };

    // Text-to-Speech for bot responses
    const speakText = (text, lang = 'en-US') => {
        if ('speechSynthesis' in window) {
            // Cancel any ongoing speech
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;

            // Try to find a matching voice for the language
            const voices = window.speechSynthesis.getVoices();
            // Look for an exact match first, then a prefix match
            let voice = voices.find(v => v.lang === lang);
            if (!voice) {
                voice = voices.find(v => v.lang.startsWith(lang.split('-')[0]));
            }
            
            if (voice) {
                utterance.voice = voice;
            }

            // Optional: Adjust rate/pitch for better naturalness
            utterance.rate = 1.0;
            utterance.pitch = 1.0;

            window.speechSynthesis.speak(utterance);
        }
    };

    // Auto-scroll on new messages
    useLayoutEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages, isLoading]);

    // Textarea auto-resize
    const handleInput = (e) => {
        setInput(e.target.value);
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
        }
    };

    const handleClose = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        onClose();
    };

    const handleClear = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setMessages([]);
        setShowWelcome(true);
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
    };

    const handleCopy = (text, idx) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(idx);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    // Core send logic
    const handleSendMessage = async (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }

        const msgText = (text || input).trim();
        if (!msgText || isLoading) return;

        setShowWelcome(false);
        setInput('');
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
        setMessages(prev => [...prev, { role: 'user', content: msgText, timestamp: new Date() }]);
        setIsLoading(true);

        try {
            const res = await axios.post(`${API_BASE_URL}/api/chat`, {
                message: msgText,
                agentMode: agentMode,
                voiceEnabled: voiceEnabledRef.current,
            });

            const { content, thought, lang } = res.data;

            setTimeout(() => {
                setMessages(prev => [...prev, {
                    role: 'bot',
                    content: content || 'Sorry, I could not process that.',
                    thought,
                    timestamp: new Date(),
                }]);
                setIsLoading(false);
                if (voiceEnabledRef.current) {
                    speakText(content || 'Sorry, I could not process that.', lang || 'en-US');
                }
            }, 500);
        } catch {
            setMessages(prev => [...prev, {
                role: 'bot',
                content: 'Connection failed. Please check the server status.',
                timestamp: new Date(),
            }]);
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <motion.div 
            className={`chat-window size-${chatSize}`}
            drag={chatSize !== 'fullscreen'}
            dragConstraints={{ left: -500, right: 0, top: -500, bottom: 0 }}
            dragElastic={0.1}
            dragMomentum={false}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3 }}
        >
            {/* ── Header ───────────────────────────────────────────── */}
            <div className="chat-header">
                <div className="flex items-center gap-3">
                    <div className="chat-header-avatar">
                        <Cpu size={18} color="white" />
                    </div>
                    <div>
                        <h3 className="chat-header-title">VoterAI</h3>
                        <div className="chat-header-status">
                            <div className="status-dot"></div>
                            <span>Online · Electoral Assistant</span>
                        </div>
                    </div>
                </div>
                <div className="chat-header-actions">
                    <button 
                        onClick={() => setShowSettings(!showSettings)} 
                        className="chat-settings-btn" 
                        aria-label="Settings" 
                        style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <Settings size={18} />
                    </button>
                    <button onClick={handleClose} className="chat-close-btn" aria-label="Close">
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* ── Settings Panel ───────────────────────────────────── */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        transition={{ duration: 0.15 }}
                        className="chat-settings-panel"
                    >
                        <div className="setting-item">
                            <span className="setting-label">Agent Mode</span>
                            <button 
                                className={`setting-btn ${agentMode ? 'active' : ''}`} 
                                onClick={() => setAgentMode(!agentMode)}
                                style={{ width: 'auto', padding: '4px 12px' }}
                            >
                                {agentMode ? 'On' : 'Off'}
                            </button>
                        </div>

                        <div className="setting-item">
                            <span className="setting-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                                Voice Response
                            </span>
                            <button 
                                className={`setting-btn ${voiceEnabled ? 'active' : ''}`} 
                                onClick={() => {
                                    setVoiceEnabled(v => {
                                        if (v && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                                        return !v;
                                    });
                                }}
                                style={{ width: 'auto', padding: '4px 12px' }}
                            >
                                {voiceEnabled ? 'On' : 'Off'}
                            </button>
                        </div>

                        <div className="setting-item">
                            <span className="setting-label">Theme</span>
                            <div className="setting-btn-group">
                                <button className={`setting-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => handleThemeChange('light')}><Sun size={14} /></button>
                                <button className={`setting-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => handleThemeChange('dark')}><Moon size={14} /></button>
                                <button className={`setting-btn ${theme === 'system' ? 'active' : ''}`} onClick={() => handleThemeChange('system')}><Monitor size={14} /></button>
                            </div>
                        </div>
                        <div className="setting-item">
                            <span className="setting-label">Window Size</span>
                            <div className="setting-btn-group">
                                <button className={`setting-btn ${chatSize === 'small' ? 'active' : ''}`} onClick={() => setChatSize('small')}>S</button>
                                <button className={`setting-btn ${chatSize === 'medium' ? 'active' : ''}`} onClick={() => setChatSize('medium')}>M</button>
                                <button className={`setting-btn ${chatSize === 'fullscreen' ? 'active' : ''}`} onClick={() => setChatSize('fullscreen')}><Maximize size={14} /></button>
                            </div>
                        </div>
                        <div className="setting-item">
                            <span className="setting-label">Language</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Auto-detect ✨</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Body ─────────────────────────────────────────────── */}
            <div ref={chatContainerRef} className="chat-body custom-scrollbar">
                {showWelcome ? (
                    <WelcomeCard onOptionClick={handleSendMessage} />
                ) : (
                    <>
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`msg-row ${msg.role === 'user' ? 'msg-row--user' : 'msg-row--bot'}`}>
                                {msg.role === 'bot' && msg.thought && (
                                    <div className="thought-pill">
                                        <Zap size={9} />
                                        <span>{msg.thought}</span>
                                    </div>
                                )}

                                <div className={`message-card ${msg.role} animate-fade-in`}>
                                    {msg.role === 'bot' ? (
                                        <>
                                            <span className="bot-text" style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
                                            <button className="copy-btn" onClick={() => handleCopy(msg.content, idx)}>
                                                {copiedIndex === idx ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                                            </button>
                                        </>
                                    ) : (
                                        msg.content
                                    )}
                                    <div className="message-meta">
                                        {msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="msg-row msg-row--bot">
                                <div className="typing-indicator">
                                    <span></span><span></span><span></span>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Official Sources Section */}
                <div className="official-sources-section">
                    <button 
                        className="sources-toggle-btn"
                        onClick={() => setSourcesExpanded(!sourcesExpanded)}
                    >
                        <span>Official Sources</span>
                        {sourcesExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <AnimatePresence>
                        {sourcesExpanded && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                                className="sources-content"
                            >
                                <div className="sources-grid">
                                    <a 
                                        href="https://www.nvsp.in" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="source-link"
                                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                    >
                                        <ExternalLink size={14} />
                                        <span>National Voter Service Portal</span>
                                    </a>
                                    <a 
                                        href="https://eci.gov.in" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="source-link"
                                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                    >
                                        <ExternalLink size={14} />
                                        <span>Election Commission of India</span>
                                    </a>
                                    <a 
                                        href="https://www.eci.gov.in/voter/voter" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="source-link"
                                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                    >
                                        <ExternalLink size={14} />
                                        <span>Voter Helpline</span>
                                    </a>
                                    <a 
                                        href="https://www.aadhaar.gov.in" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="source-link"
                                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                    >
                                        <ExternalLink size={14} />
                                        <span>Aadhaar Portal</span>
                                    </a>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* ── Input Bar ────────────────────────────────────────── */}
            <div className="chat-footer">
                <div className="chat-input-row">
                    <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={handleInput}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                if (!isLoading) handleSendMessage();
                            }
                        }}
                        placeholder="Ask about voting, registration…"
                        className="chat-input custom-scrollbar"
                        disabled={isLoading}
                        rows={1}
                    />
                    <button
                        onClick={() => {
                            setVoiceEnabled(v => {
                                if (v && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                                return !v;
                            });
                        }}
                        className="chat-mic-btn"
                        aria-label="Toggle Voice Response"
                        title={voiceEnabled ? 'Voice Response: ON — click to turn off' : 'Voice Response: OFF — click to turn on'}
                        style={{
                            marginBottom: '4px',
                            marginRight: '4px',
                            color: voiceEnabled ? '#ffffff' : 'var(--text-secondary)',
                            background: voiceEnabled ? 'var(--accent-blue)' : 'transparent',
                            border: voiceEnabled ? '1.5px solid var(--accent-blue)' : '1.5px solid transparent',
                            borderRadius: '10px',
                            padding: '4px 8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '11px',
                            fontWeight: '600',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                        <span>{voiceEnabled ? 'Voice ON' : 'Voice'}</span>
                    </button>
                    <button
                        onClick={isListening ? stopListening : startListening}
                        className={`chat-mic-btn ${isListening ? 'listening' : ''}`}
                        aria-label="Voice Input"
                        style={{ marginBottom: '4px', marginRight: '8px' }}
                    >
                        {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                    </button>
                    <button
                        onClick={() => handleSendMessage()}
                        disabled={isLoading || !input.trim()}
                        className="chat-send-btn"
                        aria-label="Send"
                        style={{ marginBottom: '4px' }}
                    >
                        <Send size={16} />
                    </button>
                </div>

                <div className="chat-footer-meta">
                    <span className="flex items-center gap-1">
                        <Shield size={9} /> Secure session
                    </span>
                    <button onClick={handleClear} className="chat-clear-btn">
                        <Trash2 size={9} /> New chat
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default Chatbot;
