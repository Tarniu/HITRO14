/**
 * ACCESS REQUEST CARD - Display pending access request
 */

import React, { useState } from 'react';
import { Mail, CheckCircle, XCircle, Shield } from 'lucide-react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Card, CardContent } from '../../ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../ui/select';
import { Textarea } from '../../ui/textarea';
import { Label } from '../../ui/label';
import { AccessRequest, ClientMemberRole } from '../../../types/core';
import { getRoleDescription, formatTimeAgo } from '../../../services/projectMembersService';

interface AccessRequestCardProps {
  request: AccessRequest;
  onApprove: (role: ClientMemberRole) => void;
  onReject: (reason?: string) => void;
}

export function AccessRequestCard({
  request,
  onApprove,
  onReject,
}: AccessRequestCardProps) {
  const [selectedRole, setSelectedRole] = useState<ClientMemberRole>('CLIENT_VIEWER');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  const handleApprove = () => {
    onApprove(selectedRole);
  };

  const handleReject = () => {
    onReject(rejectionReason || undefined);
    setShowRejectForm(false);
    setRejectionReason('');
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Request Info */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="font-medium">{request.name || request.email}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {request.email}
                </p>
              </div>
              <Badge variant="outline">
                {formatTimeAgo(request.createdAt)}
              </Badge>
            </div>

            {request.message && (
              <div className="mt-3 p-3 bg-muted rounded-lg">
                <p className="text-sm">{request.message}</p>
              </div>
            )}
          </div>

          {!showRejectForm ? (
            <>
              {/* Role Selection */}
              <div>
                <Label>Przypisz rolę</Label>
                <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as ClientMemberRole)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(['CLIENT_VIEWER', 'CLIENT_COMMENTER', 'CLIENT_APPROVER'] as ClientMemberRole[]).map(role => {
                      const info = getRoleDescription(role);
                      return (
                        <SelectItem key={role} value={role}>
                          <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            <div>
                              <div>{info.label}</div>
                              <div className="text-xs text-muted-foreground">{info.description}</div>
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  {getRoleDescription(selectedRole).description}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button onClick={handleApprove} className="flex-1">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Zatwierdź
                </Button>
                <Button 
                  onClick={() => setShowRejectForm(true)} 
                  variant="outline" 
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Odrzuć
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Rejection Form */}
              <div>
                <Label>Powód odrzucenia (opcjonalnie)</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Wyjaśnij dlaczego odrzucasz prośbę..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleReject} variant="destructive" className="flex-1">
                  Potwierdź odrzucenie
                </Button>
                <Button 
                  onClick={() => {
                    setShowRejectForm(false);
                    setRejectionReason('');
                  }} 
                  variant="outline"
                  className="flex-1"
                >
                  Anuluj
                </Button>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
