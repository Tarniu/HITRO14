import { Order, Task } from '../App';
import { Package } from '../data/mockData';

// Mock AI Service - ready to be replaced with real LLM integration
// This service provides the interface that a real AI backend would implement

export type AIContext = 
  | { type: 'filmshop'; packages: any[] }
  | { type: 'wizard'; currentStep: string; orderData: any; packages: any[] }
  | { type: 'order_client'; order: Order }
  | { type: 'order_admin'; order: Order; talents: any[] };

export type AIMessageRole = 'user' | 'assistant' | 'system';

export type AIMessage = {
  id: string;
  role: AIMessageRole;
  content: string;
  timestamp: Date;
  actions?: AIAction[];
};

export type AIActionType = 
  | 'use_package_suggestion'
  | 'use_brief'
  | 'use_timeline'
  | 'use_scope_reduction'
  | 'send_to_client'
  | 'add_to_description'
  | 'apply_task_changes';

export type AIAction = {
  id: string;
  type: AIActionType;
  label: string;
  data: any;
};

export type AIQuickAction = {
  id: string;
  label: string;
  icon: string;
  description: string;
  prompt: string;
};

// ================== QUICK ACTIONS BY CONTEXT ==================

export function getQuickActionsForContext(context: AIContext): AIQuickAction[] {
  switch (context.type) {
    case 'filmshop':
      return [
        {
          id: 'help-choose-package',
          label: 'Help me choose a package',
          icon: '🎯',
          description: 'Get AI recommendation based on your needs',
          prompt: 'I need help choosing the right video package for my SaaS product.',
        },
        {
          id: 'explain-packages',
          label: 'Explain package differences',
          icon: '📊',
          description: 'Compare packages side-by-side',
          prompt: 'Can you explain the differences between Explainer, Product Demo, and Customer Story packages?',
        },
        {
          id: 'budget-recommendation',
          label: 'What can I get for my budget?',
          icon: '💰',
          description: 'Get package recommendations within your budget',
          prompt: 'I have a budget of around $10k. What video packages would you recommend?',
        },
      ];

    case 'wizard':
      return [
        {
          id: 'generate-brief',
          label: 'Generate brief from bullet points',
          icon: '✍️',
          description: 'Turn your notes into a professional brief',
          prompt: 'Help me create a detailed project brief from these key points:\n\n',
        },
        {
          id: 'suggest-package',
          label: 'Suggest best package',
          icon: '🎁',
          description: 'AI analyzes your needs and suggests package',
          prompt: 'Based on what I need, which package would work best?',
        },
        {
          id: 'timeline-estimate',
          label: 'Estimate timeline',
          icon: '📅',
          description: 'Get realistic production timeline',
          prompt: 'How long will this project take from start to delivery?',
        },
      ];

    case 'order_client':
      return [
        {
          id: 'explain-status',
          label: 'Explain project status',
          icon: '📊',
          description: 'Understand where your project is at',
          prompt: 'Can you explain what stage my project is at and what happens next?',
        },
        {
          id: 'timeline-questions',
          label: 'When will I get my video?',
          icon: '⏰',
          description: 'Get delivery date estimate',
          prompt: 'When can I expect to receive the final video?',
        },
        {
          id: 'suggest-changes',
          label: 'Can I make changes?',
          icon: '🔄',
          description: 'Ask about modification options',
          prompt: 'I want to make some changes to the project. What are my options?',
        },
      ];

    case 'order_admin':
      return [
        {
          id: 'optimize-timeline',
          label: 'Optimize timeline',
          icon: '⚡',
          description: 'Generate realistic timeline based on tasks & talent availability',
          prompt: 'Analyze current tasks and talent availability, then propose an optimized timeline.',
        },
        {
          id: 'alternative-dates',
          label: 'Alternative dates (rush)',
          icon: '🔄',
          description: 'Suggest alternative dates to avoid rush surcharge',
          prompt: 'This is a rush project. Suggest alternative dates that would avoid rush pricing.',
        },
        {
          id: 'reduce-scope',
          label: 'Reduce scope for budget',
          icon: '✂️',
          description: 'Propose scope reduction to fit budget',
          prompt: `Client wants to reduce budget. Suggest which tasks/deliverables we could cut while maintaining core value.`,
        },
        {
          id: 'task-optimization',
          label: 'Optimize tasks',
          icon: '🎯',
          description: 'Suggest task consolidation or simplification',
          prompt: 'Review all tasks and suggest optimizations (merge similar tasks, remove redundancy, etc.)',
        },
        {
          id: 'draft-client-update',
          label: 'Draft client update',
          icon: '💬',
          description: 'Generate professional update message for client',
          prompt: 'Draft a professional update message to send to the client about current project status.',
        },
      ];

    default:
      return [];
  }
}

