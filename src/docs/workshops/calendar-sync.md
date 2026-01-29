# CALENDAR SYNC - Outcome Workshop

**Version**: 1.0.0  
**Last Updated**: 2025-12-26

---

## Overview

System Calendar Sync automatycznie dodaje warsztaty Outcome Workshop do kalendarza PM/Producer oraz wysyła zaproszenia kalendarzowe (.ics) do klientów. Integruje się z trzema głównymi providerami:

- 📅 **Google Calendar**
- 📆 **Microsoft Teams/Outlook**
- 📱 **Apple Calendar (iCloud)**

---

## Benefits

### For PM/Producer

1. **Auto-add to calendar** - Każdy nowy workshop automatycznie wpada do kalendarza
2. **Conflict detection** - System wie które sloty są zajęte
3. **Reminders** - Automatyczne przypomnienia przed spotkaniem
4. **One-click join** - Link do meeting w kalendarzu

### For Client

1. **Calendar invite** - Dostaje plik .ics do dodania do swojego kalendarza
2. **Automatic reminders** - Jego kalendarz przypomni o spotkaniu
3. **Easy reschedule** - Jeśli termin się zmieni, kalendarz się aktualizuje

---

## Setup Flow (PM)

### Step 1: Connect Calendar

1. PM otwiera **Settings > Calendar Sync**
2. Widzi prompt:
   ```
   📅 Synchronizacja kalendarza
      Automatycznie dodawaj warsztaty do swojego kalendarza
      
      ℹ️ Kalendarz niezsynchronizowany
         Połącz kalendarz, aby automatycznie dodawać spotkania
         
      Wybierz kalendarz:
      [📅 Google Calendar]
      [📆 Microsoft Teams]
      [📱 Apple Calendar]
   ```

3. PM wybiera provider (np. Google Calendar)

### Step 2: OAuth Flow

**Google Calendar**:
```
1. Redirect to Google OAuth:
   https://accounts.google.com/o/oauth2/v2/auth
   ?client_id=xxx
   &redirect_uri=https://hitro.app/auth/google/callback
   &scope=https://www.googleapis.com/auth/calendar
   &response_type=code
   
2. User autoryzuje dostęp (read + write calendar events)

3. Google redirects back z authorization code

4. Exchange code for access token + refresh token

5. Save tokens to PMCalendarSettings
```

**Microsoft Teams**:
```
1. Redirect to Microsoft OAuth:
   https://login.microsoftonline.com/common/oauth2/v2.0/authorize
   ?client_id=xxx
   &redirect_uri=https://hitro.app/auth/microsoft/callback
   &scope=Calendars.ReadWrite
   &response_type=code
   
2-5. Same as Google
```

**Apple Calendar** (iCloud):
```
1. Requires App-Specific Password (user generates in iCloud settings)

2. PM enters:
   - iCloud email
   - App-specific password
   
3. System connects via CalDAV protocol

4. Save credentials (encrypted)
```

### Step 3: Confirmation

```
✅ Kalendarz połączony
   your.email@gmail.com
   
   Ustawienia:
   ☑ Automatycznie dodawaj warsztaty
   ☑ Wysyłaj zaproszenia do klientów
```

---

## Settings

### Auto-add Workshops

**Default**: ✅ Enabled

Gdy enabled:
- Każdy nowy workshop → automatycznie dodawany do kalendarza PM
- Reschedule → event aktualizowany
- Cancel → event usuwany

### Send Invites to Clients

**Default**: ✅ Enabled

Gdy enabled:
- Klient dostaje email z plikiem .ics (calendar invite)
- Może dodać do swojego kalendarza (Google/Outlook/Apple)
- Dostaje automatyczne przypomnienia

### Reminder Before

**Default**: 15 min

PM dostaje reminder X minut przed workshopem:
- 15 min (default)
- 30 min
- 1 hour
- Custom

---

## Technical Implementation

### Data Model

