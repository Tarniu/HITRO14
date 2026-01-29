/**
 * HITRO v1.0.0 "Concierge" — Gear & Logistics Step UI Components
 * Equipment checklist, travel setup, on-site/remote readiness
 * PRO UI Update: Inventory Management, Rental Logic
 */

import { useState } from 'react';
import { 
  Camera, Mic, Lightbulb, Plus, X, Package, MapPin, Car, Clock, 
  AlertCircle, Info, Truck, Home, TrendingUp, DollarSign, 
  Settings, Trash2, Edit2, Copy, CheckCircle2, ChevronDown, ChevronUp
} from 'lucide-react';
import { 
  EQUIPMENT_ITEMS, GEAR_LEVELS, GEAR_BRANDS, TRAVEL_RADIUS_PRESETS, 
  GearItem, GearCondition, QUICK_KITS 
} from '../../../utils/gearConstants';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Switch } from '../../../components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';

// ============================================
// GEAR INVENTORY MANAGER (PRO)
// ============================================

interface GearInventoryManagerProps {
  inventory: GearItem[];
  onAdd: (item: GearItem) => void;
  onUpdate: (id: string, updates: Partial<GearItem>) => void;
  onRemove: (id: string) => void;
  onBulkAdd: (items: GearItem[]) => void;
  language: 'pl' | 'en';
}

export function GearInventoryManager({
  inventory,
  onAdd,
  onUpdate,
  onRemove,
  onBulkAdd,
  language
}: GearInventoryManagerProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GearItem | null>(null);

  const handleEdit = (item: GearItem) => {
    setEditingItem(item);
    setIsAddModalOpen(true);
  };

  const handleSaveItem = (item: GearItem) => {
    if (editingItem) {
      onUpdate(editingItem.id, item);
    } else {
      onAdd(item);
    }
    setEditingItem(null);
    setIsAddModalOpen(false);
  };

  const handleDuplicate = (item: GearItem) => {
    const newItem = {
      ...item,
      id: crypto.randomUUID(),
      name: `${item.name} (Copy)`
    };
    onAdd(newItem);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            {language === 'pl' ? 'Twój magazyn sprzętu' : 'Your Gear Inventory'}
          </h3>
          <p className="text-sm text-gray-600">
            {language === 'pl' 
              ? 'Dodaj sprzęt, który posiadasz. Będzie widoczny dla PMów.' 
              : 'Add gear you own. Visible to PMs for potential projects.'}
          </p>
        </div>
        <div className="flex gap-2">
           <QuickKitsSelector onSelect={onBulkAdd} language={language} />
           <Button onClick={() => { setEditingItem(null); setIsAddModalOpen(true); }}>
             <Plus className="w-4 h-4 mr-2" />
             {language === 'pl' ? 'Dodaj sprzęt' : 'Add Gear'}
           </Button>
        </div>
      </div>

      {inventory.length === 0 ? (
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h4 className="text-gray-900 font-medium mb-1">
            {language === 'pl' ? 'Magazyn jest pusty' : 'Inventory is empty'}
          </h4>
          <p className="text-gray-500 text-sm mb-4">
            {language === 'pl' 
              ? 'Dodaj swój pierwszy element lub skorzystaj z szybkich zestawów.' 
              : 'Add your first item or use quick kits.'}
          </p>
          <Button variant="outline" onClick={() => setIsAddModalOpen(true)}>
            {language === 'pl' ? 'Dodaj manualnie' : 'Add manually'}
          </Button>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden bg-white overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'pl' ? 'Nazwa' : 'Name'}</TableHead>
                <TableHead>{language === 'pl' ? 'Kategoria' : 'Category'}</TableHead>
                <TableHead>{language === 'pl' ? 'Stan' : 'Condition'}</TableHead>
                <TableHead>{language === 'pl' ? 'Wynajem' : 'Rental'}</TableHead>
                <TableHead className="text-right">{language === 'pl' ? 'Akcje' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {item.name}
                    {item.brand && <span className="text-gray-500 font-normal ml-1">({item.brand})</span>}
                    {item.quantity > 1 && <Badge variant="secondary" className="ml-2">x{item.quantity}</Badge>}
                  </TableCell>
                  <TableCell className="capitalize">{item.category}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">{item.condition}</Badge>
                  </TableCell>
                  <TableCell>
                    {item.isForRent ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
                        {item.rentalPricePerDay ? `${item.rentalPricePerDay} PLN/day` : 'Enabled'}
                      </Badge>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                        <Edit2 className="w-4 h-4 text-gray-600" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDuplicate(item)}>
                        <Copy className="w-4 h-4 text-gray-600" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onRemove(item.id)}>
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AddGearModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveItem}
        initialData={editingItem}
        language={language}
      />
    </div>
  );
}

