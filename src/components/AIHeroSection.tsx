import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, TrendingDown, Zap, Target, Send, MessageCircle, ArrowRight, DollarSign } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';
import { sendAIMessage, AIMessage } from '../services/aiAssistantService';

type AIHeroSectionProps = {
  packages: any[];
  onPackageSelect: (packageId: string) => void;
};

const quickPrompts = {
  pl: [
    {
      icon: <DollarSign className="w-4 h-4" />,
      text: "Jaki pakiet dla budżetu 10k PLN?",
      prompt: "Mam budżet około 10000 PLN. Jaki pakiet będzie najlepszy dla promowania mojego SaaS?"
    },
    {
      icon: <Target className="w-4 h-4" />,
      text: "Chcę zwiększyć trial conversion",
      prompt: "Potrzebuję video, które zwiększy trial conversion. Co polecasz?"
    },
    {
      icon: <Zap className="w-4 h-4" />,
      text: "Najszybsze wdrożenie",
      prompt: "Który pakiet mogę dostać najszybciej? Zależy mi na czasie."
    },
    {
      icon: <TrendingDown className="w-4 h-4" />,
      text: "Najlepsze ROI dla startupa",
      prompt: "Jestem startupem pre-seed. Jaki pakiet da mi najlepsze ROI przy minimalnym budżecie?"
    }
  ],
  en: [
    {
      icon: <DollarSign className="w-4 h-4" />,
      text: "Best package for $2.5k budget?",
      prompt: "I have a budget of around $2500. Which package would be best for promoting my SaaS?"
    },
    {
      icon: <Target className="w-4 h-4" />,
      text: "Increase trial conversion",
      prompt: "I need a video that will increase trial conversion. What do you recommend?"
    },
    {
      icon: <Zap className="w-4 h-4" />,
      text: "Fastest delivery",
      prompt: "Which package can I get the fastest? Time is critical."
    },
    {
      icon: <TrendingDown className="w-4 h-4" />,
      text: "Best ROI for startup",
      prompt: "I'm a pre-seed startup. Which package gives me the best ROI on minimal budget?"
    }
  ]
};

