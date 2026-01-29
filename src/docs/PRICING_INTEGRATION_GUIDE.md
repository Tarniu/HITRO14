# HITRO Pricing System - Integration Guide

## Quick Integration Examples

### 1. Admin Dashboard - Pricing & Policies Settings

Add pricing configuration to admin settings:

```tsx
// AdminDashboard.tsx
import { PricingPolicyEditor } from './components/pricing';
import { DEFAULT_PRICING_POLICY } from './types/pricing';

function AdminDashboard() {
  const [pricingPolicy, setPricingPolicy] = useState(DEFAULT_PRICING_POLICY);

  const handleSavePolicy = (newPolicy: PricingPolicy) => {
    // Save to backend/localStorage
    setPricingPolicy(newPolicy);
    toast.success('Pricing policy updated');
  };

  return (
    <div>
      {/* Other admin sections */}
      
      <section id="pricing-settings">
        <PricingPolicyEditor
          initialPolicy={pricingPolicy}
          onSave={handleSavePolicy}
        />
      </section>
    </div>
  );
}
```

---

### 2. Package Manager - Create/Edit Packages

Integrate pricing calculator into package creation:

```tsx
// PackageManager.tsx
import { PackageManagerWithPricing, PackageData } from './components/pricing';

function PackageManager() {
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [editingPackage, setEditingPackage] = useState<PackageData | null>(null);

  const handleSavePackage = (packageData: PackageData) => {
    if (packageData.id) {
      // Update existing
      setPackages(packages.map(p => 
        p.id === packageData.id ? packageData : p
      ));
    } else {
      // Create new
      setPackages([...packages, { ...packageData, id: generateId() }]);
    }
    setEditingPackage(null);
    toast.success('Package saved with calculated pricing');
  };

  return (
    <div>
      {editingPackage ? (
        <PackageManagerWithPricing
          initialData={editingPackage}
          onSave={handleSavePackage}
          onCancel={() => setEditingPackage(null)}
        />
      ) : (
        <div>
          {/* Package list */}
          <button onClick={() => setEditingPackage({
            name: '',
            description: '',
            tier: 'Standard',
            tasks: [],
            clientPrice: 0,
            isPublished: false,
          })}>
            Create New Package
          </button>
        </div>
      )}
    </div>
  );
}
```

---

### 3. Order Wizard - Rush Level Warning

Show rush warning when client selects tight deadline:

```tsx
// OrderWizard.tsx
import { RushLevelWarning } from './components/pricing';
import { calculateRushLevel } from './utils/pricingEngine';

function OrderWizard() {
  const [step, setStep] = useState(1);
  const [orderData, setOrderData] = useState({
    deliveryDate: '',
    requiredStartDate: '', // Calculated from tasks
  });

  // Calculate rush level when delivery date changes
  const rushLevel = orderData.deliveryDate && orderData.requiredStartDate
    ? calculateRushLevel({
        requestedDeliveryDate: orderData.deliveryDate,
        requiredStartDate: orderData.requiredStartDate,
      })
    : 0;

  const rushMultiplier = rushLevel === 0 ? 1.0 :
                          rushLevel === 1 ? 1.25 :
                          rushLevel === 2 ? 1.50 : 2.0;

  // Show warning if rush >= 2
  if (step === 3 && rushLevel >= 2) {
    return (
      <RushLevelWarning
        rushLevel={rushLevel}
        rushMultiplier={rushMultiplier}
        requiredStartDate={orderData.requiredStartDate}
        requestedDeliveryDate={orderData.deliveryDate}
        onChangeDeadline={() => {
          // Go back to date selection
          setStep(2);
        }}
        onAcceptRush={() => {
          // Mark as rush and continue
          setOrderData({ ...orderData, acceptedRush: true });
          setStep(4);
        }}
        onCancel={() => {
          // Cancel order
          navigate('/');
        }}
      />
    );
  }

  // ... rest of wizard steps
}
```

---

### 4. Order Detail - Financials Tab

Show financial breakdown to client and admin:

```tsx
// OrderDetailView.tsx
import { OrderFinancialsViewer } from './components/pricing';

function OrderDetailView({ order, userRole }) {
  return (
    <div>
      <Tabs>
        <Tab label="Overview">...</Tab>
        <Tab label="Tasks">...</Tab>
        <Tab label="Financials">
          <OrderFinancialsViewer
            financials={order.financials}
            userRole={userRole} // 'client' or 'admin'
          />
        </Tab>
      </Tabs>
    </div>
  );
}
```

---

### 5. Talent Assignment - Skill Fit Check

Check skill fit before assigning talent:

