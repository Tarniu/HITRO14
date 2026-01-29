# Consultation Change Communication System

## Overview

Complete system for managing consultation changes with role-based permissions and approval workflows. Implements hierarchical permission structure: **Admin > Talent > Client**, where each user type has appropriate capabilities for viewing and making changes.

## Architecture

### Core Components

1. **ConsultationChangesPanel** (`/components/admin/ConsultationChangesPanel.tsx`)
   - Central hub for viewing and managing all pending consultation changes
   - Role-based filtering (admin sees all, talent sees their proposals, clients see theirs)
   - Approve/reject workflow with reason tracking
   - Real-time status updates

2. **ConsultationChangeHistory** (`/components/admin/ConsultationChangeHistory.tsx`)
   - Complete audit trail of all consultation changes
   - Timeline view with visual indicators
   - Filtering by change type and status
   - Detailed view of proposals, responses, and outcomes

3. **ProposeRescheduleModal** (`/components/brand/ProposeRescheduleModal.tsx`)
   - Modal for proposing reschedule changes
   - Dynamic date generation (always future dates)
   - User-aware proposal routing
   - Automatic approval status determination

4. **ConsultationsManager** (`/components/admin/ConsultationsManager.tsx`)
   - Admin dashboard for all consultations
   - Integration with change management system
   - Multi-tab interface (List / Changes / History)
   - Universal consultation aggregation (Brand, Pre-production, Technical, etc.)

## Permission Hierarchy

### Admin
- **View**: All consultations and all pending changes across the system
- **Propose**: Can propose changes to any consultation
- **Approve**: Can approve/reject any proposal (highest authority)
- **Override**: Can intervene in any approval workflow

### Talent
- **View**: Their assigned consultations and changes requiring their approval
- **Propose**: Can propose changes to consultations they're assigned to
- **Approve**: Can approve/reject client-proposed changes
- **Reject**: Can decline admin-proposed changes (with reason)

### Client
- **View**: Their own consultations and changes requiring their approval
- **Propose**: Can propose changes to their consultations
- **Approve**: Can approve/reject talent/admin-proposed changes
- **Request**: Can request consultation changes

## Approval Workflow

### Proposal Routing

When a change is proposed, the system automatically determines who needs to approve:

```
CLIENT proposes → Requires TALENT_APPROVAL (or ADMIN_APPROVAL if no talent)
TALENT proposes → Requires CLIENT_APPROVAL
ADMIN proposes → Requires CLIENT_APPROVAL (Admin has authority but client must consent)
```

### Approval States

1. **PENDING_CLIENT_APPROVAL** - Waiting for client to accept/reject
2. **PENDING_TALENT_APPROVAL** - Waiting for talent to accept/reject
3. **PENDING_ADMIN_APPROVAL** - Waiting for admin to accept/reject
4. **ACCEPTED** - Change approved and applied
5. **REJECTED** - Change rejected with reason
6. **SUPERSEDED** - Replaced by newer proposal

## Data Structure

### ConsultationStatus (Extended)

```typescript
type ConsultationStatus = {
  // ... existing fields ...
  
  rescheduleProposal?: {
    proposedBy: 'ADMIN' | 'CLIENT' | 'TALENT';
    proposedByUserId: string;
    proposedByUserName: string;
    proposedDate: string; // ISO format "2026-01-10"
    proposedTime: string; // "14:00"
    proposedDateTime: string; // Full ISO datetime
    reason?: string;
    status: 'PENDING_CLIENT_APPROVAL' | 'PENDING_TALENT_APPROVAL' | 'PENDING_ADMIN_APPROVAL' | 'ACCEPTED' | 'REJECTED';
    proposedAt: string; // ISO datetime when proposal was created
    respondedAt?: string; // ISO datetime when responded
    respondedBy?: string; // User ID who responded
    respondedByName?: string; // User name who responded
    responseNote?: string; // Optional reason for rejection
  };
};
```

### ChangeHistoryEntry

```typescript
type ChangeHistoryEntry = {
  id: string;
  consultationId: string;
  brandName: string;
  changeType: 'RESCHEDULE' | 'CANCELLATION' | 'TALENT_CHANGE' | 'DETAILS_UPDATE';
  status: 'PROPOSED' | 'ACCEPTED' | 'REJECTED' | 'SUPERSEDED';
  proposedBy: 'ADMIN' | 'CLIENT' | 'TALENT';
  proposedByName: string;
  oldDate?: string;
  oldTime?: string;
  newDate?: string;
  newTime?: string;
  reason?: string;
  proposedAt: string;
  respondedBy?: string;
  respondedByName?: string;
  respondedAt?: string;
  responseNote?: string;
};
```