// ============================================
// ADD GEAR MODAL
// ============================================

interface AddGearModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: GearItem) => void;
  initialData?: GearItem | null;
  language: 'pl' | 'en';
}

function AddGearModal({ isOpen, onClose, onSave, initialData, language }: AddGearModalProps) {
  const [formData, setFormData] = useState<Partial<GearItem>>({});

  // Reset or load data when opening
  if (isOpen && !formData.name && !initialData) {
     // Ensure safe defaults
  }
  
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const item: GearItem = {
      id: initialData?.id || crypto.randomUUID(),
      name: formData.name || 'New Item',
      category: formData.category || 'other',
      quantity: formData.quantity || 1,
      condition: formData.condition || 'good',
      isForRent: formData.isForRent || false,
      rentalPricePerDay: formData.rentalPricePerDay,
      brand: formData.brand,
      model: formData.model,
      serialNumber: formData.serialNumber,
      notes: formData.notes
    };
    onSave(item);
    setFormData({});
  };

  // Sync initial data
  useState(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({ quantity: 1, condition: 'good', isForRent: false });
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initialData 
              ? (language === 'pl' ? 'Edytuj sprzęt' : 'Edit Gear') 
              : (language === 'pl' ? 'Dodaj sprzęt' : 'Add Gear')}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSave} className="space-y-6 py-4">
          {/* BASICS */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="name">{language === 'pl' ? 'Nazwa przedmiotu *' : 'Item Name *'}</Label>
              <Input 
                id="name" 
                required 
                value={formData.name || ''} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Sony FX3 Body"
              />
            </div>
            
            <div className="space-y-2">
              <Label>{language === 'pl' ? 'Kategoria *' : 'Category *'}</Label>
              <Select 
                value={formData.category} 
                onValueChange={(val: any) => setFormData({...formData, category: val})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="camera">Camera</SelectItem>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="grip">Grip / Support</SelectItem>
                  <SelectItem value="drone">Drone</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>{language === 'pl' ? 'Stan' : 'Condition'}</Label>
              <Select 
                value={formData.condition} 
                onValueChange={(val: any) => setFormData({...formData, condition: val})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="worn">Worn</SelectItem>
                  <SelectItem value="rental_ready">Rental Ready</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{language === 'pl' ? 'Marka' : 'Brand'}</Label>
              <Input 
                value={formData.brand || ''} 
                onChange={(e) => setFormData({...formData, brand: e.target.value})}
                placeholder="e.g. Sony"
              />
            </div>
            <div className="space-y-2">
              <Label>{language === 'pl' ? 'Model' : 'Model'}</Label>
              <Input 
                value={formData.model || ''} 
                onChange={(e) => setFormData({...formData, model: e.target.value})}
                placeholder="e.g. ILME-FX3"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{language === 'pl' ? 'Nr seryjny (tylko dla admina)' : 'Serial Number (Admin only)'}</Label>
            <Input 
              value={formData.serialNumber || ''} 
              onChange={(e) => setFormData({...formData, serialNumber: e.target.value})}
              placeholder="Private record"
            />
          </div>

          {/* RENTAL SETTINGS */}
          <div className="bg-gray-50 p-4 rounded-lg border space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">
                  {language === 'pl' ? 'Włącz do wynajmu' : 'Make available for rent'}
                </Label>
                <p className="text-sm text-gray-500">
                  {language === 'pl' 
                    ? 'Inni PMowie będą mogli dodać ten sprzęt do projektu.' 
                    : 'Other PMs will be able to add this gear to projects.'}
                </p>
              </div>
              <Switch 
                checked={formData.isForRent} 
                onCheckedChange={(c) => setFormData({...formData, isForRent: c})} 
              />
            </div>

            {formData.isForRent && (
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <Label>{language === 'pl' ? 'Cena za dzień (PLN)' : 'Price per day (PLN)'}</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500">PLN</span>
                    <Input 
                      type="number" 
                      className="pl-12"
                      value={formData.rentalPricePerDay || ''} 
                      onChange={(e) => setFormData({...formData, rentalPricePerDay: parseInt(e.target.value)})}
                      placeholder="150"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
             <Button type="button" variant="outline" onClick={onClose}>
               {language === 'pl' ? 'Anuluj' : 'Cancel'}
             </Button>
             <Button type="submit">
               {language === 'pl' ? 'Zapisz' : 'Save Item'}
             </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ============================================
// QUICK KITS SELECTOR
// ============================================

interface QuickKitsSelectorProps {
  onSelect: (items: GearItem[]) => void;
  language: 'pl' | 'en';
}

export function QuickKitsSelector({ onSelect, language }: QuickKitsSelectorProps) {
  return (
    <div className="flex gap-2">
      {QUICK_KITS.map((kit) => (
        <Button 
          key={kit.id}
          variant="outline"
          size="sm"
          onClick={() => {
            const items = kit.items.map(k => ({
              id: crypto.randomUUID(),
              name: k.name,
              category: k.category as any,
              quantity: 1,
              condition: 'good',
              isForRent: false
            } as GearItem));
            onSelect(items);
          }}
          title={kit.description}
        >
          <Plus className="w-3 h-3 mr-1" />
          {kit.label}
        </Button>
      ))}
    </div>
  );
}

// ============================================
// GEAR RENTAL FROM TALENT CARD (NEW)
// ============================================

interface GearRentalFromTalentCardProps {
  enabled: boolean;
  onToggle: () => void;
  language: 'pl' | 'en';
  payoutReady?: boolean; // Mock for now
}

export function GearRentalFromTalentCard({
  enabled,
  onToggle,
  language,
  payoutReady = false
}: GearRentalFromTalentCardProps) {
  return (
    <div className={`border-2 rounded-xl p-6 transition-all ${
      enabled ? 'border-green-400 bg-green-50' : 'border-gray-300 bg-white'
    }`}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-900 text-lg">
                {language === 'pl' ? 'Rent your gear via HITRO' : 'Rent your gear via HITRO'}
              </h3>
              <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                {language === 'pl' ? 'Opcjonalny dochód' : 'Optional income'}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-lg">
              {language === 'pl'
                ? 'HITRO może wynajmować Twój sprzęt klientom. Ty zarabiasz, a klient płaci za wynajem jako osobna pozycja.'
                : 'HITRO can rent your gear to clients. You earn extra, and the client pays for rental as a separate line item.'}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-medium ${enabled ? 'text-green-700' : 'text-gray-500'}`}>
              {enabled ? (language === 'pl' ? 'Wynajem AKTYWNY' : 'Rental ACTIVE') : (language === 'pl' ? 'Wynajem nieaktywny' : 'Rental INACTIVE')}
            </span>
            <Switch checked={enabled} onCheckedChange={onToggle} />
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-white/60 rounded-lg p-4 border border-gray-200 mb-4">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
          {language === 'pl' ? 'JAK TO DZIAŁA' : 'HOW IT WORKS'}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start gap-2">
             <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">1</div>
             <p className="text-gray-700">
               {language === 'pl' ? 'Dodajesz sprzęt i stawki w magazynie' : 'You add gear and rates in inventory'}
             </p>
          </div>
          <div className="flex items-start gap-2">
             <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">2</div>
             <p className="text-gray-700">
               {language === 'pl' ? 'PM dodaje sprzęt do projektu' : 'PM adds your gear to project scope'}
             </p>
          </div>
          <div className="flex items-start gap-2">
             <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">3</div>
             <p className="text-gray-700">
               {language === 'pl' ? 'Klient płaci → HITRO rozlicza się z Tobą' : 'Client pays → HITRO settles with you'}
             </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <CheckCircle2 className="w-3 h-3 text-green-600" />
        <span>
          {language === 'pl' 
            ? 'Visibility promise: Klient widzi tylko nazwę i cenę. Numery seryjne widzi tylko HITRO.' 
            : 'Visibility promise: Client sees only name & price. Serial numbers are visible only to HITRO.'}
        </span>
      </div>
      
      {enabled && !payoutReady && (
        <div className="mt-4 flex items-center gap-2 bg-yellow-50 text-yellow-800 px-3 py-2 rounded text-xs border border-yellow-200">
          <AlertCircle className="w-4 h-4" />
          {language === 'pl' 
            ? 'Payout incomplete — wynagrodzenie za wynajem może być wstrzymane do czasu uzupełnienia danych płatniczych.' 
            : 'Payout incomplete — rental earnings may be held until payout details are ready.'}
        </div>
      )}
    </div>
  );
}

// ============================================
// TRAVEL RADIUS SLIDER (Legacy - Preserved)
// ============================================

interface TravelRadiusSliderProps {
  radiusKm: number;
  cityBase: string;
  language: 'pl' | 'en';
  onChange: (radiusKm: number) => void;
}

export function TravelRadiusSlider({ radiusKm, cityBase, language, onChange }: TravelRadiusSliderProps) {
  return (
    <div className="bg-white border-2 border-blue-300 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <MapPin className="w-6 h-6 text-blue-600" />
        <div>
          <h3 className="font-bold text-gray-900">
            {language === 'pl' ? 'Zasięg dojazdów' : 'Travel radius'}
          </h3>
          <p className="text-sm text-gray-600">
            {language === 'pl' ? 'Jak daleko możesz dojechać?' : 'How far can you travel?'}
          </p>
        </div>
      </div>

      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="text-xs text-gray-600 mb-1">
          {language === 'pl' ? 'Twoja baza' : 'Your base'}
        </div>
        <div className="font-semibold text-gray-900">{cityBase || '-'}</div>
      </div>

      <div className="text-center mb-4">
        <div className="text-4xl font-bold text-blue-600">{radiusKm} km</div>
        <div className="text-sm text-gray-600 mt-1">
          {radiusKm === 0 && (language === 'pl' ? 'Tylko w mieście bazowym' : 'Only in base city')}
          {radiusKm > 0 && radiusKm <= 25 && (language === 'pl' ? 'Lokalne projekty' : 'Local projects')}
          {radiusKm > 25 && radiusKm <= 50 && (language === 'pl' ? 'Region' : 'Regional')}
          {radiusKm > 50 && radiusKm <= 100 && (language === 'pl' ? 'Wojewódzkie' : 'Province-wide')}
          {radiusKm > 100 && (language === 'pl' ? 'Ogólnopolskie' : 'Nationwide')}
        </div>
      </div>

      <input
        type="range"
        min="0"
        max="200"
        step="10"
        value={radiusKm}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />

      <div className="flex flex-wrap gap-2 mt-4">
        {TRAVEL_RADIUS_PRESETS.map((preset) => (
          <button
            key={preset}
            onClick={() => onChange(preset)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              radiusKm === preset
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {preset} km
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================
// TRAVEL PREFERENCES CARD (Legacy - Preserved)
// ============================================

interface TravelPreferencesCardProps {
  hasDrivingLicense: boolean;
  hasCarAccess: boolean;
  preferences: {
    okWithEarlyMornings?: boolean;
    okWithNightReturns?: boolean;
    okWithOvernights?: boolean;
  };
  language: 'pl' | 'en';
  onToggleLicense: () => void;
  onToggleCar: () => void;
  onTogglePreference: (key: 'okWithEarlyMornings' | 'okWithNightReturns' | 'okWithOvernights') => void;
}

export function TravelPreferencesCard({
  hasDrivingLicense,
  hasCarAccess,
  preferences,
  language,
  onToggleLicense,
  onToggleCar,
  onTogglePreference,
}: TravelPreferencesCardProps) {
  return (
    <div className="bg-white border-2 border-gray-300 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <Car className="w-6 h-6 text-gray-600" />
        <h3 className="font-bold text-gray-900">
          {language === 'pl' ? 'Mobilność i preferencje' : 'Mobility & preferences'}
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <button
          onClick={onToggleLicense}
          className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
            hasDrivingLicense
              ? 'border-green-400 bg-green-50'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <input
            type="checkbox"
            checked={hasDrivingLicense}
            onChange={() => {}}
            className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500"
          />
          <span className="text-sm font-medium text-gray-900">
            {language === 'pl' ? 'Mam prawo jazdy' : 'Has driving license'}
          </span>
        </button>

        <button
          onClick={onToggleCar}
          className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
            hasCarAccess
              ? 'border-green-400 bg-green-50'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <input
            type="checkbox"
            checked={hasCarAccess}
            onChange={() => {}}
            className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500"
          />
          <span className="text-sm font-medium text-gray-900">
            {language === 'pl' ? 'Mam dostęp do auta' : 'Has car access'}
          </span>
        </button>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'pl' ? 'Preferencje dojazdów' : 'Travel preferences'}
        </label>

        {[
          { key: 'okWithEarlyMornings' as const, labelPL: 'OK z wczesnymi porankami', labelEN: 'OK with early mornings', icon: Clock },
          { key: 'okWithNightReturns' as const, labelPL: 'OK z powrotami nocnymi', labelEN: 'OK with night returns', icon: Clock },
          { key: 'okWithOvernights' as const, labelPL: 'OK z noclegami', labelEN: 'OK with overnights', icon: Home },
        ].map((pref) => {
          const isChecked = preferences[pref.key] || false;
          const IconComponent = pref.icon;
          return (
            <button
              key={pref.key}
              onClick={() => onTogglePreference(pref.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all ${
                isChecked
                  ? 'border-blue-400 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => {}}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <IconComponent className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-900">
                {language === 'pl' ? pref.labelPL : pref.labelEN}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// ON-SITE READINESS CHECKLIST (Legacy - Preserved)
// ============================================

interface OnSiteReadinessChecklistProps {
  readiness: {
    canWorkOnClientSite?: boolean;
    canBringGearAndSetup?: boolean;
    canFollowSafetyRules?: boolean;
    canBePunctual?: boolean;
    wardrobeRequirements?: boolean;
  };
  showWardrobeRequirements: boolean;
  language: 'pl' | 'en';
  onToggle: (key: keyof OnSiteReadinessChecklistProps['readiness']) => void;
}

export function OnSiteReadinessChecklist({
  readiness,
  showWardrobeRequirements,
  language,
  onToggle,
}: OnSiteReadinessChecklistProps) {
  const items = [
    {
      key: 'canWorkOnClientSite' as const,
      labelPL: 'Mogę pracować na lokacji klienta',
      labelEN: 'I can work on client site',
      required: true,
    },
    {
      key: 'canBringGearAndSetup' as const,
      labelPL: 'Mogę przywieźć sprzęt i go ustawić',
      labelEN: 'I can bring gear and set it up',
      required: false,
    },
    {
      key: 'canFollowSafetyRules' as const,
      labelPL: 'Mogę przestrzegać zasad bezpieczeństwa i lokacji',
      labelEN: 'I can follow safety & location rules',
      required: false,
    },
    {
      key: 'canBePunctual' as const,
      labelPL: 'Mogę być punktualny i potwierdzać call times',
      labelEN: 'I can be punctual and confirm call times',
      required: false,
    },
  ];

  if (showWardrobeRequirements) {
    items.push({
      key: 'wardrobeRequirements' as const,
      labelPL: 'Mogę spełnić wymagania garderobialne/wyglądu',
      labelEN: 'I can meet wardrobe/appearance requirements',
      required: false,
    });
  }

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <TrendingUp className="w-6 h-6 text-green-600" />
        <h3 className="font-bold text-gray-900">
          {language === 'pl' ? 'Gotowość na lokacje klienta' : 'On-site readiness'}
        </h3>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const isChecked = readiness[item.key] || false;
          return (
            <button
              key={item.key}
              onClick={() => onToggle(item.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all ${
                isChecked
                  ? 'border-green-400 bg-white'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => {}}
                className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500"
              />
              <span className="text-sm font-medium text-gray-900">
                {language === 'pl' ? item.labelPL : item.labelEN}
              </span>
              {item.required && (
                <span className="ml-auto text-xs font-semibold text-red-600">
                  {language === 'pl' ? 'WYMAGANE' : 'REQUIRED'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-white rounded-lg">
        <p className="text-xs text-gray-600">
          💡 {language === 'pl'
            ? 'To wpływa na to, czy system zaproponuje Ci projekty on-site.'
            : 'This affects whether the system will propose on-site projects to you.'}
        </p>
      </div>
    </div>
  );
}

// ============================================
// REMOTE READINESS CARD (Legacy - Preserved)
// ============================================

interface RemoteReadinessCardProps {
  readiness: {
    hasFastInternet?: boolean;
    hasBackupStorage?: boolean;
    hasWorkingHours?: boolean;
    deliverySpeedPreference?: 'normal' | 'fast' | 'rush';
    canTravelOccasionally?: boolean;
  };
  language: 'pl' | 'en';
  onToggle: (key: 'hasFastInternet' | 'hasBackupStorage' | 'hasWorkingHours' | 'canTravelOccasionally') => void;
  onDeliverySpeedChange: (speed: 'normal' | 'fast' | 'rush') => void;
}

export function RemoteReadinessCard({
  readiness,
  language,
  onToggle,
  onDeliverySpeedChange,
}: RemoteReadinessCardProps) {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <Package className="w-6 h-6 text-purple-600" />
        <h3 className="font-bold text-gray-900">
          {language === 'pl' ? 'Remote setup' : 'Remote setup'}
        </h3>
      </div>

      <div className="space-y-3 mb-4">
        {[
          { key: 'hasFastInternet' as const, labelPL: 'Szybki internet', labelEN: 'Fast internet' },
          { key: 'hasBackupStorage' as const, labelPL: 'Backup storage', labelEN: 'Backup storage' },
          { key: 'hasWorkingHours' as const, labelPL: 'Stałe godziny pracy', labelEN: 'Working hours set' },
        ].map((item) => {
          const isChecked = readiness[item.key] || false;
          return (
            <button
              key={item.key}
              onClick={() => onToggle(item.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all ${
                isChecked
                  ? 'border-purple-400 bg-white'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => {}}
                className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-sm font-medium text-gray-900">
                {language === 'pl' ? item.labelPL : item.labelEN}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'pl' ? 'Preferowana szybkość dostawy' : 'Delivery speed preference'}
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'normal' as const, labelPL: 'Normal', labelEN: 'Normal' },
            { id: 'fast' as const, labelPL: 'Fast', labelEN: 'Fast' },
            { id: 'rush' as const, labelPL: 'Rush', labelEN: 'Rush' },
          ].map((speed) => {
            const isSelected = readiness.deliverySpeedPreference === speed.id;
            return (
              <button
                key={speed.id}
                onClick={() => onDeliverySpeedChange(speed.id)}
                className={`px-3 py-2 rounded-lg font-medium transition-all ${
                  isSelected
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-400'
                }`}
              >
                {language === 'pl' ? speed.labelPL : speed.labelEN}
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => onToggle('canTravelOccasionally')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all ${
          readiness.canTravelOccasionally
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-200 bg-white hover:border-gray-300'
        }`}
      >
        <input
          type="checkbox"
          checked={readiness.canTravelOccasionally || false}
          onChange={() => {}}
          className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
        />
        <span className="text-sm font-medium text-gray-900">
          {language === 'pl' ? 'Mogę czasem dojechać (opcjonalnie)' : 'I can travel occasionally (optional)'}
        </span>
      </button>
    </div>
  );
}

// ============================================
// COST IMPACT PREVIEW (Legacy - Preserved)
// ============================================

interface CostImpactPreviewProps {
  costs: Array<{ type: string; amount: string; description: string }>;
  language: 'pl' | 'en';
}

export function CostImpactPreview({ costs, language }: CostImpactPreviewProps) {
  if (costs.length === 0) return null;

  return (
    <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900 mb-2">
            {language === 'pl' ? 'Szacunkowe koszty dla klienta' : 'Estimated client costs'}
          </h4>
          <div className="space-y-2">
            {costs.map((cost, index) => (
              <div key={index} className="flex justify-between text-sm">
                <div>
                  <span className="font-medium text-gray-900">{cost.type}</span>
                  <p className="text-xs text-gray-600">{cost.description}</p>
                </div>
                <span className="font-bold text-blue-600">{cost.amount}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-3">
            💡 {language === 'pl'
              ? 'Te koszty są doliczane klientowi jako Change Order po akceptacji.'
              : 'These costs are billed to client as Change Order after approval.'}
          </p>
        </div>
      </div>
    </div>
  );
}
