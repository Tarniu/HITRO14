/**
 * Brand Directory Service
 * 
 * Handles:
 * - Request brand assets from client
 * - Validate brand directory changes
 * - Log brand directory updates to activity log
 * - Production Manager approval for changes after project start
 */

import { Order, OrderTask, ChatMessage } from '../types/core';
import { Brand, BrandDirectory } from '../types/userProfile';
import { addTask, addChatMessage, getOrder } from './unifiedProjectService';
import { toast } from 'sonner';

// ============================================================================
// HELPER: ADD ACTIVITY LOG (since addActivityLog is not exported)
// ============================================================================

function addActivityLog(
  orderId: string,
  userId: string,
  userName: string,
  userType: 'CLIENT' | 'TALENT' | 'PRODUCTION_MANAGER' | 'ADMIN',
  action: string,
  description: string
): void {
  const order = getOrder(orderId);
  if (!order) return;

  const entry = {
    id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectId: orderId,
    userId,
    userName,
    userType: userType as any,
    action,
    description,
    timestamp: new Date().toISOString(),
  };

  order.activityLog.push(entry);
}

// ============================================================================
// REQUEST BRAND ASSETS FROM CLIENT
// ============================================================================

export type RequestBrandAssetsParams = {
  orderId: string;
  requesterId: string;
  requesterName: string;
  requesterType: 'TALENT' | 'PRODUCTION_MANAGER' | 'ADMIN';
  language?: 'pl' | 'en';
};

/**
 * Creates a task for client to provide brand assets and sends a chat message
 */
export function requestBrandAssetsFromClient(params: RequestBrandAssetsParams): {
  task: OrderTask | null;
  message: ChatMessage | null;
  success: boolean;
} {
  const { orderId, requesterId, requesterName, requesterType, language = 'pl' } = params;

  // Create task for client
  const taskDescription = language === 'pl'
    ? `${requesterName} poprosił o uzupełnienie Brand Directory.\n\nTeam potrzebuje dostępu do:\n- Logo marki\n- Zdjęć produktów/referencji\n- Brandbooka\n- Fontów i kolorów\n- Innych materiałów marki\n\nDodaj je w profilu brandu lub udostępnij link do Google Drive / Notion / Dropbox.`
    : `${requesterName} requested Brand Directory to be provided.\n\nThe team needs access to:\n- Brand logo\n- Product photos/references\n- Brandbook\n- Fonts and colors\n- Other brand materials\n\nAdd them in your brand profile or share a link to Google Drive / Notion / Dropbox.`;

  const task = addTask(orderId, {
    name: language === 'pl' ? '📁 Uzupełnij Brand Directory' : '📁 Provide Brand Directory',
    description: taskDescription,
    type: 'CLIENT_ACTION',
    ownerType: 'CLIENT',
    role: 'Client',
    status: 'pending',
    priority: 'high',
    stage: 'PLANNING',
    estimatedHours: 0.5,
    deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24h deadline
    tags: ['brand_assets', 'blocker'],
    isBlocker: true, // This blocks production tasks
  });

  // Send chat message
  const chatText = language === 'pl'
    ? `🚨 **Brak Brand Directory**\n\n${requesterName} zgłosił, że brakuje dostępu do assetów marki.\n\nBez logo, zdjęć i brandbooka zespół nie może rozpocząć pracy. Proszę o uzupełnienie Brand Directory w najbliższym czasie.\n\n**Co zrobić?**\n1. Przejdź do profilu brandu\n2. Dodaj link do folderu (Google Drive, Notion, etc.) LUB\n3. Dodaj pojedyncze pliki bezpośrednio w systemie\n\nDzięki temu zespół będzie mógł ruszyć z produkcją! 🎬`
    : `🚨 **Missing Brand Directory**\n\n${requesterName} reported that brand assets are not accessible.\n\nWithout logo, photos and brandbook, the team cannot start working. Please provide Brand Directory as soon as possible.\n\n**What to do?**\n1. Go to brand profile\n2. Add a folder link (Google Drive, Notion, etc.) OR\n3. Add individual files directly in the system\n\nThis will allow the team to start production! 🎬`;

  const message = addChatMessage(orderId, {
    senderId: requesterId,
    senderName: requesterName,
    senderType: requesterType,
    message: chatText,
    metadata: {
      type: 'brand_assets_request',
      urgent: true,
    },
  });

  // Log to activity log
  addActivityLog(
    orderId,
    requesterId,
    requesterName,
    requesterType,
    'brand_assets_requested',
    language === 'pl'
      ? `${requesterName} poprosił o uzupełnienie Brand Directory`
      : `${requesterName} requested Brand Directory`
  );

  return {
    task,
    message,
    success: task !== null && message !== null,
  };
}

// ============================================================================
// VALIDATE BRAND DIRECTORY CHANGES
// ============================================================================

export type ValidateBrandDirectoryChangeParams = {
  orderId: string;
  order: Order;
  oldBrand: Brand;
  newBrand: Brand;
  userId: string;
  userName: string;
  userType: 'CLIENT' | 'ADMIN';
  language?: 'pl' | 'en';
};

