import { Package, CheckCircle, AlertCircle, Film, FileVideo, Download, RefreshCw, Calendar, Users, Sparkles } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { useCurrency } from '../../contexts/CurrencyContext';
import { calculateTax, formatTaxRate } from '../../utils/taxCalculations';

type ClientBudgetSummaryProps = {
  selectedPackage: any; // Package type
  locationCost: number;
  language?: 'pl' | 'en';
};

/**
 * Generate human-readable package contents based on package name and tasks
 */
function generatePackageContents(packageData: any, language: 'pl' | 'en' = 'pl') {
  const contents: Array<{ icon: any; text: string; highlight?: boolean }> = [];
  
  // Analyze package to determine what's included
  const packageName = packageData.name.toLowerCase();
  const tasks = packageData.defaultTasks || [];
  
  // Shoot days
  const shootTasks = tasks.filter((t: any) => t.type === 'shoot' || t.type === 'photo');
  if (shootTasks.length > 0) {
    contents.push({
      icon: Film,
      text: language === 'pl' 
        ? `${shootTasks.length} ${shootTasks.length === 1 ? 'dzień zdjęciowy' : 'dni zdjęciowe'} na lokacji`
        : `${shootTasks.length} shooting ${shootTasks.length === 1 ? 'day' : 'days'} on location`,
      highlight: true,
    });
  }
  
  // Crew size estimate
  if (packageData.type === 'video') {
    contents.push({
      icon: Users,
      text: language === 'pl'
        ? 'Profesjonalna ekipa 3-4 osoby (reżyser, kamera, dźwięk, asystent)'
        : 'Professional crew 3-4 people (director, camera, sound, assistant)',
    });
  } else {
    contents.push({
      icon: Users,
      text: language === 'pl'
        ? 'Profesjonalny fotograf + asystent'
        : 'Professional photographer + assistant',
    });
  }
  
  // Post-production
  const postTasks = tasks.filter((t: any) => 
    ['edit', 'color', 'sound', 'motion', 'review'].includes(t.type)
  );
  if (postTasks.length > 0) {
    const postServices: string[] = [];
    if (tasks.some((t: any) => t.type === 'edit')) {
      postServices.push(language === 'pl' ? 'montaż video' : 'video editing');
    }
    if (tasks.some((t: any) => t.type === 'color')) {
      postServices.push(language === 'pl' ? 'color grading' : 'color grading');
    }
    if (tasks.some((t: any) => t.type === 'sound')) {
      postServices.push(language === 'pl' ? 'sound design + muzyka' : 'sound design + music');
    }
    if (tasks.some((t: any) => t.type === 'motion')) {
      postServices.push(language === 'pl' ? 'grafika motion' : 'motion graphics');
    }
    
    contents.push({
      icon: Sparkles,
      text: language === 'pl'
        ? `Postprodukcja profesjonalna: ${postServices.join(', ')}`
        : `Professional post-production: ${postServices.join(', ')}`,
      highlight: true,
    });
  }
  
  // Output versions/formats
  if (packageName.includes('90s') || packageName.includes('60s')) {
    contents.push({
      icon: FileVideo,
      text: language === 'pl'
        ? '2 wersje finalne: Master (homepage) + Social cut (LinkedIn, Instagram)'
        : '2 final versions: Master (homepage) + Social cut (LinkedIn, Instagram)',
    });
  } else if (packageName.includes('30s')) {
    contents.push({
      icon: FileVideo,
      text: language === 'pl'
        ? '1 wersja finalna zoptymalizowana pod social media'
        : '1 final version optimized for social media',
    });
  } else {
    contents.push({
      icon: FileVideo,
      text: language === 'pl'
        ? 'Wersje finalne w formatach dostosowanych do Twoich potrzeb'
        : 'Final versions in formats tailored to your needs',
    });
  }
  
  // Delivery formats
  if (packageData.type === 'video') {
    contents.push({
      icon: Download,
      text: language === 'pl'
        ? 'Dostawa w formatach: MP4 1080p/4K, MOV ProRes (na życzenie)'
        : 'Delivery formats: MP4 1080p/4K, MOV ProRes (on request)',
    });
  } else {
    contents.push({
      icon: Download,
      text: language === 'pl'
        ? 'Dostawa w formatach: JPG high-res, PNG, RAW (na życzenie)'
        : 'Delivery formats: JPG high-res, PNG, RAW (on request)',
    });
  }
  
  // Revisions
  contents.push({
    icon: RefreshCw,
    text: language === 'pl'
      ? 'Unlimited revisions (do 2 rundy poprawek w cenie)'
      : 'Unlimited revisions (up to 2 rounds included)',
  });
  
  // Timeline estimate
  const totalDays = Math.ceil(tasks.reduce((sum: number, t: any) => sum + (t.durationEstimateHours || 0), 0) / 8);
  if (totalDays > 0) {
    contents.push({
      icon: Calendar,
      text: language === 'pl'
        ? `Szacowany czas realizacji: ${totalDays} dni robocze`
        : `Estimated production time: ${totalDays} working days`,
    });
  }
  
  return contents;
}

