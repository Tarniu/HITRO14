/**
 * INVITE ACCEPT VIEW - Page for accepting project invitation
 */

import React, { useState } from 'react';
import { 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  Clock,
  Users,
  Shield,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Order, ProjectMember, User } from '../types/core';
import { getRoleDescription, isInviteExpired } from '../services/projectMembersService';

interface InviteAcceptViewProps {
  invitation: ProjectMember;
  order: Order;
  currentUser?: User; // If logged in
  onAccept: (user: User) => void;
  onRegisterAndAccept: (email: string, name: string, password: string) => void;
}

export function InviteAcceptView({
  invitation,
  order,
  currentUser,
  onAccept,
  onRegisterAndAccept,
}: InviteAcceptViewProps) {
  const [isRegistering, setIsRegistering] = useState(!currentUser);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const roleInfo = getRoleDescription(invitation.role);
  const isExpired = isInviteExpired(invitation);

  const handleAccept = () => {
    if (!currentUser) {
      setError('Musisz być zalogowany');
      return;
    }

    if (currentUser.email.toLowerCase() !== invitation.email.toLowerCase()) {
      setError('To zaproszenie jest dla innego adresu email');
      return;
    }

    onAccept(currentUser);
  };

  const handleRegisterAndAccept = () => {
    setError('');

    if (!name.trim()) {
      setError('Podaj swoje imię i nazwisko');
      return;
    }

    if (password.length < 8) {
      setError('Hasło musi mieć min. 8 znaków');
      return;
    }

    if (password !== confirmPassword) {
      setError('Hasła nie są identyczne');
      return;
    }

    onRegisterAndAccept(invitation.email, name, password);
  };

  if (isExpired) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/50">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              Zaproszenie wygasło
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                To zaproszenie wygasło. Poproś {invitation.invitedByName} o wysłanie nowego zaproszenia.
              </AlertDescription>
            </Alert>

            <div className="pt-4 space-y-2 text-sm text-muted-foreground">
              <p>Projekt: <strong>{order.packageName}</strong></p>
              <p>Zaproszenie od: <strong>{invitation.invitedByName}</strong></p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/50">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Zaproszenie do projektu
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Project Info */}
          <div className="p-4 border rounded-lg bg-muted/50">
            <h3 className="mb-3">Zostałeś zaproszony do projektu</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Projekt:</span>
                <strong>{order.packageName}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Numer zamówienia:</span>
                <strong>{order.orderNumber}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Zaproszony przez:</span>
                <strong>{invitation.invitedByName}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Twoja rola:</span>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  {roleInfo.label}
                </Badge>
              </div>
            </div>
          </div>

          {/* Role Info */}
          <div className="p-4 border rounded-lg">
            <h4 className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4" />
              {roleInfo.label}
            </h4>
            <p className="text-sm text-muted-foreground mb-3">
              {roleInfo.description}
            </p>
            <div className="space-y-1">
              <p className="text-sm">Co możesz robić:</p>
              <ul className="text-sm space-y-1">
                {roleInfo.capabilities.map((cap, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-green-600 mt-0.5">✓</span>
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Accept or Register */}
          {currentUser ? (
            // Logged in - just accept
            <div className="space-y-4">
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Zalogowany jako: <strong>{currentUser.email}</strong>
                </AlertDescription>
              </Alert>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button onClick={handleAccept} className="w-full" size="lg">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Dołącz do projektu
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          ) : (
            // Not logged in - register first
            <div className="space-y-4">
              <Alert>
                <Users className="h-4 w-4" />
                <AlertDescription>
                  Zaproszenie dla: <strong>{invitation.email}</strong>
                </AlertDescription>
              </Alert>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Imię i nazwisko</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jan Kowalski"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Adres email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={invitation.email}
                    disabled
                  />
                </div>

                <div>
                  <Label htmlFor="password">Hasło</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 znaków"
                  />
                </div>

                <div>
                  <Label htmlFor="confirm-password">Potwierdź hasło</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Wpisz hasło ponownie"
                  />
                </div>

                <Button onClick={handleRegisterAndAccept} className="w-full" size="lg">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Utwórz konto i dołącz
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  Tworząc konto akceptujesz regulamin i politykę prywatności HITRO
                </p>
              </div>
            </div>
          )}

          {/* Expiration Warning */}
          {invitation.inviteExpiresAt && (
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription>
                To zaproszenie wygasa: {new Date(invitation.inviteExpiresAt).toLocaleDateString('pl-PL')}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
