# AI Assistant / Virtual Producer - Documentation

## Overview

The AI Assistant acts as a **Virtual Producer** that helps clients and admins manage film production projects throughout the entire lifecycle - from package selection to project completion.

## Architecture

### Core Components

1. **`/services/aiAssistantService.ts`**
   - Mock AI service providing the interface for real LLM integration
   - Context-aware response generation
   - Quick actions definitions by context
   - Action types and handlers

2. **`/components/AIAssistantPanel.tsx`**
   - Main chat interface (side panel)
   - Message history management
   - Action button rendering
   - Context-aware welcome messages

3. **`/components/AIAssistantButton.tsx`**
   - Floating button (bottom-right corner)
   - Inline button variant
   - Hover tooltips and animations

## Integration Points

### 1. Filmshop (Package Selection) - **PRIMARY HERO SECTION**
**Location:** `/components/FilmshopPage.tsx` + `/components/AIHeroSection.tsx`

**Design:** 
- **Glassmorphism chat interface** as the main hero section on landing page
- Purple/violet gradient background with animated particles
- Two states: **Collapsed** (big CTA + quick prompts grid) and **Expanded** (full chat)
- **Collapsed state features:**
  - Large "Ask AI Producer" button with glassmorphism effect
  - 4 quick prompt cards in grid (budget, trial conversion, fastest delivery, ROI)
  - Trust indicators below (5-second response, budget-matched, no hidden costs)
- **Expanded state features:**
  - Full messenger-style chat interface (600px height)
  - Real-time AI responses with typing indicator
  - Action buttons below AI messages (e.g., "View this package")
  - Quick prompt pills in input area
  - Smooth animations with Motion/Framer Motion

**Context Type:** `filmshop`

**Quick Actions:**
- "Jaki pakiet dla budżetu 10k PLN?" / "Best package for $2.5k budget?"
- "Chcę zwiększyć trial conversion" / "Increase trial conversion"
- "Najszybsze wdrożenie" / "Fastest delivery"
- "Najlepsze ROI dla startupa" / "Best ROI for startup"

**Use Cases:**
- Package recommendation based on description
- Budget-based filtering (client specifies amount, AI suggests packages)
- Feature comparison
- ROI optimization (minimal spend, maximum impact)

**Actions Available:**
- `use_package_suggestion` - Opens package detail modal directly from chat

**UX Flow:**
1. Client lands on Filmshop
2. Sees big, beautiful AI chat interface (glassmorphism design)
3. Can either:
   - Click quick prompt card (e.g., "Budget 10k PLN")
   - Click main CTA to open chat
   - Type custom question
4. AI responds with package suggestion
5. Client clicks "View this package" button
6. Package modal opens with full details

**Visual Design:**
- Background: `bg-gradient-to-br from-violet-950 via-purple-900 to-indigo-950`
- Card: `bg-white/10 backdrop-blur-xl border border-white/20`
- Floating particles with blur effects
- Pulse animations on quick prompt cards
- Smooth expand/collapse transitions

---

### 2. Order Wizard (Order Creation)
**Location:** `/components/OrderWizard.tsx`

**Context Type:** `wizard`

**Quick Actions:**
- Generate brief from bullet points
- Suggest best package
- Estimate timeline

**Use Cases:**
- Convert notes into professional brief
- Package recommendation
- Timeline estimation

**Actions Available:**
- `use_package_suggestion` - Selects package in wizard
- `use_brief` - Populates notes field with generated brief

---

### 3. Order Detail - Client View
**Location:** `/components/OrderDetailView.tsx` (viewMode: 'client')

**Context Type:** `order_client`

**Quick Actions:**
- Explain project status
- When will I get my video?
- Can I make changes?

**Use Cases:**
- Status explanation in plain language
- Delivery date estimation
- Modification options

**Actions Available:**
- None (informational only)

---

### 4. Order Detail - Admin View
**Location:** `/components/OrderDetailView.tsx` (viewMode: 'admin')

**Context Type:** `order_admin`

**Quick Actions:**
- Optimize timeline
- Alternative dates (rush)
- Reduce scope for budget
- Optimize tasks
- Draft client update

