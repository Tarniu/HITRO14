/**
 * NEGOTIATION THREAD
 * 
 * Mini-chat for client-PM negotiation about Change Orders
 */

import React, { useState } from 'react';
import { Send, X, User, Briefcase } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Badge } from '../ui/badge';
import { useI18n } from '../../contexts/I18nContext';
import { NegotiationMessage } from '../../types/clientApproval';

interface NegotiationThreadProps {
  changeOrderId: string;
  clientId: string;
  clientName: string;
  onClose: () => void;
  onSendMessage: (message: string) => void;
  existingMessages?: NegotiationMessage[];
}

export function NegotiationThread({
  changeOrderId,
  clientId,
  clientName,
  onClose,
  onSendMessage,
  existingMessages = [],
}: NegotiationThreadProps) {
  const { locale } = useI18n();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSend() {
    if (!message.trim()) return;

    setSending(true);
    try {
      await onSendMessage(message);
      setMessage('');
      
      // In real app, this would trigger a notification to PM
      alert(locale === 'pl'
        ? 'Wiadomość wysłana! PM otrzyma powiadomienie.'
        : 'Message sent! PM will be notified.');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSending(false);
    }
  }

  // Mock messages for demo
  const demoMessages: NegotiationMessage[] = [
    {
      id: 'msg-1',
      changeOrderId,
      senderId: 'PM-001',
      senderName: 'Anna Kowalska',
      senderType: 'PM',
      message: locale === 'pl'
        ? 'Witam! Rozumiem Pani obawy dotyczące kosztów podróży. Czy mogę zaproponować alternatywę - przeniesienie sesji do Warszawy zamiast Krakowa?'
        : 'Hello! I understand your concerns about travel costs. Can I propose an alternative - moving the shoot to Warsaw instead of Krakow?',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      isRead: true,
    },
    ...existingMessages,
  ];

  const [messages, setMessages] = useState<NegotiationMessage[]>(demoMessages);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {locale === 'pl' ? 'Negocjacje z Project Managerem' : 'Negotiation with Project Manager'}
          </DialogTitle>
          <DialogDescription>
            {locale === 'pl'
              ? 'Omów alternatywy i znajdź najlepsze rozwiązanie'
              : 'Discuss alternatives and find the best solution'}
          </DialogDescription>
        </DialogHeader>

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto space-y-4 py-4">
          {messages.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-gray-600">
                {locale === 'pl'
                  ? 'Brak wiadomości. Rozpocznij konwersację poniżej.'
                  : 'No messages yet. Start the conversation below.'}
              </p>
            </Card>
          ) : (
            messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isOwnMessage={msg.senderType === 'CLIENT'}
                locale={locale}
              />
            ))
          )}
        </div>

        {/* Input Area */}
        <div className="border-t pt-4 space-y-3">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={locale === 'pl'
              ? 'Napisz wiadomość do PM...'
              : 'Write a message to PM...'}
            rows={3}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              {locale === 'pl' ? 'Zamknij' : 'Close'}
            </Button>
            <Button
              onClick={handleSend}
              disabled={!message.trim() || sending}
              className="flex-1"
            >
              {sending ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  {locale === 'pl' ? 'Wysyłanie...' : 'Sending...'}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  {locale === 'pl' ? 'Wyślij' : 'Send'}
                </>
              )}
            </Button>
          </div>

          {/* Quick Suggestions */}
          <div className="flex gap-2 flex-wrap">
            <p className="text-xs text-gray-600 w-full mb-1">
              {locale === 'pl' ? 'Szybkie odpowiedzi:' : 'Quick replies:'}
            </p>
            {[
              locale === 'pl' ? 'Czy możemy zmienić datę?' : 'Can we change the date?',
              locale === 'pl' ? 'Jakie są inne opcje?' : 'What are other options?',
              locale === 'pl' ? 'Czy mogę otrzymać zniżkę?' : 'Can I get a discount?',
            ].map((suggestion, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => setMessage(suggestion)}
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================================
// MESSAGE BUBBLE
// ============================================================================

interface MessageBubbleProps {
  message: NegotiationMessage;
  isOwnMessage: boolean;
  locale: string;
}

function MessageBubble({ message, isOwnMessage, locale }: MessageBubbleProps) {
  const senderIcon = message.senderType === 'CLIENT' ? User : Briefcase;
  const SenderIcon = senderIcon;

  return (
    <div className={`flex gap-3 ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
        message.senderType === 'CLIENT' 
          ? 'bg-indigo-100 text-indigo-600'
          : 'bg-green-100 text-green-600'
      }`}>
        <SenderIcon className="h-5 w-5" />
      </div>

      {/* Message Content */}
      <div className={`flex-1 max-w-md ${isOwnMessage ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-gray-900">
            {message.senderName}
          </span>
          <Badge variant="secondary" className="text-xs">
            {message.senderType === 'CLIENT' 
              ? (locale === 'pl' ? 'Klient' : 'Client')
              : 'PM'}
          </Badge>
        </div>

        <Card className={`p-3 ${
          isOwnMessage 
            ? 'bg-indigo-600 text-white'
            : 'bg-gray-100 text-gray-900'
        }`}>
          <p className="text-sm whitespace-pre-wrap">{message.message}</p>
        </Card>

        <p className="text-xs text-gray-500 mt-1">
          {new Date(message.createdAt).toLocaleString(locale === 'pl' ? 'pl-PL' : 'en-US', {
            hour: '2-digit',
            minute: '2-digit',
            month: 'short',
            day: 'numeric',
          })}
        </p>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-2 space-y-1">
            {message.attachments.map((att, idx) => (
              <Card key={idx} className="p-2 text-xs">
                <a
                  href={att.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:underline"
                >
                  <span>📎</span>
                  <span>{att.name}</span>
                </a>
              </Card>
            ))}
          </div>
        )}

        {/* Proposed Action */}
        {message.proposedAction && (
          <Card className="p-2 mt-2 bg-blue-50 border-blue-200">
            <p className="text-xs font-medium text-blue-900">
              {locale === 'pl' ? 'Proponowana akcja:' : 'Proposed action:'}{' '}
              {message.proposedAction}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