// ================== MOCK AI RESPONSES ==================

export async function sendAIMessage(
  message: string,
  context: AIContext,
  conversationHistory: AIMessage[]
): Promise<AIMessage> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  const messageId = `ai-msg-${Date.now()}`;

  // Mock AI responses based on context and message content
  const response = generateMockResponse(message, context, conversationHistory);

  return {
    id: messageId,
    role: 'assistant',
    content: response.content,
    timestamp: new Date(),
    actions: response.actions,
  };
}

function generateMockResponse(
  userMessage: string,
  context: AIContext,
  history: AIMessage[]
): { content: string; actions?: AIAction[] } {
  const lowerMessage = userMessage.toLowerCase();

  // ========== FILMSHOP CONTEXT ==========
  if (context.type === 'filmshop') {
    if (lowerMessage.includes('choose') || lowerMessage.includes('help') || lowerMessage.includes('recommend')) {
      return {
        content: `Based on typical B2B/SaaS needs, here's my recommendation:

**For Homepage/Trial Conversion:**
→ **Explainer Video 90s** ($8,500)
- Best for: Landing pages, homepage hero
- Timeline: 7-10 days
- Deliverables: 90s video + social cuts

**For Product Marketing:**
→ **Product Demo + 3 Feature Clips** ($11,000)
- Best for: Onboarding, paid ads, email campaigns
- Timeline: 10-12 days
- Deliverables: 1 demo tour + 3 feature clips (all formats)

**For Sales Enablement:**
→ **Customer Story** ($15,000)
- Best for: Case study library, sales follow-ups
- Timeline: 14-18 days
- Deliverables: 2-4 min case study + short cuts

Could you share a bit more about:
- What's your main goal? (increase trials, support sales, educate users)
- Where will you use the video? (website, ads, sales presentations)
- What's your timeline?`,
        actions: [
          {
            id: 'suggest-explainer',
            type: 'use_package_suggestion',
            label: 'Choose Explainer Video 90s',
            data: { packageId: 'saas-explainer-90s' },
          },
          {
            id: 'suggest-demo',
            type: 'use_package_suggestion',
            label: 'Choose Product Demo Pack',
            data: { packageId: 'saas-product-demo-pack' },
          },
        ],
      };
    }

    if (lowerMessage.includes('explain') || lowerMessage.includes('difference')) {
      return {
        content: `Let me break down the key differences:

**Explainer Video (90s)**
✓ Purpose: Explain what your product does (Problem → Solution → CTA)
✓ Best for: Homepage hero, trial conversion
✓ Format: Animated screen recordings + voiceover
✓ Timeline: 7-10 days
✓ Price: $8,500

**Product Demo + Feature Clips**
✓ Purpose: Show product in action (how-to, features)
✓ Best for: Onboarding, feature announcements, ads
✓ Format: Screen recordings with click-through animations
✓ Timeline: 10-12 days
✓ Price: $11,000

**Customer Story (Case Study)**
✓ Purpose: Social proof (real customer testimonial)
✓ Best for: Sales enablement, trust-building
✓ Format: Interview + B-roll + product UI
✓ Timeline: 14-18 days (includes on-site filming)
✓ Price: $15,000

**Quick Decision Guide:**
- Need to explain your product? → Explainer
- Need to show how it works? → Product Demo
- Need social proof? → Customer Story

What's your primary goal?`,
      };
    }

    if (lowerMessage.includes('budget') || lowerMessage.includes('$') || lowerMessage.includes('price')) {
      return {
        content: `Here's what you can get at different price points:

**$5k - $10k range:**
- ✅ Explainer Video 90s ($8,500) - Best ROI for trial conversion
- ✅ Monthly Feature Pack ($6,500/month) - Great for continuous content
- ✅ Webinar Highlight Reel ($4,500) - Repurpose existing content

**$10k - $15k range:**
- ✅ Product Demo + 3 Feature Clips ($11,000) - Multi-purpose content
- ✅ Explainer Extended ($14,000) - Deep dive for complex products

**$15k+ range:**
- ✅ Customer Story ($15,000) - Premium social proof
- ✅ Case Study Series 3x ($38,000) - Complete library

**My recommendation for first-time SaaS clients:**
Start with **Explainer Video 90s** ($8,500). It gives you the best ROI - homepage video typically increases trial conversion by 2x. Once you validate the ROI, expand to Product Demo Pack for ads & onboarding.

What's your target budget range?`,
        actions: [
          {
            id: 'filter-budget',
            type: 'use_package_suggestion',
            label: 'Show packages under $10k',
            data: { maxBudget: 10000 },
          },
        ],
      };
    }
  }

  // ========== WIZARD CONTEXT ==========
  if (context.type === 'wizard') {
    if (lowerMessage.includes('brief') || lowerMessage.includes('bullet')) {
      return {
        content: `I can help you create a professional brief! Here's a structured brief based on typical SaaS explainer needs:

**PROJECT BRIEF**

**Product Overview:**
[Your product name] is a B2B SaaS platform that helps [target audience] to [main value proposition].

**Target Audience:**
- Primary: [role/title, e.g., "Sales managers at mid-market companies"]
- Pain point: [what problem they face]
- Goal: [what they want to achieve]

**Video Goal:**
Explain how [product] solves [problem] in 90 seconds, emphasizing [key differentiator].

**Key Messages:**
1. Problem: [describe the pain]
2. Solution: [how your product solves it]
3. Key Features: [2-3 standout features]
4. Call to Action: [Start free trial / Book demo / etc.]

**Visual Style:**
- Product UI screen recordings
- Clean, professional animations
- Focus on dashboard/key workflows
- Emphasize [specific feature/integration]

**Deliverables Needed:**
- 90s explainer video (16:9 for web)
- 60s cut for social (1:1)
- 30s teaser for ads (9:16)

Would you like me to customize this based on your specific product? Just share:
- What your product does
- Who uses it
- Main benefit/value prop`,
        actions: [
          {
            id: 'use-brief',
            type: 'use_brief',
            label: 'Use this brief template',
            data: {
              brief: `PROJECT BRIEF\n\nProduct Overview:\n[Your product] helps [audience] to [value prop].\n\nTarget Audience:\n- Primary: [role/title]\n- Pain point: [problem]\n\nVideo Goal:\nExplain how [product] solves [problem] in 90s.\n\nKey Messages:\n1. Problem: [pain]\n2. Solution: [how you solve it]\n3. CTA: [action]`,
            },
          },
        ],
      };
    }

    if (lowerMessage.includes('timeline') || lowerMessage.includes('how long')) {
      return {
        content: `Based on the package you're considering, here's a realistic timeline:

**Explainer Video 90s:**
- Week 1: Brief call + Script writing (2-3 days)
- Week 1-2: Storyboard + VO recording (2-3 days)
- Week 2: Screen recordings + Animation (4-5 days)
- Week 2: Final edit + revisions (2-3 days)
**Total: 7-10 days**

**Product Demo Pack:**
- Week 1: Planning + Scripts for all clips
- Week 2: Screen recordings + Initial edits
- Week 2-3: Motion graphics + Sound design
**Total: 10-12 days**

**Customer Story:**
- Week 1: Customer coordination + Prep
- Week 2: On-site filming day
- Week 2-3: Edit + Graphics + Revisions
- Week 3: Final delivery
**Total: 14-18 days**

**Timeline factors:**
✓ Rush projects: +40% fee, delivery in 5 days
✓ Revisions: Included (2 rounds)
✓ Holidays/weekends: May extend timeline

Need it faster? We can discuss rush delivery options.`,
      };
    }
  }

  // ========== ORDER CLIENT CONTEXT ==========
  if (context.type === 'order_client') {
    const order = context.order;

    if (lowerMessage.includes('status') || lowerMessage.includes('stage') || lowerMessage.includes('where')) {
      const statusExplanation = getStatusExplanation(order.status);
      return {
        content: `**Your Project Status: ${statusExplanation.title}**

${statusExplanation.description}

**What's happening now:**
${statusExplanation.currentPhase}

**Next steps:**
${statusExplanation.nextSteps}

**Timeline:**
- Started: ${new Date(order.createdAt).toLocaleDateString()}
- Current phase: ${statusExplanation.estimatedRemaining}
- Expected delivery: ${statusExplanation.expectedDelivery}

${statusExplanation.actionItems ? `\n**Action needed from you:**\n${statusExplanation.actionItems}` : ''}

Any specific questions about the timeline or deliverables?`,
      };
    }

    if (lowerMessage.includes('when') || lowerMessage.includes('delivery') || lowerMessage.includes('receive')) {
      return {
        content: `Great question! Here's the production timeline for your ${order.packageName}:

**Key Milestones:**
${order.selectedPackage?.deliverables?.map(d => `- ${d}`).join('\n') || '- All agreed deliverables'}

You'll receive a notification when each milestone is complete. We'll also share a preview link 2-3 days before final delivery for your feedback.

Want to know about a specific deliverable or phase?`,
      };
    }
  }

  // ========== ORDER ADMIN CONTEXT ==========
  if (context.type === 'order_admin') {
    const order = context.order;

    if (lowerMessage.includes('optimize timeline') || lowerMessage.includes('realistic timeline')) {
      const optimizedTimeline = generateOptimizedTimeline(order, context.talents);
      return {
        content: `**Optimized Timeline Analysis**

I've analyzed all ${order.tasks?.length || 0} tasks, talent availability, and dependencies.

**Current Issues:**
${optimizedTimeline.issues.map(i => `⚠️ ${i}`).join('\n')}

**Proposed Timeline:**
${optimizedTimeline.phases.map(p => `
**${p.name}** (${p.duration})
${p.tasks.map(t => `  - ${t.name} (${t.duration}h)`).join('\n')}
`).join('\n')}

**Summary:**
- Original estimate: ${order.estimatedDuration || '10 days'}
- Optimized timeline: **${optimizedTimeline.totalDays} days**
- Rush surcharge needed: ${optimizedTimeline.isRush ? 'Yes (+40%)' : 'No'}

**Talent Allocation:**
${optimizedTimeline.talentAllocation.map(t => `- ${t.role}: ${t.availability}`).join('\n')}

Ready to apply this timeline to the project?`,
        actions: [
          {
            id: 'apply-timeline',
            type: 'use_timeline',
            label: 'Apply optimized timeline',
            data: { timeline: optimizedTimeline },
          },
          {
            id: 'send-to-client',
            type: 'send_to_client',
            label: 'Send timeline to client',
            data: { message: optimizedTimeline.clientMessage },
          },
        ],
      };
    }

    if (lowerMessage.includes('alternative dates') || lowerMessage.includes('rush')) {
      return {
        content: `**Alternative Dates to Avoid Rush Surcharge**

Current date: ${order.date ? new Date(order.date).toLocaleDateString() : 'Not set'}
This is within rush window (${order.isRush ? 'less than 5 days' : 'standard'}).

**Suggested Alternatives:**
1. **${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}** (1 week out)
   - No rush fee
   - Better talent availability
   - More time for client revisions

2. **${new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toLocaleDateString()}** (10 days out)
   - Optimal timeline
   - Full crew available
   - Can accommodate changes

3. **${new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}** (2 weeks out)
   - Premium slots available
   - Best pricing
   - Most flexibility

**Cost Comparison:**
- Rush (current): ${order.totalPrice?.toLocaleString() || '$XX,XXX'} (includes 40% rush fee)
- Alternative dates: ~${Math.round((order.totalPrice || 10000) / 1.4).toLocaleString()} (saves ~$${Math.round((order.totalPrice || 10000) * 0.4 / 1.4).toLocaleString()})

Would you like me to draft a message to the client explaining these options?`,
        actions: [
          {
            id: 'draft-reschedule',
            type: 'send_to_client',
            label: 'Draft reschedule message',
            data: {
              message: `Hi! I wanted to discuss the project timeline with you.\n\nYour current date (${order.date}) falls within our rush window, which adds a 40% surcharge. If we could move the shoot to [alternative date], we could:\n\n✓ Save ~$X,XXX on rush fees\n✓ Ensure full crew availability\n✓ Allow more time for revisions\n\nWould one of these alternative dates work for you?\n- Option 1: [date]\n- Option 2: [date]\n- Option 3: [date]\n\nLet me know what works best!`,
            },
          },
        ],
      };
    }

    if (lowerMessage.includes('reduce scope') || lowerMessage.includes('budget') || lowerMessage.includes('cut')) {
      return {
        content: `**Scope Reduction Analysis**

Current total: **${order.totalPrice?.toLocaleString() || '$XX,XXX'}**

I've identified tasks that could be reduced/removed while maintaining core value:

**Option 1: Minor Reduction (-15%)**
Remove:
- ✂️ Color grading (saves ~$800)
- ✂️ 3rd round of revisions (saves ~$600)
- ✂️ Additional formats (keep only 16:9) (saves ~$500)
**New total: ~$${Math.round((order.totalPrice || 10000) * 0.85).toLocaleString()}**

**Option 2: Moderate Reduction (-25%)**
Remove everything from Option 1, plus:
- ✂️ Motion graphics (use simpler text overlays) (saves ~$1,200)
- ✂️ Professional voiceover (use client recording) (saves ~$800)
**New total: ~$${Math.round((order.totalPrice || 10000) * 0.75).toLocaleString()}**

**Option 3: Significant Reduction (-35%)**
Switch to simpler package:
- Instead of "Customer Story" → use "Webinar Recap" approach
- Skip on-site filming, use remote interview
- Reduce post-production time
**New total: ~$${Math.round((order.totalPrice || 10000) * 0.65).toLocaleString()}**

**My Recommendation:**
Option 1 maintains quality while reducing budget moderately. Option 3 significantly changes deliverable quality.

Which option would you like to discuss with the client?`,
        actions: [
          {
            id: 'apply-option1',
            type: 'use_scope_reduction',
            label: 'Apply Option 1 (-15%)',
            data: { reductionOption: 1, removedTasks: ['color-grading', 'revision-3', 'extra-formats'] },
          },
          {
            id: 'send-options',
            type: 'send_to_client',
            label: 'Send budget options to client',
            data: { message: 'Here are options to adjust the project budget...' },
          },
        ],
      };
    }

    if (lowerMessage.includes('draft') || lowerMessage.includes('update') || lowerMessage.includes('message')) {
      return {
        content: `**Draft Client Update**

Subject: **Project Update - ${order.packageName}**

Hi ${order.clientName},

Great news! Your project is progressing well. Here's where we're at:

**Current Status:**
${order.status === 'in-progress' ? '✓ Production is underway' : '✓ Pre-production complete'}

**Completed:**
${order.tasks?.filter(t => t.status === 'done').slice(0, 3).map(t => `✓ ${t.name}`).join('\n') || '✓ Initial brief and planning'}

**In Progress:**
${order.tasks?.filter(t => t.status === 'in-progress').slice(0, 2).map(t => `🔄 ${t.name}`).join('\n') || '🔄 Main production phase'}

**Next Steps:**
${order.tasks?.filter(t => t.status === 'pending').slice(0, 2).map(t => `⏳ ${t.name}`).join('\n') || '⏳ Post-production and delivery'}

**Timeline:**
We're on track for delivery on **${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}**.

**Action Needed:**
None at the moment! We'll reach out if we need any assets or feedback.

Let me know if you have any questions!

Best,
[Your name]

---
*Feel free to edit before sending!*`,
        actions: [
          {
            id: 'send-update',
            type: 'send_to_client',
            label: 'Send this update (editable)',
            data: { message: 'Draft update message...' },
          },
        ],
      };
    }
  }

  // ========== DEFAULT RESPONSE ==========
  return {
    content: `I'm here to help! I can assist with:

${getQuickActionsForContext(context).map(qa => `${qa.icon} **${qa.label}** - ${qa.description}`).join('\n\n')}

What would you like help with?`,
  };
}