**Use Cases:**
- Timeline optimization based on talent availability
- Rush → Standard date conversion
- Budget reduction via scope cuts
- Task consolidation
- Client communication drafts

**Actions Available:**
- `use_timeline` - Applies optimized timeline to project
- `send_to_client` - Opens chat with draft message
- `use_scope_reduction` - Modifies tasks
- `apply_task_changes` - Updates task list

---

## AI Context Types

```typescript
type AIContext = 
  | { type: 'filmshop'; packages: any[] }
  | { type: 'wizard'; currentStep: string; orderData: any; packages: any[] }
  | { type: 'order_client'; order: Order }
  | { type: 'order_admin'; order: Order; talents: any[] };
```

## Action Types

```typescript
type AIActionType = 
  | 'use_package_suggestion'     // Select a package
  | 'use_brief'                  // Apply generated brief
  | 'use_timeline'               // Apply timeline optimization
  | 'use_scope_reduction'        // Apply scope reduction
  | 'send_to_client'             // Draft message for client
  | 'add_to_description'         // Add to project description
  | 'apply_task_changes';        // Update tasks
```

## Mock AI Response Strategy

The current implementation uses **rule-based mock responses** that simulate AI behavior:

1. **Keyword Detection:** Analyzes user message for keywords (e.g., "budget", "timeline", "package")
2. **Context Awareness:** Different responses based on context type
3. **Structured Output:** Returns formatted responses with action buttons
4. **Actionable Suggestions:** Provides specific actions user can take

## Integrating Real LLM

To replace mock responses with real AI:

### Option 1: OpenAI / Anthropic API

```typescript
// In /services/aiAssistantService.ts

export async function sendAIMessage(
  message: string,
  context: AIContext,
  conversationHistory: AIMessage[]
): Promise<AIMessage> {
  
  // Build system prompt based on context
  const systemPrompt = buildSystemPrompt(context);
  
  // Build conversation history
  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content
    })),
    { role: 'user', content: message }
  ];
  
  // Call LLM API
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages,
      functions: getAvailableFunctions(context), // For function calling
      temperature: 0.7,
    })
  });
  
  const data = await response.json();
  
  // Parse response and extract actions
  return parseAIResponse(data, context);
}
```

### Option 2: Self-Hosted Model (Ollama, vLLM)

```typescript
export async function sendAIMessage(
  message: string,
  context: AIContext,
  conversationHistory: AIMessage[]
): Promise<AIMessage> {
  
  const response = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama2',
      messages: [
        { role: 'system', content: buildSystemPrompt(context) },
        ...conversationHistory,
        { role: 'user', content: message }
      ]
    })
  });
  
  return parseAIResponse(await response.json(), context);
}
```

### System Prompts by Context

**Filmshop Context:**
```
You are a professional film production assistant helping B2B/SaaS companies choose video packages.

Available packages: [list packages]

Your role:
- Recommend packages based on client needs
- Explain differences between packages
- Help with budget planning
- Suggest timeline estimates

Always be:
- Specific (mention package names)
- Budget-conscious (show ROI)
- Timeline-aware (mention delivery dates)
```

**Admin Context:**
```
You are an AI production manager helping optimize film projects.

Current project: [project details]
Available talents: [talent list with availability]
Tasks: [task list]

Your role:
- Optimize timelines based on talent availability
- Suggest scope reductions to fit budget
- Draft professional client communications
- Identify scheduling conflicts

Always be:
- Data-driven (use actual availability)
- Practical (suggest feasible changes)
- Professional (draft polished messages)
```

## Action Handlers

Each view implements `onAction` callback to handle AI suggestions:

```typescript
const handleAIAction = (actionType: string, data: any) => {
  switch (actionType) {
    case 'use_package_suggestion':
      // Open package modal or wizard
      break;
    case 'use_timeline':
      // Navigate to schedule tab
      toast.success('Timeline applied');
      setActiveTab('schedule');
      break;
    case 'send_to_client':
      // Navigate to chat with draft
      toast.info('Draft ready');
      setActiveTab('activity');
      break;
    // ... other actions
  }
  setShowAIAssistant(false);
};
```

## UI/UX Guidelines

