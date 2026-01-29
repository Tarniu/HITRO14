import { useState } from 'react';
import { 
  Check, X, Edit, RotateCcw, AlertTriangle, CheckCircle, 
  User, Calendar, MapPin, DollarSign, Info, XCircle
} from 'lucide-react';
import { Order, TalentProfile, Location } from '../App';
import { mockTalents, mockLocations } from '../data/mockData';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';

type OrderManagementProps = {
  order: Order;
  onClose: () => void;
  onUpdateOrder: (updatedOrder: Order) => void;
};

// Calculate distance between two coordinates using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Find available talent based on date, time, location
function findAvailableTalent(
  date: string,
  timeSlot: 'morning' | 'afternoon' | 'evening',
  location: Location
): TalentProfile | null {
  const talents = mockTalents.filter(talent => {
    // Check availability for the date
    const availability = talent.availability.find(a => a.date === date);
    if (!availability || !availability.slots.includes(timeSlot)) {
      return false;
    }

    // Check distance
    const distance = calculateDistance(
      talent.location.lat,
      talent.location.lng,
      location.lat,
      location.lng
    );

    return distance <= talent.maxDistance;
  });

  // Return first available talent (first-come-first-served)
  return talents.length > 0 ? talents[0] : null;
}

export function OrderManagement({ order, onClose, onUpdateOrder }: OrderManagementProps) {
  const [editMode, setEditMode] = useState(false);
  const [selectedTalentId, setSelectedTalentId] = useState(order.assignedTalentId);
  const [adminNotes, setAdminNotes] = useState(order.adminNotes || '');
  const [isRetrying, setIsRetrying] = useState(false);

  const assignedTalent = mockTalents.find(t => t.id === order.assignedTalentId);
  const availableTalents = mockTalents.filter(t => {
    const availability = t.availability.find(a => a.date === order.date);
    return availability && availability.slots.includes(order.timeSlot);
  });

  const handleAccept = () => {
    const updatedOrder: Order = {
      ...order,
      status: 'accepted',
      adminNotes
    };
    onUpdateOrder(updatedOrder);
  };

  const handleReject = () => {
    const updatedOrder: Order = {
      ...order,
      status: 'rejected',
      adminNotes
    };
    onUpdateOrder(updatedOrder);
  };

  const handleEditManually = () => {
    setEditMode(true);
    const updatedOrder: Order = {
      ...order,
      status: 'needs_admin_review'
    };
    onUpdateOrder(updatedOrder);
  };

  const handleRetryMatching = () => {
    setIsRetrying(true);

    // Simulate auto-matching process
    setTimeout(() => {
      const location = mockLocations.find(l => l.id === order.locationId);
      
      if (!location) {
        const updatedOrder: Order = {
          ...order,
          status: 'failed',
          autoMatchingErrors: [{
            code: 'LOCATION_NOT_FOUND',
            message: 'Nie znaleziono lokalizacji dla tego zamówienia.',
            severity: 'critical'
          }]
        };
        onUpdateOrder(updatedOrder);
        setIsRetrying(false);
        return;
      }

      // Find available talent
      const assignedTalent = findAvailableTalent(
        order.date,
        order.timeSlot,
        location
      );

      const autoMatchingErrors: Array<{
        code: string;
        message: string;
        severity: 'critical' | 'warning' | 'info';
      }> = [];

      let orderStatus: Order['status'] = 'auto_matching';
      let matchingScore = 100;
      let requiresTravel = false;
      let travelDistance = 0;

      if (!assignedTalent) {
        // NO_TALENT_FOUND error
        autoMatchingErrors.push({
          code: 'NO_TALENT_FOUND',
          message: `Brak dostępnych talentów w dacie ${order.date} o godzinie ${order.timeSlot} w lokalizacji ${location.name}.`,
          severity: 'critical'
        });
        orderStatus = 'needs_admin_review';
      } else {
        // Calculate travel distance
        travelDistance = calculateDistance(
          assignedTalent.location.lat,
          assignedTalent.location.lng,
          location.lat,
          location.lng
        );

        // Check for location distance warning
        if (travelDistance > 50) {
          requiresTravel = true;
          autoMatchingErrors.push({
            code: 'LOCATION_DISTANCE_WARNING',
            message: `Talent "${assignedTalent.name}" znajduje się ${travelDistance.toFixed(1)} km od lokalizacji. Wymagany dojazd.`,
            severity: 'info'
          });
          matchingScore -= 10;
        }

        // Set final status if no critical errors
        if (autoMatchingErrors.every(e => e.severity !== 'critical')) {
          orderStatus = 'auto_matched';
        }
      }

      const updatedOrder: Order = {
        ...order,
        status: orderStatus,
        assignedTalentId: assignedTalent?.id || null,
        assignedTalentName: assignedTalent?.name || null,
        autoMatchingErrors: autoMatchingErrors.length > 0 ? autoMatchingErrors : undefined,
        matchingScore,
        requiresTravel,
        travelDistance,
        adminNotes
      };

      onUpdateOrder(updatedOrder);
      setIsRetrying(false);
    }, 2000); // 2 second delay to simulate processing
  };

  const handleSaveManualEdit = () => {
    if (!selectedTalentId) return;
    
    const talent = mockTalents.find(t => t.id === selectedTalentId);
    const updatedOrder: Order = {
      ...order,
      status: 'accepted',
      assignedTalentId: selectedTalentId,
      assignedTalentName: talent?.name || null,
      adminNotes
    };
    onUpdateOrder(updatedOrder);
    setEditMode(false);
  };

  const severityColors = {
    critical: 'bg-red-50 border-red-300 text-red-800',
    warning: 'bg-yellow-50 border-yellow-300 text-yellow-800',
    info: 'bg-blue-50 border-blue-300 text-blue-800'
  };

  const statusColors = {
    auto_matching: 'bg-cyan-100 text-cyan-700',
    auto_matched: 'bg-emerald-100 text-emerald-700',
    needs_admin_review: 'bg-orange-100 text-orange-700',
    accepted: 'bg-blue-100 text-blue-700',
    failed: 'bg-red-100 text-red-700',
    rejected: 'bg-gray-100 text-gray-700'
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full my-8">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl text-gray-900 mb-1">Order Management</h2>
              <p className="text-sm text-gray-500">Order #{order.id}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={statusColors[order.status as keyof typeof statusColors] || 'bg-gray-100'}>
                {order.status.replace(/_/g, ' ').toUpperCase()}
              </Badge>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto">
          {/* Order Summary */}
          <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-lg text-gray-900 mb-3">{order.packageName}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span>{new Date(order.date).toLocaleDateString()} - {order.timeSlot}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span>{order.locationName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    <span>${order.totalPrice}</span>
                  </div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Client</span>
                </div>
                <p className="text-gray-900 mb-4">{order.clientName}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">{order.selectedStyle}</Badge>
                  <Badge variant="outline">{order.selectedVibe}</Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* Auto-matching Errors */}
          {order.autoMatchingErrors && order.autoMatchingErrors.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg text-gray-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                Auto-Matching Issues
              </h3>
              <div className="space-y-3">
                {order.autoMatchingErrors.map((error, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 ${severityColors[error.severity]}`}
                  >
                    <div className="flex items-start gap-3">
                      {error.severity === 'critical' && <XCircle className="w-5 h-5 flex-shrink-0" />}
                      {error.severity === 'warning' && <AlertTriangle className="w-5 h-5 flex-shrink-0" />}
                      {error.severity === 'info' && <Info className="w-5 h-5 flex-shrink-0" />}
                      <div className="flex-1">
                        <p className="font-semibold mb-1">{error.code}</p>
                        <p className="text-sm">{error.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Current Talent Assignment */}
          {assignedTalent && !editMode && (
            <Card className="p-6">
              <h3 className="text-lg text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Assigned Talent
              </h3>
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg border-2 border-green-200">
                <img
                  src={assignedTalent.avatar}
                  alt={assignedTalent.name}
                  className="w-16 h-16 rounded-full"
                />
                <div className="flex-1">
                  <h4 className="text-gray-900 mb-1">{assignedTalent.name}</h4>
                  <p className="text-sm text-gray-600 mb-2">{assignedTalent.role}</p>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
                      ${assignedTalent.rate}/hr
                    </span>
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded">
                      ⭐ {assignedTalent.rating}
                    </span>
                  </div>
                </div>
                {order.matchingScore !== undefined && (
                  <div className="text-right">
                    <p className="text-2xl text-green-600">{order.matchingScore}%</p>
                    <p className="text-xs text-gray-500">Match Score</p>
                  </div>
                )}
              </div>

              {/* Additional warnings */}
              {(order.requiresTravel || order.hasConflict) && (
                <div className="mt-4 space-y-2">
                  {order.requiresTravel && order.travelDistance && (
                    <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 p-3 rounded-lg">
                      <Info className="w-4 h-4" />
                      <span>Requires travel: {order.travelDistance.toFixed(1)} km</span>
                    </div>
                  )}
                  {order.hasConflict && (
                    <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 p-3 rounded-lg">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Potential scheduling conflict detected</span>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}

          {/* Manual Talent Selection */}
          {editMode && (
            <Card className="p-6">
              <h3 className="text-lg text-gray-900 mb-4">Select Talent Manually</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {availableTalents.map((talent) => (
                  <div
                    key={talent.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedTalentId === talent.id
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                    onClick={() => setSelectedTalentId(talent.id)}
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={talent.avatar}
                        alt={talent.name}
                        className="w-12 h-12 rounded-full"
                      />
                      <div className="flex-1">
                        <h4 className="text-gray-900">{talent.name}</h4>
                        <p className="text-sm text-gray-600">{talent.role}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-900">${talent.rate}/hr</p>
                        <p className="text-sm text-gray-500">⭐ {talent.rating}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Admin Notes */}
          <Card className="p-6">
            <h3 className="text-lg text-gray-900 mb-4">Admin Notes</h3>
            <Textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add notes for this order (visible to admin only)"
              className="min-h-[100px]"
            />
          </Card>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-6 bg-gray-50 rounded-b-2xl">
          {!editMode ? (
            <div className="flex flex-wrap gap-3 justify-end">
              {(order.status === 'auto_matched' || order.status === 'needs_admin_review') && (
                <>
                  <Button
                    onClick={handleAccept}
                    disabled={!order.assignedTalentId}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Accept Auto-Booking
                  </Button>
                  <Button
                    onClick={handleEditManually}
                    variant="outline"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Manually
                  </Button>
                </>
              )}
              {(order.status === 'needs_admin_review' || order.status === 'failed') && (
                <Button
                  onClick={handleRetryMatching}
                  variant="outline"
                  disabled={isRetrying}
                >
                  <RotateCcw className={`w-4 h-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`} />
                  {isRetrying ? 'Retrying...' : 'Retry Auto-Matching'}
                </Button>
              )}
              <Button
                onClick={handleReject}
                variant="outline"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <X className="w-4 h-4 mr-2" />
                Reject Order
              </Button>
              <Button onClick={onClose} variant="outline">
                Close
              </Button>
            </div>
          ) : (
            <div className="flex gap-3 justify-end">
              <Button
                onClick={handleSaveManualEdit}
                disabled={!selectedTalentId}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Check className="w-4 h-4 mr-2" />
                Save & Accept
              </Button>
              <Button onClick={() => setEditMode(false)} variant="outline">
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}