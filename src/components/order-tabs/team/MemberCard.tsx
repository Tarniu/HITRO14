/**
 * MEMBER CARD - Display single team member
 */

import React, { useState } from 'react';
import { 
  Mail, 
  Clock, 
  MoreVertical, 
  UserMinus, 
  RefreshCw, 
  Shield,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '../../ui/dropdown-menu';
import { 
  ProjectMember, 
  User, 
  ClientMemberRole,
} from '../../../types/core';
import {
  getRoleDescription,
  formatTimeAgo,
  isInviteExpired,
} from '../../../services/projectMembersService';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../ui/alert-dialog';
import { Switch } from '../../ui/switch';
import { Label } from '../../ui/label';

interface MemberCardProps {
  member: ProjectMember;
  currentUser: User;
  canManage: boolean;
  onChangeRole?: (newRole: ClientMemberRole, canAuthorizePayments?: boolean) => void;
  onRemove?: () => void;
  onResendInvite?: () => void;
}

export function MemberCard({
  member,
  currentUser,
  canManage,
  onChangeRole,
  onRemove,
  onResendInvite,
}: MemberCardProps) {
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [selectedRole, setSelectedRole] = useState<ClientMemberRole>(member.role);
  const [canAuthorizePayments, setCanAuthorizePayments] = useState(
    member.permissions.canAuthorizePayments
  );

  const roleInfo = getRoleDescription(member.role);
  const isCurrentUser = member.userId === currentUser.id;
  const isPending = member.status === 'INVITED';
  const isExpired = isPending && isInviteExpired(member);

  const handleRoleChange = () => {
    if (onChangeRole) {
      onChangeRole(selectedRole, canAuthorizePayments);
    }
    setShowRoleDialog(false);
  };

  return (
    <>
      <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
        <div className="flex items-center gap-4 flex-1">
          {/* Avatar */}
          <Avatar>
            <AvatarImage src={member.avatar} />
            <AvatarFallback>
              {member.name ? member.name.substring(0, 2).toUpperCase() : member.email.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="truncate">
                {member.name || member.email}
                {isCurrentUser && (
                  <span className="text-sm text-muted-foreground ml-2">(Ty)</span>
                )}
              </p>
              {isPending && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Zaproszony
                </Badge>
              )}
              {member.status === 'ACTIVE' && (
                <Badge variant="default" className="flex items-center gap-1 bg-green-600">
                  <CheckCircle2 className="w-3 h-3" />
                  Aktywny
                </Badge>
              )}
              {isExpired && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Wygasło
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3" />
                {member.email}
              </span>
              <span className="flex items-center gap-1">
                <Shield className="w-3 h-3" />
                {roleInfo.label}
              </span>
              {member.lastActiveAt && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatTimeAgo(member.lastActiveAt)}
                </span>
              )}
            </div>

            {/* Permissions */}
            {member.permissions.canAuthorizePayments && (
              <div className="mt-2">
                <Badge variant="secondary" className="text-xs">
                  Może autoryzować płatności
                </Badge>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        {canManage && !isCurrentUser && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {isPending && onResendInvite && (
                <>
                  <DropdownMenuItem onClick={onResendInvite}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Wyślij ponownie zaproszenie
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              
              {onChangeRole && (
                <>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Shield className="w-4 h-4 mr-2" />
                      Zmień rolę
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      {(['CLIENT_APPROVER', 'CLIENT_COMMENTER', 'CLIENT_VIEWER'] as ClientMemberRole[]).map(role => {
                        const info = getRoleDescription(role);
                        return (
                          <DropdownMenuItem
                            key={role}
                            onClick={() => {
                              setSelectedRole(role);
                              setShowRoleDialog(true);
                            }}
                            disabled={role === member.role}
                          >
                            {info.label}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuSeparator />
                </>
              )}
              
              {onRemove && (
                <DropdownMenuItem
                  onClick={() => setShowRemoveDialog(true)}
                  className="text-destructive focus:text-destructive"
                >
                  <UserMinus className="w-4 h-4 mr-2" />
                  Usuń dostęp
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Remove Confirmation Dialog */}
      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Usuń dostęp</AlertDialogTitle>
            <AlertDialogDescription>
              Czy na pewno chcesz usunąć dostęp dla <strong>{member.name || member.email}</strong>?
              Ta osoba straci dostęp do projektu.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction onClick={onRemove} className="bg-destructive text-destructive-foreground">
              Usuń dostęp
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Role Change Dialog */}
      <AlertDialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Zmień rolę</AlertDialogTitle>
            <AlertDialogDescription>
              Zmień rolę dla <strong>{member.name || member.email}</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Nowa rola: {getRoleDescription(selectedRole).label}</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {getRoleDescription(selectedRole).description}
              </p>
            </div>

            {selectedRole === 'CLIENT_APPROVER' && (
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <Label htmlFor="authorize-payments">Może autoryzować płatności</Label>
                  <p className="text-sm text-muted-foreground">
                    Pozwala zatwierdzać dodatkowe koszty i zmiany budżetu
                  </p>
                </div>
                <Switch
                  id="authorize-payments"
                  checked={canAuthorizePayments}
                  onCheckedChange={setCanAuthorizePayments}
                />
              </div>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction onClick={handleRoleChange}>
              Zmień rolę
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