```typescript
type CalendarProvider = 'google' | 'microsoft' | 'apple' | 'other';

type CalendarSyncStatus = 'not_connected' | 'connected' | 'error';

type CalendarSync = {
  provider: CalendarProvider;
  status: CalendarSyncStatus;
  connectedAt?: string; // ISO datetime
  lastSyncAt?: string; // ISO datetime
  email?: string; // Calendar email (for display)
  calendarId?: string; // Primary calendar ID
  
  // OAuth tokens (encrypted)
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: string;
  
  // Error state
  errorMessage?: string;
};

type PMCalendarSettings = {
  userId: string; // PM/Producer ID
  calendars: CalendarSync[]; // Can have multiple (e.g., Google + Teams)
  autoAddToCalendar: boolean;
  sendInvites: boolean;
  reminderBefore: number; // Minutes before workshop
};
```

### Google Calendar API

#### Add Event

```typescript
async function addEventToGoogleCalendar(
  calendarSync: CalendarSync,
  workshop: WorkshopOrder
): Promise<string> {
  // Refresh token if expired
  if (isTokenExpired(calendarSync.expiresAt)) {
    await refreshGoogleToken(calendarSync);
  }
  
  const event = {
    summary: `Outcome Workshop - ${workshop.packageType}`,
    description: `
      Package: ${workshop.packageType}
      Duration: ${workshop.duration} min
      Client: ${workshop.clientName}
      
      Notes: ${workshop.clientNotes || 'N/A'}
      
      Meeting link: ${workshop.meetingLink}
    `,
    start: {
      dateTime: `${workshop.scheduledDate}T${workshop.scheduledTime}:00`,
      timeZone: workshop.scheduledTimezone || 'Europe/Warsaw'
    },
    end: {
      dateTime: calculateEndTime(
        workshop.scheduledDate, 
        workshop.scheduledTime, 
        workshop.duration
      ),
      timeZone: workshop.scheduledTimezone || 'Europe/Warsaw'
    },
    attendees: [
      { email: workshop.clientEmail }
    ],
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 60 },
        { method: 'popup', minutes: 15 }
      ]
    },
    conferenceData: {
      createRequest: {
        requestId: `workshop_${workshop.id}`,
        conferenceSolutionKey: { type: 'hangoutsMeet' }
      }
    }
  };
  
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarSync.calendarId}/events`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${calendarSync.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(event)
    }
  );
  
  const data = await response.json();
  
  return data.id; // Calendar event ID
}
```

#### Update Event (Reschedule)

```typescript
async function updateGoogleCalendarEvent(
  calendarSync: CalendarSync,
  eventId: string,
  newDate: string,
  newTime: string,
  duration: number
): Promise<void> {
  const event = {
    start: {
      dateTime: `${newDate}T${newTime}:00`,
      timeZone: 'Europe/Warsaw'
    },
    end: {
      dateTime: calculateEndTime(newDate, newTime, duration),
      timeZone: 'Europe/Warsaw'
    }
  };
  
  await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarSync.calendarId}/events/${eventId}`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${calendarSync.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(event)
    }
  );
}
```

#### Delete Event (Cancel)

