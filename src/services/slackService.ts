/**
 * Slack Integration Service - Webhook Notifications
 * 
 * This service sends notifications to Slack channels for admin/team coordination.
 * Replace webhook URLs with real values in production.
 */

import { User, Order, OrderTask } from '../App';

// Slack webhook configuration
const slackConfig = {
  // Different webhooks for different channels
  webhooks: {
    clientDelays: process.env.SLACK_WEBHOOK_CLIENT_DELAYS || 'YOUR_SLACK_WEBHOOK_URL_HERE',
    adminAlerts: process.env.SLACK_WEBHOOK_ADMIN_ALERTS || 'YOUR_SLACK_WEBHOOK_URL_HERE',
    generalNotifications: process.env.SLACK_WEBHOOK_GENERAL || 'YOUR_SLACK_WEBHOOK_URL_HERE',
    production: process.env.SLACK_WEBHOOK_PRODUCTION || 'YOUR_SLACK_WEBHOOK_URL_HERE',
  },
  botName: 'HITRO Bot',
  botIcon: '🎬',
};

// Slack message block types
interface SlackBlock {
  type: string;
  text?: {
    type: string;
    text: string;
    emoji?: boolean;
  };
  elements?: any[];
  fields?: Array<{
    type: string;
    text: string;
  }>;
  accessory?: any;
}

interface SlackAttachment {
  color?: string;
  pretext?: string;
  author_name?: string;
  author_icon?: string;
  title?: string;
  title_link?: string;
  text?: string;
  fields?: Array<{
    title: string;
    value: string;
    short?: boolean;
  }>;
  footer?: string;
  footer_icon?: string;
  ts?: number;
}

interface SlackMessageParams {
  webhookUrl: string;
  text: string;
  blocks?: SlackBlock[];
  attachments?: SlackAttachment[];
  username?: string;
  icon_emoji?: string;
}

// Send message to Slack via webhook
async function sendSlackMessage(params: SlackMessageParams): Promise<boolean> {
  const { webhookUrl, text, blocks, attachments, username, icon_emoji } = params;

  try {
    const payload = {
      text,
      blocks,
      attachments,
      username: username || slackConfig.botName,
      icon_emoji: icon_emoji || slackConfig.botIcon,
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      console.log('✅ Slack message sent:', text);
      return true;
    } else {
      const error = await response.text();
      console.error('❌ Slack webhook error:', error);
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to send Slack message:', error);
    return false;
  }
}

// Mock Slack sender (for development)
function sendSlackMessageMock(params: SlackMessageParams): boolean {
  console.log('💬 [MOCK SLACK MESSAGE]', {
    channel: params.webhookUrl.split('/').pop(),
    text: params.text,
    blocksCount: params.blocks?.length || 0,
    attachmentsCount: params.attachments?.length || 0,
  });

  console.log('--- Slack Message ---');
  console.log(`Text: ${params.text}`);
  if (params.blocks) {
    console.log('Blocks:', JSON.stringify(params.blocks, null, 2));
  }
  if (params.attachments) {
    console.log('Attachments:', JSON.stringify(params.attachments, null, 2));
  }
  console.log('--- End Slack Message ---\n');

  return true;
}

// Main Slack sending function
async function sendToSlack(params: SlackMessageParams): Promise<boolean> {
  const useMock = process.env.NODE_ENV === 'development' || 
                  params.webhookUrl.startsWith('YOUR_');

  if (useMock) {
    return sendSlackMessageMock(params);
  } else {
    return await sendSlackMessage(params);
  }
}

// High-level API: Client task overdue notification
export async function notifySlackClientTaskOverdue(
  user: User,
  task: OrderTask,
  order: Order,
  daysOverdue: number
): Promise<boolean> {
  const taskUrl = `https://app.hitro.app/admin/orders/${order.id}?task=${task.id}`;
  const userUrl = `https://app.hitro.app/admin/users/${user.id}`;

  const blocks: SlackBlock[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: '⚠️ Client Task Overdue Alert',
        emoji: true,
      },
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Project:*\n<${taskUrl}|${order.packageName}>`,
        },
        {
          type: 'mrkdwn',
          text: `*Client:*\n<${userUrl}|${user.name}>`,
        },
        {
          type: 'mrkdwn',
          text: `*Task:*\n${task.name}`,
        },
        {
          type: 'mrkdwn',
          text: `*Days Overdue:*\n🔴 ${daysOverdue} days`,
        },
      ],
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Action Required:*\n${getTaskActionDescription(task.clientTaskType)}`,
      },
    },
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `⏱️ Production is blocked. Contact client: ${user.email} | ${user.phoneNumber || 'No phone'}`,
        },
      ],
    },
  ];

  const attachments: SlackAttachment[] = [
    {
      color: '#e53e3e',
      fields: [
        {
          title: 'Deadline',
          value: task.expectedEndDate
            ? new Date(task.expectedEndDate).toLocaleDateString('en-US')
            : 'N/A',
          short: true,
        },
        {
          title: 'Order Value',
          value: `${order.currency} ${order.totalPrice.toLocaleString()}`,
          short: true,
        },
      ],
      footer: 'HITRO Platform',
      footer_icon: 'https://app.hitro.app/hitro-icon-32.png',
      ts: Math.floor(Date.now() / 1000),
    },
  ];

  return await sendToSlack({
    webhookUrl: slackConfig.webhooks.clientDelays,
    text: `⚠️ Client task overdue: "${task.name}" in project "${order.packageName}" (${daysOverdue} days)`,
    blocks,
    attachments,
  });
}

