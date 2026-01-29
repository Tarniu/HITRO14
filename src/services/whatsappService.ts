/**
 * WhatsApp Service - Twilio WhatsApp Business API Integration
 * 
 * This service handles WhatsApp notifications via Twilio.
 * WhatsApp messages have higher open rates than SMS and support rich media.
 */

import { User, Order, OrderTask } from '../App';

// Twilio WhatsApp configuration
const twilioWhatsAppConfig = {
  accountSid: process.env.TWILIO_ACCOUNT_SID || 'YOUR_TWILIO_ACCOUNT_SID_HERE',
  authToken: process.env.TWILIO_AUTH_TOKEN || 'YOUR_TWILIO_AUTH_TOKEN_HERE',
  fromWhatsApp: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886', // Twilio sandbox or business number
};

interface SendWhatsAppParams {
  to: string; // Phone number with 'whatsapp:' prefix (e.g., 'whatsapp:+48123456789')
  message: string;
  mediaUrl?: string; // Optional image/video/document URL
  templateName?: string; // Approved WhatsApp template name
  templateParams?: string[]; // Template parameters
}

interface WhatsAppTemplate {
  name: string;
  language: string;
  components: Array<{
    type: string;
    parameters: Array<{
      type: string;
      text?: string;
      image?: { link: string };
      document?: { link: string; filename: string };
    }>;
  }>;
}

// Send WhatsApp message via Twilio API
async function sendWhatsAppViaTwilio(params: SendWhatsAppParams): Promise<boolean> {
  const { to, message, mediaUrl } = params;

  try {
    // Twilio Messages API endpoint
    const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${twilioWhatsAppConfig.accountSid}/Messages.json`;

    // Create Basic Auth header
    const credentials = btoa(
      `${twilioWhatsAppConfig.accountSid}:${twilioWhatsAppConfig.authToken}`
    );

    // Prepare form data
    const formData = new URLSearchParams();
    formData.append('To', to);
    formData.append('From', twilioWhatsAppConfig.fromWhatsApp);
    formData.append('Body', message);

    if (mediaUrl) {
      formData.append('MediaUrl', mediaUrl);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ WhatsApp message sent via Twilio:', { to, sid: data.sid });
      return true;
    } else {
      const error = await response.json();
      console.error('❌ Twilio WhatsApp error:', error);
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to send WhatsApp message:', error);
    return false;
  }
}

// Send WhatsApp template message (for approved templates)
async function sendWhatsAppTemplate(
  to: string,
  template: WhatsAppTemplate
): Promise<boolean> {
  try {
    const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${twilioWhatsAppConfig.accountSid}/Messages.json`;
    const credentials = btoa(
      `${twilioWhatsAppConfig.accountSid}:${twilioWhatsAppConfig.authToken}`
    );

    const formData = new URLSearchParams();
    formData.append('To', to);
    formData.append('From', twilioWhatsAppConfig.fromWhatsApp);
    formData.append('ContentSid', template.name);
    formData.append('ContentVariables', JSON.stringify(template));

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ WhatsApp template sent:', { to, template: template.name, sid: data.sid });
      return true;
    } else {
      const error = await response.json();
      console.error('❌ WhatsApp template error:', error);
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to send WhatsApp template:', error);
    return false;
  }
}

// Mock WhatsApp sender (for development)
function sendWhatsAppViaMock(params: SendWhatsAppParams): boolean {
  console.log('💬 [MOCK WHATSAPP MESSAGE]', {
    to: params.to,
    message: params.message,
    mediaUrl: params.mediaUrl,
  });

  console.log('--- WhatsApp Message ---');
  console.log(`To: ${params.to}`);
  console.log(`Message:\n${params.message}`);
  if (params.mediaUrl) {
    console.log(`Media: ${params.mediaUrl}`);
  }
  console.log('--- End WhatsApp ---\n');

  return true;
}

