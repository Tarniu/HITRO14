/**
 * TEAM ACTIVITY LOG - Display team management history
 */

import React from 'react';
import { 
  UserPlus, 
  UserMinus, 
  Shield, 
  RefreshCw,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Avatar, AvatarFallback } from '../../ui/avatar';
import { TeamActivityLogEntry } from '../../../types/core';
import { formatTimeAgo, getRoleDescription } from '../../../services/projectMembersService';

interface TeamActivityLogProps {
  activityLog: TeamActivityLogEntry[];
}

export function TeamActivityLog({ activityLog }: TeamActivityLogProps) {
  const sortedLog = [...activityLog].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const getActionIcon = (action: TeamActivityLogEntry['action']) => {
    switch (action) {
      case 'MEMBER_INVITED':
        return <UserPlus className="w-4 h-4 text-blue-600" />;
      case 'MEMBER_JOINED':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'MEMBER_REMOVED':
        return <UserMinus className="w-4 h-4 text-red-600" />;
      case 'ROLE_CHANGED':
        return <Shield className="w-4 h-4 text-orange-600" />;
      case 'INVITE_RESENT':
        return <RefreshCw className="w-4 h-4 text-purple-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActionLabel = (entry: TeamActivityLogEntry): string => {
    switch (entry.action) {
      case 'MEMBER_INVITED':
        return `${entry.actorName} zaprosił ${entry.targetEmail}`;
      case 'MEMBER_JOINED':
        return `${entry.targetName || entry.targetEmail} dołączył do projektu`;
      case 'MEMBER_REMOVED':
        return `${entry.actorName} usunął ${entry.targetName || entry.targetEmail}`;
      case 'ROLE_CHANGED':
        const oldRole = entry.oldRole ? getRoleDescription(entry.oldRole).label : '';
        const newRole = entry.newRole ? getRoleDescription(entry.newRole).label : '';
        return `${entry.actorName} zmienił rolę ${entry.targetName || entry.targetEmail} z "${oldRole}" na "${newRole}"`;
      case 'INVITE_RESENT':
        return `${entry.actorName} wysłał ponownie zaproszenie do ${entry.targetEmail}`;
      default:
        return 'Nieznana akcja';
    }
  };

  if (sortedLog.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Brak aktywności</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Historia zmian
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedLog.map((entry) => (
            <div key={entry.id} className="flex items-start gap-4 pb-4 border-b last:border-b-0 last:pb-0">
              {/* Icon */}
              <div className="mt-1">
                {getActionIcon(entry.action)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  {getActionLabel(entry)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatTimeAgo(entry.timestamp)}
                </p>
              </div>

              {/* Actor */}
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarFallback className="text-xs">
                    {entry.actorName.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