export type BrandDirectoryChangeValidation = {
  canChange: boolean;
  requiresPMApproval: boolean;
  reason?: string;
  changes: {
    directoryUrlChanged: boolean;
    assetsAdded: number;
    assetsRemoved: number;
    assetsModified: number;
    brandBookChanged: boolean;
    guidelinesChanged: boolean;
  };
};

/**
 * Validates if brand directory changes are allowed and if they require PM approval
 */
export function validateBrandDirectoryChange(
  params: ValidateBrandDirectoryChangeParams
): BrandDirectoryChangeValidation {
  const { order, oldBrand, newBrand, language = 'pl' } = params;

  // Check what changed
  const oldDir = oldBrand.directory;
  const newDir = newBrand.directory;

  const directoryUrlChanged = oldDir?.directoryUrl !== newDir?.directoryUrl;
  const brandBookChanged = 
    oldDir?.brandBookUrl !== newDir?.brandBookUrl ||
    oldDir?.brandBookInDirectory !== newDir?.brandBookInDirectory;
  const guidelinesChanged = oldDir?.usageGuidelines !== newDir?.usageGuidelines;

  // Compare assets
  const oldAssets = oldDir?.assets || [];
  const newAssets = newDir?.assets || [];
  const oldAssetIds = new Set(oldAssets.map(a => a.id));
  const newAssetIds = new Set(newAssets.map(a => a.id));

  const assetsAdded = newAssets.filter(a => !oldAssetIds.has(a.id)).length;
  const assetsRemoved = oldAssets.filter(a => !newAssetIds.has(a.id)).length;
  
  // Assets modified = assets that exist in both but have different content
  const assetsModified = newAssets.filter(newAsset => {
    const oldAsset = oldAssets.find(a => a.id === newAsset.id);
    if (!oldAsset) return false;
    return (
      oldAsset.name !== newAsset.name ||
      oldAsset.url !== newAsset.url ||
      oldAsset.type !== newAsset.type ||
      JSON.stringify(oldAsset.tags) !== JSON.stringify(newAsset.tags) ||
      oldAsset.notes !== newAsset.notes
    );
  }).length;

  const changes = {
    directoryUrlChanged,
    assetsAdded,
    assetsRemoved,
    assetsModified,
    brandBookChanged,
    guidelinesChanged,
  };

  // Determine if changes require PM approval
  // PM approval required if:
  // 1. Project has started (status not 'draft' or 'pending_review')
  // 2. Any significant change was made (removed assets, changed URL, etc.)
  
  const projectStarted = order.status !== 'draft' && order.status !== 'pending_review';
  const hasSignificantChanges = 
    directoryUrlChanged || 
    assetsRemoved > 0 || 
    brandBookChanged ||
    guidelinesChanged;

  const requiresPMApproval = projectStarted && hasSignificantChanges;

  // Always allow changes if project hasn't started
  if (!projectStarted) {
    return {
      canChange: true,
      requiresPMApproval: false,
      changes,
    };
  }

  // If project started, adding assets is OK without approval
  // But removing/changing requires approval
  if (hasSignificantChanges) {
    return {
      canChange: true, // Allow change but flag it
      requiresPMApproval: true,
      reason: language === 'pl'
        ? 'Projekt już rozpoczęty - zmiany w Brand Directory wymagają potwierdzenia kierownika produkcji.'
        : 'Project already started - Brand Directory changes require Production Manager approval.',
      changes,
    };
  }

  // Only adding assets - OK without approval
  return {
    canChange: true,
    requiresPMApproval: false,
    changes,
  };
}

// ============================================================================
// LOG BRAND DIRECTORY CHANGES
// ============================================================================

export type LogBrandDirectoryChangeParams = {
  orderId: string;
  userId: string;
  userName: string;
  userType: 'CLIENT' | 'ADMIN';
  validation: BrandDirectoryChangeValidation;
  language?: 'pl' | 'en';
};

/**
 * Logs brand directory changes to activity log and optionally creates PM approval task
 */