// Main WhatsApp sending function
export async function sendWhatsApp(params: SendWhatsAppParams): Promise<boolean> {
  // Validate phone number format
  if (!params.to.startsWith('whatsapp:')) {
    console.error('❌ Phone number must have "whatsapp:" prefix (e.g., whatsapp:+48123456789)');
    return false;
  }

  // Use mock in development or if credentials are not set
  const useMock =
    process.env.NODE_ENV === 'development' ||
    twilioWhatsAppConfig.accountSid.startsWith('YOUR_');

  if (useMock) {
    return sendWhatsAppViaMock(params);
  } else {
    return await sendWhatsAppViaTwilio(params);
  }
}

// High-level API for client task WhatsApp notifications
export async function sendClientTaskOverdueWhatsApp(
  user: User,
  task: OrderTask,
  order: Order,
  daysOverdue: number,
  language: 'pl' | 'en' = 'pl'
): Promise<boolean> {
  if (!user.phoneNumber) {
    console.warn('⚠️ User does not have a phone number');
    return false;
  }

  const taskUrl = `https://app.hitro.app/orders/${order.id}?task=${task.id}`;

  const message =
    language === 'pl'
      ? `🎬 *HITRO - Zadanie po terminie*\n\n` +
        `⚠️ *${task.name}*\n` +
        `Projekt: ${order.packageName}\n` +
        `Opóźnienie: *${daysOverdue} dni*\n\n` +
        `Produkcja jest zablokowana i generuje koszty przestoju.\n\n` +
        `👉 Otwórz zadanie: ${taskUrl}\n\n` +
        `Potrzebujesz pomocy? Odpowiedz na tę wiadomość.`
      : `🎬 *HITRO - Task Overdue*\n\n` +
        `⚠️ *${task.name}*\n` +
        `Project: ${order.packageName}\n` +
        `Overdue: *${daysOverdue} days*\n\n` +
        `Production is blocked and generating downtime costs.\n\n` +
        `👉 Open task: ${taskUrl}\n\n` +
        `Need help? Reply to this message.`;

  return await sendWhatsApp({
    to: formatPhoneForWhatsApp(user.phoneNumber),
    message,
  });
}

export async function sendClientTaskApproachingWhatsApp(
  user: User,
  task: OrderTask,
  order: Order,
  daysRemaining: number,
  language: 'pl' | 'en' = 'pl'
): Promise<boolean> {
  if (!user.phoneNumber) {
    console.warn('⚠️ User does not have a phone number');
    return false;
  }

  const taskUrl = `https://app.hitro.app/orders/${order.id}?task=${task.id}`;

  const message =
    language === 'pl'
      ? `🎬 *HITRO - Przypomnienie*\n\n` +
        `⏰ *${task.name}*\n` +
        `Projekt: ${order.packageName}\n` +
        `Pozostało: *${daysRemaining} dni*\n\n` +
        `Zaplanuj czas na wykonanie tego zadania.\n\n` +
        `👉 Otwórz: ${taskUrl}`
      : `🎬 *HITRO - Reminder*\n\n` +
        `⏰ *${task.name}*\n` +
        `Project: ${order.packageName}\n` +
        `Remaining: *${daysRemaining} days*\n\n` +
        `Plan time to complete this task.\n\n` +
        `👉 Open: ${taskUrl}`;

  return await sendWhatsApp({
    to: formatPhoneForWhatsApp(user.phoneNumber),
    message,
  });
}

// Send WhatsApp with image/media
export async function sendWhatsAppWithMedia(
  user: User,
  message: string,
  mediaUrl: string
): Promise<boolean> {
  if (!user.phoneNumber) {
    console.warn('⚠️ User does not have a phone number');
    return false;
  }

  return await sendWhatsApp({
    to: formatPhoneForWhatsApp(user.phoneNumber),
    message,
    mediaUrl,
  });
}