## Usage Examples

### For Admins

```tsx
<ConsultationsManager />
```

Shows:
- All consultations in the system
- Pending changes requiring attention
- Complete history of all changes
- Ability to propose changes to any consultation

### For Talents

```tsx
<ConsultationChangesPanel
  userType="talent"
  userId={currentUser.id}
  consultations={talentConsultations}
  onApproveChange={handleApprove}
  onRejectChange={handleReject}
  onProposeChange={handlePropose}
/>
```

Shows:
- Changes requiring talent approval
- Changes proposed by this talent
- Status of pending proposals

### For Clients

```tsx
<ConsultationChangesPanel
  userType="client"
  userId={currentUser.id}
  consultations={clientConsultations}
  onApproveChange={handleApprove}
  onRejectChange={handleReject}
  onProposeChange={handlePropose}
/>
```

Shows:
- Changes requiring client approval
- Changes proposed by this client
- Status of pending proposals

## Integration Points

### Client Dashboard
- Displays pending consultation changes in priority order
- Quick approve/reject actions
- Links to full consultation details

### Talent Dashboard
- Shows consultation change requests requiring action
- Displays own proposed changes and their status
- Integrated with responsibility system

### Admin Dashboard
- Consultations Manager tab with full system view
- Override capabilities for urgent changes
- Analytics and reporting on change patterns

## Notifications

The system integrates with the Smart Notifications Engine to send alerts for:

1. **New Proposal** - When someone proposes a change
2. **Approval Required** - Reminder for pending approvals
3. **Proposal Accepted** - Confirmation of accepted change
4. **Proposal Rejected** - Notification of rejection with reason
5. **Consultation Approaching** - Reminder of upcoming consultation (especially after reschedule)

## Best Practices

### For Admins
- Always provide clear reasons when proposing changes
- Monitor pending approvals and escalate if needed
- Use override capability sparingly
- Review change history to identify patterns

### For Talents
- Respond to proposals promptly (within 24 hours)
- Provide detailed reasons when rejecting
- Propose alternative dates/times when rejecting
- Keep availability updated to minimize conflicts

### For Clients
- Review proposals carefully before approving
- Respond within business hours
- Provide context when proposing changes
- Consider talent availability

## Future Enhancements

1. **Auto-approval Rules** - Certain changes could be auto-approved based on criteria
2. **Multi-party Approval** - Changes requiring approval from multiple people
3. **Change Templates** - Pre-defined change types with workflows
4. **Calendar Integration** - Sync changes with external calendars
5. **SMS/WhatsApp Notifications** - Critical change alerts via multiple channels
6. **Bulk Operations** - Approve/reject multiple changes at once
7. **Change Analytics** - Dashboard showing change patterns and trends

## Technical Notes

### State Management
- Changes are stored in `consultationStatus.rescheduleProposal`
- History is derived from proposal chain
- Real-time updates via context providers

### Sync Service
- `simplifiedConsultationSync.ts` handles cross-user synchronization
- Ensures talent and client views stay in sync
- Handles edge cases (talent assignment changes, etc.)

### Date Handling
- All dates in ISO 8601 format for consistency
- Timezone-aware formatting for display
- Dynamic date generation ensures no past dates

## Related Systems

- **Brand Consultation Booking** - Original booking system
- **Next Action Engine** - Surfaces pending approvals as action items
- **Smart Notifications Engine** - Sends contextual alerts
- **Activity Feed** - Logs all consultation changes
- **Client Mission Control** - Displays consultation status

## Development Guidelines

### Adding New Change Types

1. Add to `ChangeType` enum
2. Update `ConsultationChangesPanel` rendering logic
3. Add to `ConsultationChangeHistory` timeline
4. Create specific modal if needed (like `ProposeRescheduleModal`)
5. Update notification templates
6. Add to change history filtering

### Testing Scenarios

- Client proposes change → Talent approves
- Talent proposes change → Client rejects
- Admin proposes change → Client approves
- Concurrent proposals (superseding)
- Last-minute changes (< 24h before consultation)
- No-show → Reschedule workflow

## Summary

This consultation change communication system provides:

✅ **Clear Hierarchy** - Admin > Talent > Client with appropriate permissions
✅ **Transparent Workflow** - All parties can see proposal status
✅ **Audit Trail** - Complete history of all changes
✅ **Flexible Routing** - Smart approval routing based on proposer
✅ **User-Friendly UI** - Clear visual indicators and actions
✅ **Integration-Ready** - Works with existing notification and activity systems

The system ensures smooth consultation management while maintaining clear authority structure and transparent communication between all parties.
