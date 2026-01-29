import { useState } from 'react';
import { X, Calendar, Truck, Package, AlertCircle } from 'lucide-react';
import { TalentProfile } from '../../App';
import { 
  GearRentalFormData, 
  TransportMethod, 
  calculateGearRentalCost 
} from '../../types/gearRental';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import { toast } from 'sonner';

type Props = {
  talent: TalentProfile;
  preselectedGearIds?: string[]; // Opcjonalnie - jeśli kliknięto "Wynajmij" przy konkretnym sprzęcie
  onClose: () => void;
  onSubmit: (data: GearRentalFormData) => void;
};

export function CreateGearRentalModal({ talent, preselectedGearIds = [], onClose, onSubmit }: Props) {
  const [formData, setFormData] = useState<GearRentalFormData>({
    talentId: talent.id,
    gearItems: [],
    proposedDates: {
      from: '',
      to: '',
    },
    transportMethod: 'PICKUP',
  });

  // Mock gear data (w przyszłości z talent profile)
  const availableGear = [
    { id: '1', name: 'RED Komodo 6K', category: 'Camera', dailyRate: 1500, maxQuantity: 1, availableForRental: true },
    { id: '2', name: 'Sigma Art Cine Set', category: 'Lens', dailyRate: 800, maxQuantity: 1, availableForRental: true },
    { id: '3', name: 'DJI Ronin RS3 Pro', category: 'Accessories', dailyRate: 400, maxQuantity: 1, availableForRental: true },
  ].filter(g => g.availableForRental);

  const [selectedGear, setSelectedGear] = useState<Map<string, number>>(
    new Map(preselectedGearIds.map(id => [id, 1]))
  );

  const toggleGear = (gearId: string) => {
    const newSelection = new Map(selectedGear);
    if (newSelection.has(gearId)) {
      newSelection.delete(gearId);
    } else {
      newSelection.set(gearId, 1);
    }
    setSelectedGear(newSelection);
  };

  const updateQuantity = (gearId: string, quantity: number) => {
    const newSelection = new Map(selectedGear);
    if (quantity > 0) {
      newSelection.set(gearId, quantity);
    } else {
      newSelection.delete(gearId);
    }
    setSelectedGear(newSelection);
  };

  const calculateDays = () => {
    if (!formData.proposedDates.from || !formData.proposedDates.to) return 0;
    const from = new Date(formData.proposedDates.from);
    const to = new Date(formData.proposedDates.to);
    const diffTime = Math.abs(to.getTime() - from.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1; // Include both start and end day
  };

  const calculateTotal = () => {
    const days = calculateDays();
    if (days === 0) return 0;

    let total = 0;
    selectedGear.forEach((quantity, gearId) => {
      const gear = availableGear.find(g => g.id === gearId);
      if (gear) {
        total += gear.dailyRate * quantity * days;
      }
    });
    return total;
  };

  const handleSubmit = () => {
    // Validation
    if (selectedGear.size === 0) {
      toast.error('Wybierz przynajmniej jeden element sprzętu');
      return;
    }

    if (!formData.proposedDates.from || !formData.proposedDates.to) {
      toast.error('Podaj daty wynajmu');
      return;
    }

    if (formData.transportMethod === 'COURIER' && !formData.deliveryAddress) {
      toast.error('Podaj adres dostawy dla kuriera');
      return;
    }

    const gearItems = Array.from(selectedGear.entries()).map(([gearId, quantity]) => {
      const gear = availableGear.find(g => g.id === gearId)!;
      return {
        gearId,
        quantity,
      };
    });

    onSubmit({
      ...formData,
      gearItems,
    });

    toast.success('Gear Rental Request utworzony', {
      description: 'Request zostanie wysłany do talentu do akceptacji'
    });

    onClose();
  };

  const days = calculateDays();
  const total = calculateTotal();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-2xl text-gray-900">Wynajem Sprzętu</h2>
            <p className="text-gray-500 mt-1">
              Wynajmij sprzęt od: <span className="text-gray-900">{talent.name}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Info Banner */}
          <Card className="p-4 bg-blue-50 border-blue-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-900 font-medium">Gear Rental Request</div>
                <div className="text-sm text-blue-700 mt-1">
                  Tworzysz zapytanie o wynajem sprzętu. Request zostanie wysłany do talentu do akceptacji.
                  Możesz przypisać go do konkretnego projektu lub wynająć niezależnie.
                </div>
              </div>
            </div>
          </Card>

          {/* Select Gear */}
          <div>
            <h3 className="text-gray-900 mb-3 flex items-center gap-2">
              <Package className="w-5 h-5 text-red-600" />
              Wybierz sprzęt
            </h3>
            <div className="space-y-2">
              {availableGear.map(gear => (
                <Card 
                  key={gear.id}
                  className={`p-4 cursor-pointer transition-all ${
                    selectedGear.has(gear.id)
                      ? 'border-red-500 bg-red-50'
                      : 'hover:border-gray-300'
                  }`}
                  onClick={() => toggleGear(gear.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedGear.has(gear.id)}
                        onChange={() => toggleGear(gear.id)}
                        className="w-5 h-5 text-red-600 rounded border-gray-300"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div>
                        <div className="text-gray-900 font-medium">{gear.name}</div>
                        <div className="text-sm text-gray-500">{gear.category}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {selectedGear.has(gear.id) && (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <span className="text-sm text-gray-600">Ilość:</span>
                          <Input
                            type="number"
                            min={1}
                            max={gear.maxQuantity}
                            value={selectedGear.get(gear.id) || 1}
                            onChange={(e) => updateQuantity(gear.id, parseInt(e.target.value) || 1)}
                            className="w-20 text-center"
                          />
                        </div>
                      )}
                      <div className="text-right">
                        <div className="text-gray-900 font-medium">{gear.dailyRate} PLN</div>
                        <div className="text-xs text-gray-500">/ dzień</div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div>
            <h3 className="text-gray-900 mb-3 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-red-600" />
              Daty wynajmu
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">Od</label>
                <Input
                  type="date"
                  value={formData.proposedDates.from}
                  onChange={(e) => setFormData({
                    ...formData,
                    proposedDates: { ...formData.proposedDates, from: e.target.value }
                  })}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Do</label>
                <Input
                  type="date"
                  value={formData.proposedDates.to}
                  onChange={(e) => setFormData({
                    ...formData,
                    proposedDates: { ...formData.proposedDates, to: e.target.value }
                  })}
                />
              </div>
            </div>
            {days > 0 && (
              <div className="mt-2 text-sm text-gray-600">
                Liczba dni: <span className="text-gray-900 font-medium">{days}</span>
              </div>
            )}
          </div>

          {/* Transport */}
          <div>
            <h3 className="text-gray-900 mb-3 flex items-center gap-2">
              <Truck className="w-5 h-5 text-red-600" />
              Sposób transportu
            </h3>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="transport"
                  value="PICKUP"
                  checked={formData.transportMethod === 'PICKUP'}
                  onChange={(e) => setFormData({ ...formData, transportMethod: e.target.value as TransportMethod })}
                  className="text-red-600"
                />
                <div>
                  <div className="text-gray-900">Odbiór własny</div>
                  <div className="text-sm text-gray-500">Odbiorę sprzęt osobiście</div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="transport"
                  value="DELIVERY_BY_TALENT"
                  checked={formData.transportMethod === 'DELIVERY_BY_TALENT'}
                  onChange={(e) => setFormData({ ...formData, transportMethod: e.target.value as TransportMethod })}
                  className="text-red-600"
                />
                <div>
                  <div className="text-gray-900">Dowóz przez talent</div>
                  <div className="text-sm text-gray-500">Talent dostarcza sprzęt</div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="transport"
                  value="COURIER"
                  checked={formData.transportMethod === 'COURIER'}
                  onChange={(e) => setFormData({ ...formData, transportMethod: e.target.value as TransportMethod })}
                  className="text-red-600"
                />
                <div>
                  <div className="text-gray-900">Kurier</div>
                  <div className="text-sm text-gray-500">Wysyłka kurierem</div>
                </div>
              </label>
            </div>

            {formData.transportMethod === 'COURIER' && (
              <div className="mt-4">
                <label className="block text-sm text-gray-600 mb-2">Adres dostawy</label>
                <Input
                  type="text"
                  placeholder="ul. Przykładowa 123, 00-000 Warszawa"
                  value={formData.deliveryAddress || ''}
                  onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                />
              </div>
            )}
          </div>

          {/* Admin Notes */}
          <div>
            <label className="block text-sm text-gray-600 mb-2">Notatki wewnętrzne (opcjonalne)</label>
            <textarea
              className="w-full p-3 border border-gray-200 rounded-lg text-gray-700"
              rows={3}
              placeholder="Dodaj notatki administracyjne..."
              value={formData.adminNotes || ''}
              onChange={(e) => setFormData({ ...formData, adminNotes: e.target.value })}
            />
          </div>

          {/* Summary */}
          {selectedGear.size > 0 && days > 0 && (
            <Card className="p-6 bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
              <h3 className="text-gray-900 mb-4">Podsumowanie</h3>
              <div className="space-y-2">
                {Array.from(selectedGear.entries()).map(([gearId, quantity]) => {
                  const gear = availableGear.find(g => g.id === gearId)!;
                  const itemTotal = gear.dailyRate * quantity * days;
                  return (
                    <div key={gearId} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">
                        {gear.name} x {quantity} × {days} dni
                      </span>
                      <span className="text-gray-900 font-medium">{itemTotal} PLN</span>
                    </div>
                  );
                })}
                <div className="border-t border-red-200 pt-2 mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-900 font-medium">Łączna kwota:</span>
                    <span className="text-2xl text-red-600 font-bold">{total} PLN</span>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 flex items-center justify-end gap-3 flex-shrink-0">
          <Button variant="outline" onClick={onClose}>
            Anuluj
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={selectedGear.size === 0 || days === 0}
          >
            Utwórz Request
          </Button>
        </div>
      </div>
    </div>
  );
}
