import { Order } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { MapPin, Clock, Users, Calendar, ChevronRight, X } from 'lucide-react';
import { formatTimestampToDateTime } from '../utils/dateUtils';

type OrderDetailsProps = {
  order: Order;
  onClose: () => void;
};

export function OrderDetails({ order, onClose }: OrderDetailsProps) {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    'in-progress': 'bg-purple-100 text-purple-700 border-purple-200',
    completed: 'bg-green-100 text-green-700 border-green-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
  };

  const statusLabels = {
    pending: 'Pending Assignment',
    confirmed: 'Confirmed',
    'in-progress': 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };

  const timeSlotLabels = {
    morning: '9:00 AM - 12:00 PM',
    afternoon: '1:00 PM - 5:00 PM',
    evening: '6:00 PM - 9:00 PM',
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
          <div className="flex items-center gap-4">
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex-1">
              <h2 className="text-2xl text-gray-900">Order Details</h2>
              <p className="text-sm text-gray-500">Order #{order.id}</p>
            </div>
            <Badge
              color={statusColors[order.status]}
              label={statusLabels[order.status]}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Package Info */}
          <Card>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-1">{order.packageName}</h3>
                <p className="text-sm text-gray-600 mb-3">
                  {order.selectedStyle} • {order.selectedVibe}
                </p>
                {order.functionality.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {order.functionality.map((func, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-white rounded-full text-xs text-gray-700"
                      >
                        {func}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-2xl text-indigo-600">${order.totalPrice.toLocaleString()}</p>
                <p className="text-xs text-gray-500">Total Price</p>
              </div>
            </div>
          </Card>

          {/* Schedule & Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h4 className="text-sm text-gray-600">Date & Time</h4>
              </div>
              <p className="text-gray-900">
                {new Date(order.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                <Clock className="w-4 h-4" />
                {timeSlotLabels[order.timeSlot]}
              </p>
            </Card>

            <Card>
              <div className="flex items-center gap-3 mb-2">
                <MapPin className="w-5 h-5 text-purple-600" />
                <h4 className="text-sm text-gray-600">Location</h4>
              </div>
              <p className="text-gray-900">{order.locationName}</p>
            </Card>
          </div>

          {/* Talent Assignment */}
          <Card>
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-green-600" />
              <h4 className="text-sm text-gray-600">Assigned Talent</h4>
            </div>
            {order.assignedTalentName ? (
              <p className="text-gray-900">{order.assignedTalentName}</p>
            ) : (
              <p className="text-gray-500 italic">Awaiting assignment...</p>
            )}
          </Card>

          {/* Notes */}
          {order.notes && (
            <Card>
              <h4 className="text-sm text-gray-600 mb-2">Additional Notes</h4>
              <p className="text-gray-900">{order.notes}</p>
            </Card>
          )}

          {/* Timeline */}
          <div className="border-t border-gray-200 pt-6">
            <h4 className="text-sm text-gray-600 mb-4">Order Timeline</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-gray-400 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm text-gray-900">Order Created</p>
                  <p className="text-xs text-gray-500">
                    {formatTimestampToDateTime(order.createdAt)}
                  </p>
                </div>
              </div>
              {order.status !== 'pending' && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-gray-900">Status: {statusLabels[order.status]}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}