import { Order } from '../types/core';
import { User, AlertCircle, MessageCircle, Edit3, CheckCircle, Mail, Phone } from 'lucide-react';
import { Badge } from './ui/badge';

type ProductionManagerHeaderProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent' | 'production_manager';
  onChangeManager?: () => void;
  onContactManager?: () => void;
  onViewDetails?: () => void; // NEW: View PM details
};

export function ProductionManagerHeader({ order, viewMode, onChangeManager, onContactManager, onViewDetails }: ProductionManagerHeaderProps) {
  const hasManager = order.productionManagerId && order.productionManagerType;
  
  // Client view - warm, personal language
  if (viewMode === 'client') {
    if (!hasManager) {
      return (
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-yellow-900 mb-1">
                Przypisujemy opiekuna produkcji...
              </p>
              <p className="text-sm text-yellow-800">
                Za chwilę zostanie wyznaczona osoba, która będzie prowadziła Twój projekt od A do Z.
              </p>
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl p-3 mb-6">
        <div className="flex items-start gap-3">
          {/* Avatar - clickable */}
          <button 
            onClick={onViewDetails}
            className="flex-shrink-0 group"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all cursor-pointer">
              {order.productionManagerName?.charAt(0) || 'H'}
            </div>
          </button>
          
          {/* Info */}
          <div className="flex-1 min-w-0">
            {/* Header row with buttons */}
            <div className="flex items-center justify-between gap-3 mb-1">
              <div className="flex items-center gap-2">
                {order.productionManagerType === 'TALENT' && (
                  <Badge className="bg-green-600 text-white text-xs">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Certyfikowany
                  </Badge>
                )}
              </div>
              
              {/* Contact Buttons */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {order.productionManagerEmail && (
                  <a 
                    href={`mailto:${order.productionManagerEmail}`}
                    className="px-2.5 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all text-xs font-medium flex items-center gap-1"
                  >
                    <Mail className="w-3 h-3" />
                    MAIL
                  </a>
                )}
                {order.productionManagerPhone && (
                  <a 
                    href={`tel:${order.productionManagerPhone}`}
                    className="px-2.5 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all text-xs font-medium flex items-center gap-1"
                  >
                    <Phone className="w-3 h-3" />
                    PHONE
                  </a>
                )}
                <button 
                  onClick={onContactManager}
                  className="px-2.5 py-1 bg-white text-purple-700 border border-purple-300 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-all text-xs font-medium flex items-center gap-1"
                >
                  <MessageCircle className="w-3 h-3" />
                  Czat
                </button>
              </div>
            </div>
            
            <button 
              onClick={onViewDetails}
              className="font-bold text-purple-700 mb-1 hover:text-purple-900 transition-colors cursor-pointer text-left"
            >
              {order.productionManagerName}
            </button>
            
            <p className="text-xs text-gray-700 mb-1">
              {order.productionManagerType === 'TALENT' 
                ? 'Doświadczony producent, który poprowadzi Twój projekt od początku do końca.'
                : 'Koordynator produkcji z zespołu HITRO. Zadba o to, żeby wszystko przebiegło sprawnie.'
              }
            </p>
            
            <p className="text-xs text-gray-600">
              💬 <strong>Masz pytania?</strong> Napisz do swojego opiekuna w czacie projektu.
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  // Admin view - functional, with edit option
  if (viewMode === 'admin') {
    if (!hasManager) {
      return (
        <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-red-900 mb-1">
                ⚠️ Brak przypisanego kierownika produkcji
              </p>
              <p className="text-sm text-red-800 mb-3">
                Projekt nie ma opiekuna produkcji. Przypisz go, aby móc przejść do planowania zadań i ekipy.
              </p>
              <button 
                onClick={onChangeManager}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all text-sm font-medium"
              >
                Przypisz kierownika produkcji
              </button>
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Avatar - clickable */}
            <button 
              onClick={onViewDetails}
              className="flex-shrink-0 group"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all cursor-pointer">
                {order.productionManagerName?.charAt(0) || 'H'}
              </div>
            </button>
            
            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-xs font-medium text-gray-600">Kierownik produkcji projektu</p>
                {order.productionManagerType === 'TALENT' && (
                  <Badge className="bg-green-600 text-white text-xs">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Certyfikowany
                  </Badge>
                )}
                {order.productionManagerType === 'ADMIN' && (
                  <Badge variant="outline" className="text-xs">
                    Administrator
                  </Badge>
                )}
              </div>
              <button 
                onClick={onViewDetails}
                className="text-lg font-bold text-gray-900 hover:text-blue-700 transition-colors cursor-pointer text-left"
              >
                {order.productionManagerName}
              </button>
              <p className="text-xs text-gray-600">
                Osoba odpowiedzialna za dowiezienie projektu w czasie i budżecie
              </p>
            </div>
          </div>
        </div>
        
        {/* Score if available */}
        {order.productionManagerScore !== undefined && order.productionManagerScore > 0 && (
          <div className="mt-3 pt-3 border-t border-blue-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Performance Score (ten projekt):</span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                    style={{ width: `${order.productionManagerScore}%` }}
                  />
                </div>
                <span className="font-bold text-gray-900">{order.productionManagerScore}/100</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
  
  // Talent view - show if they are the production manager
  if (viewMode === 'talent' && order.productionManagerId) {
    // Check if current user is the production manager
    // TODO: Get current user ID from auth context
    const isCurrentUserPM = true; // Placeholder
    
    if (!isCurrentUserPM) {
      // Not the PM - show who is
      return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-600" />
            <p className="text-sm text-gray-700">
              Kierownik produkcji: <span className="font-bold">{order.productionManagerName}</span>
            </p>
          </div>
        </div>
      );
    }
    
    // Is the PM - show badge
    return (
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white shadow-md">
            <User className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-amber-600 text-white">
                Kierownik produkcji
              </Badge>
            </div>
            <p className="font-bold text-gray-900">
              Jesteś opiekunem produkcji tego projektu
            </p>
            <p className="text-sm text-gray-600">
              Odpowiadasz za terminowość, jakość i komunikację z klientem
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  // Production Manager view - show if they are the production manager
  if (viewMode === 'production_manager' && order.productionManagerId) {
    // Check if current user is the production manager
    // TODO: Get current user ID from auth context
    const isCurrentUserPM = true; // Placeholder
    
    if (!isCurrentUserPM) {
      // Not the PM - show who is
      return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-600" />
            <p className="text-sm text-gray-700">
              Kierownik produkcji: <span className="font-bold">{order.productionManagerName}</span>
            </p>
          </div>
        </div>
      );
    }
    
    // Is the PM - show badge
    return (
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white shadow-md">
            <User className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-amber-600 text-white">
                Kierownik produkcji
              </Badge>
            </div>
            <p className="font-bold text-gray-900">
              Jesteś opiekunem produkcji tego projektu
            </p>
            <p className="text-sm text-gray-600">
              Odpowiadasz za terminowość, jakość i komunikację z klientem
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  return null;
}