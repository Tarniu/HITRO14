/**
 * Version History types for article revision tracking
 */

import { Article } from './documentation';

export interface ArticleVersion {
  id: string;
  articleId: string;
  versionNumber: number;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  changeType: 'created' | 'content-update' | 'status-change' | 'metadata-update' | 'rollback';
  changeDescription: string;
  snapshot: Article; // Full article snapshot at this version
}

export interface VersionDiff {
  field: string;
  label: string;
  oldValue: any;
  newValue: any;
  changeType: 'added' | 'removed' | 'modified';
}

export interface VersionComparison {
  fromVersion: ArticleVersion;
  toVersion: ArticleVersion;
  diffs: VersionDiff[];
  summary: {
    totalChanges: number;
    fieldsChanged: string[];
  };
}

export interface RollbackRequest {
  articleId: string;
  targetVersionId: string;
  reason: string;
  performedBy: string;
}