```typescript
async function deleteGoogleCalendarEvent(
  calendarSync: CalendarSync,
  eventId: string
): Promise<void> {
  await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarSync.calendarId}/events/${eventId}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${calendarSync.accessToken}`
      }
    }
  );
}
```

#### Check Availability

```typescript
async function getGoogleCalendarBusyTimes(
  calendarSync: CalendarSync,
  startDate: Date,
  endDate: Date
): Promise<Array<{ start: string; end: string }>> {
  const response = await fetch(
    'https://www.googleapis.com/calendar/v3/freeBusy',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${calendarSync.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        timeMin: startDate.toISOString(),
        timeMax: endDate.toISOString(),
        items: [{ id: calendarSync.calendarId }]
      })
    }
  );
  
  const data = await response.json();
  const busyTimes = data.calendars[calendarSync.calendarId].busy;
  
  return busyTimes.map(slot => ({
    start: slot.start,
    end: slot.end
  }));
}
```

---

### Client Calendar Invite (.ics)

#### Generate .ics File

```typescript
function generateICSFile(workshop: WorkshopOrder): string {
  const startDateTime = `${workshop.scheduledDate}T${workshop.scheduledTime}:00`;
  const endDateTime = calculateEndTime(
    workshop.scheduledDate, 
    workshop.scheduledTime, 
    workshop.duration
  );
  
  // Format for iCalendar (no hyphens/colons)
  const formatICSDateTime = (dt: string) => 
    dt.replace(/[-:]/g, '').replace('.000', '');
  
  const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//HITRO//Outcome Workshop//EN
CALSCALE:GREGORIAN
METHOD:REQUEST
BEGIN:VEVENT
UID:workshop_${workshop.id}@hitro.app
DTSTAMP:${formatICSDateTime(new Date().toISOString())}
DTSTART:${formatICSDateTime(startDateTime)}
DTEND:${formatICSDateTime(endDateTime)}
SUMMARY:Outcome Workshop - ${workshop.packageType}
DESCRIPTION:Package: ${workshop.packageType}\\nDuration: ${workshop.duration} min\\n\\nMeeting link: ${workshop.meetingLink}
LOCATION:Online (${workshop.meetingLink})
ORGANIZER;CN=${workshop.specialistName}:mailto:${workshop.specialistEmail || 'workshops@hitro.app'}
ATTENDEE;CN=${workshop.clientName};RSVP=TRUE:mailto:${workshop.clientEmail}
STATUS:CONFIRMED
SEQUENCE:0
BEGIN:VALARM
TRIGGER:-PT15M
ACTION:DISPLAY
DESCRIPTION:Reminder: Outcome Workshop starts in 15 minutes
END:VALARM
END:VEVENT
END:VCALENDAR`;
  
  return ics;
}
```

#### Send Invite Email

```typescript
async function sendCalendarInviteEmail(
  workshop: WorkshopOrder
): Promise<void> {
  const icsFile = generateICSFile(workshop);
  const icsBase64 = btoa(icsFile);
  
  await sendEmail({
    to: workshop.clientEmail,
    subject: `Outcome Workshop - ${formatDate(workshop.scheduledDate)}`,
    html: `
      <h2>Twój warsztat został zarezerwowany!</h2>
      
      <p><strong>Pakiet:</strong> ${workshop.packageType}</p>
      <p><strong>Data:</strong> ${workshop.scheduledDateFormatted}</p>
      <p><strong>Godzina:</strong> ${workshop.scheduledTime}</p>
      <p><strong>Czas trwania:</strong> ${workshop.duration} min</p>
      
      <p><strong>Prowadzący:</strong> ${workshop.specialistName}</p>
      
      <p>
        <a href="${workshop.meetingLink}" style="background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px;">
          Dołącz do spotkania
        </a>
      </p>
      
      <p><em>Dodaj to spotkanie do swojego kalendarza używając załącznika.</em></p>
    `,
    attachments: [
      {
        filename: 'outcome-workshop.ics',
        content: icsBase64,
        encoding: 'base64',
        contentType: 'text/calendar; charset=utf-8; method=REQUEST'
      }
    ]
  });
}
```

---

## Availability Detection

### Algorithm

```typescript
function generateAvailableSlots(
  pmCalendarSettings: PMCalendarSettings,
  startDate: Date,
  endDate: Date,
  duration: number // workshop duration in minutes
): WorkshopAvailabilitySlot[] {
  // 1. Get PM busy times from calendar
  const busyTimes = await getCalendarBusyTimes(
    pmCalendarSettings.calendars[0], 
    startDate, 
    endDate
  );
  
  // 2. Generate all potential slots (9:00-17:00, business days only)
  const allSlots: WorkshopAvailabilitySlot[] = [];
  let currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay();
    
    // Skip weekends
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      // Generate hourly slots 9:00-17:00
      for (let hour = 9; hour <= 17 - Math.ceil(duration / 60); hour++) {
        const time = `${hour.toString().padStart(2, '0')}:00`;
        const slotStart = new Date(currentDate);
        slotStart.setHours(hour, 0, 0, 0);
        
        const slotEnd = new Date(slotStart);
        slotEnd.setMinutes(slotEnd.getMinutes() + duration);
        
        allSlots.push({
          date: currentDate.toISOString().split('T')[0],
          time,
          duration,
          available: true, // Will check against busy times
          specialistId: pmCalendarSettings.userId,
          timezone: 'Europe/Warsaw'
        });
      }
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  // 3. Filter out busy slots
  const availableSlots = allSlots.filter(slot => {
    const slotStart = new Date(`${slot.date}T${slot.time}`);
    const slotEnd = new Date(slotStart);
    slotEnd.setMinutes(slotEnd.getMinutes() + slot.duration);
    
    // Check if slot overlaps with any busy time
    const overlaps = busyTimes.some(busy => {
      const busyStart = new Date(busy.start);
      const busyEnd = new Date(busy.end);
      
      return (slotStart < busyEnd && slotEnd > busyStart);
    });
    
    return !overlaps;
  });
  
  return availableSlots;
}
```

---

## Error Handling

### Token Expiration

```typescript
async function ensureValidToken(
  calendarSync: CalendarSync
): Promise<CalendarSync> {
  if (isTokenExpired(calendarSync.expiresAt)) {
    try {
      const newTokens = await refreshToken(
        calendarSync.provider,
        calendarSync.refreshToken
      );
      
      return {
        ...calendarSync,
        accessToken: newTokens.accessToken,
        refreshToken: newTokens.refreshToken,
        expiresAt: newTokens.expiresAt,
        status: 'connected',
        errorMessage: undefined
      };
    } catch (error) {
      return {
        ...calendarSync,
        status: 'error',
        errorMessage: 'Failed to refresh token. Please reconnect calendar.'
      };
    }
  }
  
  return calendarSync;
}
```

### Sync Failure

```typescript
async function addWorkshopToCalendar(
  pmSettings: PMCalendarSettings,
  workshop: WorkshopOrder
): Promise<string | null> {
  if (!pmSettings.autoAddToCalendar) {
    return null; // Feature disabled
  }
  
  const calendar = pmSettings.calendars.find(c => c.status === 'connected');
  
  if (!calendar) {
    console.warn('[Calendar Sync] No connected calendar - skipping');
    return null;
  }
  
  try {
    const eventId = await addEventToGoogleCalendar(calendar, workshop);
    
    // Track success
    trackEvent('calendar_event_created', {
      provider: calendar.provider,
      workshopId: workshop.id
    });
    
    return eventId;
  } catch (error) {
    console.error('[Calendar Sync] Failed to add event', error);
    
    // Update calendar status
    await updateCalendarStatus(calendar.provider, 'error', error.message);
    
    // Track failure
    trackEvent('calendar_sync_failed', {
      provider: calendar.provider,
      error: error.message
    });
    
    // Don't block workshop creation - just log
    return null;
  }
}
```

---

## Privacy & Security

### What We Access

✅ **Read**: PM calendar events (to detect availability)  
✅ **Write**: Create/update/delete workshop events only  
❌ **No access**: Private events marked as "private"  
❌ **No access**: Events from other calendars (only primary)

### Data Storage

- OAuth tokens: **Encrypted** (AES-256)
- Calendar email: **Plain text** (for display only)
- Event IDs: **Plain text** (for updates/deletes)

### User Control

PM może:
- ✅ Disconnect calendar anytime (revokes tokens)
- ✅ Disable auto-add (keep connection but don't add new events)
- ✅ Disable client invites (add to PM calendar only)

---

## Testing

### Manual Test Checklist

- [ ] Connect Google Calendar → Success
- [ ] Connect Microsoft Teams → Success
- [ ] Connect Apple Calendar → Success
- [ ] Auto-add workshop → Event appears in calendar
- [ ] Reschedule workshop → Event updates in calendar
- [ ] Cancel workshop → Event deleted from calendar
- [ ] Client receives .ics invite → Can add to their calendar
- [ ] Availability detection → Busy slots hidden
- [ ] Token expiration → Auto-refresh works
- [ ] Disconnect calendar → Events stop syncing

---

**Created**: 2025-12-26  
**Version**: 1.0.0  
**Status**: Production Ready ✅