```tsx
// TalentAssignment.tsx
import { SkillFitIndicator } from './components/pricing';
import { checkSkillFit } from './utils/pricingEngine';

function TalentAssignment({ task, talents, onAssign }) {
  const [selectedTalent, setSelectedTalent] = useState<Talent | null>(null);

  // Get talent's skill level for this role
  const talentSkillLevel = selectedTalent?.skillsExtended?.get(task.roleKeyRequired) || 0;
  const requiredSkillLevel = task.requiredSkillLevel || 3;

  const skillFit = checkSkillFit({
    talentSkillLevel,
    requiredSkillLevel,
  });

  return (
    <div>
      {/* Talent selector */}
      <select
        value={selectedTalent?.id}
        onChange={(e) => {
          const talent = talents.find(t => t.id === e.target.value);
          setSelectedTalent(talent || null);
        }}
      >
        <option value="">Select talent...</option>
        {talents.map(talent => (
          <option key={talent.id} value={talent.id}>
            {talent.name} - {talent.role}
          </option>
        ))}
      </select>

      {/* Skill fit indicator */}
      {selectedTalent && (
        <SkillFitIndicator
          talentSkillLevel={talentSkillLevel}
          requiredSkillLevel={requiredSkillLevel}
          talentName={selectedTalent.name}
          roleName={task.roleKeyRequired}
          onSwap={() => {
            // Find better matches
            const betterTalents = talents.filter(t => {
              const level = t.skillsExtended?.get(task.roleKeyRequired) || 0;
              return level >= requiredSkillLevel;
            });
            alert(`Found ${betterTalents.length} better matches`);
          }}
          onMentor={() => {
            // Add mentor to task
            alert('Mentor assignment coming soon');
          }}
        />
      )}

      {/* Assign button */}
      <button
        onClick={() => onAssign(selectedTalent)}
        disabled={!selectedTalent || skillFit.fit === 'SWAP_REQUIRED'}
      >
        {skillFit.fit === 'SWAP_REQUIRED' 
          ? 'Cannot Assign (Skill Gap Too Large)'
          : 'Assign Talent'
        }
      </button>
    </div>
  );
}
```

---

### 6. Task Completion - Bonus Calculation

Show bonuses when task is completed:

```tsx
// TaskCompletionModal.tsx
import { BonusCalculatorWidget } from './components/pricing';
import { calculateTaskBonus } from './utils/pricingEngine';

function TaskCompletionModal({ task, onComplete }) {
  const [completedAt] = useState(new Date().toISOString());

  const bonus = calculateTaskBonus({
    taskLaborCost: task.laborCost || 1700,
    completedAt,
    dueDate: task.dueDate,
    revisionCount: task.revisions || 0,
  });

  return (
    <Modal>
      <h2>Mark Task as Complete</h2>
      
      {/* Bonus display */}
      <BonusCalculatorWidget
        laborCost={task.laborCost || 1700}
        bonus={bonus}
        showBreakdown={true}
      />

      <button onClick={() => {
        onComplete({
          ...task,
          status: 'done',
          completedAt,
          bonusEarned: bonus.totalBonus,
          badges: bonus.earnedBadges,
        });
      }}>
        Complete Task & Earn {bonus.totalBonus.toFixed(0)} PLN Bonus
      </button>
    </Modal>
  );
}
```

---

### 7. Auto-Assignment with Skill Fit

Integrate skill checking into auto-assignment:

```tsx
// autoAssignment.ts
import { checkSkillFit } from './utils/pricingEngine';
import { Task, Talent } from './types';

export function autoAssignTalents(
  tasks: Task[],
  talents: Talent[]
): {
  assignments: Map<string, string>; // taskId -> talentId
  warnings: string[];
  errors: string[];
} {
  const assignments = new Map<string, string>();
  const warnings: string[] = [];
  const errors: string[] = [];

  for (const task of tasks) {
    const requiredLevel = task.requiredSkillLevel || 3;
    
    // Find talents with this role
    const qualifiedTalents = talents
      .filter(t => {
        const skillLevel = t.skillsExtended?.get(task.roleKeyRequired) || 0;
        const fit = checkSkillFit({
          talentSkillLevel: skillLevel,
          requiredSkillLevel: requiredLevel,
        });
        return fit.fit !== 'SWAP_REQUIRED'; // Must be at least ACCEPTABLE
      })
      .sort((a, b) => {
        // Sort by skill level (higher first)
        const aLevel = a.skillsExtended?.get(task.roleKeyRequired) || 0;
        const bLevel = b.skillsExtended?.get(task.roleKeyRequired) || 0;
        return bLevel - aLevel;
      });

    if (qualifiedTalents.length === 0) {
      errors.push(
        `No qualified talent found for task "${task.name}" (requires ${task.roleKeyRequired} level ${requiredLevel})`
      );
      continue;
    }

    // Assign best match
    const bestTalent = qualifiedTalents[0];
    assignments.set(task.id, bestTalent.id);

    // Check if needs mentor
    const talentLevel = bestTalent.skillsExtended?.get(task.roleKeyRequired) || 0;
    const fit = checkSkillFit({
      talentSkillLevel: talentLevel,
      requiredSkillLevel: requiredLevel,
    });

    if (fit.fit === 'ACCEPTABLE' || fit.fit === 'REQUIRES_MENTOR') {
      warnings.push(
        `Task "${task.name}" assigned to ${bestTalent.name}, but mentoring recommended (skill fit: ${fit.confidence}%)`
      );
    }
  }

  return { assignments, warnings, errors };
}
```

