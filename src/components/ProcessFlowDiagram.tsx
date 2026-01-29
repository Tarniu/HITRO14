import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  ArrowRight, 
  CheckCircle, 
  Users, 
  Calendar, 
  DollarSign,
  Film,
  Palette,
  FileText,
  Clapperboard,
  Video
} from 'lucide-react';

export function ProcessFlowDiagram() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
        <h2 className="text-3xl font-bold mb-3">Hitro Process Flow Diagram</h2>
        <p className="text-lg text-gray-700">
          Complete visualization of the client journey, order processing, and production workflow
        </p>
      </Card>

      {/* Flow Stages */}
      <div className="space-y-6">
        {/* Stage 1: Client Onboarding & Order Creation */}
        <Card className="p-6 border-2 border-blue-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
              1
            </div>
            <h3 className="text-xl font-bold">Client Onboarding & Order Creation</h3>
          </div>

          <div className="grid grid-cols-5 gap-4">
            <FlowStep
              icon={<Users />}
              title="Client Login"
              description="Client accesses portal"
              color="blue"
            />
            <FlowStep
              icon={<Film />}
              title="Choose Package"
              description="Mini / Standard / Advanced"
              color="blue"
            />
            <FlowStep
              icon={<Palette />}
              title="Visual Style"
              description="Select style, vibe, references"
              color="blue"
              highlight
            />
            <FlowStep
              icon={<Calendar />}
              title="Date & Location"
              description="When & where to shoot"
              color="blue"
            />
            <FlowStep
              icon={<CheckCircle />}
              title="Submit Order"
              description="Order created in system"
              color="blue"
            />
          </div>

          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm font-semibold text-blue-900 mb-2">NEW: Visual Layer</p>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Style & Atmosphere selector with image references</li>
              <li>• Moodboard / reference gallery upload</li>
              <li>• Visual project card preview before submission</li>
            </ul>
          </div>
        </Card>

        {/* Stage 2: Order Processing & Task Generation */}
        <Card className="p-6 border-2 border-purple-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
              2
            </div>
            <h3 className="text-xl font-bold">Order Processing & Task Generation</h3>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <FlowStep
              icon={<FileText />}
              title="Package → Tasks"
              description="Generate task structure"
              color="purple"
            />
            <FlowStep
              icon={<Users />}
              title="Role Assignment"
              description="Define required roles"
              color="purple"
            />
            <FlowStep
              icon={<Calendar />}
              title="Auto-Scheduling"
              description="Plan timeline & dependencies"
              color="purple"
              highlight
            />
            <FlowStep
              icon={<Users />}
              title="Talent Matching"
              description="Find & assign talents"
              color="purple"
              highlight
            />
          </div>

          <div className="mt-4 p-4 bg-purple-50 rounded-lg">
            <p className="text-sm font-semibold text-purple-900 mb-2">Task Model (NEW)</p>
            <ul className="text-sm text-purple-700 space-y-1">
              <li>• OrderTask[] with dependencies (pre-prod → shoot → edit → color → export)</li>
              <li>• TaskAssignment[] with role + talent + isOwnerRole flag</li>
              <li>• Owner role validation (only ONE editor/director/colorist per project)</li>
            </ul>
          </div>
        </Card>

        {/* Stage 3: Order Tabs & Modules */}
        <Card className="p-6 border-2 border-green-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
              3
            </div>
            <h3 className="text-xl font-bold">Order Detail View - Tabs & Modules</h3>
          </div>

          <div className="grid grid-cols-7 gap-2">
            <TabModule name="Overview" color="green" />
            <TabModule name="Screenplay" color="green" />
            <TabModule name="Shot List" color="green" highlight />
            <TabModule name="Actors/Cast" color="green" />
            <TabModule name="Gear" color="green" />
            <TabModule name="Talents/Crew" color="green" highlight />
            <TabModule name="Production" color="green" />
          </div>
          <div className="grid grid-cols-7 gap-2 mt-2">
            <TabModule name="Costumes" color="green" />
            <TabModule name="Locations" color="green" />
            <TabModule name="Contracts" color="green" />
            <TabModule name="Brief" color="green" />
            <TabModule name="Schedule" color="green" highlight />
            <TabModule name="Chat" color="green" />
            <TabModule name="Financials" color="green" adminOnly />
          </div>

          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <p className="text-sm font-semibold text-green-900 mb-2">Three Perspectives</p>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-white rounded border border-green-200">
                <p className="font-semibold text-sm text-green-900 mb-1">CLIENT VIEW</p>
                <p className="text-xs text-gray-600">Overview, Brief, Schedule (high-level), Chat</p>
              </div>
              <div className="p-3 bg-white rounded border border-green-200">
                <p className="font-semibold text-sm text-green-900 mb-1">ADMIN VIEW</p>
                <p className="text-xs text-gray-600">All tabs + Financials (cost breakdown, margin)</p>
              </div>
              <div className="p-3 bg-white rounded border border-green-200">
                <p className="font-semibold text-sm text-green-900 mb-1">TALENT VIEW</p>
                <p className="text-xs text-gray-600">Filtered: assigned tasks, mood, brief, chat</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Stage 4: Production Execution */}
        <Card className="p-6 border-2 border-orange-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold">
              4
            </div>
            <h3 className="text-xl font-bold">Production Execution & Tracking</h3>
          </div>

          <div className="grid grid-cols-5 gap-4">
            <FlowStep
              icon={<Clapperboard />}
              title="Pre-Production"
              description="Planning, storyboard"
              color="orange"
            />
            <FlowStep
              icon={<Video />}
              title="Shooting"
              description="On-site production"
              color="orange"
            />
            <FlowStep
              icon={<Film />}
              title="Post-Production"
              description="Edit, color, export"
              color="orange"
            />
            <FlowStep
              icon={<CheckCircle />}
              title="Review"
              description="Client feedback"
              color="orange"
            />
            <FlowStep
              icon={<CheckCircle />}
              title="Delivery"
              description="Final files"
              color="orange"
            />
          </div>

          <div className="mt-4 p-4 bg-orange-50 rounded-lg">
            <p className="text-sm font-semibold text-orange-900 mb-2">Real-Time Tracking</p>
            <ul className="text-sm text-orange-700 space-y-1">
              <li>• Task status updates: PLANNED → IN_PROGRESS → DONE / DELAYED / BLOCKED</li>
              <li>• Dynamic ETA recalculation on every status change</li>
              <li>• Admin sees full timeline, client sees high-level progress</li>
              <li>• Chat & Activity feed for communication</li>
            </ul>
          </div>
        </Card>

        {/* Stage 5: Financial & Margin Tracking */}
        <Card className="p-6 border-2 border-red-300 bg-red-50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white font-bold">
              5
            </div>
            <h3 className="text-xl font-bold">Financial Tracking (ADMIN ONLY)</h3>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Card className="p-4">
              <DollarSign className="w-8 h-8 text-blue-600 mb-2" />
              <p className="text-sm text-gray-600 mb-1">Client Price</p>
              <p className="text-2xl font-bold">$15,000</p>
              <p className="text-xs text-gray-500">Revenue</p>
            </Card>
            <Card className="p-4">
              <DollarSign className="w-8 h-8 text-orange-600 mb-2" />
              <p className="text-sm text-gray-600 mb-1">Internal Cost</p>
              <p className="text-2xl font-bold">$12,500</p>
              <p className="text-xs text-gray-500">Talents + Gear + Location</p>
            </Card>
            <Card className="p-4 bg-green-100 border-2 border-green-300">
              <DollarSign className="w-8 h-8 text-green-600 mb-2" />
              <p className="text-sm text-gray-600 mb-1">Gross Margin</p>
              <p className="text-2xl font-bold text-green-700">$2,500</p>
              <p className="text-xs text-green-700 font-semibold">16.7% margin</p>
            </Card>
          </div>

          <div className="mt-4 p-4 bg-red-100 rounded-lg border-2 border-red-300">
            <p className="text-sm font-semibold text-red-900 mb-2">🔒 Admin Only - Hidden from Client & Talent</p>
            <ul className="text-sm text-red-700 space-y-1">
              <li>• Talent day rates NOT visible to clients</li>
              <li>• Cost breakdown: talents, gear, locations, other</li>
              <li>• Margin analysis with target guidelines (Mini: 30-40%, Standard: 20-30%, Advanced: 15-25%)</li>
            </ul>
          </div>
        </Card>
      </div>

      {/* Summary */}
      <Card className="p-6 bg-gradient-to-r from-green-50 to-teal-50 border-2 border-green-300">
        <h3 className="text-xl font-bold mb-4">Key System Features</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-white rounded border-l-4 border-green-500">
            <p className="font-semibold mb-1">✓ Visual Client Experience</p>
            <p className="text-sm text-gray-600">Style selectors, moodboards, visual project cards</p>
          </div>
          <div className="p-4 bg-white rounded border-l-4 border-purple-500">
            <p className="font-semibold mb-1">✓ Multi-Talent Task Model</p>
            <p className="text-sm text-gray-600">Tasks with dependencies, assignments, owner role validation</p>
          </div>
          <div className="p-4 bg-white rounded border-l-4 border-blue-500">
            <p className="font-semibold mb-1">✓ Comprehensive Order Tabs</p>
            <p className="text-sm text-gray-600">14 tabs covering all production aspects</p>
          </div>
          <div className="p-4 bg-white rounded border-l-4 border-orange-500">
            <p className="font-semibold mb-1">✓ Real-Time Tracking</p>
            <p className="text-sm text-gray-600">Dynamic ETA, status updates, communication</p>
          </div>
          <div className="p-4 bg-white rounded border-l-4 border-red-500">
            <p className="font-semibold mb-1">✓ Financial Transparency</p>
            <p className="text-sm text-gray-600">Cost tracking & margin analysis (admin only)</p>
          </div>
          <div className="p-4 bg-white rounded border-l-4 border-indigo-500">
            <p className="font-semibold mb-1">✓ Three Perspectives</p>
            <p className="text-sm text-gray-600">Client, Admin, Talent views with appropriate permissions</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Helper Components

