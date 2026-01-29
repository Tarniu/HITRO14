/**
 * AI DRAFT MODAL
 * 
 * Modal generowania AI Draft dla Outcome Plan na podstawie linków
 */

import React, { useState } from 'react';
import { AIDraftInput, AIDraftOutput } from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { generateAIDraft } from '../../services/outcomePlanAIService';
import {
  BUSINESS_GOAL_LABELS,
  KPI_LABELS,
  CHANNEL_LABELS,
  CTA_LABELS,
  TRACKING_ITEM_LABELS
} from '../../services/outcomePlanService';
import { Sparkles, Loader2, CheckCircle2, AlertCircle, Edit } from 'lucide-react';

interface AIDraftModalProps {
  open: boolean;
  onClose: () => void;
  onAccept: (draft: AIDraftOutput) => void;
}

export function AIDraftModal({ open, onClose, onAccept }: AIDraftModalProps) {
  const { lang } = useI18n();

  // Input state
  const [input, setInput] = useState<AIDraftInput>({
    websiteUrl: '',
    productUrl: '',
    pricingUrl: '',
    linkedInUrl: '',
    youtubeUrl: '',
    instagramUrl: '',
    tiktokUrl: '',
    industry: '',
    targetMarket: undefined
  });

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [draft, setDraft] = useState<AIDraftOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Validation
  const hasMinimumInput = input.websiteUrl || input.productUrl || input.pricingUrl;

  // Handlers
  const handleGenerate = async () => {
    if (!hasMinimumInput) {
      setError(lang === 'pl' 
        ? 'Podaj przynajmniej jedno URL (strona www, produkt lub pricing).'
        : 'Provide at least one URL (website, product or pricing).');
      return;
    }

    setError(null);
    setIsGenerating(true);

    try {
      const result = await generateAIDraft(input, lang);
      setDraft(result);
    } catch (err) {
      setError(lang === 'pl'
        ? 'Nie udało się wygenerować AI Draft. Spróbuj ponownie.'
        : 'Failed to generate AI Draft. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAcceptAll = () => {
    if (draft) {
      onAccept(draft);
      onClose();
    }
  };

  const handleReset = () => {
    setDraft(null);
    setError(null);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            {lang === 'pl' ? 'AI Draft Generator' : 'AI Draft Generator'}
          </DialogTitle>
        </DialogHeader>

        {!draft ? (
          /* INPUT FORM */
          <div className="space-y-6 py-4">
            {/* URLs Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">
                {lang === 'pl' ? 'Linki (minimum 1 wymagany)' : 'Links (minimum 1 required)'}
              </h3>

              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-sm">
                    {lang === 'pl' ? 'Strona www' : 'Website'}
                    <span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Input
                    value={input.websiteUrl || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, websiteUrl: e.target.value }))}
                    placeholder="https://example.com"
                    className="text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-sm text-gray-600">
                    {lang === 'pl' ? 'Strona produktu' : 'Product page'}
                  </Label>
                  <Input
                    value={input.productUrl || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, productUrl: e.target.value }))}
                    placeholder="https://example.com/product"
                    className="text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-sm text-gray-600">
                    {lang === 'pl' ? 'Pricing / cennik' : 'Pricing page'}
                  </Label>
                  <Input
                    value={input.pricingUrl || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, pricingUrl: e.target.value }))}
                    placeholder="https://example.com/pricing"
                    className="text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-600">
                {lang === 'pl' ? 'Social media (opcjonalnie)' : 'Social media (optional)'}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-sm text-gray-600">LinkedIn</Label>
                  <Input
                    value={input.linkedInUrl || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, linkedInUrl: e.target.value }))}
                    placeholder="linkedin.com/company/..."
                    className="text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-sm text-gray-600">YouTube</Label>
                  <Input
                    value={input.youtubeUrl || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, youtubeUrl: e.target.value }))}
                    placeholder="youtube.com/@..."
                    className="text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-sm text-gray-600">Instagram</Label>
                  <Input
                    value={input.instagramUrl || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, instagramUrl: e.target.value }))}
                    placeholder="instagram.com/..."
                    className="text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-sm text-gray-600">TikTok</Label>
                  <Input
                    value={input.tiktokUrl || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, tiktokUrl: e.target.value }))}
                    placeholder="tiktok.com/@..."
                    className="text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Context */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-600">
                {lang === 'pl' ? 'Kontekst (opcjonalnie)' : 'Context (optional)'}
              </h3>

              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-sm text-gray-600">
                    {lang === 'pl' ? 'Branża' : 'Industry'}
                  </Label>
                  <Input
                    value={input.industry || ''}
                    onChange={(e) => setInput(prev => ({ ...prev, industry: e.target.value }))}
                    placeholder={lang === 'pl' ? 'np. SaaS, E-commerce, Rekrutacja...' : 'e.g. SaaS, E-commerce, Recruitment...'}
                    className="text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-sm text-gray-600">
                    {lang === 'pl' ? 'Rynek docelowy' : 'Target market'}
                  </Label>
                  <div className="flex gap-2">
                    {(['PL', 'EU', 'US', 'GLOBAL'] as const).map((market) => (
                      <button
                        key={market}
                        type="button"
                        onClick={() => setInput(prev => ({ ...prev, targetMarket: market }))}
                        className={`
                          px-4 py-2 border rounded-md text-sm transition-colors
                          ${input.targetMarket === market
                            ? 'bg-blue-50 border-blue-300 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }
                        `}
                      >
                        {market}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Error */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between gap-4 pt-4 border-t">
              <Button variant="outline" onClick={onClose}>
                {lang === 'pl' ? 'Anuluj' : 'Cancel'}
              </Button>

              <Button 
                onClick={handleGenerate} 
                disabled={!hasMinimumInput || isGenerating}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {lang === 'pl' ? 'Generuję...' : 'Generating...'}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    {lang === 'pl' ? 'Generuj plan' : 'Generate plan'}
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          /* DRAFT RESULTS */
          <div className="space-y-6 py-4">
            {/* Confidence badge */}
            <div className="flex items-center justify-between">
              <Badge 
                variant="outline" 
                className={`
                  ${draft.confidence === 'LOW' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
                  ${draft.confidence === 'MEDIUM' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}
                  ${draft.confidence === 'HIGH' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                `}
              >
                {lang === 'pl' ? 'Pewność' : 'Confidence'}: {draft.confidence}
              </Badge>
              
              {draft.confidenceReason && (
                <p className="text-xs text-gray-600">
                  {draft.confidenceReason}
                </p>
              )}
            </div>

            {/* Business Goal */}
            <Card className="p-4">
              <div className="space-y-2">
                <Label className="text-sm text-gray-600">
                  {lang === 'pl' ? 'Cel biznesowy' : 'Business goal'}
                </Label>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="font-medium">
                    {BUSINESS_GOAL_LABELS[draft.businessGoal][lang]}
                  </span>
                </div>
                <p className="text-sm text-gray-600 pl-6">
                  {draft.businessGoalReason}
                </p>
              </div>
            </Card>

            {/* KPIs */}
            <Card className="p-4">
              <div className="space-y-2">
                <Label className="text-sm text-gray-600">
                  {lang === 'pl' ? 'KPIs' : 'KPIs'}
                </Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-600">{lang === 'pl' ? 'Główny' : 'Primary'}</Badge>
                    <span className="text-sm">{KPI_LABELS[draft.primaryKPI][lang]}</span>
                  </div>
                  {draft.secondaryKPIs.length > 0 && (
                    <div className="pl-4 space-y-1">
                      {draft.secondaryKPIs.map((kpi, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">•</span>
                          <span className="text-sm text-gray-700">{KPI_LABELS[kpi][lang]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {draft.kpiReason}
                </p>
              </div>
            </Card>

            {/* Channels */}
            <Card className="p-4">
              <div className="space-y-2">
                <Label className="text-sm text-gray-600">
                  {lang === 'pl' ? 'Kanały dystrybucji' : 'Distribution channels'}
                </Label>
                <div className="flex flex-wrap gap-2">
                  {draft.channels.map((channel, idx) => (
                    <Badge key={idx} variant="outline" className="flex items-center gap-1">
                      <span>{CHANNEL_LABELS[channel].icon}</span>
                      <span>{CHANNEL_LABELS[channel][lang]}</span>
                    </Badge>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {draft.channelsReason}
                </p>
              </div>
            </Card>

            {/* CTA */}
            <Card className="p-4">
              <div className="space-y-2">
                <Label className="text-sm text-gray-600">
                  {lang === 'pl' ? 'Call to Action' : 'Call to Action'}
                </Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-purple-600">{lang === 'pl' ? 'Główne' : 'Primary'}</Badge>
                    <span className="font-medium">{CTA_LABELS[draft.primaryCTA][lang]}</span>
                  </div>
                  {draft.alternativeCTAs.length > 0 && (
                    <div className="pl-4 space-y-1">
                      <p className="text-xs text-gray-500">{lang === 'pl' ? 'Alternatywy:' : 'Alternatives:'}</p>
                      {draft.alternativeCTAs.map((cta, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">•</span>
                          <span className="text-sm text-gray-700">{CTA_LABELS[cta][lang]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {draft.ctaReason}
                </p>
              </div>
            </Card>

            {/* Tracking */}
            <Card className="p-4">
              <div className="space-y-2">
                <Label className="text-sm text-gray-600">
                  {lang === 'pl' ? 'Wymagany tracking' : 'Required tracking'}
                </Label>
                <div className="space-y-1">
                  {draft.trackingItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                      <span className="text-sm">{TRACKING_ITEM_LABELS[item][lang]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Assumptions */}
            {draft.assumptions.length > 0 && (
              <Card className="p-4 bg-blue-50 border-blue-200">
                <div className="space-y-2">
                  <Label className="text-sm text-blue-900">
                    {lang === 'pl' ? 'Założenia' : 'Assumptions'}
                  </Label>
                  <ul className="space-y-1">
                    {draft.assumptions.map((assumption, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-blue-800">
                        <span className="mt-0.5">•</span>
                        <span>{assumption}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}

            {/* Low confidence warning */}
            {draft.confidence === 'LOW' && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {lang === 'pl'
                    ? 'Pewność AI Draft jest niska. Polecamy umówić 30-min Outcome Strategy Workshop żeby dopracować plan.'
                    : 'AI Draft confidence is low. We recommend booking 30-min Outcome Strategy Workshop to refine the plan.'}
                </AlertDescription>
              </Alert>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between gap-4 pt-4 border-t">
              <Button variant="outline" onClick={handleReset}>
                <Edit className="w-4 h-4 mr-2" />
                {lang === 'pl' ? 'Generuj ponownie' : 'Generate again'}
              </Button>

              <Button onClick={handleAcceptAll} className="bg-green-600 hover:bg-green-700">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {lang === 'pl' ? 'Zaakceptuj wszystko' : 'Accept all'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default AIDraftModal;