export function logBrandDirectoryChange(params: LogBrandDirectoryChangeParams): {
  activityLogged: boolean;
  pmApprovalTaskCreated: boolean;
  pmApprovalTask: OrderTask | null;
} {
  const { orderId, userId, userName, userType, validation, language = 'pl' } = params;
  const { changes } = validation;

  // Build description
  const changeParts: string[] = [];
  
  if (changes.directoryUrlChanged) {
    changeParts.push(language === 'pl' ? 'zmieniono link do directory' : 'directory link changed');
  }
  if (changes.assetsAdded > 0) {
    changeParts.push(
      language === 'pl' 
        ? `dodano ${changes.assetsAdded} assetów`
        : `${changes.assetsAdded} assets added`
    );
  }
  if (changes.assetsRemoved > 0) {
    changeParts.push(
      language === 'pl'
        ? `usunięto ${changes.assetsRemoved} assetów`
        : `${changes.assetsRemoved} assets removed`
    );
  }
  if (changes.assetsModified > 0) {
    changeParts.push(
      language === 'pl'
        ? `zmodyfikowano ${changes.assetsModified} assetów`
        : `${changes.assetsModified} assets modified`
    );
  }
  if (changes.brandBookChanged) {
    changeParts.push(language === 'pl' ? 'zmieniono Brand Book' : 'Brand Book changed');
  }
  if (changes.guidelinesChanged) {
    changeParts.push(language === 'pl' ? 'zaktualizowano wytyczne' : 'guidelines updated');
  }

  const description = `${userName} zaktualizował Brand Directory: ${changeParts.join(', ')}`;

  // Log to activity
  addActivityLog(
    orderId,
    userId,
    userName,
    userType,
    'brand_directory_updated',
    description
  );

  let pmApprovalTask: OrderTask | null = null;
  let pmApprovalTaskCreated = false;

  // Create PM approval task if needed
  if (validation.requiresPMApproval) {
    const taskDescription = language === 'pl'
      ? `${userName} zaktualizował Brand Directory.\n\n**Zmiany:**\n${changeParts.map(c => `- ${c}`).join('\n')}\n\nProszę o weryfikację czy zmiany nie wpłyną na bieżącą produkcję.`
      : `${userName} updated Brand Directory.\n\n**Changes:**\n${changeParts.map(c => `- ${c}`).join('\n')}\n\nPlease verify if changes won't affect current production.`;

    pmApprovalTask = addTask(orderId, {
      name: language === 'pl' 
        ? '✅ Zatwierdź zmiany w Brand Directory'
        : '✅ Approve Brand Directory changes',
      description: taskDescription,
      type: 'APPROVAL',
      ownerType: 'PRODUCTION_MANAGER',
      role: 'Production Manager',
      status: 'pending',
      priority: 'high',
      stage: 'PLANNING',
      estimatedHours: 0.25,
      tags: ['approval', 'brand_directory'],
    });

    pmApprovalTaskCreated = pmApprovalTask !== null;

    // Send chat notification
    if (pmApprovalTask) {
      const chatText = language === 'pl'
        ? `⚠️ **Brand Directory został zaktualizowany**\n\n${userName} wprowadził zmiany w Brand Directory. Proszę o weryfikację czy zmiany są OK dla bieżącej produkcji.\n\n**Zmiany:** ${changeParts.join(', ')}`
        : `⚠️ **Brand Directory was updated**\n\n${userName} made changes to Brand Directory. Please verify if changes are OK for current production.\n\n**Changes:** ${changeParts.join(', ')}`;

      addChatMessage(orderId, {
        senderId: 'system',
        senderName: 'System',
        senderType: 'SYSTEM',
        message: chatText,
        metadata: {
          type: 'brand_directory_approval_needed',
          taskId: pmApprovalTask.id,
        },
      });
    }
  } else if (changeParts.length > 0) {
    // Just notify about the change (no approval needed)
    const chatText = language === 'pl'
      ? `✅ **Brand Directory zaktualizowany**\n\n${userName} dodał nowe assety do Brand Directory: ${changeParts.join(', ')}`
      : `✅ **Brand Directory updated**\n\n${userName} added new assets to Brand Directory: ${changeParts.join(', ')}`;

    addChatMessage(orderId, {
      senderId: userId,
      senderName: userName,
      senderType: userType,
      message: chatText,
      metadata: {
        type: 'brand_directory_updated',
      },
    });
  }

  return {
    activityLogged: true,
    pmApprovalTaskCreated,
    pmApprovalTask,
  };
}

// ============================================================================
// HELPER: CHECK IF BRAND IS READY FOR PRODUCTION
// ============================================================================

/**
 * Checks if brand has minimum required assets to start production
 */
export function isBrandReadyForProduction(brand: Brand): boolean {
  const hasDirectory = !!brand.directory?.directoryUrl;
  const hasAssets = (brand.directory?.assets?.length || 0) > 0;
  return hasDirectory || hasAssets;
}

/**
 * Gets list of missing brand requirements
 */
export function getMissingBrandRequirements(brand: Brand, language: 'pl' | 'en' = 'pl'): string[] {
  const missing: string[] = [];

  const hasDirectory = !!brand.directory?.directoryUrl;
  const hasAssets = (brand.directory?.assets?.length || 0) > 0;

  if (!hasDirectory && !hasAssets) {
    missing.push(
      language === 'pl'
        ? 'Link do Brand Directory LUB pojedyncze assety'
        : 'Brand Directory link OR individual assets'
    );
  }

  // Optional but recommended
  if (!brand.directory?.brandBookUrl && !brand.directory?.brandBookInDirectory) {
    missing.push(
      language === 'pl' ? 'Brand Book (opcjonalnie)' : 'Brand Book (optional)'
    );
  }

  if (!brand.directory?.usageGuidelines) {
    missing.push(
      language === 'pl' ? 'Wytyczne użycia (opcjonalnie)' : 'Usage guidelines (optional)'
    );
  }

  return missing;
}