// Send bulk WhatsApp messages
export async function sendBulkWhatsApp(
  recipients: Array<{ phoneNumber: string; message: string; mediaUrl?: string }>
): Promise<number> {
  let successCount = 0;

  for (const recipient of recipients) {
    const success = await sendWhatsApp({
      to: formatPhoneForWhatsApp(recipient.phoneNumber),
      message: recipient.message,
      mediaUrl: recipient.mediaUrl,
    });

    if (success) successCount++;

    // Add delay to avoid rate limiting (WhatsApp allows ~80 messages/second)
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  return successCount;
}

// Format phone number for WhatsApp (add 'whatsapp:' prefix)
export function formatPhoneForWhatsApp(phone: string): string {
  // Remove any existing prefix
  const cleanPhone = phone.replace(/^whatsapp:/, '');

  // Ensure E.164 format
  let formattedPhone = cleanPhone;
  if (!formattedPhone.startsWith('+')) {
    // Try to add default country code (Poland)
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '+48' + formattedPhone.substring(1);
    } else {
      formattedPhone = '+48' + formattedPhone;
    }
  }

  return `whatsapp:${formattedPhone}`;
}

// Validate WhatsApp phone number
export function isValidWhatsAppNumber(phone: string): boolean {
  // Remove 'whatsapp:' prefix if present
  const cleanPhone = phone.replace(/^whatsapp:/, '');
  // Check E.164 format: + followed by 7-15 digits
  const e164Regex = /^\+[1-9]\d{6,14}$/;
  return e164Regex.test(cleanPhone);
}

// WhatsApp approved templates (examples - replace with your approved templates)
export const whatsAppTemplates = {
  taskOverdue: (
    userName: string,
    taskName: string,
    projectName: string,
    daysOverdue: number
  ): WhatsAppTemplate => ({
    name: 'task_overdue_v1', // Your approved template name in Twilio
    language: 'pl',
    components: [
      {
        type: 'body',
        parameters: [
          { type: 'text', text: userName },
          { type: 'text', text: taskName },
          { type: 'text', text: projectName },
          { type: 'text', text: daysOverdue.toString() },
        ],
      },
    ],
  }),

  taskReminder: (
    userName: string,
    taskName: string,
    projectName: string,
    daysRemaining: number
  ): WhatsAppTemplate => ({
    name: 'task_reminder_v1',
    language: 'pl',
    components: [
      {
        type: 'body',
        parameters: [
          { type: 'text', text: userName },
          { type: 'text', text: taskName },
          { type: 'text', text: projectName },
          { type: 'text', text: daysRemaining.toString() },
        ],
      },
    ],
  }),
};

// Check WhatsApp opt-in status (important for compliance)
export async function checkWhatsAppOptIn(phoneNumber: string): Promise<boolean> {
  // In production, check against your database or Twilio's opt-in status
  // For now, return true (mock)
  console.log(`📱 Checking WhatsApp opt-in for ${phoneNumber}`);
  return true;
}

// Request WhatsApp opt-in
export async function requestWhatsAppOptIn(user: User): Promise<boolean> {
  if (!user.phoneNumber) {
    console.warn('⚠️ User does not have a phone number');
    return false;
  }

  const optInMessage =
    user.profile?.preferredLanguage === 'en'
      ? `Welcome to HITRO! 👋\n\n` +
        `Reply with "YES" to receive important project updates via WhatsApp.\n\n` +
        `You can opt out anytime by replying "STOP".`
      : `Witaj w HITRO! 👋\n\n` +
        `Odpowiedz "TAK", aby otrzymywać ważne aktualizacje projektów przez WhatsApp.\n\n` +
        `Możesz zrezygnować w dowolnym momencie, odpowiadając "STOP".`;

  return await sendWhatsApp({
    to: formatPhoneForWhatsApp(user.phoneNumber),
    message: optInMessage,
  });
}

export default {
  sendWhatsApp,
  sendClientTaskOverdueWhatsApp,
  sendClientTaskApproachingWhatsApp,
  sendWhatsAppWithMedia,
  sendBulkWhatsApp,
  formatPhoneForWhatsApp,
  isValidWhatsAppNumber,
  checkWhatsAppOptIn,
  requestWhatsAppOptIn,
  whatsAppTemplates,
};