// ================== HELPER FUNCTIONS ==================

function getStatusExplanation(status: string) {
  const statusMap: Record<string, any> = {
    pending: {
      title: 'Pending Review',
      description: 'Your order has been received and is awaiting producer review.',
      currentPhase: 'Our team is reviewing your brief and assigning the right crew.',
      nextSteps: 'Producer will confirm the project and schedule within 24 hours.',
      estimatedRemaining: 'Initial review phase',
      expectedDelivery: 'TBD (after confirmation)',
    },
    confirmed: {
      title: 'Confirmed & Scheduled',
      description: 'Your project is confirmed and crew has been assigned!',
      currentPhase: 'Pre-production planning is underway (script, storyboard, shot list).',
      nextSteps: 'Production will begin on the scheduled date. You\'ll receive a call for final brief.',
      estimatedRemaining: 'Pre-production (2-4 days)',
      expectedDelivery: '7-10 days from now',
    },
    'in-progress': {
      title: 'In Production',
      description: 'Your project is actively being worked on!',
      currentPhase: 'Production crew is filming/recording and post-production is starting.',
      nextSteps: 'You\'ll receive a rough cut preview for feedback within 2-3 days.',
      estimatedRemaining: 'Production + Post (5-7 days)',
      expectedDelivery: '5-7 days from now',
      actionItems: 'Be ready to provide feedback on the rough cut when we share it.',
    },
    completed: {
      title: 'Completed & Delivered',
      description: 'Your project is complete! 🎉',
      currentPhase: 'All deliverables have been uploaded and are ready for download.',
      nextSteps: 'Download your files and enjoy! Need changes? We offer post-delivery revisions.',
      estimatedRemaining: 'Project complete',
      expectedDelivery: 'Already delivered!',
    },
  };

  return statusMap[status] || statusMap.pending;
}

