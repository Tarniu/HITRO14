import { useState } from 'react';
import { Building2, Plus } from 'lucide-react';
import { useUser } from '../../contexts/UserContext';
import { useI18n } from '../../contexts/I18nContext';
import { Brand } from '../../types/userProfile';
import { CreateBrandModal } from '../modals/CreateBrandModal';
import { BrandDetailsModal } from '../modals/BrandDetailsModal';
import { BrandConsultationBanner } from '../brand/BrandConsultationBanner';
import { CompactConsultationCard } from '../brand/CompactConsultationCard';
import { toast } from 'sonner';

export function MyBrandsSection() {
  const { currentUser, deleteBrand, updateBrand } = useUser();
  const { language, t } = useI18n();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewingBrand, setViewingBrand] = useState<Brand | null>(null);

  const myBrands = currentUser?.profile?.myBrands || [];

  const handleDelete = (brandId: string) => {
    if (window.confirm(t('msg.confirmDelete') || 'Are you sure you want to delete this brand?')) {
      deleteBrand(brandId);
      toast.success(t('msg.success'));
    }
  };

  const handleBrandUpdate = (updatedBrand: Brand) => {
    updateBrand(updatedBrand.id, updatedBrand);
    setViewingBrand(updatedBrand); // Update the viewing brand state
  };

  // Check if user has any scheduled consultation across all brands
  const getFirstScheduledConsultation = () => {
    for (const brand of myBrands) {
      console.log('[MyBrandsSection] Checking brand:', brand.name, 'consultationStatus:', brand.consultationStatus);
      if (brand.consultationStatus?.isBooked && brand.consultationStatus?.scheduledDate) {
        console.log('[MyBrandsSection] Found scheduled consultation:', brand.consultationStatus);
        return {
          ...brand.consultationStatus,
          brandId: brand.id,
          brandName: brand.name
        };
      }
    }
    return null;
  };

  const existingConsultation = getFirstScheduledConsultation();
  console.log('[MyBrandsSection] existingConsultation:', existingConsultation);

  return (
    <div className="space-y-6">
      {/* Consultation Banner or Compact Card */}
      {myBrands.length > 0 && (
        existingConsultation ? (
          // Show compact card with existing consultation + option to add another
          <CompactConsultationCard
            existingConsultation={existingConsultation}
            userBrands={myBrands.map(b => ({ id: b.id, name: b.name }))}
            language={language}
            onBookingComplete={(booking) => {
              console.log('[MyBrandsSection - Compact] onBookingComplete called with:', booking);
              // Find the brand and update it
              const brandToUpdate = myBrands.find(b => b.id === booking.brandId);
              if (brandToUpdate) {
                console.log('[MyBrandsSection - Compact] Updating brand:', brandToUpdate.id);
                const updatedBrand = {
                  ...brandToUpdate,
                  consultationStatus: booking
                };
                console.log('[MyBrandsSection - Compact] updatedBrand:', updatedBrand);
                updateBrand(updatedBrand.id, updatedBrand);
              }
              toast.success(
                language === 'pl' 
                  ? 'Kolejna konsultacja zarezerwowana!' 
                  : 'Another consultation booked!'
              );
            }}
          />
        ) : (
          // Show large banner CTA
          <BrandConsultationBanner
            brandId={myBrands[0].id}
            brandName={myBrands[0].name}
            language={language}
            onBookingComplete={(booking) => {
              console.log('[MyBrandsSection] onBookingComplete called with:', booking);
              console.log('[MyBrandsSection] Updating brand:', myBrands[0].id);
              // Update the first brand with consultation
              const updatedBrand = {
                ...myBrands[0],
                consultationStatus: booking
              };
              console.log('[MyBrandsSection] updatedBrand:', updatedBrand);
              updateBrand(updatedBrand.id, updatedBrand);
              toast.success(
                language === 'pl' 
                  ? 'Konsultacja zarezerwowana!' 
                  : 'Consultation booked!'
              );
            }}
          />
        )
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg text-gray-900">My Brands</h3>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'pl'
              ? 'Zarządzaj markami i definiuj Brand Voice dla każdej z nich'
              : 'Manage your brands and define Brand Voice for each one'}
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {language === 'pl' ? 'Dodaj markę' : 'Add brand'}
        </button>
      </div>

      {/* Brands Grid */}
      {myBrands.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-gray-900 mb-2">
            {language === 'pl' ? 'Brak marek' : 'No brands yet'}
          </h4>
          <p className="text-sm text-gray-600 mb-4">
            {language === 'pl'
              ? 'Dodaj swoją pierwszą markę i zdefiniuj Brand Voice'
              : 'Add your first brand and define Brand Voice'}
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            {language === 'pl' ? 'Dodaj markę' : 'Add brand'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myBrands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => setViewingBrand(brand)}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg hover:border-indigo-300 transition-all cursor-pointer text-left w-full"
            >
              {/* Brand Header */}
              <div className="flex items-start gap-4 mb-4">
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-white" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="text-gray-900 truncate">{brand.name}</h4>
                  {brand.description && (
                    <p className="text-sm text-gray-600 truncate">{brand.description}</p>
                  )}
                  {(brand.website || brand.links?.website) && (
                    <span
                      className="text-xs text-blue-600 hover:underline truncate block"
                    >
                      {brand.website || brand.links?.website}
                    </span>
                  )}
                </div>
              </div>

              {/* Brand Voice Preview */}
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">Brand Voice:</p>
                <p className="text-sm text-gray-900 line-clamp-2">
                  {brand.brandVoice?.tone 
                    ? `${brand.brandVoice.tone}${brand.brandVoice.keywords ? ` • ${brand.brandVoice.keywords.join(', ')}` : ''}` 
                    : (language === 'pl' ? 'Nie zdefiniowano' : 'Not defined')}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Modals */}
      {isCreateModalOpen && (
        <CreateBrandModal
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {viewingBrand && (
        <BrandDetailsModal
          brand={viewingBrand}
          onClose={() => setViewingBrand(null)}
          canEdit={true}
          currentUserId={currentUser?.id || ''}
          onBrandUpdate={handleBrandUpdate}
          onDelete={(brandId) => {
            handleDelete(brandId);
            setViewingBrand(null); // Close modal after delete
          }}
        />
      )}
    </div>
  );
}