---

### 8. Travel Cost Calculation

Calculate travel costs for on-location shoots:

```tsx
// TravelCostCalculator.tsx
import { calculateTravelCost } from './utils/pricingEngine';

function TravelCostCalculator({ order, talents }) {
  const travelCosts = talents.map(talent => {
    const distance = calculateDistance(
      order.locationCoords,
      talent.locationCoords
    );

    const travelTime = distance / 60; // Assume 60 km/h average
    const travelTimeMinutes = travelTime * 60;

    const cost = calculateTravelCost({
      distanceKm: distance,
      travelTimeMinutes,
      roleKey: talent.role,
      talentLevel: talent.level || 'Mid',
      isOvernight: distance > 200, // Overnight if >200km
    });

    return {
      talentName: talent.name,
      distance,
      ...cost,
    };
  });

  const totalTravelCost = travelCosts.reduce((sum, tc) => sum + tc.totalCost, 0);

  return (
    <div>
      <h3>Travel Costs</h3>
      <table>
        <thead>
          <tr>
            <th>Talent</th>
            <th>Distance</th>
            <th>KM Cost</th>
            <th>Time Cost</th>
            <th>Per Diem</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {travelCosts.map((tc, idx) => (
            <tr key={idx}>
              <td>{tc.talentName}</td>
              <td>{tc.distance.toFixed(1)} km</td>
              <td>{tc.kmCost.toFixed(0)} PLN</td>
              <td>{tc.timeCost.toFixed(0)} PLN</td>
              <td>{tc.perDiem.toFixed(0)} PLN</td>
              <td><strong>{tc.totalCost.toFixed(0)} PLN</strong></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={5}>Total Travel Cost</td>
            <td><strong>{totalTravelCost.toFixed(0)} PLN</strong></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
```

---

### 9. Reputation Score Display

Show talent reputation in profile:

```tsx
// TalentProfile.tsx
import { updateReputationScore } from './utils/pricingEngine';

function TalentProfile({ talent }) {
  const score = talent.reliabilityScore || 85;

  const getBadge = (score: number) => {
    if (score >= 95) return { label: 'Top Rated', color: 'gold', emoji: '🏆' };
    if (score >= 90) return { label: 'On-time 90%+', color: 'green', emoji: '⭐' };
    if (score >= 85) return { label: 'Verified', color: 'blue', emoji: '✓' };
    return { label: 'Standard', color: 'gray', emoji: '' };
  };

  const badge = getBadge(score);

  return (
    <div>
      <h2>{talent.name}</h2>
      
      {/* Reputation Score */}
      <div className="flex items-center gap-2">
        <div className="w-16 h-16 rounded-full border-4 border-blue-500 flex items-center justify-center">
          <span className="text-xl text-blue-600">{score}</span>
        </div>
        <div>
          <div className={`px-3 py-1 rounded-full text-sm bg-${badge.color}-100 text-${badge.color}-700`}>
            {badge.emoji} {badge.label}
          </div>
          <p className="text-xs text-gray-600 mt-1">Reliability Score</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mt-4">
        <div>
          <div className="text-2xl text-gray-900">{talent.onTimeRate30d || 92}%</div>
          <div className="text-xs text-gray-600">On-Time Rate</div>
        </div>
        <div>
          <div className="text-2xl text-gray-900">{talent.revisionRate30d || 1.2}</div>
          <div className="text-xs text-gray-600">Avg Revisions</div>
        </div>
        <div>
          <div className="text-2xl text-gray-900">{talent.totalBonusesEarned || 3420}</div>
          <div className="text-xs text-gray-600">Total Bonuses (PLN)</div>
        </div>
      </div>
    </div>
  );
}
```

---

