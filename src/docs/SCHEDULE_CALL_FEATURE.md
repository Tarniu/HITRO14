# Schedule Call Feature - Complete Documentation

## Overview
The "Schedule Call" feature allows clients to book consultation calls with producers directly from the Order Wizard, without committing to a purchase. This feature is designed to reduce friction in the sales process and provide clients with confidence before placing an order.

## User Flow

### 1. Order Wizard - Summary Step (Step 13)
When a client reaches the Summary step in Order Wizard V3, they see two options:

#### Option A: Schedule a Call 💬
- **Button**: "Umów rozmowę" / "Schedule a call"
- **Description**: "If you prefer to talk first and make sure it's the right direction – save the project as is and schedule a call with a producer."
- **Status**: ✓ Not a purchase commitment
- **Action**: Opens the Schedule Call Modal

#### Option B: Continue to Order ✅
- **Button**: "Kontynuuj zamówienie" / "Continue to order"
- **Description**: "Continue to team verification and order finalization."
- **Status**: ✓ We'll start within 48h
- **Action**: Proceeds to Team & Tasks step

### 2. Schedule Call Modal
A comprehensive modal that collects all necessary information for scheduling a consultation:

#### Call Type Selection
- **Video Call** (default): Google Meet or Zoom
- **Phone Call**: Requires phone number input
- **In-Person Meeting**: At our office or client's location

#### Preferred Date
- Date picker with range: Tomorrow to 2 weeks ahead
- Visual calendar interface

#### Preferred Time Slot
- **Morning** 🌅 (9:00 - 12:00)
- **Afternoon** ☀️ (12:00 - 17:00)
- **Evening** 🌆 (17:00 - 20:00)

#### Topics to Discuss (Multi-select)
- Budget & Costs
- Project Timeline
- Creative Direction
- Team Composition
- Technical Aspects
- Other Matters

#### Additional Information (Optional)
- Free-text field for specific questions or concerns

#### Project Summary Preview
The modal displays a summary of the project the client has configured:
- Package name
- Estimated budget
- Preferred start date

### 3. Confirmation Flow
After submitting the form:

1. **Success Screen**: Modal shows confirmation with selected date/time
2. **Email Notification**: Client receives confirmation email
3. **Producer Notification**: Producer gets notified about new call request
4. **Calendar Event**: Optional .ics file generation for calendar apps

### 4. Client Dashboard - Calls Tab
Clients can view and manage all their scheduled calls:

#### Call Card displays:
- Call status (Pending / Confirmed / Completed / Cancelled)
- Project package and budget
- Date and time slot
- Call type (video/phone/in-person)
- Topics to discuss
- Additional notes

#### Available Actions:
- **Cancel call** (for pending calls)
- **View confirmation details** (for confirmed calls)

## Technical Implementation

### Components

#### 1. `ScheduleCallModal.tsx`
**Location**: `/components/wizard/ScheduleCallModal.tsx`

**Props**:
```typescript
{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ScheduleCallData) => void;
  projectSummary: {
    packageName: string;
    estimatedBudget: string;
    preferredStartDate?: string;
  };
}
```

**State Management**:
- Form data (date, time slot, call type, topics, notes)
- Validation state
- Success/Error states

**Features**:
- Animated transitions (motion/react)
- Form validation
- Success screen with confirmation
- Responsive design

#### 2. `ScheduledCallsList.tsx`
**Location**: `/components/dashboard/ScheduledCallsList.tsx`

**Props**:
```typescript
{
  userId: string;
}
```

**Features**:
- Fetches user's call requests from service
- Displays calls grouped by status
- Cancel functionality
- Empty state handling
- Loading states

### Services

#### `scheduleCallService.ts`
**Location**: `/services/scheduleCallService.ts`

**Functions**:

1. **saveScheduleCallRequest**
   - Saves call request to database
   - Sends confirmation email to client
   - Notifies producer
   - Creates calendar event
   
2. **getUserCallRequests**
   - Fetches all call requests for a user
   - Filters by status (pending/confirmed/completed/cancelled)

3. **cancelCallRequest**
   - Updates status to cancelled
   - Sends cancellation notifications

4. **rescheduleCallRequest**
   - Updates date/time preferences
   - Sends update notifications

5. **confirmCallRequest** (Producer action)
   - Confirms the call
   - Sends meeting link to client

