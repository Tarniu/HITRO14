/**
 * HITRO v1.0.0 "Concierge" — Rules of the Game Step UI Components
 * SLA, no-show policy, blockers, acceptance, decline reasons
 */

import { Clock, TrendingUp, ShieldAlert, Handshake, UserX, XCircle, ExternalLink, ChevronDown, CreditCard, FileText, Image, CheckCircle2 } from 'lucide-react';
import { RuleCardData, BLOCKER_PREVIEW_DATA } from '../../../utils/rulesHelpers';

// Icon map
const ICON_MAP: Record<string, any> = {
  Clock,
  TrendingUp,
  ShieldAlert,
  Handshake,
  UserX,
  XCircle,
  CreditCard,
  FileText,
  Image,
  CheckCircle2,
};

// ============================================
// RULE CARD
// ============================================

interface RuleCardProps {
  rule: RuleCardData;
  language: 'pl' | 'en';
  onLearnMore: () => void;
}

export function RuleCard({ rule, language, onLearnMore }: RuleCardProps) {
  const IconComponent = ICON_MAP[rule.icon] || Clock;
  const title = language === 'pl' ? rule.titlePL : rule.titleEN;
  const descriptions = language === 'pl' ? rule.descriptionPL : rule.descriptionEN;
  const hasLearnMore = language === 'pl' ? !!rule.learnMorePL : !!rule.learnMoreEN;

  return (
    <div className="bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-blue-300 transition-all">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
          <IconComponent className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        {descriptions.map((desc, index) => (
          <p key={index} className="text-sm text-gray-700">
            {desc}
          </p>
        ))}
      </div>

      {hasLearnMore && (
        <button
          onClick={onLearnMore}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          {language === 'pl' ? 'Dowiedz się więcej' : 'Learn more'}
          <ExternalLink className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

// ============================================
// RULE CARDS GRID
// ============================================

interface RuleCardsGridProps {
  rules: RuleCardData[];
  language: 'pl' | 'en';
  onLearnMore: (ruleId: string) => void;
}

export function RuleCardsGrid({ rules, language, onLearnMore }: RuleCardsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {rules.map((rule) => (
        <RuleCard
          key={rule.id}
          rule={rule}
          language={language}
          onLearnMore={() => onLearnMore(rule.id)}
        />
      ))}
    </div>
  );
}

// ============================================
// ACCEPTANCE CHECKBOX
// ============================================

interface AcceptanceCheckboxProps {
  checked: boolean;
  language: 'pl' | 'en';
  onChange: () => void;
}

export function AcceptanceCheckbox({ checked, language, onChange }: AcceptanceCheckboxProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onChange();
  };

  return (
    <div className={`p-5 rounded-xl border-2 transition-all ${checked ? 'border-green-400 bg-green-50' : 'border-gray-300 bg-gray-50'}`}>
      <button
        onClick={handleClick}
        type="button"
        className="w-full flex items-start gap-3 text-left"
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => {
            e.stopPropagation();
          }}
          readOnly
          className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500 mt-0.5 flex-shrink-0 pointer-events-none"
        />
        <div className="flex-1">
          <p className="font-semibold text-gray-900 mb-1">
            {language === 'pl'
              ? 'Rozumiem i akceptuję zasady współpracy w HITRO.'
              : 'I understand and accept the rules of collaboration in HITRO.'}
          </p>
          <p className="text-sm text-gray-600">
            {language === 'pl'
              ? 'Zależy nam na partnerskiej pracy i klarowności.'
              : 'We care about partnership and clarity.'}
          </p>
        </div>
      </button>
    </div>
  );
}

// ============================================
// QUICK FAQ ACCORDION
// ============================================

interface QuickFAQAccordionProps {
  faqs: Array<{
    id: string;
    questionPL: string;
    questionEN: string;
    answerPL: string;
    answerEN: string;
  }>;
  language: 'pl' | 'en';
}

export function QuickFAQAccordion({ faqs, language }: QuickFAQAccordionProps) {
  const [openFaq, setOpenFaq] = React.useState<string | null>(null);

  return (
    <div className="space-y-3">
      <h3 className="font-bold text-gray-900 mb-3">
        {language === 'pl' ? 'Częste pytania' : 'FAQ'}
      </h3>

      {faqs.map((faq) => {
        const isOpen = openFaq === faq.id;
        const question = language === 'pl' ? faq.questionPL : faq.questionEN;
        const answer = language === 'pl' ? faq.answerPL : faq.answerEN;

        return (
          <div
            key={faq.id}
            className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden"
          >
            <button
              onClick={() => setOpenFaq(isOpen ? null : faq.id)}
              className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
            >
              <span className="font-medium text-gray-900">{question}</span>
              <ChevronDown
                className={`w-5 h-5 text-gray-500 transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="p-4 pt-0 text-sm text-gray-700">
                {answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ============================================
// RULE DRAWER (Modal with details)
// ============================================

interface RuleDrawerProps {
  open: boolean;
  title: string;
  content: string;
  language: 'pl' | 'en';
  onClose: () => void;
}

export function RuleDrawer({ open, title, content, language, onClose }: RuleDrawerProps) {
  if (!open) return null;

  // Split content by double newlines for paragraphs
  const paragraphs = content.split('\n\n').filter((p) => p.trim());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-2xl text-gray-600">×</span>
          </button>
        </div>

        <div className="p-6">
          <div className="prose prose-sm max-w-none space-y-4">
            {paragraphs.map((paragraph, index) => {
              // Handle markdown bold (**text**)
              const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
              
              return (
                <div key={index} className="text-gray-700">
                  {parts.map((part, i) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return (
                        <strong key={i} className="font-bold text-gray-900">
                          {part.slice(2, -2)}
                        </strong>
                      );
                    }
                    // Split by newlines within paragraph
                    return part.split('\n').map((line, j) => (
                      <span key={`${i}-${j}`}>
                        {line}
                        {j < part.split('\n').length - 1 && <br />}
                      </span>
                    ));
                  })}
                </div>
              );
            })}
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            {language === 'pl' ? 'Zamknij' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// BLOCKER PREVIEW CARD (for "What blocks work")
// ============================================

interface BlockerPreviewCardProps {
  language: 'pl' | 'en';
}

export function BlockerPreviewCard({ language }: BlockerPreviewCardProps) {
  const blockers = Object.values(BLOCKER_PREVIEW_DATA);

  return (
    <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <h4 className="font-semibold text-gray-900 mb-3 text-sm">
        {language === 'pl' ? 'Jak wygląda blokada w UI:' : 'How a block looks in UI:'}
      </h4>

      <div className="space-y-2">
        {blockers.map((blocker, index) => {
          const IconComponent = ICON_MAP[blocker.icon] || ShieldAlert;
          const colorClasses = {
            red: 'bg-red-50 border-red-200 text-red-700',
            yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
            orange: 'bg-orange-50 border-orange-200 text-orange-700',
            blue: 'bg-blue-50 border-blue-200 text-blue-700',
          };

          const colorClass = colorClasses[blocker.color as keyof typeof colorClasses] || colorClasses.red;

          return (
            <div
              key={index}
              className={`flex items-center gap-2 p-2 rounded-lg border ${colorClass}`}
            >
              <IconComponent className="w-4 h-4 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-semibold">
                  {language === 'pl' ? blocker.titlePL : blocker.titleEN}
                </p>
                <p className="text-xs opacity-80">
                  {language === 'pl' ? blocker.descriptionPL : blocker.descriptionEN}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// React import for useState
import React from 'react';
