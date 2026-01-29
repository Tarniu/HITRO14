import { useState, useEffect } from 'react';
import { Order, TalentProfile } from '../../types/core';
import { X, User, Star, MapPin, Briefcase, CheckCircle, Loader2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import { getAvailableProductionManagers, updateProductionManager } from '../../services/productionManagerService';
import { mockTalents } from '../../data/mockTalents';

type ProductionManagerCandidate = {
  id: string;
  name: string;
  avatar: string;
  type: 'TALENT' | 'ADMIN';
  isCertified: boolean;
  currentProjects: number;
  maxProjects: number;
  reliabilityScore: number;
  isAvailable: boolean;
  rating?: number;
  completedProjects?: number;
  activeProjects?: number;
  location?: string;
  averageScore?: number;
  email?: string;
  phone?: string;
  role?: string;
};

type AssignProductionManagerModalProps = {
  order: Order;
  onClose: () => void;
  onAssigned: (updatedOrder: Order) => void;
};

export function AssignProductionManagerModal({ order, onClose, onAssigned }: AssignProductionManagerModalProps) {
  const [candidates, setCandidates] = useState<ProductionManagerCandidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<ProductionManagerCandidate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  
  // Load candidates
  useEffect(() => {
    loadCandidates();
  }, []);
  
  const loadCandidates = async () => {
    setIsLoading(true);
    try {
      const data = getAvailableProductionManagers(mockTalents);
      setCandidates(data);
      
      // Pre-select current manager if exists
      if (order.productionManagerId) {
        const current = data.find(c => c.id === order.productionManagerId);
        if (current) {
          setSelectedCandidate(current);
        }
      }
    } catch (error) {
      console.error('Error loading candidates:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleAssign = async () => {
    if (!selectedCandidate) return;
    
    setIsAssigning(true);
    try {
      const result = await updateProductionManager(
        order,
        selectedCandidate.id,
        selectedCandidate.type,
        mockTalents
      );
      
      if (result.success && result.order) {
        onAssigned(result.order);
        onClose();
      } else {
        alert(result.error || 'Błąd podczas przypisywania');
      }
    } catch (error) {
      console.error('Error assigning manager:', error);
      alert('Wystąpił błąd podczas przypisywania');
    } finally {
      setIsAssigning(false);
    }
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {order.productionManagerId ? 'Zmień opiekuna produkcji' : 'Przypisz opiekuna produkcji'}
              </h2>
              <p className="text-sm text-gray-600">Projekt: {order.packageName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/50 transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : (
            <>
              {/* Info box */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-900">
                  <strong>Opiekun produkcji</strong> to osoba odpowiedzialna za prowadzenie całego projektu:
                  dopilnowanie terminów, przypisanie ekipy, komunikację z klientem i jakość wykonania.
                </p>
              </div>
              
              {/* Candidates list */}
              <div className="space-y-3">
                {candidates.map(candidate => {
                  const isSelected = selectedCandidate?.id === candidate.id;
                  const isCurrent = order.productionManagerId === candidate.id;
                  
                  return (
                    <button
                      key={candidate.id}
                      onClick={() => setSelectedCandidate(candidate)}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 shadow-md'
                          : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Radio button */}
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-1 ${
                            isSelected ? 'border-blue-600' : 'border-gray-300'
                          }`}
                        >
                          {isSelected && (
                            <div className="w-3.5 h-3.5 rounded-full bg-blue-600"></div>
                          )}
                        </div>
                        
                        {/* Avatar */}
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                          {candidate.name.charAt(0)}
                        </div>
                        
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="text-lg font-bold text-gray-900">
                              {candidate.name}
                            </h3>
                            
                            {isCurrent && (
                              <Badge className="bg-green-600 text-white text-xs">
                                Aktualny
                              </Badge>
                            )}
                            
                            {candidate.isCertified && (
                              <Badge className="bg-blue-600 text-white text-xs">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Certyfikowany
                              </Badge>
                            )}
                            
                            {candidate.type === 'ADMIN' && (
                              <Badge variant="outline" className="text-xs">
                                Administrator
                              </Badge>
                            )}
                            
                            {!candidate.isAvailable && (
                              <Badge className="bg-orange-500 text-white text-xs">
                                Zajęty
                              </Badge>
                            )}
                          </div>
                          
                          {candidate.role && (
                            <p className="text-sm text-gray-600 mb-2">{candidate.role}</p>
                          )}
                          
                          {/* Stats */}
                          <div className="flex flex-wrap gap-4 text-xs text-gray-600">
                            {typeof candidate.rating === 'number' && (
                              <div className="flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                                <span className="font-medium">{candidate.rating.toFixed(1)}</span>
                              </div>
                            )}
                            
                            {typeof candidate.completedProjects === 'number' && (
                              <div className="flex items-center gap-1">
                                <Briefcase className="w-3.5 h-3.5" />
                                <span>{candidate.completedProjects} projektów</span>
                              </div>
                            )}
                            
                            {typeof candidate.activeProjects === 'number' && (
                              <div className="flex items-center gap-1">
                                <User className="w-3.5 h-3.5" />
                                <span>{candidate.activeProjects} aktywnych</span>
                              </div>
                            )}
                            
                            {candidate.location && (
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                <span>{candidate.location}</span>
                              </div>
                            )}
                          </div>
                          
                          {/* Average score */}
                          {typeof candidate.averageScore === 'number' && (
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="text-gray-600">Średnia ocena jako PM:</span>
                                <span className="font-bold text-gray-900">{candidate.averageScore}/100</span>
                              </div>
                              <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                                  style={{ width: `${candidate.averageScore}%` }}
                                />
                              </div>
                            </div>
                          )}
                          
                          {/* Contact */}
                          {(candidate.email || candidate.phone) && (
                            <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-600">
                              {candidate.email && (
                                <div>📧 {candidate.email}</div>
                              )}
                              {candidate.phone && (
                                <div>📱 {candidate.phone}</div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              
              {candidates.length === 0 && (
                <div className="text-center py-12">
                  <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">Brak dostępnych kierowników produkcji</p>
                </div>
              )}
            </>
          )}
        </div>
        
        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              Anuluj
            </button>
            
            <button
              onClick={handleAssign}
              disabled={!selectedCandidate || isAssigning}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold shadow-lg flex items-center gap-2"
            >
              {isAssigning ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Przypisywanie...
                </>
              ) : (
                <>
                  {order.productionManagerId ? 'Zmień opiekuna' : 'Przypisz opiekuna'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}