6. **generateCalendarInvite**
   - Generates .ics file for calendar apps

### Data Models

#### ScheduleCallData
```typescript
{
  preferredDate: string; // YYYY-MM-DD
  preferredTimeSlot: 'morning' | 'afternoon' | 'evening' | null;
  callType: 'phone' | 'video' | 'in-person' | null;
  phoneNumber: string;
  topicsToDiscuss: string[]; // Array of topic IDs
  additionalNotes: string;
}
```

#### ScheduleCallRequest
```typescript
{
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  projectData: {
    packageId: string;
    packageName: string;
    estimatedBudget: string;
    preferredStartDate?: string;
    projectGoal?: string;
    targetAudience?: string;
  };
  callPreferences: ScheduleCallData;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
  confirmedAt?: string;
  completedAt?: string;
  producerNotes?: string;
  confirmationEmailSent: boolean;
  reminderEmailSent: boolean;
  calendarEventCreated: boolean;
}
```

## Integration Points

### 1. OrderWizardV3
- Added `showScheduleCallModal` state
- Added `handleScheduleCall()` function
- Added `handleScheduleCallSubmit()` async function
- Integrated modal at summary step
- Hidden "Next" button in footer when on summary step

### 2. ClientDashboard
- Added "Calls" tab to navigation
- Added `ScheduledCallsList` component
- Integrated with existing tab system

## Future Enhancements

### Phase 2 (Production Ready)
- [ ] Supabase integration for data persistence
- [ ] Email service integration (SendGrid / AWS SES)
- [ ] Calendly integration
- [ ] Producer dashboard for managing call requests
- [ ] Automated reminder emails (24h before call)
- [ ] Video call link generation (Google Meet / Zoom API)
- [ ] Call notes and follow-up tracking

### Phase 3 (Advanced Features)
- [ ] Rescheduling interface
- [ ] Call recording option
- [ ] Post-call summary and action items
- [ ] Integration with CRM system
- [ ] Analytics on call conversion rates
- [ ] Producer availability calendar sync
- [ ] Multi-language support for emails

## Testing Checklist

### Manual Testing
- [ ] Modal opens correctly from summary step
- [ ] All form fields validate properly
- [ ] Success screen shows correct information
- [ ] Toast notifications appear
- [ ] Call appears in dashboard Calls tab
- [ ] Cancel functionality works
- [ ] Responsive design on mobile
- [ ] Multi-language support (PL/EN)

### Edge Cases
- [ ] Date in the past (should be blocked)
- [ ] Phone call without phone number (should validate)
- [ ] No topics selected (should validate)
- [ ] Very long additional notes (should handle gracefully)
- [ ] Network error during submission (should show error)
- [ ] Multiple rapid submissions (should prevent)

## User Benefits

### For Clients
✓ **Reduced Risk**: Talk before committing to purchase
✓ **Confidence**: Get answers to questions directly from producer
✓ **Flexibility**: Choose preferred date, time, and format
✓ **Transparency**: Clear project summary in modal

### For Business
✓ **Higher Conversion**: Clients more likely to convert after consultation
✓ **Better Projects**: Producer can qualify leads better
✓ **Client Satisfaction**: Builds trust through personal interaction
✓ **Upselling**: Opportunity to suggest additional services

## Support & Troubleshooting

### Common Issues

**Issue**: Modal doesn't open
- Check `showScheduleCallModal` state
- Verify button onClick handler
- Check console for errors

**Issue**: Form submission fails
- Verify all required fields are filled
- Check network connectivity
- Review service function implementation

**Issue**: Calls don't appear in dashboard
- Verify `getUserCallRequests` service call
- Check userId is correct
- Review filter logic

## Analytics & Metrics

### Key Metrics to Track
1. **Conversion Rate**: % of calls that lead to orders
2. **Schedule Rate**: % of wizard completions that schedule calls
3. **Show Rate**: % of scheduled calls where client shows up
4. **Time to Schedule**: Average time from wizard to call
5. **Topics Requested**: Most common discussion topics

### Success Criteria
- 70%+ of scheduled calls actually happen
- 60%+ conversion rate from call to order
- Average 2-3 day lead time for scheduling
- 4.5+ satisfaction rating for calls

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained By**: Hitro Development Team
