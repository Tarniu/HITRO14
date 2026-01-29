import { AlertCircle, Lock } from 'lucide-react';

type ProductionManagerRequiredOverlayProps = {
  onAssignManager: () => void;
  tabName?: string;
};

export function ProductionManagerRequiredOverlay({ 
  onAssignManager,
  tabName = 'ta funkcja'
}: ProductionManagerRequiredOverlayProps) {
  return (
    <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-40 flex items-center justify-center">
      <div className="max-w-md mx-auto text-center p-8">
        {/* Icon */}
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-red-600" />
        </div>
        
        {/* Title */}
        <h3 className="text-2xl font-bold text-gray-900 mb-3">
          Brak przypisanego opiekuna produkcji
        </h3>
        
        {/* Description */}
        <p className="text-gray-700 mb-6">
          Ten projekt nie ma przypisanego kierownika produkcji. 
          Najpierw wybierz osobę odpowiedzialną za prowadzenie projektu, 
          aby móc korzystać z {tabName}.
        </p>
        
        {/* Info box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-bold mb-1">Dlaczego to jest ważne?</p>
              <p>
                Każdy projekt MUSI mieć opiekuna produkcji – osobę odpowiedzialną za:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-blue-800">
                <li>Dotrzymanie terminów</li>
                <li>Przypisanie właściwej ekipy</li>
                <li>Komunikację z klientem</li>
                <li>Jakość wykonania</li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* CTA */}
        <button
          onClick={onAssignManager}
          className="w-full px-8 py-4 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-xl hover:from-red-700 hover:to-orange-700 transition-all font-bold shadow-lg text-lg"
        >
          Przypisz opiekuna produkcji
        </button>
        
        {/* Helper text */}
        <p className="text-xs text-gray-500 mt-4">
          System automatycznie wybierze najlepszego dostępnego certyfikowanego producenta, 
          lub możesz wybrać ręcznie.
        </p>
      </div>
    </div>
  );
}