### 10. Change Order Request

Allow talents to request value-add changes:

```tsx
// ChangeOrderRequest.tsx
function ChangeOrderRequest({ order, onSubmit }) {
  const [description, setDescription] = useState('');
  const [estimatedHours, setEstimatedHours] = useState(0);
  const [impact, setImpact] = useState('');

  const handleSubmit = () => {
    // Calculate estimated cost
    const laborCost = calculateLaborCost({
      roleKey: 'EDITOR',
      talentLevel: 'Mid',
      durationMinutes: estimatedHours * 60,
      complexityTier: 'M',
    });

    const changeOrder: ChangeOrder = {
      id: generateId(),
      orderId: order.id,
      description,
      amountPLN: laborCost.finalCost * 1.35, // Add 35% margin
      status: 'PENDING_CLIENT_APPROVAL',
      requestedBy: currentUserId,
      requestedAt: new Date().toISOString(),
      reason: impact,
    };

    onSubmit(changeOrder);
    toast.success('Change order submitted for client approval');
  };

  return (
    <Modal>
      <h3>Request Change Order (Value Add)</h3>
      
      <div>
        <label>Description of Change</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the proposed change..."
        />
      </div>

      <div>
        <label>Estimated Hours</label>
        <input
          type="number"
          value={estimatedHours}
          onChange={(e) => setEstimatedHours(parseFloat(e.target.value))}
        />
      </div>

      <div>
        <label>Impact / Value</label>
        <textarea
          value={impact}
          onChange={(e) => setImpact(e.target.value)}
          placeholder="How will this improve the project?"
        />
      </div>

      <button onClick={handleSubmit}>
        Submit for Approval
      </button>

      <p className="text-xs text-gray-600">
        If approved, you'll earn 10% of the margin as overdelivery bonus (max 400 PLN)
      </p>
    </Modal>
  );
}
```

---

## Best Practices

### 1. Always Check Skill Fit Before Assignment
```tsx
// ❌ Bad
const assignTalent = (taskId, talentId) => {
  tasks.find(t => t.id === taskId).assignedTo = talentId;
};

// ✅ Good
const assignTalent = (taskId, talentId) => {
  const task = tasks.find(t => t.id === taskId);
  const talent = talents.find(t => t.id === talentId);
  
  const fit = checkSkillFit({
    talentSkillLevel: talent.skillLevel,
    requiredSkillLevel: task.requiredLevel,
  });
  
  if (fit.fit === 'SWAP_REQUIRED') {
    throw new Error('Cannot assign: skill gap too large');
  }
  
  if (fit.fit === 'ACCEPTABLE') {
    task.mentorRecommended = true;
  }
  
  task.assignedTo = talentId;
};
```

### 2. Round Client Prices to 50 PLN
```tsx
// ❌ Bad
clientPrice = totalCost / (1 - margin);

// ✅ Good
const rawPrice = totalCost / (1 - margin);
clientPrice = Math.round(rawPrice / 50) * 50;
```

### 3. Validate Minimum Margins
```tsx
// ❌ Bad
if (margin < target) console.log('Low margin');

// ✅ Good
if (margin < minimum) {
  throw new Error(`Margin ${margin}% below minimum ${minimum}%`);
}
if (margin < target) {
  warnings.push(`Margin below target: ${margin}% < ${target}%`);
}
```

### 4. Hide Internal Costs from Clients
```tsx
// ❌ Bad
<div>Labor: {laborCost} PLN</div>

// ✅ Good
{userRole === 'admin' ? (
  <div>Labor: {laborCost} PLN</div>
) : (
  <div>Package Price: {clientPrice} PLN</div>
)}
```

### 5. Cap Bonuses
```tsx
// ❌ Bad
bonus = laborCost * 0.08;

// ✅ Good
bonus = Math.min(laborCost * 0.08, 220); // Cap at 220 PLN
```

---

## Testing Checklist

- [ ] Pricing policy can be edited and saved
- [ ] Package pricing calculates correctly with all multipliers
- [ ] Rush warning appears when deadline < required start
- [ ] Skill fit blocks assignment when gap >= 2
- [ ] Bonuses calculate correctly with caps
- [ ] Client sees prices, admin sees costs
- [ ] Minimum margin validation works
- [ ] Travel costs calculate with per diem threshold
- [ ] Reputation score updates on task completion
- [ ] Change orders create properly

---

## Support

For questions or issues:
- Check `/docs/PRICING_SYSTEM.md` for complete documentation
- Review `/utils/pricingEngine.ts` for calculation logic
- Test with mock data in development

**Version**: 1.0.0  
**Last Updated**: 2024-01-18
