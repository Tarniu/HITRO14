/**
 * HITRO v1.0.0 "Concierge" — Rules of the Game Step
 * SLA, acceptance rules, no-show policy, decline reasons
 */

import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { OnboardingData } from '../TalentOnboardingWizard';
import { toast } from 'sonner';
import {
  RULE_CARDS,
  RULES_FAQ,
  getRulesAcceptedXP,
  areRulesAccepted,
} from '../../../utils/rulesHelpers';
import {
  RuleCardsGrid,
  AcceptanceCheckbox,
  QuickFAQAccordion,
  RuleDrawer,
  BlockerPreviewCard,
} from './RulesStep_UI';

interface RulesStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

export function RulesStep({ data, onUpdate }: RulesStepProps) {
  const { language } = useI18n();

  // Rules of the Game State
  const [rulesOfTheGame, setRulesOfTheGame] = useState(
    data.rulesOfTheGame || {
      rulesAccepted: false,
      acceptedAt: undefined,
      viewedRules: [],
    }
  );

  // UI State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentRule, setCurrentRule] = useState<string | null>(null);
  const [hasShownXPToast, setHasShownXPToast] = useState(false);

  // Update parent data whenever rules change
  useEffect(() => {
    onUpdate({ rulesOfTheGame });
  }, [rulesOfTheGame]);

  // Gamification: Show XP toast when rules are accepted
  useEffect(() => {
    if (!hasShownXPToast && rulesOfTheGame.rulesAccepted && rulesOfTheGame.acceptedAt) {
      const xp = getRulesAcceptedXP();
      toast.success(
        `+${xp} XP — ${language === 'pl' ? 'Zasady zaakceptowane!' : 'Rules accepted!'}`,
        {
          description:
            language === 'pl'
              ? 'Teraz wiesz, jak działamy — przejdźmy do preferencji.'
              : 'Now you know how we work — let\'s move on to preferences.',
          icon: '✅',
          duration: 4000,
        }
      );
      setHasShownXPToast(true);
    }
  }, [rulesOfTheGame, hasShownXPToast, language]);

  // Handlers
  const handleAcceptanceToggle = () => {
    setRulesOfTheGame((prev) => {
      const newAccepted = !prev.rulesAccepted;
      return {
        ...prev,
        rulesAccepted: newAccepted,
        acceptedAt: newAccepted ? new Date().toISOString() : undefined,
      };
    });
  };

  const handleLearnMore = (ruleId: string) => {
    setCurrentRule(ruleId);
    setDrawerOpen(true);

    // Track viewed rules (analytics)
    setRulesOfTheGame((prev) => {
      const viewedRules = prev.viewedRules || [];
      if (!viewedRules.includes(ruleId)) {
        return { ...prev, viewedRules: [...viewedRules, ruleId] };
      }
      return prev;
    });
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setCurrentRule(null);
  };

  // Get current rule data for drawer
  const currentRuleData = RULE_CARDS.find((r) => r.id === currentRule);
  const drawerTitle = currentRuleData
    ? language === 'pl'
      ? currentRuleData.titlePL
      : currentRuleData.titleEN
    : '';
  const drawerContent = currentRuleData
    ? language === 'pl'
      ? currentRuleData.learnMorePL || ''
      : currentRuleData.learnMoreEN || ''
    : '';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">
          {language === 'pl' ? 'Reguły gry' : 'Rules of the Game'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Zasady, które pomagają dowozić projekty bez chaosu.'
            : 'Rules that help deliver projects without chaos.'}
        </p>
      </div>

      <div className="space-y-6">
        {/* SECTION 1: Rule Cards */}
        <div>
          <RuleCardsGrid
            rules={RULE_CARDS}
            language={language}
            onLearnMore={handleLearnMore}
          />
        </div>

        {/* Blocker Preview (shown inline with "What blocks work" card) */}
        {currentRule === 'what_blocks_work' && !drawerOpen && (
          <BlockerPreviewCard language={language} />
        )}

        {/* SECTION 2: Acceptance Checkbox */}
        <div className="pt-4">
          <AcceptanceCheckbox
            checked={rulesOfTheGame.rulesAccepted || false}
            language={language}
            onChange={handleAcceptanceToggle}
          />
        </div>

        {/* Warning if not accepted */}
        {!rulesOfTheGame.rulesAccepted && (
          <div className="p-4 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800 font-medium">
              ⚠️ {language === 'pl'
                ? 'Musisz zaakceptować zasady, aby przejść dalej.'
                : 'You must accept the rules to proceed.'}
            </p>
          </div>
        )}

        {/* SECTION 3: FAQ Accordion (optional) */}
        <div className="pt-4">
          <QuickFAQAccordion faqs={RULES_FAQ} language={language} />
        </div>

        {/* Premium Mikrocopy */}
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-sm text-gray-600 mb-2">
            💡 {language === 'pl'
              ? 'Zasady, które redukują chaos i chronią Twój czas.'
              : 'Rules that reduce chaos and protect your time.'}
          </p>
          <p className="text-sm text-gray-600 mb-2">
            🔍 {language === 'pl'
              ? 'Wszystko pokażemy transparentnie: powody blokad, terminy i decyzje.'
              : 'We show everything transparently: block reasons, deadlines, and decisions.'}
          </p>
          <p className="text-sm text-gray-600">
            👍 {language === 'pl'
              ? 'Odmowa jest OK — powód pomaga dopasować lepsze oferty.'
              : 'Declining is OK — the reason helps match better offers.'}
          </p>
        </div>
      </div>

      {/* Rule Drawer (Modal) */}
      <RuleDrawer
        open={drawerOpen}
        title={drawerTitle}
        content={drawerContent}
        language={language}
        onClose={handleCloseDrawer}
      />
    </div>
  );
}
