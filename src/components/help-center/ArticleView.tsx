/**
 * Article View - Full article display with TLDR, steps, do/don't, related articles
 * Handles content redaction based on user role
 */

import { useState } from 'react';
import { 
  ArrowLeft, 
  Clock, 
  ThumbsUp, 
  ThumbsDown, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  ChevronRight,
  Shield,
  BookOpen,
  Info
} from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { 
  Article, 
  UserRole, 
  ContentBlock,
  canUserSeeContent,
  shouldRedactContent,
  getRedactedContent
} from '../../types/documentation';
import { mockArticles } from '../../data/mockDocumentation';

interface ArticleViewProps {
  article: Article;
  userRole: UserRole;
  onBack: () => void;
  onArticleClick: (articleId: string) => void;
  onFeedback?: (articleId: string, helpful: boolean) => void;
}

export function ArticleView({ article, userRole, onBack, onArticleClick, onFeedback }: ArticleViewProps) {
  const { language } = useI18n();
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  const handleFeedback = (helpful: boolean) => {
    setFeedbackGiven(true);
    onFeedback?.(article.id, helpful);
  };

  // Get related articles
  const relatedArticles = mockArticles.filter(a => 
    article.relatedArticleIds.includes(a.id) &&
    canUserSeeContent(userRole, a.visibility)
  );

  // Render content block with redaction support
  const renderContentBlock = (block: ContentBlock) => {
    if (shouldRedactContent(userRole, block)) {
      const redactedText = getRedactedContent(block, language);
      return (
        <div className="bg-gray-100 border-l-4 border-gray-400 p-4 rounded-r-lg">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-gray-700">{redactedText}</p>
              {userRole !== 'admin' && (
                <p className="text-xs text-gray-500 mt-2">
                  {language === 'pl' 
                    ? 'Zobacz jak to wpływa na Ciebie poniżej' 
                    : 'See how this affects you below'}
                </p>
              )}
            </div>
          </div>
        </div>
      );
    }

    const content = block.content[language];

    switch (block.type) {
      case 'heading':
        return <h3 className="text-xl text-gray-900 mt-6 mb-3">{content}</h3>;
      
      case 'text':
        return <p className="text-gray-700 leading-relaxed mb-4">{content}</p>;
      
      case 'list':
        return (
          <ul className="list-disc list-inside space-y-2 mb-4 text-gray-700">
            {content.split('\n').map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        );
      
      case 'steps':
        return (
          <ol className="list-decimal list-inside space-y-2 mb-4 text-gray-700">
            {content.split('\n').map((item, idx) => (
              <li key={idx} className="pl-2">{item}</li>
            ))}
          </ol>
        );
      
      case 'callout':
        return (
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg mb-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-900">{content}</p>
            </div>
          </div>
        );
      
      case 'code':
        return (
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto mb-4 text-sm">
            <code>{content}</code>
          </pre>
        );
      
      default:
        return <p className="text-gray-700 mb-4">{content}</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{language === 'pl' ? 'Powrót' : 'Back'}</span>
          </button>

          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl text-gray-900 mb-2">
                {article.title[language]}
              </h1>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{article.readingTimeMinutes} {language === 'pl' ? 'min' : 'min'}</span>
                </div>
                <span>•</span>
                <span className="capitalize">{article.category.replace('-', ' ')}</span>
                <span>•</span>
                <span>
                  {language === 'pl' ? 'Zaktualizowano' : 'Updated'}{' '}
                  {new Date(article.updatedAt).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}
                </span>
              </div>
            </div>

            {/* Sensitive Content Badge */}
            {article.hasSensitiveContent && userRole === 'admin' && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-100 text-yellow-800 rounded-lg text-sm">
                <Shield className="w-4 h-4" />
                <span>Sensitive</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* TLDR Box */}
        {article.tldr && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200">
            <h2 className="text-lg text-blue-900 mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              {language === 'pl' ? 'TL;DR - Szybkie podsumowanie' : 'TL;DR - Quick Summary'}
            </h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold">
                  1
                </div>
                <div>
                  <p className="text-sm text-blue-800 font-medium mb-1">
                    {language === 'pl' ? 'Co to jest?' : 'What?'}
                  </p>
                  <p className="text-blue-900">{article.tldr.what[language]}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold">
                  2
                </div>
                <div>
                  <p className="text-sm text-blue-800 font-medium mb-1">
                    {language === 'pl' ? 'Jak to działa?' : 'How?'}
                  </p>
                  <p className="text-blue-900">{article.tldr.how[language]}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold">
                  3
                </div>
                <div>
                  <p className="text-sm text-blue-800 font-medium mb-1">
                    {language === 'pl' ? 'Co dalej?' : 'Next steps?'}
                  </p>
                  <p className="text-blue-900">{article.tldr.next[language]}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Role Disclosure Note */}
        {article.hasSensitiveContent && userRole !== 'admin' && (
          <div className="bg-gray-100 border-l-4 border-gray-400 p-4 rounded-r-lg">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700">
                {language === 'pl'
                  ? 'Niektóre szczegóły wewnętrzne są ukryte aby chronić integrację systemu. Pokazujemy Ci wszystko co potrzebne do skutecznego działania.'
                  : 'Some internal details are hidden to protect system integrity. We show you everything needed for effective operation.'}
              </p>
            </div>
          </div>
        )}

        {/* Article Sections */}
        {article.sections.map((section) => {
          if (!canUserSeeContent(userRole, section.visibility)) {
            return null;
          }

          return (
            <section key={section.id} className="bg-white rounded-xl p-8 border border-gray-200">
              <h2 className="text-2xl text-gray-900 mb-6">
                {section.title[language]}
              </h2>
              <div className="space-y-4">
                {section.blocks.map((block) => (
                  <div key={block.id}>
                    {renderContentBlock(block)}
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {/* Step Guide */}
        {article.stepGuide && (
          <section className="bg-white rounded-xl p-8 border border-gray-200">
            <h2 className="text-2xl text-gray-900 mb-6">
              {language === 'pl' ? 'Krok po kroku' : 'Step by Step'}
            </h2>
            <div className="space-y-6">
              {article.stepGuide.steps.map((step) => {
                if (!canUserSeeContent(userRole, step.visibility)) {
                  return null;
                }

                return (
                  <div key={step.number} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold">
                      {step.number}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg text-gray-900 mb-2">
                        {step.title[language]}
                      </h3>
                      <p className="text-gray-600">
                        {step.description[language]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Do/Don't */}
        {article.doDont && (
          <section className="bg-white rounded-xl p-8 border border-gray-200">
            <h2 className="text-2xl text-gray-900 mb-6">
              {language === 'pl' ? 'Dobre praktyki' : 'Best Practices'}
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Do */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <h3 className="text-lg text-gray-900">
                    {language === 'pl' ? 'Rób' : 'Do'}
                  </h3>
                </div>
                <ul className="space-y-3">
                  {article.doDont.do.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{item[language]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Don't */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <h3 className="text-lg text-gray-900">
                    {language === 'pl' ? 'Nie rób' : "Don't"}
                  </h3>
                </div>
                <ul className="space-y-3">
                  {article.doDont.dont.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{item[language]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Contact Support CTA */}
        {article.showContactSupport && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border-2 border-purple-200 text-center">
            <AlertCircle className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <h3 className="text-lg text-gray-900 mb-2">
              {language === 'pl' ? 'Potrzebujesz dodatkowej pomocy?' : 'Need Additional Help?'}
            </h3>
            <p className="text-gray-600 mb-4">
              {language === 'pl'
                ? 'Nasz zespół concierge jest dostępny 24/7 dla klientów premium'
                : 'Our concierge team is available 24/7 for premium clients'}
            </p>
            <button className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              {language === 'pl' ? 'Skontaktuj się z supportem' : 'Contact Support'}
            </button>
          </div>
        )}

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section>
            <h2 className="text-2xl text-gray-900 mb-6">
              {language === 'pl' ? 'Powiązane artykuły' : 'Related Articles'}
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {relatedArticles.map((relatedArticle) => (
                <button
                  key={relatedArticle.id}
                  onClick={() => onArticleClick(relatedArticle.id)}
                  className="bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all text-left group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg text-gray-900 group-hover:text-blue-600 transition-colors mb-1">
                        {relatedArticle.title[language]}
                      </h3>
                      <p className="text-sm text-gray-500 capitalize">
                        {relatedArticle.category.replace('-', ' ')} • {relatedArticle.readingTimeMinutes} min
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors flex-shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Feedback */}
        <div className="bg-white rounded-xl p-8 border border-gray-200 text-center">
          <h3 className="text-lg text-gray-900 mb-4">
            {language === 'pl' ? 'Czy ten artykuł był pomocny?' : 'Was this article helpful?'}
          </h3>
          {!feedbackGiven ? (
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => handleFeedback(true)}
                className="flex items-center gap-2 px-6 py-3 bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-colors"
              >
                <ThumbsUp className="w-5 h-5" />
                <span>{language === 'pl' ? 'Tak' : 'Yes'}</span>
              </button>
              <button
                onClick={() => handleFeedback(false)}
                className="flex items-center gap-2 px-6 py-3 bg-red-100 text-red-800 rounded-lg hover:bg-red-200 transition-colors"
              >
                <ThumbsDown className="w-5 h-5" />
                <span>{language === 'pl' ? 'Nie' : 'No'}</span>
              </button>
            </div>
          ) : (
            <p className="text-green-600">
              {language === 'pl' ? 'Dziękujemy za feedback!' : 'Thanks for your feedback!'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// Missing Zap import
import { Zap } from 'lucide-react';
