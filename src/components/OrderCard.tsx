import { Calendar, MapPin, User, DollarSign, Package, ChevronRight, AlertTriangle, CheckCircle, Users, Trash2, CreditCard } from 'lucide-react';
import { Order } from '../App';
import { useCurrency } from '../contexts/CurrencyContext';

type OrderCardProps = {
  order: Order;
  onClick?: () => void;
  onDelete?: (orderId: string) => void; // NEW: Optional delete handler for admin
  showDelete?: boolean; // NEW: Show delete button (admin only)
};

export function OrderCard({ order, onClick, onDelete, showDelete }: OrderCardProps) {
  const { currencySymbol } = useCurrency();
  
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    'in-progress': 'bg-purple-100 text-purple-700 border-purple-200',
    completed: 'bg-green-100 text-green-700 border-green-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    auto_matching: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    auto_matched: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    needs_admin_review: 'bg-orange-100 text-orange-700 border-orange-200',
    accepted: 'bg-blue-100 text-blue-700 border-blue-200',
    failed: 'bg-red-100 text-red-700 border-red-200',
    rejected: 'bg-gray-100 text-gray-700 border-gray-200',
  };

  // Client-friendly status labels (hide technical internals)
  const statusLabels = {
    pending: 'Pending Assignment',
    confirmed: 'Confirmed',
    'in-progress': 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    auto_matching: 'Przygotowujemy projekt...', // Client-friendly: "Preparing project..."
    auto_matched: 'Gotowy do startu', // Client-friendly: "Ready to start"
    needs_admin_review: 'W trakcie weryfikacji', // Client-friendly: "Under review"
    accepted: 'Accepted',
    failed: 'Failed',
    rejected: 'Rejected',
    awaiting_start_confirmation: 'Oczekuje na potwierdzenie', // For ONPL
    pending_payment: 'Oczekuje na płatność',
  };

  const timeSlotLabels = {
    morning: '9:00 AM - 12:00 PM',
    afternoon: '1:00 PM - 5:00 PM',
    evening: '6:00 PM - 9:00 PM',
  };

  // Get all unique talents from tasks
  const getAssignedTalents = () => {
    if (order.tasks && order.tasks.length > 0) {
      const uniqueTalents = new Map<string, { name: string; role: string }>();
      order.tasks.forEach(task => {
        task.assignments.forEach(assignment => {
          if (!uniqueTalents.has(assignment.talentId)) {
            uniqueTalents.set(assignment.talentId, {
              name: assignment.talentName,
              role: assignment.role
            });
          }
        });
      });
      return Array.from(uniqueTalents.values());
    }
    return [];
  };

  const assignedTalents = getAssignedTalents();
  const hasMultipleTalents = assignedTalents.length > 0;

  // Calculate progress based on tasks
  const totalTasks = (order.tasks || []).length;
  const completedTasks = (order.tasks || []).filter(t => t.status === 'DONE').length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div 
      className="border border-gray-200 rounded-lg p-6 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer relative group"
      onClick={onClick}
    >
      {/* Delete button for admin - shows on hover */}
      {showDelete && onDelete && (
        <button
          className="absolute top-4 right-4 p-2 bg-red-50 text-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100 z-10"
          onClick={(e) => {
            e.stopPropagation(); // Prevent card click
            if (window.confirm(`Are you sure you want to delete order #${order.id}?`)) {
              onDelete(order.id);
            }
          }}
          title="Delete Order"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}

      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg text-gray-900 mb-1">{order.packageName}</h3>
          <p className="text-sm text-gray-500">Order #{order.id}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {/* 🎬 HIDE status badge if this is a PENDING_ACCEPTANCE PM project - talent shouldn't see it */}
          {!(order.productionManagerAssignmentStatus === 'PENDING_ACCEPTANCE') && (
            <span className={`px-3 py-1 rounded-full text-xs border ${statusColors[order.status]}`}>
              {statusLabels[order.status]}
            </span>
          )}
          {/* Payment Status Badge */}
          {order.paymentStatus && (
            <span className={`px-3 py-1 rounded-full text-xs border flex items-center gap-1 ${
              order.paymentStatus === 'PAID' 
                ? 'bg-green-100 text-green-700 border-green-200' 
                : order.paymentStatus === 'PENDING'
                ? 'bg-orange-100 text-orange-700 border-orange-200'
                : order.paymentStatus === 'FAILED'
                ? 'bg-red-100 text-red-700 border-red-200'
                : 'bg-gray-100 text-gray-700 border-gray-200'
            }`}>
              <CreditCard className="w-3 h-3" />
              {order.paymentStatus === 'PAID' ? 'Paid' : 
               order.paymentStatus === 'PENDING' ? 'Payment Required' :
               order.paymentStatus === 'FAILED' ? 'Payment Failed' : 
               'Refunded'}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm text-gray-900">
              {new Date(order.date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
            <p className="text-xs text-gray-500">{timeSlotLabels[order.timeSlot]}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm text-gray-900">{order.locationName}</p>
          </div>
        </div>

        {/* Show either multiple talents or legacy single talent */}
        {hasMultipleTalents ? (
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm text-gray-900">{assignedTalents.length} Crew Members</p>
              <p className="text-xs text-gray-500">
                {assignedTalents.slice(0, 2).map(t => t.name).join(', ')}
                {assignedTalents.length > 2 && ` +${assignedTalents.length - 2} more`}
              </p>
            </div>
          </div>
        ) : order.assignedTalentName ? (
          <div className="flex items-start gap-3">
            <User className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm text-gray-900">{order.assignedTalentName}</p>
              <p className="text-xs text-gray-500">Assigned Talent</p>
            </div>
          </div>
        ) : null}

        <div className="flex items-start gap-3">
          <DollarSign className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm text-gray-900">{currencySymbol}{order.totalPrice}</p>
            <p className="text-xs text-gray-500">Total Price</p>
          </div>
        </div>
      </div>

      {/* Progress Bar - Show for all active orders (not completed/cancelled) */}
      {order.status !== 'completed' && order.status !== 'cancelled' && (
        <div className="mb-4 pb-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Postęp projektu</span>
            <span className="text-sm text-indigo-600 font-medium">{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {totalTasks > 0 ? (
              <>{completedTasks} z {totalTasks} zadań ukończonych</>
            ) : (
              <>Planowanie zadań w toku...</>
            )}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
        <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
          {order.selectedStyle}
        </span>
        <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs">
          {order.selectedVibe}
        </span>
        {order.functionality.map((func, index) => (
          <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
            {func}
          </span>
        ))}
      </div>

      {order.notes && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            <span className="text-gray-900">Notes: </span>
            {order.notes}
          </p>
        </div>
      )}

      {/* Auto-matching warnings/errors */}
      {order.autoMatchingErrors && order.autoMatchingErrors.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
          {order.autoMatchingErrors.map((error, index) => (
            <div 
              key={index}
              className={`flex items-start gap-2 text-xs p-2 rounded ${
                error.severity === 'critical' ? 'bg-red-50 text-red-700' :
                error.severity === 'warning' ? 'bg-yellow-50 text-yellow-700' :
                'bg-blue-50 text-blue-700'
              }`}
            >
              {error.severity === 'critical' ? (
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              ) : error.severity === 'warning' ? (
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              ) : (
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <p className="font-medium">{error.code}</p>
                <p className="mt-0.5">{error.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Matching metadata */}
      {(order.matchingScore !== undefined || order.requiresTravel || order.hasConflict) && (
        <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-2">
          {order.matchingScore !== undefined && (
            <span className="px-2 py-1 bg-green-50 text-green-700 rounded text-xs">
              Match Score: {order.matchingScore}%
            </span>
          )}
          {order.requiresTravel && order.travelDistance && (
            <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">
              Travel: {order.travelDistance.toFixed(1)} km
            </span>
          )}
          {order.hasConflict && (
            <span className="px-2 py-1 bg-red-50 text-red-700 rounded text-xs flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              Conflict Detected
            </span>
          )}
        </div>
      )}
    </div>
  );
}