function generateOptimizedTimeline(order: Order, talents: any[]) {
  const tasks = order.tasks || [];
  
  return {
    totalDays: 9,
    isRush: false,
    issues: [
      'Some tasks have overlapping dependencies',
      'Color grading scheduled before rough cut approval',
      'Talent availability not optimized for consecutive days',
    ],
    phases: [
      {
        name: 'Pre-production',
        duration: '2 days',
        tasks: tasks.filter(t => t.type === 'preproduction').slice(0, 3).map(t => ({
          name: t.name,
          duration: t.durationEstimateHours,
        })),
      },
      {
        name: 'Production',
        duration: '3 days',
        tasks: tasks.filter(t => t.type === 'shoot').slice(0, 2).map(t => ({
          name: t.name,
          duration: t.durationEstimateHours,
        })),
      },
      {
        name: 'Post-production',
        duration: '4 days',
        tasks: tasks.filter(t => t.type === 'edit' || t.type === 'motion').slice(0, 3).map(t => ({
          name: t.name,
          duration: t.durationEstimateHours,
        })),
      },
    ],
    talentAllocation: [
      { role: 'Director', availability: 'Available Days 1-3' },
      { role: 'Camera Op', availability: 'Available Days 2-4' },
      { role: 'Editor', availability: 'Available Days 5-9' },
    ],
    clientMessage: 'Based on current crew availability, we can deliver your project in 9 days with optimal quality and no rush fees.',
  };
}