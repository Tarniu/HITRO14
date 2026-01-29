/**
 * RULE TEMPLATES LIBRARY
 * 
 * Pre-built rule templates for common scenarios
 */

import React, { useState } from 'react';
import {
  Zap,
  Star,
  Search,
  CheckCircle,
  Mail,
  Clock,
  TrendingUp,
  Filter,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Label } from '../ui/label';
import { useI18n } from '../../contexts/I18nContext';
import { getRuleTemplates } from '../../services/rulesEngine';

export function RuleTemplatesLibrary() {
  const { locale } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  
  const templates = getRuleTemplates();

  const categories = [
    { id: 'ALL', label: locale === 'pl' ? 'Wszystkie' : 'All', icon: Filter },
    { id: 'APPROVAL', label: locale === 'pl' ? 'Zatwierdzenia' : 'Approvals', icon: CheckCircle },
    { id: 'NOTIFICATION', label: locale === 'pl' ? 'Powiadomienia' : 'Notifications', icon: Mail },
    { id: 'AUTOMATION', label: locale === 'pl' ? 'Automatyzacja' : 'Automation', icon: Zap },
    { id: 'VALIDATION', label: locale === 'pl' ? 'Walidacja' : 'Validation', icon: CheckCircle },
  ];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.nameEn.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  function handleUseTemplate(template: any) {
    setSelectedTemplate(template);
    setShowConfigDialog(true);
  }

  function handleCreateRule() {
    console.log('✨ Creating rule from template:', selectedTemplate);
    alert(locale === 'pl' ? 'Reguła utworzona!' : 'Rule created!');
    setShowConfigDialog(false);
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {locale === 'pl' ? 'Biblioteka Szablonów Reguł' : 'Rule Templates Library'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'pl'
              ? 'Wybierz gotowy szablon i dostosuj do swoich potrzeb'
              : 'Choose a pre-built template and customize to your needs'}
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === 'pl' ? 'Szukaj szablonów...' : 'Search templates...'}
              className="pl-10"
            />
          </div>

          <div className="flex items-center gap-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
              >
                <category.icon className="h-4 w-4 mr-2" />
                {category.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Popular Templates */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Star className="h-5 w-5 text-yellow-500" />
            <h2 className="text-lg font-semibold text-gray-900">
              {locale === 'pl' ? 'Najpopularniejsze' : 'Most Popular'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates
              .filter(t => t.isPopular)
              .map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  locale={locale}
                  onUse={() => handleUseTemplate(template)}
                />
              ))}
          </div>
        </div>

        {/* All Templates */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {locale === 'pl' ? 'Wszystkie szablony' : 'All Templates'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                locale={locale}
                onUse={() => handleUseTemplate(template)}
              />
            ))}
          </div>

          {filteredTemplates.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              {locale === 'pl' ? 'Nie znaleziono szablonów' : 'No templates found'}
            </div>
          )}
        </div>
      </div>

      {/* Configure Template Dialog */}
      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {locale === 'pl' ? 'Konfiguruj szablon' : 'Configure Template'}
            </DialogTitle>
            <DialogDescription>
              {selectedTemplate && (locale === 'pl' ? selectedTemplate.description : selectedTemplate.descriptionEn)}
            </DialogDescription>
          </DialogHeader>

          {selectedTemplate && selectedTemplate.variables && (
            <div className="space-y-4">
              {selectedTemplate.variables.map((variable: any) => (
                <div key={variable.name}>
                  <Label>{locale === 'pl' ? variable.label : variable.labelEn}</Label>
                  
                  {variable.type === 'NUMBER' && (
                    <Input
                      type="number"
                      defaultValue={variable.defaultValue}
                      placeholder={locale === 'pl' ? 'Wprowadź wartość...' : 'Enter value...'}
                    />
                  )}

                  {variable.type === 'STRING' && (
                    <Input
                      defaultValue={variable.defaultValue}
                      placeholder={locale === 'pl' ? 'Wprowadź tekst...' : 'Enter text...'}
                    />
                  )}

                  {variable.type === 'SELECT' && variable.options && (
                    <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                      {variable.options.map((option: any) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ))}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
              {locale === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>
            <Button onClick={handleCreateRule}>
              {locale === 'pl' ? 'Utwórz regułę' : 'Create Rule'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ============================================================================
// TEMPLATE CARD
// ============================================================================

interface TemplateCardProps {
  template: any;
  locale: string;
  onUse: () => void;
}

function TemplateCard({ template, locale, onUse }: TemplateCardProps) {
  const categoryColors: Record<string, string> = {
    APPROVAL: 'bg-green-100 text-green-800',
    NOTIFICATION: 'bg-blue-100 text-blue-800',
    AUTOMATION: 'bg-purple-100 text-purple-800',
    VALIDATION: 'bg-orange-100 text-orange-800',
  };

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer group">
      <div className="flex items-start justify-between mb-3">
        <div className="text-3xl">{template.icon}</div>
        
        <div className="flex items-center gap-2">
          {template.isPopular && (
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
          )}
          <Badge className={categoryColors[template.category]}>
            {template.category}
          </Badge>
        </div>
      </div>

      <h3 className="font-semibold text-gray-900 mb-2">
        {locale === 'pl' ? template.name : template.nameEn}
      </h3>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
        {locale === 'pl' ? template.description : template.descriptionEn}
      </p>

      <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
        <span className="flex items-center gap-1">
          <TrendingUp className="h-3 w-3" />
          {template.usageCount} {locale === 'pl' ? 'użyć' : 'uses'}
        </span>
      </div>

      <Button
        onClick={onUse}
        className="w-full opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Zap className="h-4 w-4 mr-2" />
        {locale === 'pl' ? 'Użyj szablonu' : 'Use Template'}
      </Button>
    </Card>
  );
}
