import { useState } from 'react';
import { BookOpen, Code, AlertTriangle, Lightbulb, Target, TrendingUp, X } from 'lucide-react';

type TaskTypeDocumentationProps = {
  onClose: () => void;
};

export function TaskTypeDocumentation({ onClose }: TaskTypeDocumentationProps) {
  const [activeSection, setActiveSection] = useState('overview');

  const sections = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'taskTypes', label: 'Task Types', icon: Code },
    { id: 'competency', label: 'Competency Gating', icon: Target },
    { id: 'risk', label: 'Risk Escalation', icon: AlertTriangle },
    { id: 'learning', label: 'Learning Budget', icon: Lightbulb },
    { id: 'metrics', label: 'Talent Metrics', icon: TrendingUp },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl text-gray-900">Task Type System Documentation</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-gray-200 p-4 overflow-y-auto">
            <nav className="space-y-1">
              {sections.map(section => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors
                      ${activeSection === section.id
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-gray-700 hover:bg-gray-100'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm">{section.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeSection === 'overview' && <OverviewSection />}
            {activeSection === 'taskTypes' && <TaskTypesSection />}
            {activeSection === 'competency' && <CompetencySection />}
            {activeSection === 'risk' && <RiskSection />}
            {activeSection === 'learning' && <LearningSection />}
            {activeSection === 'metrics' && <MetricsSection />}
          </div>
        </div>
      </div>
    </div>
  );
}

function OverviewSection() {
  return (
    <div className="prose prose-sm max-w-none">
      <h3>Task Type System Overview</h3>
      <p>
        The Task Type System is a comprehensive framework for managing production and exploration 
        work in HITRO. It provides:
      </p>
      <ul>
        <li><strong>Competency-based task assignment</strong> - Match tasks to talent skills</li>
        <li><strong>Risk escalation</strong> - Early detection and recovery options</li>
        <li><strong>Learning budget</strong> - Managed exploration and R&D</li>
        <li><strong>Mentoring system</strong> - Paid consulting for skill gaps</li>
        <li><strong>Fair metrics</strong> - Speed, quality, and autonomy tracking</li>
        <li><strong>Knowledge base</strong> - Institutional learning from every project</li>
      </ul>
      
      <h4>Core Principle</h4>
      <p className="text-gray-700">
        Problems are <strong>signals</strong>, not failures. The system encourages early escalation,
        systematic recovery, and continuous learning rather than penalties and blame.
      </p>
    </div>
  );
}

function TaskTypesSection() {
  return (
    <div className="prose prose-sm max-w-none">
      <h3>Task Types: Production vs Exploration</h3>
      
      <div className="grid grid-cols-2 gap-4 not-prose my-4">
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Code className="w-5 h-5 text-blue-600" />
            <h4 className="text-sm text-blue-900">Production</h4>
          </div>
          <p className="text-xs text-blue-800 mb-2">Delivery work with clear outcomes</p>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Definition of Done required</li>
            <li>• Min/Likely/Max estimates</li>
            <li>• Progress checkpoints</li>
            <li>• Measured cycle time</li>
          </ul>
        </div>

        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-5 h-5 text-purple-600" />
            <h4 className="text-sm text-purple-900">Exploration</h4>
          </div>
          <p className="text-xs text-purple-800 mb-2">R&D / Learning with timebox</p>
          <ul className="text-xs text-purple-700 space-y-1">
            <li>• Research question</li>
            <li>• Fixed timebox (2h/8h/16h)</li>
            <li>• Required outcome</li>
            <li>• Not productivity metric</li>
          </ul>
        </div>
      </div>

      <h4>When to use Production</h4>
      <ul>
        <li>Standard deliverables (editing, color grading, exports)</li>
        <li>Repeatable workflows with known processes</li>
        <li>Clear client requirements</li>
      </ul>

      <h4>When to use Exploration</h4>
      <ul>
        <li>New techniques/tools (first time using tool)</li>
        <li>Unclear requirements (technical decisions)</li>
        <li>Creative exploration (testing approaches)</li>
        <li>Technical spikes (feasibility checks)</li>
      </ul>
    </div>
  );
}

function CompetencySection() {
  return (
    <div className="prose prose-sm max-w-none">
      <h3>Competency Gating</h3>
      <p>
        Ensures tasks are matched to talent skill levels to prevent failure and burnout.
      </p>

      <h4>How It Works</h4>
      <ol>
        <li>Task defines required skills with levels (1-5) and weights</li>
        <li>Talent has skill levels (1-5) in their profile</li>
        <li>System calculates match score (0-100%)</li>
        <li>If score below 75% or critical gap ≥2 levels → Mismatch Flow</li>
      </ol>

      <div className="not-prose my-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
        <h4 className="text-sm text-orange-900 mb-2">Competency Mismatch Actions</h4>
        <div className="space-y-2 text-xs text-orange-800">
          <div><strong>SWAP</strong> - Critical gap (2+ levels): Assign to better-matched talent</div>
          <div><strong>MENTOR</strong> - Moderate gap (1 level): Add senior support</div>
          <div><strong>EXPLORATION</strong> - New area: Convert to timebox spike first</div>
          <div><strong>ADMIN APPROVAL</strong> - Edge case: PM accepts risk with plan</div>
        </div>
      </div>

      <h4>Visibility by Role</h4>
      <ul>
        <li><strong>Admin/PM</strong>: Full match score, skill gaps, recovery actions</li>
        <li><strong>Client</strong>: Simplified "We're matching the best team" message</li>
        <li><strong>Talent</strong>: Can see own match score and development areas</li>
      </ul>
    </div>
  );
}

function RiskSection() {
  return (
    <div className="prose prose-sm max-w-none">
      <h3>Risk Escalation</h3>
      <p>
        Instead of penalties, the system treats problems as signals that require systematic recovery.
      </p>

      <h4>Risk Triggers</h4>
      <ul>
        <li><strong>70% Time Rule</strong>: Used 70%+ time but progress &lt;80%</li>
        <li><strong>Timebox Exceeded</strong>: Exploration without outcome</li>
        <li><strong>Blocked</strong>: Waiting on client, assets, decisions</li>
        <li><strong>Help Requested</strong>: Talent flags need for help</li>
        <li><strong>Low Confidence</strong>: Task confidence &lt;50%</li>
      </ul>

      <h4>4 Recovery Levers</h4>
      <div className="not-prose grid grid-cols-2 gap-3 my-4">
        <div className="p-3 bg-purple-50 rounded border border-purple-200">
          <h5 className="text-sm text-purple-900 mb-1">1. Timebox</h5>
          <p className="text-xs text-purple-700">Set hard deadline, force decision</p>
        </div>
        <div className="p-3 bg-blue-50 rounded border border-blue-200">
          <h5 className="text-sm text-blue-900 mb-1">2. Swap/Parallel</h5>
          <p className="text-xs text-blue-700">Reassign or split work</p>
        </div>
        <div className="p-3 bg-indigo-50 rounded border border-indigo-200">
          <h5 className="text-sm text-indigo-900 mb-1">3. Mentor</h5>
          <p className="text-xs text-indigo-700">Add senior support (30-60min)</p>
        </div>
        <div className="p-3 bg-red-50 rounded border border-red-200">
          <h5 className="text-sm text-red-900 mb-1">4. Scope Cut</h5>
          <p className="text-xs text-red-700">Remove low-value elements</p>
        </div>
      </div>

      <h4>At Risk Form</h4>
      <p>When risk detected, talent/PM documents:</p>
      <ul>
        <li>What's blocking?</li>
        <li>Need mentor? (yes/no)</li>
        <li>Root cause (brief, assets, tools, bug, decision)</li>
        <li>Proposed recovery action</li>
      </ul>
    </div>
  );
}

function LearningSection() {
  return (
    <div className="prose prose-sm max-w-none">
      <h3>Learning Budget</h3>
      <p>
        Every project allocates a percentage for exploration and learning, recognizing that 
        creative work involves discovery.
      </p>

      <h4>How It Works</h4>
      <ul>
        <li><strong>Budget Allocation</strong>: Default 10-15% of total project hours</li>
        <li><strong>Tracking</strong>: Sum of all EXPLORATION task hours</li>
        <li><strong>Visibility</strong>: Progress bar showing spent vs. budget</li>
        <li><strong>No Penalties</strong>: Overruns trigger decision flow, not blame</li>
      </ul>

      <div className="not-prose my-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="text-sm text-blue-900 mb-2">Example</h4>
        <div className="text-xs text-blue-800 space-y-1">
          <div>• Project: 100h total → 10h learning budget (10%)</div>
          <div>• Used 8h exploring new workflow → ✅ OK</div>
          <div>• Need 6h more for VFX experiment → ⚠️ 14h total (exceeds)</div>
          <div>• Options: 1) Skip VFX, 2) Add mentor, 3) Extend deadline</div>
        </div>
      </div>

      <h4>When Budget Exceeded</h4>
      <p>System offers:</p>
      <ul>
        <li><strong>Scope change</strong> - Cut exploration, stick to known approaches</li>
        <li><strong>Add mentor</strong> - Speed up learning with senior help</li>
        <li><strong>Renegotiate</strong> - Adjust deadline or cost</li>
        <li><strong>Upgrade tier</strong> - Switch to consulting/support level</li>
      </ul>

      <h4>Client Messaging</h4>
      <p className="text-gray-700">
        Honest, friendly: "Creative projects include discovery. If we exceed the allocated 
        budget, we'll show you options."
      </p>
    </div>
  );
}

