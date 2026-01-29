import { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles, Loader, MessageCircle, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AIContext, 
  AIMessage, 
  AIQuickAction, 
  getQuickActionsForContext, 
  sendAIMessage 
} from '../services/aiAssistantService';

type AIAssistantPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  context: AIContext;
  onAction?: (actionType: string, data: any) => void;
};

export function AIAssistantPanel({ isOpen, onClose, context, onAction }: AIAssistantPanelProps) {
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickActions = getQuickActionsForContext(context);

  // Initialize with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: AIMessage = {
        id: 'welcome',
        role: 'assistant',
        content: getWelcomeMessage(context),
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, context]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isLoading) return;

    // Add user message
    const userMessage: AIMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Get AI response
      const aiResponse = await sendAIMessage(message, context, messages);
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('AI error:', error);
      const errorMessage: AIMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: AIQuickAction) => {
    handleSendMessage(action.prompt);
  };

  const handleActionButton = (actionType: string, data: any) => {
    if (onAction) {
      onAction(actionType, data);
    }
  };

  const handleCopyMessage = async (messageId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Panel */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-xl bg-white shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-indigo-600">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg text-white">AI Producer</h2>
                <p className="text-sm text-purple-100">
                  {getContextLabel(context)}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Actions */}
          {quickActions.length > 0 && (
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <p className="text-xs text-gray-600 mb-3">Quick Actions</p>
              <div className="grid grid-cols-1 gap-2">
                {quickActions.map(action => (
                  <button
                    key={action.id}
                    onClick={() => handleQuickAction(action)}
                    disabled={isLoading}
                    className="flex items-start gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    <span className="text-2xl mt-0.5">{action.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 group-hover:text-purple-900">
                        {action.label}
                      </p>
                      <p className="text-xs text-gray-500 group-hover:text-purple-700">
                        {action.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(message => (
              <MessageBubble
                key={message.id}
                message={message}
                onActionClick={handleActionButton}
                onCopy={handleCopyMessage}
                isCopied={copiedMessageId === message.id}
              />
            ))}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="bg-gray-100 rounded-lg p-3 max-w-[80%]">
                  <div className="flex items-center gap-2">
                    <Loader className="w-4 h-4 animate-spin text-gray-600" />
                    <span className="text-sm text-gray-600">Thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                placeholder="Ask me anything..."
                disabled={isLoading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:bg-gray-50"
              />
              <button
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isLoading}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              AI suggestions are automated and should be reviewed before applying.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// ========== MESSAGE BUBBLE COMPONENT ==========

type MessageBubbleProps = {
  message: AIMessage;
  onActionClick: (actionType: string, data: any) => void;
  onCopy: (messageId: string, content: string) => void;
  isCopied: boolean;
};

function MessageBubble({ message, onActionClick, onCopy, isCopied }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
      )}

      <div className={`flex flex-col gap-2 max-w-[80%] ${isUser ? 'items-end' : ''}`}>
        {/* Message content */}
        <div
          className={`rounded-lg p-3 ${
            isUser
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          <div className="text-sm whitespace-pre-wrap">{message.content}</div>

          {/* Timestamp */}
          <div className={`text-xs mt-1 ${isUser ? 'text-purple-200' : 'text-gray-500'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        {/* Copy button for assistant messages */}
        {!isUser && (
          <button
            onClick={() => onCopy(message.id, message.content)}
            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            {isCopied ? (
              <>
                <Check className="w-3 h-3 text-green-600" />
                <span className="text-green-600">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}

        {/* Action buttons */}
        {message.actions && message.actions.length > 0 && (
          <div className="flex flex-col gap-2 w-full">
            {message.actions.map(action => (
              <button
                key={action.id}
                onClick={() => onActionClick(action.type, action.data)}
                className="px-4 py-2 bg-white border-2 border-purple-300 text-purple-700 rounded-lg hover:bg-purple-50 hover:border-purple-400 transition-all text-sm flex items-center justify-center gap-2"
              >
                {getActionIcon(action.type)}
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ========== HELPER FUNCTIONS ==========

function getWelcomeMessage(context: AIContext): string {
  switch (context.type) {
    case 'filmshop':
      return `👋 Hi! I'm your AI Producer assistant.\n\nI can help you choose the perfect video package for your SaaS product. Just tell me about:\n\n• What your product does\n• Where you'll use the video\n• Your main goal (trials, sales, education)\n\nOr click a quick action above to get started!`;
    
    case 'wizard':
      return `👋 Hi! I'm here to help you with your order.\n\nI can:\n\n✨ Generate a professional brief from your notes\n📦 Suggest the best package for your needs\n📅 Estimate timeline and deliverables\n\nWhat would you like help with?`;
    
    case 'order_client':
      return `👋 Hi! I'm your project assistant.\n\nI can help you:\n\n📊 Understand your project status\n⏰ Get delivery estimates\n🔄 Learn about making changes\n\nJust ask me anything about your project!`;
    
    case 'order_admin':
      return `👋 Hi! I'm your AI Producer assistant.\n\nI can help with:\n\n⚡ Timeline optimization\n🔄 Alternative scheduling (rush → standard)\n✂️ Scope reduction for budget\n🎯 Task optimization\n💬 Client communication drafts\n\nWhat do you need help with?`;
    
    default:
      return `👋 Hi! I'm your AI Assistant. How can I help you today?`;
  }
}

function getContextLabel(context: AIContext): string {
  switch (context.type) {
    case 'filmshop':
      return 'Package Selection Assistant';
    case 'wizard':
      return 'Order Creation Assistant';
    case 'order_client':
      return 'Project Assistant';
    case 'order_admin':
      return 'Production Management';
    default:
      return 'AI Assistant';
  }
}

function getActionIcon(actionType: string) {
  switch (actionType) {
    case 'use_package_suggestion':
      return '📦';
    case 'use_brief':
      return '✍️';
    case 'use_timeline':
      return '📅';
    case 'use_scope_reduction':
      return '✂️';
    case 'send_to_client':
      return '💬';
    case 'add_to_description':
      return '➕';
    case 'apply_task_changes':
      return '🎯';
    default:
      return '✓';
  }
}