### Floating Button
- **Position:** Bottom-right corner
- **Z-index:** High (60 for modal contexts)
- **Animation:** Pulse effect on first load
- **Tooltip:** "Ask AI Producer" on hover

### Side Panel
- **Position:** Slides from right
- **Width:** 600px max
- **Backdrop:** Semi-transparent with blur
- **Close:** Click backdrop or X button

### Messages
- **User messages:** Right-aligned, purple gradient
- **AI messages:** Left-aligned, gray background
- **Actions:** Buttons below AI messages
- **Copy:** Copy button for all AI messages

### Quick Actions
- **Position:** Top of panel (below header)
- **Style:** Cards with emoji, label, description
- **Behavior:** Click = pre-fill user message

## Testing Strategy

### Manual Testing Checklist

- [ ] Filmshop: AI suggests correct package based on description
- [ ] Filmshop: Budget filtering works
- [ ] Wizard: Brief generation from bullet points
- [ ] Wizard: Timeline estimation is realistic
- [ ] Client View: Status explanation is clear
- [ ] Client View: Delivery date matches project timeline
- [ ] Admin View: Timeline optimization considers talent availability
- [ ] Admin View: Rush → Standard date suggestions avoid conflicts
- [ ] Admin View: Scope reduction maintains core value
- [ ] Admin View: Client update draft is professional

### Future: Real AI Testing

Once real LLM is integrated:

1. **Accuracy Testing:**
   - Does AI recommend appropriate packages?
   - Are timeline estimates realistic?
   - Do scope reductions make sense?

2. **Safety Testing:**
   - Does AI avoid making unauthorized changes?
   - Are financial recommendations conservative?
   - Is language professional and appropriate?

3. **Performance Testing:**
   - Response time < 3 seconds
   - Streaming responses for long outputs
   - Error handling for API failures

## Future Enhancements

### Phase 2: Advanced Features
- **Voice input:** Speech-to-text for briefings
- **Document upload:** Analyze PDFs/briefs
- **Schedule visualization:** Generate Gantt charts
- **Budget optimization:** Auto-suggest cost savings

### Phase 3: Learning & Personalization
- **Client preferences:** Remember package preferences
- **Admin patterns:** Learn from past optimizations
- **Custom templates:** Generate based on previous projects

### Phase 4: Proactive Assistance
- **Timeline alerts:** "This date might be tight"
- **Budget warnings:** "Scope creep detected"
- **Talent suggestions:** "Jane is available for this role"

## API Integration Points (Future)

When backend is ready:

```typescript
// POST /api/ai/chat
{
  "context": { 
    "type": "order_admin",
    "orderId": "o1234",
    "userId": "u5678"
  },
  "message": "Optimize timeline",
  "conversationHistory": [...]
}

// Response
{
  "message": "Based on talent availability...",
  "actions": [
    {
      "type": "use_timeline",
      "data": { ... },
      "label": "Apply optimized timeline"
    }
  ]
}
```

## Security Considerations

1. **Context Isolation:** Client view AI cannot access admin data
2. **Action Validation:** All AI actions must be validated server-side
3. **Rate Limiting:** Prevent AI spam
4. **Audit Log:** Track all AI-suggested actions
5. **User Confirmation:** Actions require explicit user approval

## Maintenance

### Updating Mock Responses

To add new mock responses, edit `/services/aiAssistantService.ts`:

```typescript
function generateMockResponse(userMessage: string, context: AIContext) {
  if (context.type === 'filmshop') {
    if (lowerMessage.includes('new_keyword')) {
      return {
        content: 'Your response here...',
        actions: [
          { 
            id: 'action-id', 
            type: 'action_type', 
            label: 'Button label',
            data: { ... }
          }
        ]
      };
    }
  }
  // ... more contexts
}
```

### Adding New Quick Actions

Update `getQuickActionsForContext()` in `/services/aiAssistantService.ts`:

```typescript
case 'order_admin':
  return [
    // ... existing actions
    {
      id: 'new-action',
      label: 'New Action Label',
      icon: '🎯',
      description: 'What this action does',
      prompt: 'Pre-filled message for AI',
    }
  ];
```

---

**Status:** Ready for real LLM integration
**Last Updated:** December 2024
**Contact:** Development team for API keys and backend setup