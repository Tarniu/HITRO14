import { ScheduleCallData } from '../components/wizard/ScheduleCallModal';

export type ScheduleCallRequest = {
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
};

/**
 * Save a new call schedule request
 * In production: save to Supabase, trigger email notification, create calendar event
 */
export async function saveScheduleCallRequest(
  userId: string,
  userName: string,
  userEmail: string,
  projectData: ScheduleCallRequest['projectData'],
  callPreferences: ScheduleCallData
): Promise<{ success: boolean; requestId: string; message: string }> {
  
  const requestId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const request: ScheduleCallRequest = {
    id: requestId,
    userId,
    userName,
    userEmail,
    projectData,
    callPreferences,
    status: 'pending',
    createdAt: new Date().toISOString(),
    confirmationEmailSent: false,
    reminderEmailSent: false,
    calendarEventCreated: false
  };

  // Mock API call - simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // In production:
  // 1. Save to Supabase database
  // 2. Send confirmation email to client
  // 3. Send notification to producer
  // 4. Create calendar event (Google Calendar / Calendly)
  // 5. Schedule reminder emails

  console.log('📞 Call request saved:', request);

  // Simulate sending confirmation email
  console.log('📧 Sending confirmation email to:', userEmail);
  
  // Simulate notifying producer
  console.log('🔔 Notifying producer about new call request');

  return {
    success: true,
    requestId,
    message: 'Call scheduled successfully'
  };
}

/**
 * Get all call requests for a user
 */
export async function getUserCallRequests(userId: string): Promise<ScheduleCallRequest[]> {
  // Mock implementation
  // In production: fetch from Supabase
  return [];
}

/**
 * Cancel a call request
 */
export async function cancelCallRequest(requestId: string): Promise<{ success: boolean; message: string }> {
  // Mock implementation
  // In production: update status in Supabase, send cancellation emails
  
  console.log('❌ Cancelling call request:', requestId);
  
  return {
    success: true,
    message: 'Call request cancelled'
  };
}

/**
 * Reschedule a call request
 */
export async function rescheduleCallRequest(
  requestId: string,
  newPreferences: Pick<ScheduleCallData, 'preferredDate' | 'preferredTimeSlot'>
): Promise<{ success: boolean; message: string }> {
  // Mock implementation
  // In production: update in Supabase, send update emails, update calendar
  
  console.log('🔄 Rescheduling call request:', requestId, newPreferences);
  
  return {
    success: true,
    message: 'Call rescheduled successfully'
  };
}

/**
 * Confirm a call request (by producer)
 */
export async function confirmCallRequest(
  requestId: string,
  producerId: string,
  producerName: string,
  meetingLink?: string
): Promise<{ success: boolean; message: string }> {
  // Mock implementation
  // In production: update status, send confirmation with meeting link
  
  console.log('✅ Confirming call request:', {
    requestId,
    producerId,
    producerName,
    meetingLink
  });
  
  return {
    success: true,
    message: 'Call confirmed'
  };
}

/**
 * Generate calendar invite (.ics file)
 */
export function generateCalendarInvite(request: ScheduleCallRequest): string {
  // Mock implementation
  // In production: generate proper .ics file
  
  const { callPreferences, projectData, userName } = request;
  const startDate = new Date(callPreferences.preferredDate);
  
  // Set time based on time slot
  if (callPreferences.preferredTimeSlot === 'morning') {
    startDate.setHours(10, 0, 0); // 10:00 AM
  } else if (callPreferences.preferredTimeSlot === 'afternoon') {
    startDate.setHours(14, 0, 0); // 2:00 PM
  } else {
    startDate.setHours(18, 0, 0); // 6:00 PM
  }

  const endDate = new Date(startDate);
  endDate.setMinutes(endDate.getMinutes() + 30); // 30 min call

  const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Hitro//Production Call//EN
BEGIN:VEVENT
UID:${request.id}@hitro.app
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTEND:${endDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
SUMMARY:Hitro Production Call - ${projectData.packageName}
DESCRIPTION:Production consultation call for ${userName}
LOCATION:${callPreferences.callType === 'video' ? 'Video Call (link will be sent)' : callPreferences.callType === 'phone' ? 'Phone Call' : 'In Person Meeting'}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

  return icsContent;
}
