/**
 * Sensitive Content Scanner - UI component for auto-detection results
 * Shows detected sensitive content and allows quick flagging
 */

import { Shield, AlertTriangle, Check, X } from 'lucide-react';
import { SensitiveTopicTag } from '../../types/documentation';

interface FlaggedBlock {
  sectionIndex: number;
  blockIndex: number;
  detection: {
    isSensitive: boolean;
    detectedTopics: SensitiveTopicTag[];
    confidence: number;
    matches: Array<{
      topic: SensitiveTopicTag;
      keyword: string;
      confidence: number;
    }>;
  };
}

interface SensitiveContentScannerProps {
  flaggedBlocks: FlaggedBlock[];
  onAcceptFlag: (sectionIndex: number, blockIndex: number, topics: SensitiveTopicTag[]) => void;
  onRejectFlag: (sectionIndex: number, blockIndex: number) => void;
  onClose: () => void;
}

export function SensitiveContentScanner({ 
  flaggedBlocks, 
  onAcceptFlag, 
  onRejectFlag,
  onClose 
}: SensitiveContentScannerProps) {
  if (flaggedBlocks.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <Check className="w-12 h-12 text-green-600 mx-auto mb-3" />
        <h3 className="text-lg text-green-900 font-medium mb-2">
          No sensitive content detected
        </h3>
        <p className="text-sm text-green-700">
          All content appears safe for publication
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-red-600" />
          <div>
            <h3 className="text-lg text-gray-900 font-medium">
              Sensitive Content Detected
            </h3>
            <p className="text-sm text-gray-600">
              {flaggedBlocks.length} block{flaggedBlocks.length > 1 ? 's' : ''} may contain competitive moat information
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="divide-y divide-gray-200">
        {flaggedBlocks.map((flagged, idx) => (
          <div key={idx} className="p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                    Section {flagged.sectionIndex + 1}, Block {flagged.blockIndex + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`w-4 h-4 ${
                      flagged.detection.confidence > 80 ? 'text-red-600' :
                      flagged.detection.confidence > 60 ? 'text-orange-600' :
                      'text-yellow-600'
                    }`} />
                    <span className="text-sm text-gray-700">
                      {flagged.detection.confidence}% confidence
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-gray-700 font-medium">Detected topics:</p>
                  <div className="flex flex-wrap gap-2">
                    {flagged.detection.detectedTopics.map((topic) => (
                      <span
                        key={topic}
                        className="px-3 py-1 bg-red-50 text-red-800 rounded-full text-xs capitalize"
                      >
                        {topic.replace('-', ' ')}
                      </span>
                    ))}
                  </div>

                  <details className="mt-3">
                    <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-900">
                      Show matched keywords ({flagged.detection.matches.length})
                    </summary>
                    <div className="mt-2 space-y-1 pl-4">
                      {flagged.detection.matches.slice(0, 5).map((match, matchIdx) => (
                        <div key={matchIdx} className="text-xs text-gray-600">
                          <span className="font-mono bg-gray-100 px-2 py-0.5 rounded">
                            "{match.keyword}"
                          </span>
                          <span className="ml-2 text-gray-500">
                            ({match.confidence}% confidence)
                          </span>
                        </div>
                      ))}
                      {flagged.detection.matches.length > 5 && (
                        <p className="text-xs text-gray-500">
                          +{flagged.detection.matches.length - 5} more
                        </p>
                      )}
                    </div>
                  </details>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => onAcceptFlag(
                    flagged.sectionIndex, 
                    flagged.blockIndex, 
                    flagged.detection.detectedTopics
                  )}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                >
                  <Shield className="w-4 h-4" />
                  Mark Sensitive
                </button>
                <button
                  onClick={() => onRejectFlag(flagged.sectionIndex, flagged.blockIndex)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                >
                  <X className="w-4 h-4" />
                  Ignore
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          💡 <strong>Tip:</strong> Marking content as sensitive will automatically redact it for non-admin users 
          and show a generic replacement message instead.
        </p>
      </div>
    </div>
  );
}