export function AIHeroSection({ packages, onPackageSelect }: AIHeroSectionProps) {
  const { language } = useI18n();
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const prompts = language === 'pl' ? quickPrompts.pl : quickPrompts.en;

  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isExpanded]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || inputValue.trim();
    if (!messageToSend) return;

    // Add user message
    const userMessage: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageToSend,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Send to AI
      const response = await sendAIMessage(messageToSend, { type: 'filmshop', packages }, messages);
      setMessages(prev => [...prev, response]);
    } catch (error) {
      console.error('AI error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setIsExpanded(true);
    setTimeout(() => {
      handleSendMessage(prompt);
    }, 300);
  };

  const handleActionClick = (action: any) => {
    if (action.type === 'use_package_suggestion' && action.data?.packageId) {
      onPackageSelect(action.data.packageId);
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-violet-950 via-purple-900 to-indigo-950 text-white py-20 md:py-32">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(0,0,0,0))]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 border border-purple-400/30 rounded-full mb-6 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-purple-300" />
            <span className="text-sm text-purple-200">
              {language === 'pl' ? 'AI Producer - Dobierz pakiet w 30 sekund' : 'AI Producer - Find your package in 30 seconds'}
            </span>
          </div>

          <h2 className="text-4xl md:text-6xl mb-4 tracking-tight">
            {language === 'pl' ? (
              <>
                Nie wiesz, który pakiet?<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                  Zapytaj AI Producenta
                </span>
              </>
            ) : (
              <>
                Not sure which package?<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                  Ask the AI Producer
                </span>
              </>
            )}
          </h2>

          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto">
            {language === 'pl'
              ? 'Powiedz nam czego potrzebujesz, a AI pomoże Ci wybrać pakiet idealny dla Twojego budżetu i celów biznesowych.'
              : 'Tell us what you need, and AI will help you choose the perfect package for your budget and business goals.'}
          </p>
        </motion.div>

        {/* AI Chat Interface */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <div className="relative">
            {/* Glassmorphism card */}
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl overflow-hidden">
              
              {!isExpanded ? (
                // Collapsed state - Big CTA with quick prompts
                <div className="p-8 md:p-12">
                  <div className="flex items-center justify-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm text-gray-300">
                        {language === 'pl' ? 'AI Producer' : 'AI Producer'}
                      </div>
                      <div className="text-xs text-gray-400">
                        {language === 'pl' ? 'Online i gotowy do pomocy' : 'Online and ready to help'}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsExpanded(true)}
                    className="w-full mb-6 group"
                  >
                    <div className="bg-white/5 hover:bg-white/10 border border-white/20 rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:border-purple-400/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Sparkles className="w-5 h-5 text-purple-400" />
                          <span className="text-lg text-white">
                            {language === 'pl' ? 'Kliknij i zapytaj AI...' : 'Click and ask AI...'}
                          </span>
                        </div>
                        <ArrowRight className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </button>

                  {/* Quick prompts grid */}
                  <div className="text-sm text-gray-400 mb-4">
                    {language === 'pl' ? 'Lub wybierz gotowe pytanie:' : 'Or choose a quick question:'}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {prompts.map((prompt, idx) => (
                      <motion.button
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.6 + idx * 0.1 }}
                        onClick={() => handleQuickPrompt(prompt.prompt)}
                        className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-400/50 rounded-xl p-4 text-left transition-all duration-300 hover:scale-[1.02] group"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-purple-500/30 transition-colors">
                            {prompt.icon}
                          </div>
                          <span className="text-sm text-gray-200 group-hover:text-white transition-colors">
                            {prompt.text}
                          </span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ) : (
                // Expanded state - Full chat
                <div className="flex flex-col h-[600px]">
                  {/* Chat header */}
                  <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-sm text-white">AI Producer</div>
                        <div className="text-xs text-gray-400 flex items-center gap-1">
                          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                          {language === 'pl' ? 'Odpowiada...' : 'Responding...'}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsExpanded(false)}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      <span className="text-sm">
                        {language === 'pl' ? 'Zwiń' : 'Minimize'}
                      </span>
                    </button>
                  </div>

                  {/* Messages area */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    <AnimatePresence>
                      {messages.map((message) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                              message.role === 'user'
                                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                                : 'bg-white/10 text-gray-100'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                            
                            {/* Action buttons */}
                            {message.actions && message.actions.length > 0 && (
                              <div className="mt-3 space-y-2">
                                {message.actions.map((action) => (
                                  <button
                                    key={action.id}
                                    onClick={() => handleActionClick(action)}
                                    className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                                  >
                                    <Sparkles className="w-4 h-4" />
                                    {action.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {isLoading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex justify-start"
                      >
                        <div className="bg-white/10 rounded-2xl px-4 py-3">
                          <div className="flex gap-1">
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      </motion.div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input area */}
                  <div className="p-6 border-t border-white/10">
                    <div className="flex gap-3">
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder={language === 'pl' ? 'Opisz czego potrzebujesz...' : 'Describe what you need...'}
                        className="flex-1 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400/50 focus:bg-white/10 transition-all"
                      />
                      <button
                        onClick={() => handleSendMessage()}
                        disabled={!inputValue.trim() || isLoading}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl transition-all hover:scale-105 flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quick prompts when expanded */}
                    {messages.length === 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {prompts.slice(0, 2).map((prompt, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(prompt.prompt)}
                            className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-400/50 rounded-lg px-3 py-2 text-gray-300 hover:text-white transition-all"
                          >
                            {prompt.text}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Floating particles effect */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-purple-500/30 rounded-full blur-2xl animate-pulse" />
            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-pink-500/30 rounded-full blur-2xl animate-pulse delay-1000" />
          </div>
        </motion.div>

        {/* Trust indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-6 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-400" />
              <span>{language === 'pl' ? 'Odpowiedź w 5 sekund' : '5-second response'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-purple-400" />
              <span>{language === 'pl' ? 'Dopasowane do budżetu' : 'Budget-matched'}</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-purple-400" />
              <span>{language === 'pl' ? 'Bez ukrytych kosztów' : 'No hidden costs'}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}