function FlowStep({ 
  icon, 
  title, 
  description, 
  color,
  highlight 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  color: string;
  highlight?: boolean;
}) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-100 border-blue-300',
    purple: 'bg-purple-100 border-purple-300',
    green: 'bg-green-100 border-green-300',
    orange: 'bg-orange-100 border-orange-300',
  };

  return (
    <div className={`p-4 rounded-lg border-2 ${colorClasses[color]} ${highlight ? 'ring-4 ring-yellow-300' : ''}`}>
      <div className="text-center">
        <div className={`w-12 h-12 mx-auto mb-2 rounded-full ${colorClasses[color]} flex items-center justify-center`}>
          {icon}
        </div>
        <p className="font-semibold text-sm mb-1">{title}</p>
        <p className="text-xs text-gray-600">{description}</p>
      </div>
    </div>
  );
}

function TabModule({ 
  name, 
  color, 
  highlight,
  adminOnly 
}: { 
  name: string; 
  color: string;
  highlight?: boolean;
  adminOnly?: boolean;
}) {
  return (
    <div className={`p-2 rounded border-2 text-center ${
      highlight ? 'bg-yellow-100 border-yellow-400' : 
      adminOnly ? 'bg-red-100 border-red-300' :
      'bg-green-50 border-green-200'
    }`}>
      <p className="text-xs font-semibold">{name}</p>
      {adminOnly && <Badge className="mt-1 text-xs bg-red-600 text-white">Admin</Badge>}
    </div>
  );
}
