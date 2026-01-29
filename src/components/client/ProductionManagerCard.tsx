/**
 * PRODUCTION MANAGER CARD - Multi-state component for client view
 * 
 * Displays different UI states based on production manager assignment status:
 * - PENDING: Showing "assigning..." message
 * - ASSIGNED: Showing manager info with contact button
 * - FAILED: Showing error message (gentle version for client)
 */

import { Order } from '../../types/core';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { AlertCircle, CheckCircle, Clock, MessageCircle, User } from 'lucide-react';
import { motion } from 'motion/react';

type ProductionManagerCardProps = {
  order: Order;
  onContactManager?: () => void; // Opens chat with manager
};

export function ProductionManagerCard({
  order,
  onContactManager,
}: ProductionManagerCardProps) {
  const status = order.productionManagerAssignmentStatus || 'PENDING';

  // STATE: PENDING - Assigning production manager
  if (status === 'PENDING') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-l-4 border-l-yellow-500 bg-yellow-50">
          <div className="p-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-yellow-600 animate-pulse" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-2">
                  Przypisujemy opiekuna produkcji…
                </h3>
                <p className="text-sm text-gray-700">
                  Za chwilę zostanie wyznaczona osoba, która będzie prowadziła Twój projekt od A do Z.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  // STATE: FAILED - Assignment failed (gentle message for client)
  if (status === 'FAILED') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-l-4 border-l-orange-500 bg-orange-50">
          <div className="p-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg text-gray-900 mb-2">
                  Trwa przypisywanie opiekuna produkcji
                </h3>
                <p className="text-sm text-gray-700 mb-3">
                  Jeden z producentów HITRO wkrótce przejmie Twój projekt. Nie musisz nic robić – poinformujemy Cię w czacie.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  // STATE: ASSIGNED - Manager assigned, show their info
  const managerName = order.productionManagerName || 'Opiekun produkcji';
  const managerAvatar = order.productionManagerAvatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=ProductionManager';
  const managerRole = order.productionManagerRole || 'Opiekun produkcji';
  const managerType = order.productionManagerType || 'TALENT';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="p-6">
          {/* Manager Info Card */}
          <div className="bg-white rounded-lg border border-indigo-200 p-4 mb-4">
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {managerAvatar ? (
                  <img
                    src={managerAvatar}
                    alt={managerName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 text-indigo-600" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h4 className="text-gray-900 font-medium mb-1">
                  {managerName}
                </h4>
                <p className="text-sm text-gray-600 mb-1">
                  {managerRole}
                  {managerType === 'ADMIN' && (
                    <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                      Admin
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <Button
            className="w-full bg-indigo-600 hover:bg-indigo-700"
            onClick={onContactManager}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Napisz do opiekuna w czacie projektu
          </Button>

          {/* Helpful info */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-900">
              💡 Twój opiekun produkcji dba o terminy, ekipę i jakość – możesz skupić się na swoim biznesie. 
              Masz pytania? Napisz do swojego opiekuna produkcji w czacie projektu.
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}