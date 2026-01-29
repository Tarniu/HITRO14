/**
 * Article Editor - Advanced content editor with blocks and live preview
 * WYSIWYG-style editing with role-based preview modes
 */

import { useState } from 'react';
import { 
  Save, 
  Eye, 
  X, 
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Shield,
  AlertTriangle,
  Check,
  Users,
  User,
  Briefcase,
  Settings
} from 'lucide-react';
import { 
  Article, 
  ContentBlock, 
  ArticleSection,
  ArticleTLDR,
  StepGuide,
  DoDontComparison,
  UserRole,
  VisibilityLevel,
  ArticleCategory,
  ArticleStatus,
  SensitiveTopicTag
} from '../../types/documentation';
import { ArticleView } from '../help-center/ArticleView';

interface ArticleEditorProps {
  article?: Article; // If editing existing
  onSave: (article: Article) => void;
  onCancel: () => void;
}

export function ArticleEditor({ article, onSave, onCancel }: ArticleEditorProps) {
  const [previewMode, setPreviewMode] = useState<'edit' | 'client' | 'talent' | 'admin'>('edit');
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'content' | 'tldr' | 'steps' | 'dodont' | 'meta'>('basic');
  
  // Form state
  const [titlePL, setTitlePL] = useState(article?.title.pl || '');
  const [titleEN, setTitleEN] = useState(article?.title.en || '');
  const [slug, setSlug] = useState(article?.slug || '');
  const [category, setCategory] = useState<ArticleCategory>(article?.category || 'getting-started');
  const [visibility, setVisibility] = useState<VisibilityLevel[]>(article?.visibility || ['admin']);
  const [status, setStatus] = useState<ArticleStatus>(article?.status || 'draft');
  const [readingTime, setReadingTime] = useState(article?.readingTimeMinutes || 5);
  const [keywords, setKeywords] = useState<string[]>(article?.keywords || []);
  const [keywordInput, setKeywordInput] = useState('');
  
  // Content
  const [sections, setSections] = useState<ArticleSection[]>(article?.sections || []);
  const [tldr, setTldr] = useState<ArticleTLDR | undefined>(article?.tldr);
  const [stepGuide, setStepGuide] = useState<StepGuide | undefined>(article?.stepGuide);
  const [doDont, setDoDont] = useState<DoDontComparison | undefined>(article?.doDont);
  
  // Sensitive content
  const [hasSensitive, setHasSensitive] = useState(article?.hasSensitiveContent || false);
  const [sensitiveTopics, setSensitiveTopics] = useState<SensitiveTopicTag[]>(article?.sensitiveTopics || []);
  
  const [relatedArticleIds, setRelatedArticleIds] = useState<string[]>(article?.relatedArticleIds || []);
  const [showContactSupport, setShowContactSupport] = useState(article?.showContactSupport || false);

  // Validation
  const [errors, setErrors] = useState<string[]>([]);

  const handleSave = () => {
    const validationErrors: string[] = [];
    
    if (!titlePL || !titleEN) validationErrors.push('Title is required in both languages');
    if (!slug) validationErrors.push('Slug is required');
    if (sections.length === 0) validationErrors.push('At least one content section is required');
    if (visibility.length === 0) validationErrors.push('At least one visibility level is required');

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    const savedArticle: Article = {
      id: article?.id || `article-${Date.now()}`,
      slug,
      title: { pl: titlePL, en: titleEN },
      category,
      visibility,
      status,
      createdAt: article?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publishedAt: status === 'published' ? new Date().toISOString() : article?.publishedAt,
      author: article?.author || 'admin-1',
      readingTimeMinutes: readingTime,
      tldr,
      sections,
      stepGuide,
      doDont,
      hasSensitiveContent: hasSensitive,
      sensitiveTopics,
      relatedArticleIds,
      keywords,
      showContactSupport,
      viewCount: article?.viewCount || 0,
      helpfulVotes: article?.helpfulVotes || 0,
      unhelpfulVotes: article?.unhelpfulVotes || 0
    };

    onSave(savedArticle);
  };

  const addSection = () => {
    const newSection: ArticleSection = {
      id: `section-${Date.now()}`,
      title: { pl: 'Nowa sekcja', en: 'New section' },
      blocks: [],
      visibility: ['admin']
    };
    setSections([...sections, newSection]);
  };

  const updateSection = (sectionId: string, updates: Partial<ArticleSection>) => {
    setSections(sections.map(s => s.id === sectionId ? { ...s, ...updates } : s));
  };

  const deleteSection = (sectionId: string) => {
    setSections(sections.filter(s => s.id !== sectionId));
  };

  const moveSectionUp = (index: number) => {
    if (index === 0) return;
    const newSections = [...sections];
    [newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]];
    setSections(newSections);
  };

  const moveSectionDown = (index: number) => {
    if (index === sections.length - 1) return;
    const newSections = [...sections];
    [newSections[index], newSections[index + 1]] = [newSections[index + 1], newSections[index]];
    setSections(newSections);
  };

  const addBlockToSection = (sectionId: string) => {
    const newBlock: ContentBlock = {
      id: `block-${Date.now()}`,
      type: 'text',
      content: { pl: '', en: '' },
      visibility: ['admin'],
      isSensitive: false
    };
    
    setSections(sections.map(s => 
      s.id === sectionId 
        ? { ...s, blocks: [...s.blocks, newBlock] }
        : s
    ));
  };

  const updateBlock = (sectionId: string, blockId: string, updates: Partial<ContentBlock>) => {
    setSections(sections.map(s => 
      s.id === sectionId
        ? {
            ...s,
            blocks: s.blocks.map(b => 
              b.id === blockId ? { ...b, ...updates } : b
            )
          }
        : s
    ));
  };

  const deleteBlock = (sectionId: string, blockId: string) => {
    setSections(sections.map(s => 
      s.id === sectionId
        ? { ...s, blocks: s.blocks.filter(b => b.id !== blockId) }
        : s
    ));
  };

  const addKeyword = () => {
    if (keywordInput && !keywords.includes(keywordInput)) {
      setKeywords([...keywords, keywordInput]);
      setKeywordInput('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter(k => k !== keyword));
  };

  const toggleVisibility = (level: VisibilityLevel) => {
    if (visibility.includes(level)) {
      setVisibility(visibility.filter(v => v !== level));
    } else {
      setVisibility([...visibility, level]);
    }
  };

  const toggleSensitiveTopic = (topic: SensitiveTopicTag) => {
    if (sensitiveTopics.includes(topic)) {
      setSensitiveTopics(sensitiveTopics.filter(t => t !== topic));
    } else {
      setSensitiveTopics([...sensitiveTopics, topic]);
    }
  };

  // Build preview article
  const previewArticle: Article = {
    id: article?.id || 'preview',
    slug,
    title: { pl: titlePL || 'Untitled', en: titleEN || 'Untitled' },
    category,
    visibility,
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    author: 'admin-1',
    readingTimeMinutes: readingTime,
    tldr,
    sections,
    stepGuide,
    doDont,
    hasSensitiveContent: hasSensitive,
    sensitiveTopics,
    relatedArticleIds,
    keywords,
    showContactSupport,
    viewCount: 0,
    helpfulVotes: 0,
    unhelpfulVotes: 0
  };

  if (showPreview) {
    return (
      <div className="fixed inset-0 bg-gray-50 z-50 overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between max-w-6xl mx-auto">
            <div className="flex items-center gap-4">
              <h2 className="text-xl text-gray-900">Preview</h2>
              <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setPreviewMode('client')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
                    previewMode === 'client' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  Client
                </button>
                <button
                  onClick={() => setPreviewMode('talent')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
                    previewMode === 'talent' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <User className="w-4 h-4" />
                  Talent
                </button>
                <button
                  onClick={() => setPreviewMode('admin')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
                    previewMode === 'admin' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  Admin
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowPreview(false)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Close Preview
            </button>
          </div>
        </div>
        
        <ArticleView
          article={previewArticle}
          userRole={previewMode as UserRole}
          onBack={() => setShowPreview(false)}
          onArticleClick={() => {}}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 -mx-8 px-8">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl text-gray-900">
              {article ? 'Edit Article' : 'New Article'}
            </h2>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowPreview(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Eye className="w-5 h-5" />
                Preview
              </button>
              <button
                onClick={onCancel}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Save className="w-5 h-5" />
                Save Article
              </button>
            </div>
          </div>

          {/* Validation Errors */}
          {errors.length > 0 && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-red-900 font-medium mb-2">Please fix the following errors:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {errors.map((error, idx) => (
                      <li key={idx} className="text-sm text-red-800">{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mt-4 border-b border-gray-200 -mb-px">
            {[
              { id: 'basic', label: 'Basic Info' },
              { id: 'content', label: 'Content Sections' },
              { id: 'tldr', label: 'TL;DR' },
              { id: 'steps', label: 'Step Guide' },
              { id: 'dodont', label: 'Do/Don\'t' },
              { id: 'meta', label: 'Metadata' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {activeTab === 'basic' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
            <h3 className="text-lg text-gray-900 font-medium mb-4">Basic Information</h3>

            {/* Title */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Title (Polish)</label>
                <input
                  type="text"
                  value={titlePL}
                  onChange={(e) => setTitlePL(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Tytuł artykułu po polsku"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Title (English)</label>
                <input
                  type="text"
                  value={titleEN}
                  onChange={(e) => setTitleEN(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Article title in English"
                />
              </div>
            </div>

            {/* Slug */}
            <div>
              <label className="block text-sm text-gray-700 mb-2">Slug (URL)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="article-url-slug"
              />
              <p className="text-xs text-gray-500 mt-1">URL: /help/articles/{slug || 'article-url-slug'}</p>
            </div>

            {/* Category, Status, Reading Time */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="getting-started">Getting Started</option>
                  <option value="ordering">Ordering</option>
                  <option value="scheduling">Scheduling</option>
                  <option value="payments">Payments</option>
                  <option value="offers">Offers</option>
                  <option value="tasks">Tasks</option>
                  <option value="rules">Rules</option>
                  <option value="system">System</option>
                  <option value="faq">FAQ</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="draft">Draft</option>
                  <option value="review">In Review</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Reading Time (min)</label>
                <input
                  type="number"
                  value={readingTime}
                  onChange={(e) => setReadingTime(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  min="1"
                />
              </div>
            </div>

            {/* Visibility */}
            <div>
              <label className="block text-sm text-gray-700 mb-3">Visibility (who can see this article)</label>
              <div className="grid md:grid-cols-4 gap-3">
                {(['public', 'client', 'talent', 'admin'] as VisibilityLevel[]).map((level) => (
                  <label
                    key={level}
                    className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                      visibility.includes(level)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={visibility.includes(level)}
                      onChange={() => toggleVisibility(level)}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm text-gray-900 capitalize">{level}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Sensitive Content */}
            <div className="border-t border-gray-200 pt-6">
              <label className="flex items-center gap-3 mb-4">
                <input
                  type="checkbox"
                  checked={hasSensitive}
                  onChange={(e) => setHasSensitive(e.target.checked)}
                  className="w-4 h-4 text-red-600 rounded"
                />
                <Shield className="w-5 h-5 text-red-600" />
                <span className="text-sm text-gray-900 font-medium">
                  This article contains sensitive/competitive moat content
                </span>
              </label>

              {hasSensitive && (
                <div>
                  <p className="text-sm text-gray-600 mb-3">Select sensitive topics:</p>
                  <div className="grid md:grid-cols-3 gap-2">
                    {([
                      'rate-card',
                      'margins',
                      'matching-algorithm',
                      'scoring-weights',
                      'anti-fraud',
                      'pricing-rules',
                      'auto-negotiation',
                      'risk-scoring',
                      'internal-sla'
                    ] as SensitiveTopicTag[]).map((topic) => (
                      <label
                        key={topic}
                        className={`flex items-center gap-2 p-2 border rounded-lg cursor-pointer text-sm ${
                          sensitiveTopics.includes(topic)
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={sensitiveTopics.includes(topic)}
                          onChange={() => toggleSensitiveTopic(topic)}
                          className="w-3 h-3 text-red-600 rounded"
                        />
                        <span className="capitalize">{topic.replace('-', ' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'content' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg text-gray-900 font-medium">Content Sections</h3>
              <button
                onClick={addSection}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Section
              </button>
            </div>

            {sections.length === 0 ? (
              <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
                <p className="text-gray-600 mb-4">No content sections yet</p>
                <button
                  onClick={addSection}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add First Section
                </button>
              </div>
            ) : (
              sections.map((section, sectionIndex) => (
                <div key={section.id} className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 space-y-3">
                      <input
                        type="text"
                        value={section.title.pl}
                        onChange={(e) => updateSection(section.id, {
                          title: { ...section.title, pl: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-lg font-medium"
                        placeholder="Section title (Polish)"
                      />
                      <input
                        type="text"
                        value={section.title.en}
                        onChange={(e) => updateSection(section.id, {
                          title: { ...section.title, en: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-lg font-medium"
                        placeholder="Section title (English)"
                      />
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => moveSectionUp(sectionIndex)}
                        disabled={sectionIndex === 0}
                        className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50"
                      >
                        <ChevronUp className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => moveSectionDown(sectionIndex)}
                        disabled={sectionIndex === sections.length - 1}
                        className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50"
                      >
                        <ChevronDown className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => deleteSection(section.id)}
                        className="p-2 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Content Blocks */}
                  <div className="space-y-4 mt-4">
                    {section.blocks.map((block) => (
                      <div key={block.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <div className="flex items-start gap-3 mb-3">
                          <select
                            value={block.type}
                            onChange={(e) => updateBlock(section.id, block.id, {
                              type: e.target.value as any
                            })}
                            className="px-3 py-1.5 border border-gray-300 rounded text-sm"
                          >
                            <option value="text">Text</option>
                            <option value="heading">Heading</option>
                            <option value="list">List</option>
                            <option value="steps">Steps</option>
                            <option value="callout">Callout</option>
                            <option value="code">Code</option>
                          </select>

                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={block.isSensitive}
                              onChange={(e) => updateBlock(section.id, block.id, {
                                isSensitive: e.target.checked
                              })}
                              className="w-4 h-4 text-red-600 rounded"
                            />
                            <Shield className="w-4 h-4 text-red-600" />
                            <span className="text-sm text-gray-700">Sensitive</span>
                          </label>

                          <div className="flex-1" />

                          <button
                            onClick={() => deleteBlock(section.id, block.id)}
                            className="p-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid md:grid-cols-2 gap-3">
                          <textarea
                            value={block.content.pl}
                            onChange={(e) => updateBlock(section.id, block.id, {
                              content: { ...block.content, pl: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                            rows={4}
                            placeholder="Content (Polish)"
                          />
                          <textarea
                            value={block.content.en}
                            onChange={(e) => updateBlock(section.id, block.id, {
                              content: { ...block.content, en: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                            rows={4}
                            placeholder="Content (English)"
                          />
                        </div>

                        {block.isSensitive && (
                          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-xs text-red-800 mb-2">Redaction replacement (shown to non-admins):</p>
                            <div className="grid md:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={block.redactionReplacement?.pl || ''}
                                onChange={(e) => updateBlock(section.id, block.id, {
                                  redactionReplacement: {
                                    pl: e.target.value,
                                    en: block.redactionReplacement?.en || ''
                                  }
                                })}
                                className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm"
                                placeholder="Replacement text (Polish)"
                              />
                              <input
                                type="text"
                                value={block.redactionReplacement?.en || ''}
                                onChange={(e) => updateBlock(section.id, block.id, {
                                  redactionReplacement: {
                                    pl: block.redactionReplacement?.pl || '',
                                    en: e.target.value
                                  }
                                })}
                                className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm"
                                placeholder="Replacement text (English)"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <button
                      onClick={() => addBlockToSection(section.id)}
                      className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors"
                    >
                      <Plus className="w-4 h-4 inline mr-2" />
                      Add Content Block
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'meta' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
            <h3 className="text-lg text-gray-900 font-medium mb-4">Metadata & SEO</h3>

            {/* Keywords */}
            <div>
              <label className="block text-sm text-gray-700 mb-2">Keywords (for search)</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Add keyword and press Enter"
                />
                <button
                  onClick={addKeyword}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {keyword}
                    <button
                      onClick={() => removeKeyword(keyword)}
                      className="hover:text-blue-900"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Show Contact Support */}
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={showContactSupport}
                onChange={(e) => setShowContactSupport(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm text-gray-900">
                Show "Contact Support" CTA at the end of article
              </span>
            </label>
          </div>
        )}

        {/* Other tabs (tldr, steps, dodont) can be added similarly */}
        {activeTab === 'tldr' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg text-gray-900 font-medium mb-4">TL;DR Summary (optional)</h3>
            <p className="text-sm text-gray-600 mb-4">3-bullet quick summary shown at the top of article</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">What? (Polish)</label>
                <input
                  type="text"
                  value={tldr?.what.pl || ''}
                  onChange={(e) => setTldr(tldr ? { ...tldr, what: { ...tldr.what, pl: e.target.value } } : {
                    what: { pl: e.target.value, en: '' },
                    how: { pl: '', en: '' },
                    next: { pl: '', en: '' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Co to jest?"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">What? (English)</label>
                <input
                  type="text"
                  value={tldr?.what.en || ''}
                  onChange={(e) => setTldr(tldr ? { ...tldr, what: { ...tldr.what, en: e.target.value } } : {
                    what: { pl: '', en: e.target.value },
                    how: { pl: '', en: '' },
                    next: { pl: '', en: '' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="What is it?"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">How? (Polish)</label>
                <input
                  type="text"
                  value={tldr?.how.pl || ''}
                  onChange={(e) => setTldr(tldr ? { ...tldr, how: { ...tldr.how, pl: e.target.value } } : {
                    what: { pl: '', en: '' },
                    how: { pl: e.target.value, en: '' },
                    next: { pl: '', en: '' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Jak to działa?"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">How? (English)</label>
                <input
                  type="text"
                  value={tldr?.how.en || ''}
                  onChange={(e) => setTldr(tldr ? { ...tldr, how: { ...tldr.how, en: e.target.value } } : {
                    what: { pl: '', en: '' },
                    how: { pl: '', en: e.target.value },
                    next: { pl: '', en: '' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="How does it work?"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Next? (Polish)</label>
                <input
                  type="text"
                  value={tldr?.next.pl || ''}
                  onChange={(e) => setTldr(tldr ? { ...tldr, next: { ...tldr.next, pl: e.target.value } } : {
                    what: { pl: '', en: '' },
                    how: { pl: '', en: '' },
                    next: { pl: e.target.value, en: '' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Co dalej?"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Next? (English)</label>
                <input
                  type="text"
                  value={tldr?.next.en || ''}
                  onChange={(e) => setTldr(tldr ? { ...tldr, next: { ...tldr.next, en: e.target.value } } : {
                    what: { pl: '', en: '' },
                    how: { pl: '', en: '' },
                    next: { pl: '', en: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="What's next?"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}