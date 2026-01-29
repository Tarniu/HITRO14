/**
 * SMS Service - Twilio Integration
 * 
 * This service handles all SMS notifications for the Hitro platform.
 * Replace Twilio credentials with real values in production.
 */

import { User, Order, OrderTask } from '../App';

// Twilio configuration (replace with your credentials)
const twilioConfig = {
  accountSid: process.env.TWILIO_ACCOUNT_SID || 'YOUR_TWILIO_ACCOUNT_SID_HERE',
  authToken: process.env.TWILIO_AUTH_TOKEN || 'YOUR_TWILIO_AUTH_TOKEN_HERE',
  fromPhoneNumber: process.env.TWILIO_PHONE_NUMBER || '+1234567890', // Your Twilio phone number
  messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID, // Optional: for better delivery
};

interface SendSMSParams {
  to: string; // Phone number in E.164 format (e.g., +48123456789)
  message: string;
  mediaUrl?: string; // Optional MMS image/video URL
}

// Send SMS via Twilio API
async function sendSMSViaTwilio(params: SendSMSParams): Promise<boolean> {
  const { to, message, mediaUrl } = params;

  try {
    // Twilio Messages API endpoint
    const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${twilioConfig.accountSid}/Messages.json`;

    // Create Basic Auth header
    const credentials = btoa(`${twilioConfig.accountSid}:${twilioConfig.authToken}`);

    // Prepare form data
    const formData = new URLSearchParams();
    formData.append('To', to);
    formData.append('From', twilioConfig.fromPhoneNumber);
    formData.append('Body', message);
    
    if (mediaUrl) {
      formData.append('MediaUrl', mediaUrl);
    }

    // If using Messaging Service
    if (twilioConfig.messagingServiceSid) {
      formData.append('MessagingServiceSid', twilioConfig.messagingServiceSid);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ SMS sent via Twilio:', { to, sid: data.sid });
      return true;
    } else {
      const error = await response.json();
      console.error('❌ Twilio error:', error);
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to send SMS via Twilio:', error);
    return false;
  }
}

// Mock SMS sender (for development)
function sendSMSViaMock(params: SendSMSParams): boolean {
  console.log('📱 [MOCK SMS]', {
    to: params.to,
    message: params.message,
    mediaUrl: params.mediaUrl,
  });

  console.log('--- SMS Content ---');
  console.log(`To: ${params.to}`);
  console.log(`Message: ${params.message}`);
  if (params.mediaUrl) {
    console.log(`Media: ${params.mediaUrl}`);
  }
  console.log('--- End SMS ---\n');

  return true;
}

// Main SMS sending function
export async function sendSMS(params: SendSMSParams): Promise<boolean> {
  // Validate phone number format (basic check)
  if (!params.to.startsWith('+')) {
    console.error('❌ Phone number must be in E.164 format (e.g., +48123456789)');
    return false;
  }

  // Use mock in development or if credentials are not set
  const useMock = process.env.NODE_ENV === 'development' || 
                  twilioConfig.accountSid.startsWith('YOUR_');

  if (useMock) {
    return sendSMSViaMock(params);
  } else {
    return await sendSMSViaTwilio(params);
  }
}

// High-level API for client task SMS notifications
export async function sendClientTaskOverdueSMS(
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

  const message = language === 'pl'
    ? `⚠️ HITRO - PILNE\n\n` +
      `Zadanie "${task.name}" w projekcie "${order.packageName}" jest opóźnione o ${daysOverdue} dni.\n\n` +
      `Bez Twojej akcji produkcja jest zablokowana.\n\n` +
      `Otwórz: ${taskUrl}\n\n` +
      `Potrzebujesz pomocy? Zadzwoń: +48 123 456 789`
    : `⚠️ HITRO - URGENT\n\n` +
      `Task "${task.name}" in project "${order.packageName}" is overdue by ${daysOverdue} days.\n\n` +
      `Production is blocked without your action.\n\n` +
      `Open: ${taskUrl}\n\n` +
      `Need help? Call: +48 123 456 789`;

  return await sendSMS({
    to: user.phoneNumber,
    message,
  });
}

export async function sendClientTaskApproachingSMS(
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

  const message = language === 'pl'
    ? `⏰ HITRO - Przypomnienie\n\n` +
      `Zadanie "${task.name}" w projekcie "${order.packageName}" wymaga akcji za ${daysRemaining} dni.\n\n` +
      `Zaplanuj czas na wykonanie tego zadania.\n\n` +
      `Otwórz: ${taskUrl}`
    : `⏰ HITRO - Reminder\n\n` +
      `Task "${task.name}" in project "${order.packageName}" requires action in ${daysRemaining} days.\n\n` +
      `Plan time to complete this task.\n\n` +
      `Open: ${taskUrl}`;

  return await sendSMS({
    to: user.phoneNumber,
    message,
  });
}

// Send bulk SMS (useful for announcements)
export async function sendBulkSMS(
  recipients: Array<{ phoneNumber: string; message: string }>
): Promise<number> {
  let successCount = 0;

  for (const recipient of recipients) {
    const success = await sendSMS({
      to: recipient.phoneNumber,
      message: recipient.message,
    });
    
    if (success) successCount++;

    // Add delay to avoid rate limiting (Twilio allows ~1 message per second by default)
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return successCount;
}

// Format phone number to E.164 (basic implementation)
export function formatPhoneNumberE164(phone: string, defaultCountryCode: string = '+48'): string {
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, '');

  // If starts with country code, add +
  if (cleaned.startsWith('48') && cleaned.length >= 11) {
    return '+' + cleaned;
  }

  // If starts with 0, replace with country code
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }

  // Add default country code
  return defaultCountryCode + cleaned;
}

// Validate phone number format
export function isValidPhoneNumber(phone: string): boolean {
  // Basic E.164 validation: + followed by 7-15 digits
  const e164Regex = /^\+[1-9]\d{6,14}$/;
  return e164Regex.test(phone);
}

export default {
  sendSMS,
  sendClientTaskOverdueSMS,
  sendClientTaskApproachingSMS,
  sendBulkSMS,
  formatPhoneNumberE164,
  isValidPhoneNumber,
};
