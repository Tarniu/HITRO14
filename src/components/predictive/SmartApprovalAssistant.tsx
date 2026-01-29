/**
 * SMART APPROVAL ASSISTANT
 * 
 * AI-powered approval suggestions with confidence scores
 */

import React from 'react';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Brain,
  TrendingUp,
  Shield,
  Clock,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { useI18n } from '../../contexts/I18nContext';
import { ApprovalSuggestion } from '../../types/predictive';
import { Expense } from '../../types/expense';

interface SmartApprovalAssistantProps {
  expense: Expense;
  suggestion: ApprovalSuggestion;
  onAction?: (action: 'APPROVE' | 'REJECT' | 'MANUAL') => void;
}

export function SmartApprovalAssistant({
  expense,
  suggestion,
  onAction,
}: SmartApprovalAssistantProps) {
  const { locale } = useI18n();

  const suggestionColors = {
    APPROVE: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-900',
      icon: CheckCircle,
      iconColor: 'text-green-600',
    },
    REJECT: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-900',
      icon: XCircle,
      iconColor: 'text-red-600',
    },
    REQUEST_MORE_INFO: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-900',
      icon: AlertCircle,
      iconColor: 'text-yellow-600',
    },
  };

  const config = suggestionColors[suggestion.suggestedAction];
  const Icon = config.icon;

  const timeSavedMinutes = Math.floor(suggestion.estimatedTimeSaved / 60);

  return (
    <Card className={`p-6 border-2 ${config.border} ${config.bg}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-full ${config.bg}`}>
            <Brain className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {locale === 'pl' ? 'Inteligentna Sugestia AI' : 'AI Smart Suggestion'}
            </h3>
            <p className="text-sm text-gray-600">
              {locale === 'pl' ? 'Na podstawie historycznych decyzji' : 'Based on historical decisions'}
            </p>
          </div>
        </div>

        <Badge className={`${
          suggestion.confidence >= 80 ? 'bg-green-600' :
          suggestion.confidence >= 60 ? 'bg-yellow-600' :
          'bg-orange-600'
        } text-white text-sm px-3 py-1`}>
          {suggestion.confidence}% {locale === 'pl' ? 'pewności' : 'confidence'}
        </Badge>
      </div>

      {/* Suggestion */}
      <div className={`p-4 rounded-lg border-2 ${config.border} mb-4`}>
        <div className="flex items-center gap-3 mb-2">
          <Icon className={`h-6 w-6 ${config.iconColor}`} />
          <p className={`text-xl font-bold ${config.text}`}>
            {suggestion.suggestedAction === 'APPROVE' && (locale === 'pl' ? 'Zalecam zatwierdzenie' : 'Recommend Approval')}
            {suggestion.suggestedAction === 'REJECT' && (locale === 'pl' ? 'Zalecam odrzucenie' : 'Recommend Rejection')}
            {suggestion.suggestedAction === 'REQUEST_MORE_INFO' && (locale === 'pl' ? 'Wymagaj więcej informacji' : 'Request More Info')}
          </p>
        </div>

        <Progress value={suggestion.confidence} className="h-2 mb-3" />

        {timeSavedMinutes > 0 && (
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Clock className="h-4 w-4" />
            <span>
              {locale === 'pl' ? 'Zaoszczędzisz' : 'Save'} ~{timeSavedMinutes} {locale === 'pl' ? 'min' : 'min'} {locale === 'pl' ? 'przyjmując tę sugestię' : 'by accepting this suggestion'}
            </span>
          </div>
        )}
      </div>

      {/* Reasoning */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">
          {locale === 'pl' ? 'Uzasadnienie AI:' : 'AI Reasoning:'}
        </h4>

        <div className="space-y-2">
          {suggestion.reasoning.map((reason, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 bg-white bg-opacity-50 rounded-lg">
              <div className="flex-shrink-0 w-12 text-center">
                <div className="text-lg font-bold text-indigo-600">
                  {(reason.weight * 100).toFixed(0)}%
                </div>
                <div className="text-xs text-gray-500">
                  {locale === 'pl' ? 'waga' : 'weight'}
                </div>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 mb-1">{reason.factor}</p>
                <p className="text-sm text-gray-600">{reason.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Historical Pattern */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">
          {locale === 'pl' ? 'Historyczne decyzje:' : 'Historical Decisions:'}
        </h4>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-white bg-opacity-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-gray-900">
              {suggestion.historicalDecisions.totalSimilar}
            </p>
            <p className="text-xs text-gray-600">
              {locale === 'pl' ? 'Podobnych' : 'Similar'}
            </p>
          </div>

          <div className="p-3 bg-green-100 rounded-lg text-center">
            <p className="text-2xl font-bold text-green-900">
              {suggestion.historicalDecisions.approvedCount}
            </p>
            <p className="text-xs text-green-700">
              {locale === 'pl' ? 'Zatwierdzonych' : 'Approved'}
            </p>
          </div>

          <div className="p-3 bg-red-100 rounded-lg text-center">
            <p className="text-2xl font-bold text-red-900">
              {suggestion.historicalDecisions.rejectedCount}
            </p>
            <p className="text-xs text-red-700">
              {locale === 'pl' ? 'Odrzuconych' : 'Rejected'}
            </p>
          </div>
        </div>

        <div className="mt-2">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
            <span>{locale === 'pl' ? 'Wskaźnik akceptacji' : 'Approval Rate'}</span>
            <span>{(suggestion.historicalDecisions.approvalRate * 100).toFixed(0)}%</span>
          </div>
          <Progress value={suggestion.historicalDecisions.approvalRate * 100} className="h-2" />
        </div>
      </div>

      {/* Risk Assessment */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Shield className="h-4 w-4" />
          {locale === 'pl' ? 'Ocena ryzyka:' : 'Risk Assessment:'}
        </h4>

        <div className="p-3 bg-white bg-opacity-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-700">
              {locale === 'pl' ? 'Poziom ryzyka' : 'Risk Level'}
            </span>
            <Badge className={`${
              suggestion.riskScore < 30 ? 'bg-green-600' :
              suggestion.riskScore < 60 ? 'bg-yellow-600' :
              'bg-red-600'
            } text-white`}>
              {suggestion.riskScore}/100
            </Badge>
          </div>

          <Progress
            value={suggestion.riskScore}
            className="h-2 mb-3"
          />

          {suggestion.riskFactors.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-gray-600 mb-1">
                {locale === 'pl' ? 'Czynniki ryzyka:' : 'Risk Factors:'}
              </p>
              {suggestion.riskFactors.map((factor, idx) => (
                <div key={idx} className="text-xs text-gray-700 flex items-center gap-2">
                  <AlertCircle className="h-3 w-3 text-orange-500" />
                  {factor}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Similar Expenses */}
      {suggestion.similarExpenses.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">
            {locale === 'pl' ? 'Podobne zatwierdzone wydatki:' : 'Similar Approved Expenses:'}
          </h4>

          <div className="space-y-2">
            {suggestion.similarExpenses.slice(0, 3).map((similar) => (
              <div key={similar.expenseId} className="flex items-center justify-between p-3 bg-white bg-opacity-50 rounded-lg text-sm">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">${similar.amount.toLocaleString()}</p>
                  <p className="text-xs text-gray-600">{similar.category}</p>
                </div>

                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="text-xs">
                    {(similar.similarity * 100).toFixed(0)}% {locale === 'pl' ? 'podobny' : 'similar'}
                  </Badge>

                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <CheckCircle className="h-3 w-3" />
                    {locale === 'pl' ? 'Zatw.' : 'Approved'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      {onAction && (
        <div className="flex items-center gap-2">
          {suggestion.suggestedAction === 'APPROVE' && (
            <>
              <Button
                onClick={() => onAction('APPROVE')}
                className="flex-1"
              >
                <ThumbsUp className="h-4 w-4 mr-2" />
                {locale === 'pl' ? 'Akceptuj sugestię' : 'Accept Suggestion'}
              </Button>
              <Button
                onClick={() => onAction('MANUAL')}
                variant="outline"
                className="flex-1"
              >
                {locale === 'pl' ? 'Ręczna decyzja' : 'Manual Decision'}
              </Button>
            </>
          )}

          {suggestion.suggestedAction === 'REJECT' && (
            <>
              <Button
                onClick={() => onAction('REJECT')}
                variant="destructive"
                className="flex-1"
              >
                <ThumbsDown className="h-4 w-4 mr-2" />
                {locale === 'pl' ? 'Akceptuj sugestię' : 'Accept Suggestion'}
              </Button>
              <Button
                onClick={() => onAction('MANUAL')}
                variant="outline"
                className="flex-1"
              >
                {locale === 'pl' ? 'Zatwierdź mimo to' : 'Approve Anyway'}
              </Button>
            </>
          )}

          {suggestion.suggestedAction === 'REQUEST_MORE_INFO' && (
            <>
              <Button
                onClick={() => onAction('MANUAL')}
                variant="outline"
                className="flex-1"
              >
                {locale === 'pl' ? 'Poproś o szczegóły' : 'Request Details'}
              </Button>
              <Button
                onClick={() => onAction('APPROVE')}
                className="flex-1"
              >
                {locale === 'pl' ? 'Zatwierdź mimo to' : 'Approve Anyway'}
              </Button>
            </>
          )}
        </div>
      )}

      {/* Info */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
        💡 {locale === 'pl'
          ? 'Ta sugestia jest oparta na analizie AI z użyciem '
          : 'This suggestion is based on AI analysis using '}
        {suggestion.historicalDecisions.totalSimilar} {locale === 'pl' ? 'podobnych wydatków' : 'similar expenses'}
      </div>
    </Card>
  );
}