export function ClientBudgetSummary({ 
  selectedPackage, 
  locationCost,
  language = 'pl' 
}: ClientBudgetSummaryProps) {
  const { formatCurrency } = useCurrency();
  
  // Calculate pricing
  const packagePrice = selectedPackage?.price || 0;
  const subtotal = packagePrice + locationCost;
  
  // Calculate tax (23% VAT for Poland)
  const taxBreakdown = calculateTax(subtotal, 0.23);
  
  // Generate package contents
  const packageContents = selectedPackage ? generatePackageContents(selectedPackage, language) : [];
  
  return (
    <div className="space-y-6">
      {/* What You're Buying */}
      <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
            <Package className="w-6 h-6 text-indigo-600" />
          </div>
          <h3 className="text-xl text-gray-900">
            {language === 'pl' ? 'Co dokładnie kupujesz' : 'What exactly you\'re getting'}
          </h3>
        </div>
        
        <div className="bg-white rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 mb-3">
            <Badge className="bg-indigo-600 text-white">
              {selectedPackage?.name}
            </Badge>
            <span className="text-sm text-gray-600">
              {language === 'pl' ? 'zawiera:' : 'includes:'}
            </span>
          </div>
          
          {packageContents.map((item, index) => {
            const Icon = item.icon;
            return (
              <div 
                key={index} 
                className={`flex items-start gap-3 ${item.highlight ? 'bg-indigo-50 -mx-2 px-2 py-2 rounded' : ''}`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${item.highlight ? 'text-indigo-600' : 'text-gray-400'}`} />
                <span className={`text-sm ${item.highlight ? 'text-gray-900' : 'text-gray-700'}`}>
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
      
      {/* Additional Info - Extra Charges */}
      <Card className="p-5 bg-blue-50 border-2 border-blue-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="mb-2">
              <strong>
                {language === 'pl' 
                  ? 'ℹ️  Informacja o ewentualnych dopłatach' 
                  : 'ℹ️  Information about potential extra charges'}
              </strong>
            </p>
            <p className="mb-3">
              {language === 'pl'
                ? 'Przedstawiona cena zawiera wszystko co opisane powyżej. Ewentualne dopłaty mogą wystąpić tylko w przypadku:'
                : 'The quoted price includes everything described above. Extra charges may apply only for:'}
            </p>
            <ul className="space-y-1 ml-4">
              <li>
                • {language === 'pl' 
                  ? 'Dodatkowy dzień zdjęciowy: +2 500 PLN' 
                  : 'Extra shooting day: +2,500 PLN'}
              </li>
              <li>
                • {language === 'pl' 
                  ? 'Dodatkowa wersja językowa/napisowa: +800 PLN' 
                  : 'Additional language/subtitle version: +800 PLN'}
              </li>
              <li>
                • {language === 'pl' 
                  ? 'Przyspieszony delivery (rush): +20-30%' 
                  : 'Rush delivery: +20-30%'}
              </li>
              <li>
                • {language === 'pl' 
                  ? 'Zmiana lokacji po zarezerwowaniu: +500 PLN' 
                  : 'Location change after booking: +500 PLN'}
              </li>
            </ul>
            <p className="mt-3 text-blue-800">
              {language === 'pl'
                ? '✓ Wszystkie dodatkowe koszty są zawsze konsultowane i akceptowane przez Ciebie przed realizacją.'
                : '✓ All extra charges are always discussed and approved by you before execution.'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}