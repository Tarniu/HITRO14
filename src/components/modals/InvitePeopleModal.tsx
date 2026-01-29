/**
 * INVITE PEOPLE MODAL - Invite team members to project
 */

import React, { useState } from 'react';
import { X, UserPlus, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Switch } from '../ui/switch';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { ClientMemberRole } from '../../types/core';
import { getRoleDescription } from '../../services/projectMembersService';

interface InvitePeopleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (email: string, role: ClientMemberRole, canAuthorizePayments?: boolean) => void;
  existingEmails: string[];
}

interface InviteeData {
  id: string;
  email: string;
  role: ClientMemberRole;
  canAuthorizePayments: boolean;
  error?: string;
}

export function InvitePeopleModal({
  isOpen,
  onClose,
  onInvite,
  existingEmails,
}: InvitePeopleModalProps) {
  const [invitees, setInvitees] = useState<InviteeData[]>([
    { id: '1', email: '', role: 'CLIENT_VIEWER', canAuthorizePayments: false },
  ]);
  const [globalError, setGlobalError] = useState('');

  const validateEmail = (email: string): string | undefined => {
    if (!email.trim()) {
      return 'Email jest wymagany';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'Nieprawidłowy format email';
    }

    if (existingEmails.includes(email.toLowerCase().trim())) {
      return 'Ta osoba jest już członkiem projektu';
    }

    // Check duplicates in current invitees
    const duplicates = invitees.filter(inv => 
      inv.email.toLowerCase().trim() === email.toLowerCase().trim()
    );
    if (duplicates.length > 1) {
      return 'Ten email został już dodany';
    }

    return undefined;
  };

  const updateInvitee = (id: string, field: keyof InviteeData, value: any) => {
    setInvitees(prev => prev.map(inv => {
      if (inv.id === id) {
        const updated = { ...inv, [field]: value };
        // Validate email on change
        if (field === 'email') {
          updated.error = validateEmail(value);
        }
        return updated;
      }
      return inv;
    }));
  };

  const addInvitee = () => {
    if (invitees.length >= 5) {
      setGlobalError('Możesz zaprosić maksymalnie 5 osób naraz');
      return;
    }

    const newId = (Math.max(...invitees.map(i => parseInt(i.id))) + 1).toString();
    setInvitees([
      ...invitees,
      { id: newId, email: '', role: 'CLIENT_VIEWER', canAuthorizePayments: false },
    ]);
  };

  const removeInvitee = (id: string) => {
    if (invitees.length === 1) {
      // Keep at least one
      setInvitees([{ id: '1', email: '', role: 'CLIENT_VIEWER', canAuthorizePayments: false }]);
    } else {
      setInvitees(prev => prev.filter(inv => inv.id !== id));
    }
  };

  const handleSubmit = () => {
    setGlobalError('');

    // Validate all invitees
    const validatedInvitees = invitees.map(inv => ({
      ...inv,
      error: validateEmail(inv.email),
    }));

    setInvitees(validatedInvitees);

    const hasErrors = validatedInvitees.some(inv => inv.error);
    if (hasErrors) {
      setGlobalError('Popraw błędy przed wysłaniem zaproszeń');
      return;
    }

    const validInvitees = validatedInvitees.filter(inv => inv.email.trim());
    if (validInvitees.length === 0) {
      setGlobalError('Dodaj przynajmniej jedną osobę do zaproszenia');
      return;
    }

    // Send invitations
    validInvitees.forEach(inv => {
      onInvite(
        inv.email.toLowerCase().trim(),
        inv.role,
        inv.role === 'CLIENT_APPROVER' ? inv.canAuthorizePayments : undefined
      );
    });

    // Reset and close
    setInvitees([{ id: '1', email: '', role: 'CLIENT_VIEWER', canAuthorizePayments: false }]);
    setGlobalError('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Zaproś osoby do projektu
          </DialogTitle>
          <DialogDescription>
            Dodaj członków zespołu i przypisz im odpowiednie role
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Info */}
          <Alert>
            <Mail className="h-4 w-4" />
            <AlertDescription>
              Wysłemy zaproszenie e-mailem z linkiem do dołączenia do projektu. 
              Zaproszenie będzie ważne przez 7 dni.
            </AlertDescription>
          </Alert>

          {/* Global Error */}
          {globalError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{globalError}</AlertDescription>
            </Alert>
          )}

          {/* Invitees */}
          <div className="space-y-4">
            {invitees.map((invitee, index) => (
              <div key={invitee.id} className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Osoba #{index + 1}</Label>
                  {invitees.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeInvitee(invitee.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                {/* Email */}
                <div>
                  <Label htmlFor={`email-${invitee.id}`}>
                    Adres email <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id={`email-${invitee.id}`}
                    type="email"
                    placeholder="nazwa@firma.pl"
                    value={invitee.email}
                    onChange={(e) => updateInvitee(invitee.id, 'email', e.target.value)}
                    className={invitee.error ? 'border-destructive' : ''}
                  />
                  {invitee.error && (
                    <p className="text-sm text-destructive mt-1">{invitee.error}</p>
                  )}
                </div>

                {/* Role */}
                <div>
                  <Label htmlFor={`role-${invitee.id}`}>Rola</Label>
                  <Select
                    value={invitee.role}
                    onValueChange={(v) => updateInvitee(invitee.id, 'role', v as ClientMemberRole)}
                  >
                    <SelectTrigger id={`role-${invitee.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(['CLIENT_VIEWER', 'CLIENT_COMMENTER', 'CLIENT_APPROVER'] as ClientMemberRole[]).map(role => {
                        const info = getRoleDescription(role);
                        return (
                          <SelectItem key={role} value={role}>
                            {info.label}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground mt-1">
                    {getRoleDescription(invitee.role).description}
                  </p>
                </div>

                {/* Payment Authorization (only for approvers) */}
                {invitee.role === 'CLIENT_APPROVER' && (
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex-1">
                      <Label htmlFor={`payments-${invitee.id}`}>
                        Może autoryzować płatności
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Pozwala zatwierdzać dodatkowe koszty i zmiany budżetu
                      </p>
                    </div>
                    <Switch
                      id={`payments-${invitee.id}`}
                      checked={invitee.canAuthorizePayments}
                      onCheckedChange={(checked) => 
                        updateInvitee(invitee.id, 'canAuthorizePayments', checked)
                      }
                    />
                  </div>
                )}
              </div>
            ))}

            {/* Add Another */}
            {invitees.length < 5 && (
              <Button
                variant="outline"
                onClick={addInvitee}
                className="w-full"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Dodaj kolejną osobę
              </Button>
            )}
          </div>

          {/* Summary */}
          {invitees.filter(inv => inv.email.trim()).length > 0 && (
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4" />
                Podsumowanie zaproszeń
              </h4>
              <div className="space-y-1 text-sm">
                {invitees
                  .filter(inv => inv.email.trim())
                  .map(inv => (
                    <div key={inv.id} className="flex items-center justify-between">
                      <span>{inv.email}</span>
                      <Badge variant="outline">
                        {getRoleDescription(inv.role).label}
                      </Badge>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Anuluj
            </Button>
            <Button onClick={handleSubmit} className="flex-1">
              <Mail className="w-4 h-4 mr-2" />
              Wyślij zaproszenia
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
