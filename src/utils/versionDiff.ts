/**
 * Utilities for comparing article versions and generating diffs
 */

import { Article } from '../types/documentation';
import { ArticleVersion, VersionDiff, VersionComparison } from '../types/version-history';

/**
 * Compare two article versions and generate diffs
 */
export const compareVersions = (
  fromVersion: ArticleVersion,
  toVersion: ArticleVersion
): VersionComparison => {
  const diffs: VersionDiff[] = [];
  const fieldsChanged: Set<string> = new Set();

  const from = fromVersion.snapshot;
  const to = toVersion.snapshot;

  // Compare title
  if (JSON.stringify(from.title) !== JSON.stringify(to.title)) {
    diffs.push({
      field: 'title',
      label: 'Title',
      oldValue: from.title,
      newValue: to.title,
      changeType: 'modified'
    });
    fieldsChanged.add('title');
  }

  // Compare status
  if (from.status !== to.status) {
    diffs.push({
      field: 'status',
      label: 'Status',
      oldValue: from.status,
      newValue: to.status,
      changeType: 'modified'
    });
    fieldsChanged.add('status');
  }

  // Compare category
  if (from.category !== to.category) {
    diffs.push({
      field: 'category',
      label: 'Category',
      oldValue: from.category,
      newValue: to.category,
      changeType: 'modified'
    });
    fieldsChanged.add('category');
  }

  // Compare visibility
  if (from.visibility !== to.visibility) {
    diffs.push({
      field: 'visibility',
      label: 'Visibility',
      oldValue: from.visibility,
      newValue: to.visibility,
      changeType: 'modified'
    });
    fieldsChanged.add('visibility');
  }

  // Compare keywords
  if (JSON.stringify(from.keywords) !== JSON.stringify(to.keywords)) {
    diffs.push({
      field: 'keywords',
      label: 'Keywords',
      oldValue: from.keywords.join(', '),
      newValue: to.keywords.join(', '),
      changeType: 'modified'
    });
    fieldsChanged.add('keywords');
  }

  // Compare hasSensitiveContent
  if (from.hasSensitiveContent !== to.hasSensitiveContent) {
    diffs.push({
      field: 'hasSensitiveContent',
      label: 'Has Sensitive Content',
      oldValue: from.hasSensitiveContent,
      newValue: to.hasSensitiveContent,
      changeType: 'modified'
    });
    fieldsChanged.add('hasSensitiveContent');
  }

  // Compare tldr
  if (JSON.stringify(from.tldr) !== JSON.stringify(to.tldr)) {
    diffs.push({
      field: 'tldr',
      label: 'TL;DR',
      oldValue: from.tldr,
      newValue: to.tldr,
      changeType: 'modified'
    });
    fieldsChanged.add('tldr');
  }

  // Compare content sections (simplified - just count)
  if (from.contentSections.length !== to.contentSections.length) {
    diffs.push({
      field: 'contentSections',
      label: 'Content Sections',
      oldValue: `${from.contentSections.length} sections`,
      newValue: `${to.contentSections.length} sections`,
      changeType: from.contentSections.length < to.contentSections.length ? 'added' : 'removed'
    });
    fieldsChanged.add('contentSections');
  }

  // Compare steps
  if (from.steps && to.steps) {
    if (from.steps.length !== to.steps.length) {
      diffs.push({
        field: 'steps',
        label: 'Steps',
        oldValue: `${from.steps.length} steps`,
        newValue: `${to.steps.length} steps`,
        changeType: from.steps.length < to.steps.length ? 'added' : 'removed'
      });
      fieldsChanged.add('steps');
    }
  } else if (from.steps && !to.steps) {
    diffs.push({
      field: 'steps',
      label: 'Steps',
      oldValue: `${from.steps.length} steps`,
      newValue: 'None',
      changeType: 'removed'
    });
    fieldsChanged.add('steps');
  } else if (!from.steps && to.steps) {
    diffs.push({
      field: 'steps',
      label: 'Steps',
      oldValue: 'None',
      newValue: `${to.steps.length} steps`,
      changeType: 'added'
    });
    fieldsChanged.add('steps');
  }

  // Compare dos/donts
  if (from.dos && to.dos) {
    if (from.dos.length !== to.dos.length) {
      diffs.push({
        field: 'dos',
        label: 'Do\'s',
        oldValue: `${from.dos.length} items`,
        newValue: `${to.dos.length} items`,
        changeType: from.dos.length < to.dos.length ? 'added' : 'removed'
      });
      fieldsChanged.add('dos');
    }
  }

  if (from.donts && to.donts) {
    if (from.donts.length !== to.donts.length) {
      diffs.push({
        field: 'donts',
        label: 'Don\'ts',
        oldValue: `${from.donts.length} items`,
        newValue: `${to.donts.length} items`,
        changeType: from.donts.length < to.donts.length ? 'added' : 'removed'
      });
      fieldsChanged.add('donts');
    }
  }

  // Compare related articles
  if (JSON.stringify(from.relatedArticleIds) !== JSON.stringify(to.relatedArticleIds)) {
    diffs.push({
      field: 'relatedArticleIds',
      label: 'Related Articles',
      oldValue: `${from.relatedArticleIds.length} articles`,
      newValue: `${to.relatedArticleIds.length} articles`,
      changeType: from.relatedArticleIds.length < to.relatedArticleIds.length ? 'added' : 'removed'
    });
    fieldsChanged.add('relatedArticleIds');
  }

  return {
    fromVersion,
    toVersion,
    diffs,
    summary: {
      totalChanges: diffs.length,
      fieldsChanged: Array.from(fieldsChanged)
    }
  };
};

/**
 * Get a human-readable change description
 */
export const getChangeDescription = (diff: VersionDiff, language: 'pl' | 'en'): string => {
  const labels = {
    pl: {
      added: 'Dodano',
      removed: 'Usunięto',
      modified: 'Zmieniono'
    },
    en: {
      added: 'Added',
      removed: 'Removed',
      modified: 'Modified'
    }
  };

  return `${labels[language][diff.changeType]}: ${diff.label}`;
};

/**
 * Format value for display
 */
export const formatDiffValue = (value: any, language: 'pl' | 'en'): string => {
  if (value === null || value === undefined) {
    return language === 'pl' ? 'Brak' : 'None';
  }

  if (typeof value === 'boolean') {
    return value ? (language === 'pl' ? 'Tak' : 'Yes') : (language === 'pl' ? 'Nie' : 'No');
  }

  if (typeof value === 'object') {
    if (value.pl && value.en) {
      // Multilingual object
      return value[language];
    }
    return JSON.stringify(value);
  }

  return String(value);
};