// High-level API: Client task approaching deadline
export async function notifySlackClientTaskApproaching(
  user: User,
  task: OrderTask,
  order: Order,
  daysRemaining: number
): Promise<boolean> {
  const taskUrl = `https://app.hitro.app/admin/orders/${order.id}?task=${task.id}`;

  const blocks: SlackBlock[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: '⏰ Client Deadline Approaching',
        emoji: true,
      },
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Project:*\n<${taskUrl}|${order.packageName}>`,
        },
        {
          type: 'mrkdwn',
          text: `*Client:*\n${user.name}`,
        },
        {
          type: 'mrkdwn',
          text: `*Task:*\n${task.name}`,
        },
        {
          type: 'mrkdwn',
          text: `*Days Remaining:*\n🟡 ${daysRemaining} days`,
        },
      ],
    },
  ];

  return await sendToSlack({
    webhookUrl: slackConfig.webhooks.clientDelays,
    text: `⏰ Client deadline approaching: "${task.name}" in "${order.packageName}" (${daysRemaining} days)`,
    blocks,
  });
}

// High-level API: New order notification
export async function notifySlackNewOrder(order: Order, user: User): Promise<boolean> {
  const orderUrl = `https://app.hitro.app/admin/orders/${order.id}`;
  const userUrl = `https://app.hitro.app/admin/users/${user.id}`;

  const blocks: SlackBlock[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: '🎉 New Order Created',
        emoji: true,
      },
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Order:*\n<${orderUrl}|${order.packageName}>`,
        },
        {
          type: 'mrkdwn',
          text: `*Client:*\n<${userUrl}|${user.name}>`,
        },
        {
          type: 'mrkdwn',
          text: `*Value:*\n${order.currency} ${order.totalPrice.toLocaleString()}`,
        },
        {
          type: 'mrkdwn',
          text: `*Shoot Date:*\n${new Date(order.date).toLocaleDateString('en-US')}`,
        },
      ],
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Location:*\n${order.city}, ${order.locationDetails}`,
      },
    },
  ];

  return await sendToSlack({
    webhookUrl: slackConfig.webhooks.generalNotifications,
    text: `🎉 New order: ${order.packageName} (${order.currency} ${order.totalPrice})`,
    blocks,
  });
}

// High-level API: Production milestone completed
export async function notifySlackMilestoneCompleted(
  order: Order,
  milestone: string
): Promise<boolean> {
  const orderUrl = `https://app.hitro.app/admin/orders/${order.id}`;

  const blocks: SlackBlock[] = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `✅ *Milestone Completed*\n<${orderUrl}|${order.packageName}> - ${milestone}`,
      },
    },
  ];

  return await sendToSlack({
    webhookUrl: slackConfig.webhooks.production,
    text: `✅ Milestone completed: ${milestone} in ${order.packageName}`,
    blocks,
  });
}

