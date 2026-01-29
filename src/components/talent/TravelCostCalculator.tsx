/**
 * TRAVEL COST CALCULATOR
 * 
 * Interactive calculator for travel expenses
 * Features:
 * - Mileage calculator with Google Maps integration
 * - Per diem calculator
 * - Automatic rates from policy
 * - Visual breakdown
 */

import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Navigation,
  Calculator,
  Car,
  Bike,
  Calendar,
  DollarSign,
  Info,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { useI18n } from '../../contexts/I18nContext';
import {
  calculateMileage,
  calculatePerDiem,
  calculateDistance,
  DEFAULT_EXPENSE_POLICY_PL,
} from '../../services/expenseService';
import { TravelExpenseDetails } from '../../types/expense';

interface TravelCostCalculatorProps {
  onCalculate: (amount: number, details: TravelExpenseDetails) => void;
  initialDetails?: TravelExpenseDetails;
  disabled?: boolean;
}

export function TravelCostCalculator({
  onCalculate,
  initialDetails,
  disabled = false,
}: TravelCostCalculatorProps) {
  const { locale } = useI18n();
  const policy = DEFAULT_EXPENSE_POLICY_PL;
  
  // Mileage state
  const [fromAddress, setFromAddress] = useState(initialDetails?.fromAddress || '');
  const [toAddress, setToAddress] = useState(initialDetails?.toAddress || '');
  const [distanceKm, setDistanceKm] = useState(initialDetails?.distanceKm || 0);
  const [vehicleType, setVehicleType] = useState<'CAR' | 'MOTORCYCLE' | 'BIKE'>(
    initialDetails?.vehicleType || 'CAR'
  );
  const [calculatingDistance, setCalculatingDistance] = useState(false);
  
  // Per diem state
  const [daysCount, setDaysCount] = useState(initialDetails?.daysCount || 1);
  const [isInternational, setIsInternational] = useState(false);
  
  // Calculated amounts
  const [mileageAmount, setMileageAmount] = useState(0);
  const [perDiemAmount, setPerDiemAmount] = useState(0);

  // Calculate on mount if initial details exist
  useEffect(() => {
    if (initialDetails?.distanceKm) {
      recalculate();
    }
  }, []);

  function recalculate() {
    // Calculate mileage
    const mileage = calculateMileage(distanceKm, vehicleType, policy);
    setMileageAmount(mileage);
    
    // Calculate per diem
    const perDiem = calculatePerDiem(daysCount, isInternational, policy);
    setPerDiemAmount(perDiem);
    
    // Total
    const total = mileage + perDiem;
    
    // Build details object
    const details: TravelExpenseDetails = {
      fromAddress,
      toAddress,
      distanceKm,
      ratePerKm: policy.mileageRates[vehicleType.toLowerCase() as 'car' | 'motorcycle' | 'bike'],
      vehicleType,
      daysCount,
      ratePerDay: isInternational ? policy.perDiemRates.international : policy.perDiemRates.domestic,
    };
    
    onCalculate(total, details);
  }

  async function handleCalculateDistance() {
    if (!fromAddress || !toAddress) {
      return;
    }
    
    setCalculatingDistance(true);
    try {
      const distance = await calculateDistance(fromAddress, toAddress);
      setDistanceKm(distance);
      
      // Auto-calculate after getting distance
      setTimeout(recalculate, 100);
    } catch (error) {
      console.error('Failed to calculate distance:', error);
    } finally {
      setCalculatingDistance(false);
    }
  }

  const totalAmount = mileageAmount + perDiemAmount;
  const ratePerKm = policy.mileageRates[vehicleType.toLowerCase() as 'car' | 'motorcycle' | 'bike'];
  const ratePerDay = isInternational ? policy.perDiemRates.international : policy.perDiemRates.domestic;

  return (
    <div className="space-y-6">
      {/* Mileage Calculator */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Car className="h-5 w-5 text-indigo-600" />
          <h3 className="font-semibold text-gray-900">
            {locale === 'pl' ? 'Kilometrówka' : 'Mileage'}
          </h3>
        </div>

        <div className="space-y-4">
          {/* From Address */}
          <div>
            <Label htmlFor="from-address">
              {locale === 'pl' ? 'Skąd' : 'From'}
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="from-address"
                value={fromAddress}
                onChange={(e) => setFromAddress(e.target.value)}
                placeholder={locale === 'pl' ? 'Adres startowy' : 'Starting address'}
                className="pl-10"
                disabled={disabled}
              />
            </div>
          </div>

          {/* To Address */}
          <div>
            <Label htmlFor="to-address">
              {locale === 'pl' ? 'Dokąd' : 'To'}
            </Label>
            <div className="relative">
              <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="to-address"
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
                placeholder={locale === 'pl' ? 'Adres docelowy' : 'Destination address'}
                className="pl-10"
                disabled={disabled}
              />
            </div>
          </div>

          {/* Calculate Distance Button */}
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleCalculateDistance}
            disabled={!fromAddress || !toAddress || calculatingDistance || disabled}
          >
            {calculatingDistance ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-indigo-600 border-t-transparent rounded-full mr-2" />
                {locale === 'pl' ? 'Obliczam...' : 'Calculating...'}
              </>
            ) : (
              <>
                <Calculator className="h-4 w-4 mr-2" />
                {locale === 'pl' ? 'Oblicz dystans' : 'Calculate Distance'}
              </>
            )}
          </Button>

          {/* Distance Input */}
          <div>
            <Label htmlFor="distance">
              {locale === 'pl' ? 'Dystans (km)' : 'Distance (km)'}
            </Label>
            <Input
              id="distance"
              type="number"
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              min="0"
              step="1"
              disabled={disabled}
            />
          </div>

          {/* Vehicle Type */}
          <div>
            <Label htmlFor="vehicle-type">
              {locale === 'pl' ? 'Typ pojazdu' : 'Vehicle Type'}
            </Label>
            <Select
              value={vehicleType}
              onValueChange={(v) => setVehicleType(v as 'CAR' | 'MOTORCYCLE' | 'BIKE')}
              disabled={disabled}
            >
              <SelectTrigger id="vehicle-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CAR">
                  🚗 {locale === 'pl' ? 'Samochód' : 'Car'} ({policy.mileageRates.car} PLN/km)
                </SelectItem>
                <SelectItem value="MOTORCYCLE">
                  🏍️ {locale === 'pl' ? 'Motocykl' : 'Motorcycle'} ({policy.mileageRates.motorcycle} PLN/km)
                </SelectItem>
                <SelectItem value="BIKE">
                  🚲 {locale === 'pl' ? 'Rower' : 'Bike'} ({policy.mileageRates.bike} PLN/km)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Mileage Breakdown */}
          {distanceKm > 0 && (
            <Card className="p-4 bg-indigo-50 border-indigo-200">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {distanceKm} km × {ratePerKm} PLN/km
                  </span>
                  <span className="font-bold text-indigo-900">
                    {mileageAmount.toFixed(2)} PLN
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </Card>

      {/* Per Diem Calculator */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-green-600" />
          <h3 className="font-semibold text-gray-900">
            {locale === 'pl' ? 'Dieta' : 'Per Diem'}
          </h3>
        </div>

        <div className="space-y-4">
          {/* Days Count */}
          <div>
            <Label htmlFor="days-count">
              {locale === 'pl' ? 'Liczba dni' : 'Number of Days'}
            </Label>
            <Input
              id="days-count"
              type="number"
              value={daysCount}
              onChange={(e) => setDaysCount(Number(e.target.value))}
              min="1"
              max="30"
              disabled={disabled}
            />
          </div>

          {/* International Toggle */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="international"
              checked={isInternational}
              onChange={(e) => setIsInternational(e.target.checked)}
              className="h-4 w-4 text-indigo-600 rounded"
              disabled={disabled}
            />
            <Label htmlFor="international" className="cursor-pointer">
              {locale === 'pl' ? 'Wyjazd zagraniczny' : 'International Travel'}
            </Label>
          </div>

          {/* Per Diem Info */}
          <Card className="p-3 bg-gray-50 border-gray-200">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-gray-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-gray-700">
                  {locale === 'pl' 
                    ? `Stawka dienna: ${ratePerDay} PLN/dzień`
                    : `Daily rate: ${ratePerDay} PLN/day`}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {locale === 'pl'
                    ? 'Zgodnie z polskim prawem pracy i rozporządzeniem o delegacjach'
                    : 'According to Polish labor law and delegation regulations'}
                </p>
              </div>
            </div>
          </Card>

          {/* Per Diem Breakdown */}
          {daysCount > 0 && (
            <Card className="p-4 bg-green-50 border-green-200">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {daysCount} {locale === 'pl' ? 'dni' : 'days'} × {ratePerDay} PLN/{locale === 'pl' ? 'dzień' : 'day'}
                  </span>
                  <span className="font-bold text-green-900">
                    {perDiemAmount.toFixed(2)} PLN
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </Card>

      {/* Total Summary */}
      <Card className="p-6 bg-gradient-to-br from-indigo-50 to-green-50 border-2 border-indigo-300">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-indigo-600" />
            <h3 className="text-lg font-bold text-gray-900">
              {locale === 'pl' ? 'Suma kosztów podróży' : 'Total Travel Costs'}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-indigo-900">
              {totalAmount.toFixed(2)} PLN
            </p>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-700">
              🚗 {locale === 'pl' ? 'Kilometrówka:' : 'Mileage:'}
            </span>
            <span className="font-semibold text-gray-900">
              {mileageAmount.toFixed(2)} PLN
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-700">
              🍽️ {locale === 'pl' ? 'Dieta:' : 'Per Diem:'}
            </span>
            <span className="font-semibold text-gray-900">
              {perDiemAmount.toFixed(2)} PLN
            </span>
          </div>
        </div>

        <Button
          type="button"
          className="w-full mt-4"
          onClick={recalculate}
          disabled={distanceKm === 0 || disabled}
        >
          <Calculator className="h-4 w-4 mr-2" />
          {locale === 'pl' ? 'Zastosuj koszty' : 'Apply Costs'}
        </Button>
      </Card>

      {/* Policy Info */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-xs font-medium text-blue-900 mb-1">
              📜 {locale === 'pl' ? 'Podstawa prawna:' : 'Legal Basis:'}
            </p>
            <p className="text-xs text-blue-800">
              {locale === 'pl'
                ? 'Stawki zgodne z rozporządzeniem Ministra Infrastruktury z 2023 r. oraz standardami branży filmowej.'
                : 'Rates according to Ministry of Infrastructure regulation (2023) and film industry standards.'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
