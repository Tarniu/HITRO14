import { Order } from '../../types/core';
import { X, Star, CheckCircle, Mail, Phone, MessageCircle, Edit3, MapPin, Award, Trophy } from 'lucide-react';
import { Badge } from '../ui/badge';
import { mockTalents } from '../../data/mockTalents';

type ProductionManagerDetailsModalProps = {
  order: Order;
  onClose: () => void;
  onChangeManager?: () => void;
  onContactManager?: () => void;
  viewMode: 'client' | 'admin' | 'talent' | 'production_manager';
};

export function ProductionManagerDetailsModal({ 
  order, 
  onClose, 
  onChangeManager,
  onContactManager,
  viewMode 
}: ProductionManagerDetailsModalProps) {
  const hasManager = order.productionManagerId && order.productionManagerType;
  
  if (!hasManager) {
    return null;
  }

  // Find full talent profile if this is a talent PM
  const talentProfile = order.productionManagerType === 'TALENT' 
    ? mockTalents.find(t => t.userId === order.productionManagerId)
    : null;

  const canEdit = viewMode === 'admin' || viewMode === 'production_manager';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50">
          <h2 className="text-2xl font-bold text-gray-900">
            Kierownik produkcji
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/50 transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Avatar and basic info */}
          <div className="flex items-start gap-4 mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {order.productionManagerName?.charAt(0) || 'H'}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {order.productionManagerType === 'TALENT' && (
                  <Badge className="bg-green-600 text-white">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Certyfikowany
                  </Badge>
                )}
                {order.productionManagerType === 'ADMIN' && (
                  <Badge variant="outline">
                    Administrator
                  </Badge>
                )}
                {talentProfile?.isHitroCertified && (
                  <Badge className="bg-blue-600 text-white">
                    <Award className="w-4 h-4 mr-1" />
                    HITRO Verified
                  </Badge>
                )}
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {order.productionManagerName}
              </h3>
              
              <p className="text-gray-600 mb-2">
                {order.productionManagerRole || talentProfile?.role || 'Production Manager'}
              </p>
              
              {talentProfile?.location?.address && (
                <div className="flex items-center gap-1 text-sm text-gray-600 mb-3">
                  <MapPin className="w-4 h-4" />
                  {talentProfile.location.address}
                </div>
              )}
              
              <p className="text-sm text-gray-700">
                {order.productionManagerType === 'TALENT' 
                  ? talentProfile?.bio || 'Doświadczony producent, który poprowadzi projekt od początku do końca.'
                  : 'Koordynator produkcji z zespołu HITRO. Zadba o to, żeby wszystko przebiegło sprawnie.'
                }
              </p>
            </div>
          </div>

          {/* Stats grid */}
          {talentProfile && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {talentProfile.completedJobs || 0}
                </div>
                <div className="text-xs text-gray-600 mt-1">Ukończonych projektów</div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-1">
                  {talentProfile.rating?.toFixed(1) || 0}
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                </div>
                <div className="text-xs text-gray-600 mt-1">Średnia ocena</div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {talentProfile.currentActiveManagedProjects || 0}/{talentProfile.maxActiveManagedProjects || 3}
                </div>
                <div className="text-xs text-gray-600 mt-1">Aktywne projekty</div>
              </div>
            </div>
          )}

          {/* Skills/Specializations */}
          {talentProfile?.skills && talentProfile.skills.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Umiejętności
              </h4>
              <div className="flex flex-wrap gap-2">
                {talentProfile.skills.map((skill: string, index: number) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Contact info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Kontakt</h4>
            <div className="space-y-2">
              {order.productionManagerEmail && (
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <a 
                    href={`mailto:${order.productionManagerEmail}`}
                    className="text-blue-600 hover:underline"
                  >
                    {order.productionManagerEmail}
                  </a>
                </div>
              )}
              {order.productionManagerPhone && (
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <a 
                    href={`tel:${order.productionManagerPhone}`}
                    className="text-blue-600 hover:underline"
                  >
                    {order.productionManagerPhone}
                  </a>
                </div>
              )}
            </div>
            
            <button 
              onClick={() => {
                console.log('🔔 PM Modal: Napisz wiadomość clicked', { 
                  hasCallback: !!onContactManager, 
                  orderId: order.id 
                });
                if (onContactManager) {
                  console.log('🔔 PM Modal: Calling onContactManager');
                  onContactManager();
                  onClose();
                } else {
                  console.error('❌ PM Modal: onContactManager is not defined!');
                }
              }}
              className="w-full mt-3 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all font-medium flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Napisz wiadomość
            </button>
          </div>

          {/* Performance score */}
          {order.productionManagerScore !== undefined && order.productionManagerScore > 0 && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Performance Score</h4>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Średnia ocena w projekcie:</span>
                <span className="font-bold text-gray-900">{order.productionManagerScore}/100</span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                  style={{ width: `${order.productionManagerScore}%` }}
                />
              </div>
            </div>
          )}

          {/* Additional info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>💬 Masz pytania?</strong> Twój opiekun produkcji jest dostępny przez czat projektu 
              i pomoże Ci w każdej kwestii związanej z realizacją.
            </p>
          </div>
        </div>
        
        {/* Footer */}
        {canEdit && onChangeManager && (
          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
            <div className="flex items-center justify-between">
              <button
                onClick={onClose}
                className="px-6 py-2 text-gray-700 hover:text-gray-900 transition-colors"
              >
                Zamknij
              </button>
              
              <button
                onClick={() => {
                  onChangeManager();
                  onClose();
                }}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-bold flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" />
                Zmień kierownika produkcji
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
