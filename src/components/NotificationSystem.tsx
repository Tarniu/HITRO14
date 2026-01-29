import { useEffect, useState } from 'react';
import { Bell, AlertCircle, CheckCircle, Clock, X } from 'lucide-react';
import { Order } from '../App';

export type Notification = {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  timestamp: string;
  orderId?: string;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
};

type Props = {
  orders: Order[];
  userType: 'client' | 'admin' | 'talent';
  userId: string;
  onNotificationClick?: (orderId: string) => void; // NEW: Navigate to order
};

export function NotificationSystem({ orders, userType, userId, onNotificationClick }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    // Generate notifications based on orders
    const newNotifications: Notification[] = [];

    orders.forEach(order => {
      // 1. Client notifications
      if (userType === 'client' && order.clientId === userId) {
        // Order needs admin review
        if (order.status === 'needs_admin_review') {
          newNotifications.push({
            id: `notif_${order.id}_admin_review`,
            type: 'warning',
            title: 'Zamówienie wymaga weryfikacji',
            message: `Zamówienie #${order.id} (${order.packageName}) wymaga ręcznego przypisania ekipy. Skontaktujemy się w ciągu 24h.`,
            timestamp: order.createdAt,
            orderId: order.id,
            read: false
          });
        }

        // Client tasks approaching deadline
        if (order.tasks) {
          const clientTasks = order.tasks.filter(t => t.taskOwnerType === 'CLIENT' && t.status === 'PLANNED');
          const now = new Date();
          
          clientTasks.forEach(task => {
            const deadline = new Date(task.scheduledEnd);
            const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
            
            if (hoursUntilDeadline > 0 && hoursUntilDeadline < 48) {
              newNotifications.push({
                id: `notif_${task.id}_deadline`,
                type: 'warning',
                title: 'Akcja wymagana wkrótce',
                message: `Task "${task.name}" wymaga Twojej akcji w ciągu ${Math.round(hoursUntilDeadline)}h`,
                timestamp: new Date().toISOString(),
                orderId: order.id,
                read: false
              });
            }
          });
        }

        // Order completed
        if (order.status === 'completed') {
          newNotifications.push({
            id: `notif_${order.id}_completed`,
            type: 'success',
            title: 'Projekt ukończony!',
            message: `Zamówienie #${order.id} (${order.packageName}) zostało ukończone i dostarczone.`,
            timestamp: order.createdAt,
            orderId: order.id,
            read: false
          });
        }
      }

      // 2. Admin notifications
      if (userType === 'admin') {
        // Orders needing review
        if (order.status === 'needs_admin_review') {
          newNotifications.push({
            id: `notif_${order.id}_admin_action`,
            type: 'error',
            title: 'Wymagana akcja admina',
            message: `Zamówienie #${order.id} wymaga ręcznego przypisania talentów`,
            timestamp: order.createdAt,
            orderId: order.id,
            read: false
          });
        }

        // Tasks blocked
        if (order.tasks) {
          const blockedTasks = order.tasks.filter(t => t.status === 'BLOCKED');
          if (blockedTasks.length > 0) {
            newNotifications.push({
              id: `notif_${order.id}_blocked`,
              type: 'error',
              title: 'Zablokowane taski',
              message: `${blockedTasks.length} tasków w zamówieniu #${order.id} jest zablokowanych`,
              timestamp: new Date().toISOString(),
              orderId: order.id,
              read: false
            });
          }
        }

        // Budget warnings
        if (order.marginPercent !== undefined && order.marginPercent < 10) {
          newNotifications.push({
            id: `notif_${order.id}_margin`,
            type: 'warning',
            title: 'Niska marża',
            message: `Zamówienie #${order.id} ma marżę tylko ${order.marginPercent.toFixed(1)}%`,
            timestamp: order.createdAt,
            orderId: order.id,
            read: false
          });
        }
      }

      // 3. Talent notifications
      if (userType === 'talent' && order.tasks) {
        const talentTasks = order.tasks.filter(t => 
          t.assignments.some(a => a.talentId === userId)
        );

        // NEW: Production Manager assignment notification
        if (order.productionManagerId === userId && 
            order.productionManagerAssignmentStatus === 'ASSIGNED') {
          newNotifications.push({
            id: `notif_${order.id}_pm_assigned`,
            type: 'success',
            title: '🎬 Zostałeś przypisany jako opiekun produkcji',
            message: `Jesteś teraz opiekunem produkcji dla projektu "${order.packageName}" (klient: ${order.clientName}). Odpowiadasz za terminowość, jakość i komunikację z klientem.`,
            timestamp: order.createdAt,
            orderId: order.id,
            read: false
          });
        }

        talentTasks.forEach(task => {
          // Tasks starting soon
          const startDate = new Date(task.scheduledStart);
          const now = new Date();
          const hoursUntilStart = (startDate.getTime() - now.getTime()) / (1000 * 60 * 60);

          if (hoursUntilStart > 0 && hoursUntilStart < 24 && task.status === 'PLANNED') {
            newNotifications.push({
              id: `notif_${task.id}_starting_soon`,
              type: 'info',
              title: 'Task rozpoczyna się wkrótce',
              message: `"${task.name}" rozpoczyna się za ${Math.round(hoursUntilStart)}h`,
              timestamp: new Date().toISOString(),
              orderId: order.id,
              read: false
            });
          }

          // Delayed tasks
          if (task.status === 'DELAYED') {
            newNotifications.push({
              id: `notif_${task.id}_delayed`,
              type: 'warning',
              title: 'Task opóźniony',
              message: `"${task.name}" jest opóźniony`,
              timestamp: new Date().toISOString(),
              orderId: order.id,
              read: false
            });
          }
        });
      }
    });

    setNotifications(newNotifications);
  }, [orders, userType, userId]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="relative">
      {/* Bell Icon Button */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Bell className="w-6 h-6 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {showPanel && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 max-h-[600px] flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg text-gray-900">Powiadomienia</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  Oznacz wszystkie jako przeczytane
                </button>
              )}
              <button
                onClick={() => setShowPanel(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="overflow-y-auto flex-1">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>Brak powiadomień</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map(notif => (
                  <div
                    key={notif.id}
                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                      !notif.read ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => {
                      markAsRead(notif.id);
                      if (onNotificationClick && notif.orderId) {
                        onNotificationClick(notif.orderId);
                      }
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {getIcon(notif.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="text-sm text-gray-900">{notif.title}</p>
                          {!notif.read && (
                            <span className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0"></span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{notif.message}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(notif.timestamp).toLocaleString('pl-PL')}
                        </p>
                        {notif.action && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              notif.action!.onClick();
                            }}
                            className="mt-2 text-sm text-blue-600 hover:text-blue-700"
                          >
                            {notif.action.label}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}