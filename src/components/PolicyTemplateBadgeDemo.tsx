/**
 * Policy Template Badge Demo
 * 
 * Pokazuje użycie PolicyTemplateBadge w różnych kontekstach:
 * - Order Wizard (cost preview)
 * - Talent earnings view
 * - Change Order drawer
 * - Admin audit log
 */

import { PolicyTemplateBadge } from './ui/PolicyTemplateBadge';
import { useI18n } from '../contexts/I18nContext';

export function PolicyTemplateBadgeDemo() {
  const { language } = useI18n();
  
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">
          {language === 'pl' ? 'Policy Template Badge - Demo' : 'Policy Template Badge - Demo'}
        </h2>
        <p className="text-gray-600 mb-6">
          {language === 'pl' 
            ? 'Badge pokazuje który schemat rozliczeń jest używany w projekcie lub dla talentu.'
            : 'Badge shows which policy template is used for the project or talent.'}
        </p>
      </div>

      {/* Example 1: Order Wizard Cost Preview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">
          {language === 'pl' ? '1. Order Wizard - Podgląd kosztów' : '1. Order Wizard - Cost Preview'}
        </h3>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">
              {language === 'pl' ? 'Szacowane koszty talentu' : 'Estimated talent costs'}
            </span>
            <PolicyTemplateBadge template="b2b" size="sm" />
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">
                {language === 'pl' ? 'Stawka bazowa (8h)' : 'Base rate (8h)'}
              </span>
              <span className="font-medium">800 PLN</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">
                {language === 'pl' ? 'Dopłata weekendowa' : 'Weekend premium'}
              </span>
              <span className="font-medium text-amber-600">+240 PLN</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">
                {language === 'pl' ? 'Dopłata nocna' : 'Night premium'}
              </span>
              <span className="font-medium text-purple-600">+120 PLN</span>
            </div>
            <div className="border-t border-blue-200 pt-2 flex justify-between">
              <span className="font-semibold">Total</span>
              <span className="font-semibold">1,160 PLN</span>
            </div>
          </div>
        </div>
        
        <p className="text-xs text-gray-500">
          {language === 'pl' 
            ? 'Badge pokazuje że używamy HITRO Rate Card (B2B template) dla tego projektu.'
            : 'Badge shows that we\'re using HITRO Rate Card (B2B template) for this project.'}
        </p>
      </div>

      {/* Example 2: Employment vs B2B Comparison */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">
          {language === 'pl' ? '2. Porównanie Employment vs B2B' : '2. Employment vs B2B Comparison'}
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          {/* Employment */}
          <div className="bg-blue-50 border border-blue-300 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-blue-900">
                {language === 'pl' ? 'Talent A' : 'Talent A'}
              </span>
              <PolicyTemplateBadge template="employment" size="sm" />
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-700">
                  {language === 'pl' ? 'Stawka bazowa' : 'Base rate'}
                </span>
                <span>100 PLN/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">
                  {language === 'pl' ? 'Dodatek nocny' : 'Night allowance'}
                </span>
                <span className="text-blue-700">+20% min.</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">
                  {language === 'pl' ? 'Nadgodziny' : 'Overtime'}
                </span>
                <span className="text-blue-700">50-100%</span>
              </div>
              <div className="text-xs text-blue-800 mt-2 border-t border-blue-200 pt-2">
                {language === 'pl' 
                  ? '✓ Zgodne z Kodeksem Pracy'
                  : '✓ Compliant with Labor Code'}
              </div>
            </div>
          </div>

          {/* B2B */}
          <div className="bg-green-50 border border-green-300 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-green-900">
                {language === 'pl' ? 'Talent B' : 'Talent B'}
              </span>
              <PolicyTemplateBadge template="b2b" size="sm" />
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-700">
                  {language === 'pl' ? 'Stawka bazowa' : 'Base rate'}
                </span>
                <span>150 PLN/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">
                  {language === 'pl' ? 'Weekend' : 'Weekend'}
                </span>
                <span className="text-green-700">+50%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">
                  {language === 'pl' ? 'Święta' : 'Holidays'}
                </span>
                <span className="text-green-700">+100%</span>
              </div>
              <div className="text-xs text-green-800 mt-2 border-t border-green-200 pt-2">
                {language === 'pl' 
                  ? '✓ Rynkowe stawki filmowe'
                  : '✓ Film market rates'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Example 3: Mixed Templates Warning */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">
          {language === 'pl' ? '3. Mixed Templates - Ostrzeżenie' : '3. Mixed Templates - Warning'}
        </h3>
        
        <div className="bg-orange-50 border border-orange-300 rounded-lg p-4">
          <div className="flex items-start gap-3 mb-3">
            <div className="flex-shrink-0 mt-1">
              <svg className="w-5 h-5 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-semibold text-orange-900">
                  {language === 'pl' ? 'Projekt używa różnych schematów' : 'Project uses mixed templates'}
                </span>
                <PolicyTemplateBadge template="mixed" size="sm" showTooltip={false} />
              </div>
              
              <p className="text-sm text-orange-800 mb-3">
                {language === 'pl'
                  ? 'Ten projekt ma talenty z różnymi policy templates. Koszty są liczone per talent i agregowane w Change Order.'
                  : 'This project has talents with different policy templates. Costs are calculated per talent and aggregated in Change Order.'}
              </p>
              
              <div className="bg-white rounded border border-orange-200 p-3 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">Camera Op (Employment)</span>
                  <span className="font-medium">1,200 PLN</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">Editor (B2B)</span>
                  <span className="font-medium">1,800 PLN</span>
                </div>
                <div className="flex items-center justify-between text-sm border-t border-orange-200 pt-2">
                  <span className="font-semibold text-gray-900">Total to Client</span>
                  <span className="font-semibold">3,000 PLN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Example 4: All Badge Sizes */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">
          {language === 'pl' ? '4. Wszystkie rozmiary' : '4. All sizes'}
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 w-20">Small:</span>
            <PolicyTemplateBadge template="employment" size="sm" />
            <PolicyTemplateBadge template="b2b" size="sm" />
            <PolicyTemplateBadge template="custom" size="sm" />
            <PolicyTemplateBadge template="mixed" size="sm" />
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 w-20">Medium:</span>
            <PolicyTemplateBadge template="employment" size="md" />
            <PolicyTemplateBadge template="b2b" size="md" />
            <PolicyTemplateBadge template="custom" size="md" />
            <PolicyTemplateBadge template="mixed" size="md" />
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 w-20">Large:</span>
            <PolicyTemplateBadge template="employment" size="lg" />
            <PolicyTemplateBadge template="b2b" size="lg" />
            <PolicyTemplateBadge template="custom" size="lg" />
            <PolicyTemplateBadge template="mixed" size="lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