// High-level API: Admin escalation
export async function notifySlackEscalation(
  order: Order,
  escalationType: string,
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
  message: string
): Promise<boolean> {
  const orderUrl = `https://app.hitro.app/admin/orders/${order.id}`;

  const severityEmoji = {
    LOW: '🟢',
    MEDIUM: '🟡',
    HIGH: '🟠',
    CRITICAL: '🔴',
  };

  const severityColor = {
    LOW: '#48bb78',
    MEDIUM: '#f59e0b',
    HIGH: '#f97316',
    CRITICAL: '#e53e3e',
  };

  const blocks: SlackBlock[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `${severityEmoji[severity]} Escalation: ${escalationType}`,
        emoji: true,
      },
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Project:*\n<${orderUrl}|${order.packageName}>`,
        },
        {
          type: 'mrkdwn',
          text: `*Severity:*\n${severityEmoji[severity]} ${severity}`,
        },
      ],
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Details:*\n${message}`,
      },
    },
  ];

  const attachments: SlackAttachment[] = [
    {
      color: severityColor[severity],
      footer: 'HITRO Escalation System',
      ts: Math.floor(Date.now() / 1000),
    },
  ];

  return await sendToSlack({
    webhookUrl: slackConfig.webhooks.adminAlerts,
    text: `${severityEmoji[severity]} ${severity} Escalation: ${escalationType} in ${order.packageName}`,
    blocks,
    attachments,
  });
}

// High-level API: Daily summary
export async function sendSlackDailySummary(stats: {
  activeOrders: number;
  overdueClientTasks: number;
  approachingDeadlines: number;
  revenue: number;
  currency: string;
}): Promise<boolean> {
  const blocks: SlackBlock[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `📊 Daily Summary - ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`,
        emoji: true,
      },
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Active Orders:*\n${stats.activeOrders}`,
        },
        {
          type: 'mrkdwn',
          text: `*Revenue (Today):*\n${stats.currency} ${stats.revenue.toLocaleString()}`,
        },
        {
          type: 'mrkdwn',
          text: `*Overdue Tasks:*\n${stats.overdueClientTasks > 0 ? '🔴' : '🟢'} ${stats.overdueClientTasks}`,
        },
        {
          type: 'mrkdwn',
          text: `*Approaching Deadlines:*\n${stats.approachingDeadlines > 0 ? '🟡' : '🟢'} ${stats.approachingDeadlines}`,
        },
      ],
    },
  ];

  return await sendToSlack({
    webhookUrl: slackConfig.webhooks.generalNotifications,
    text: `📊 Daily Summary: ${stats.activeOrders} active orders, ${stats.overdueClientTasks} overdue tasks`,
    blocks,
  });
}

// Helper function
function getTaskActionDescription(taskType?: string): string {
  const descriptions: Record<string, string> = {
    CLIENT_REVIEW_SCRIPT: 'Review and approve screenplay',
    CLIENT_REVIEW_SHOTLIST: 'Approve shot list',
    CLIENT_REVIEW_EDIT: 'Review edit and provide feedback',
    CLIENT_SUPPLY_MATERIALS: 'Upload materials (logo, brandbook, etc.)',
    CLIENT_APPROVAL_FINAL: 'Final approval required',
    CLIENT_MEETING: 'Attend scheduled meeting',
    CLIENT_FEEDBACK: 'Provide feedback',
    CLIENT_PAYMENT: 'Payment required',
    CLIENT_OTHER: 'Action required',
  };

  return descriptions[taskType || ''] || 'Client action required';
}

export default {
  notifySlackClientTaskOverdue,
  notifySlackClientTaskApproaching,
  notifySlackNewOrder,
  notifySlackMilestoneCompleted,
  notifySlackEscalation,
  sendSlackDailySummary,
};
