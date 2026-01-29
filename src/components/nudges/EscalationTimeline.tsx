import { CheckCircle, Clock, Mail, Smartphone, Bell, Users, AlertTriangle, XCircle } from 'lucide-react';
import { EscalationTimelineEvent, EscalationStage, NudgeChannel } from '../../types/nudges';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface EscalationTimelineProps {
  events: EscalationTimelineEvent[];
  currentStage: EscalationStage;
  nextStageAt?: string;
}

export function EscalationTimeline({ events, currentStage, nextStageAt }: EscalationTimelineProps) {
  const getStageInfo = (stage: EscalationStage) => {
    switch (stage) {
      case 'T0_INITIAL':
        return {
          label: 'Initial Notification',
          icon: Bell,
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
          description: 'User notified in-app'
        };
      case 'T6_SOFT_REMINDER':
        return {
          label: 'Soft Reminder (T+6h)',
          icon: Clock,
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
          description: 'Gentle nudge with context'
        };
      case 'T24_ONE_TAP':
        return {
          label: 'One-Tap Options (T+24h)',
          icon: Smartphone,
          color: 'text-orange-600',
          bgColor: 'bg-orange-100',
          description: 'Quick action buttons added'
        };
      case 'T48_SOFT_ESCALATE':
        return {
          label: 'Soft Escalation (T+48h)',
          icon: AlertTriangle,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          description: 'Impact shown, default suggested'
        };
      case 'T72_HUMAN':
        return {
          label: 'Human Intervention (T+72h)',
          icon: Users,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          description: 'PM/Admin outreach'
        };
      case 'RESOLVED':
        return {
          label: 'Resolved',
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          description: 'User took action'
        };
    }
  };

  const getChannelIcon = (channel: NudgeChannel) => {
    switch (channel) {
      case 'IN_APP': return Bell;
      case 'EMAIL': return Mail;
      case 'PUSH': return Smartphone;
      case 'SMS': return Smartphone;
    }
  };

  const getChannelBadge = (channel: NudgeChannel) => {
    switch (channel) {
      case 'IN_APP': return 'bg-blue-100 text-blue-800';
      case 'EMAIL': return 'bg-purple-100 text-purple-800';
      case 'PUSH': return 'bg-orange-100 text-orange-800';
      case 'SMS': return 'bg-pink-100 text-pink-800';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateTimeFromNow = (timestamp: string) => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = then.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `in ${diffHours}h ${diffMins}m`;
    } else if (diffMins > 0) {
      return `in ${diffMins}m`;
    } else if (diffMins < 0) {
      return 'overdue';
    }
    return 'now';
  };

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 mb-1">Escalation Timeline</h3>
        <p className="text-xs text-gray-600">
          Track nudge progression and user engagement
        </p>
      </div>

      {/* Current Stage & Next Stage */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-600 mb-1">Current Stage</p>
            <div className="flex items-center gap-2">
              <Badge className={getStageInfo(currentStage).bgColor + ' ' + getStageInfo(currentStage).color}>
                {getStageInfo(currentStage).label}
              </Badge>
            </div>
          </div>
          {nextStageAt && currentStage !== 'RESOLVED' && (
            <div className="text-right">
              <p className="text-xs text-gray-600 mb-1">Next Stage</p>
              <p className="text-sm text-gray-900">{calculateTimeFromNow(nextStageAt)}</p>
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />

        {/* Events */}
        <div className="space-y-6">
          {events.map((event, index) => {
            const stageInfo = getStageInfo(event.stage);
            const StageIcon = stageInfo.icon;
            const ChannelIcon = getChannelIcon(event.channel);
            const isLast = index === events.length - 1;

            return (
              <div key={index} className="relative flex gap-4">
                {/* Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${
                  event.sent
                    ? stageInfo.bgColor
                    : 'bg-gray-100'
                }`}>
                  <StageIcon className={`w-4 h-4 ${
                    event.sent
                      ? stageInfo.color
                      : 'text-gray-400'
                  }`} />
                </div>

                {/* Content */}
                <div className="flex-1 pb-6">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className={`text-sm font-medium ${
                        event.sent ? 'text-gray-900' : 'text-gray-500'
                      }`}>
                        {stageInfo.label}
                      </h4>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {stageInfo.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getChannelBadge(event.channel) + ' text-xs'}>
                        <ChannelIcon className="w-3 h-3 mr-1" />
                        {event.channel}
                      </Badge>
                      {event.sent ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Clock className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Timestamp */}
                  <p className="text-xs text-gray-500 mb-2">
                    {event.sent ? formatTimestamp(event.timestamp) : 'Not sent yet'}
                  </p>

                  {/* User Action */}
                  {event.userAction && (
                    <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-green-900 font-medium">User Action</p>
                          <p className="text-xs text-green-800">{event.userAction}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* System Action */}
                  {event.systemAction && (
                    <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <Bell className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-blue-900 font-medium">System Action</p>
                          <p className="text-xs text-blue-800">{event.systemAction}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Future stages (not reached yet) */}
        {currentStage !== 'RESOLVED' && (
          <div className="relative flex gap-4 opacity-50">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-100 z-10">
              <XCircle className="w-4 h-4 text-gray-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500">
                Additional stages pending user response...
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-medium text-gray-900">
              {events.filter(e => e.sent).length}
            </p>
            <p className="text-xs text-gray-600">Nudges Sent</p>
          </div>
          <div>
            <p className="text-2xl font-medium text-gray-900">
              {events.filter(e => e.userAction).length}
            </p>
            <p className="text-xs text-gray-600">User Actions</p>
          </div>
          <div>
            <p className="text-2xl font-medium text-gray-900">
              {events.length > 0 ? Math.round(
                (new Date().getTime() - new Date(events[0].timestamp).getTime()) / (1000 * 60 * 60)
              ) : 0}h
            </p>
            <p className="text-xs text-gray-600">Time Elapsed</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