function MetricsSection() {
  return (
    <div className="prose prose-sm max-w-none">
      <h3>Talent Metrics (Fair System)</h3>
      <p>
        Instead of just speed, we measure 3 dimensions of performance.
      </p>

      <h4>3 Metric Categories</h4>
      
      <div className="not-prose space-y-3 my-4">
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-blue-600" />
            <h5 className="text-sm text-blue-900">A) Speed & Delivery</h5>
          </div>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>• Cycle time (hours start to done)</li>
            <li>• On-time rate (% by deadline)</li>
            <li>• Throughput (tasks per week)</li>
          </ul>
        </div>

        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-green-600" />
            <h5 className="text-sm text-green-900">B) Quality (More Important)</h5>
          </div>
          <ul className="text-xs text-green-800 space-y-1">
            <li>• Rework rate (% needing fixes)</li>
            <li>• Average revisions</li>
            <li>• Defect rate (critical issues)</li>
          </ul>
        </div>

        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-purple-600" />
            <h5 className="text-sm text-purple-900">C) Autonomy & Communication</h5>
          </div>
          <ul className="text-xs text-purple-800 space-y-1">
            <li>• Help requests count</li>
            <li>• Time to escalate (early = good)</li>
            <li>• Risk prediction accuracy</li>
          </ul>
        </div>
      </div>

      <h4>Visibility by Role</h4>
      <ul>
        <li><strong>Admin/PM</strong>: Full metrics with trends and comparisons</li>
        <li><strong>Client</strong>: Simplified scores (reliability, quality, rating)</li>
        <li><strong>Talent</strong>: Own metrics + anonymous benchmarks</li>
      </ul>

      <h4>Philosophy</h4>
      <p className="text-gray-700">
        Fast but buggy work is worse than slightly slower but correct work. 
        Early escalation is rewarded, not penalized.
      </p>
    </div>
  );
}
