import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { Order, OrderTask } from '../../App';
import { AlertCircle, Calendar, CheckCircle2, Clock, MessageSquare, ArrowRight, ShieldAlert, Lock, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WorkQueueProps {
  orders: Order[];
  userId: string;
  onStartTask: (task: OrderTask, order: Order) => void;
  onPingClient: (order: Order, reason: string) => void;
}

type TaskStatus = 'startable' | 'blocked';

interface EnrichedTask {
  task: OrderTask;
  order: Order;
  queueStatus: TaskStatus;
  blockReason?: {
    code: 'PAYMENT' | 'BRIEF' | 'ASSETS' | 'APPROVAL' | 'SCHEDULE' | 'DEPENDENCY';
    label: { pl: string; en: string };
    actionLabel?: { pl: string; en: string };
    actionType?: 'ping' | 'wait' | 'upload';
  };
}

export function WorkQueue({ orders, userId, onStartTask, onPingClient }: WorkQueueProps) {
  const { language } = useI18n();
  const [refreshing, setRefreshing] = useState(false);

  // 1. Flatten tasks and determine status
  const allTasks: EnrichedTask[] = orders.flatMap(order => {
    // Only tasks owned by this user
    // Note: Adjust ownership logic based on your data model. 
    // Assuming tasks array exists on Order
    const userTasks = (order.tasks || []).filter(t => 
      t.ownerTalentId === userId || (t.ownerType === 'TALENT' && !t.ownerTalentId) // Or unassigned talent tasks? Better stick to assigned.
    );

    return userTasks.map(task => {
      // Filter out completed/cancelled
      if (task.status === 'DONE' || task.status === 'CANCELLED') return null;

      let queueStatus: TaskStatus = 'startable';
      let blockReason = undefined;

      // Logic for Blocking
      // 1. Payment not cleared
      if (order.paymentStatus !== 'PAID') {
        queueStatus = 'blocked';
        blockReason = {
          code: 'PAYMENT',
          label: { pl: 'Oczekiwanie na płatność', en: 'Payment pending' },
          actionLabel: { pl: 'Przypomnij klientowi', en: 'Ping client' },
          actionType: 'ping'
        };
      }
      // 2. Brief/Assets missing (simplified check)
      else if (task.name.toLowerCase().includes('edit') && !order.briefId) {
         queueStatus = 'blocked';
         blockReason = {
           code: 'BRIEF',
           label: { pl: 'Brak briefu', en: 'Brief missing' },
           actionLabel: { pl: 'Poproś o brief', en: 'Ask for brief' },
           actionType: 'ping'
         };
      }
      // 3. Dependency (simplified: if previous task in list is not done)
      // This is a naive check, real dependency graph would be better
      
      // 4. Schedule (future)
      else if (task.expectedStartDate && new Date(task.expectedStartDate) > new Date()) {
        queueStatus = 'blocked';
        blockReason = {
          code: 'SCHEDULE',
          label: { pl: 'Zaplanowane na później', en: 'Scheduled date' },
          actionLabel: { pl: 'Czekaj', en: 'Wait' },
          actionType: 'wait'
        };
      }

      return {
        task,
        order,
        queueStatus,
        blockReason
      } as EnrichedTask;
    }).filter((t): t is EnrichedTask => t !== null);
  });

  const startable = allTasks.filter(t => t.queueStatus === 'startable');
  const blocked = allTasks.filter(t => t.queueStatus === 'blocked');

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <div className="space-y-8">
      
      {/* CAN START NOW */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            {language === 'pl' ? `Możesz zacząć (${startable.length})` : `Can start now (${startable.length})`}
          </h2>
          <button 
            onClick={handleRefresh}
            className={`text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1 ${refreshing ? 'animate-spin' : ''}`}
          >
            <Clock className="w-3 h-3" />
            Refresh
          </button>
        </div>

        {startable.length === 0 ? (
          <div className="bg-gray-50 rounded-xl p-8 text-center border border-dashed border-gray-300">
            <CheckCircle2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">
              {language === 'pl' ? 'Wszystko zrobione — damy znać o nowych zadaniach.' : 'Nothing to start — we’ll notify you.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {startable.map((item) => (
              <motion.div 
                key={item.task.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500" />
                
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{item.order.packageName}</span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs font-medium text-gray-500">{item.order.clientName}</span>
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-green-700 transition-colors">
                      {item.task.name}
                    </h3>
                    
                    {/* All Clear Indicators */}
                    <div className="flex items-center gap-3 text-xs text-green-700 bg-green-50 w-fit px-2 py-1 rounded-md">
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Paid
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Brief
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Assets
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onStartTask(item.task, item.order)}
                    className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-bold shadow-md shadow-green-200 hover:bg-green-700 hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2 whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {language === 'pl' ? 'Start' : 'Start task'}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* BLOCKED */}
      {blocked.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4 mt-8 opacity-75">
            <Lock className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-bold text-gray-600">
              {language === 'pl' ? `Zablokowane (${blocked.length})` : `Blocked (${blocked.length})`}
            </h2>
          </div>

          <div className="space-y-3">
            {blocked.map((item) => (
              <div 
                key={item.task.id}
                className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between gap-4 opacity-80 hover:opacity-100 transition-opacity"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center shrink-0 text-gray-500">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-700 line-through decoration-gray-400">
                      {item.task.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded flex items-center gap-1 border border-red-100">
                        <ShieldAlert className="w-3 h-3" />
                        {language === 'pl' ? item.blockReason?.label.pl : item.blockReason?.label.en}
                      </span>
                      <span className="text-xs text-gray-500">
                         in {item.order.packageName}
                      </span>
                    </div>
                  </div>
                </div>

                {item.blockReason?.actionType === 'ping' && (
                  <button
                    onClick={() => onPingClient(item.order, (language === 'pl' ? item.blockReason?.label.pl : item.blockReason?.label.en) || '')}
                    className="text-xs font-bold text-amber-700 bg-amber-100 px-3 py-1.5 rounded-lg hover:bg-amber-200 transition-colors flex items-center gap-1 whitespace-nowrap"
                  >
                    <MessageSquare className="w-3 h-3" />
                    {language === 'pl' ? item.blockReason?.actionLabel?.pl : item.blockReason?.actionLabel?.en}
                  </button>
                )}
                
                {item.blockReason?.actionType === 'wait' && (
                  <span className="text-xs text-gray-400 font-medium italic px-2">
                    {language === 'pl' ? 'Czeka na termin' : 'Scheduled'}
                  </span>
                )}
              </div>
            ))}
          </div>
          
          <p className="text-xs text-gray-400 mt-2 text-center">
            {language === 'pl' ? 'Zero zgadywania — zawsze pokazujemy powód blokady.' : 'Zero guessing — we always show the blocking reason.'}
          </p>
        </section>
      )}
    </div>
  );
}