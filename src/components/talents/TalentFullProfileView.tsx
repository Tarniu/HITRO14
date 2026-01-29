import { useState } from 'react';
import { 
  X, 
  User, 
  Calendar, 
  Camera, 
  TrendingUp, 
  MessageSquare, 
  Zap,
  Star,
  MapPin,
  Mail,
  Phone,
  Instagram,
  Linkedin,
  ExternalLink,
  CheckCircle2,
  Award,
  Briefcase,
  Clock,
  DollarSign
} from 'lucide-react';
import { TalentProfile } from '../../App';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Separator } from '../ui/separator';
import { CreateGearRentalModal } from '../modals/CreateGearRentalModal';
import { GearRentalFormData } from '../../types/gearRental';
import { toast } from 'sonner';

type ViewMode = 'ADMIN' | 'CLIENT' | 'TALENT';

type TabType = 'overview' | 'availability' | 'gear' | 'performance' | 'reviews' | 'actions';

type Props = {
  talent: TalentProfile;
  viewMode: ViewMode;
  onClose: () => void;
  currentUserId?: string;
};

export function TalentFullProfileView({ talent, viewMode, onClose, currentUserId }: Props) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const isOwnProfile = currentUserId === talent.id;

  const tabs = [
    { id: 'overview' as TabType, label: 'Overview', icon: User },
    { id: 'availability' as TabType, label: 'Availability', icon: Calendar },
    { id: 'gear' as TabType, label: 'Gear & Equipment', icon: Camera },
    { id: 'performance' as TabType, label: 'Projects & Performance', icon: TrendingUp },
    { id: 'reviews' as TabType, label: 'Reviews', icon: MessageSquare },
    ...(viewMode === 'ADMIN' ? [{ id: 'actions' as TabType, label: 'Actions', icon: Zap }] : []),
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-7xl h-[95vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <img 
              src={talent.avatar} 
              alt={talent.name}
              className="w-20 h-20 rounded-full object-cover border-4 border-gray-100"
            />
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl text-gray-900">{talent.name}</h2>
                {viewMode === 'ADMIN' && (
                  <Badge variant="outline" className="text-xs">
                    ID: {talent.id}
                  </Badge>
                )}
              </div>
              <p className="text-gray-500 mt-1">{talent.role}</p>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm">{talent.rating.toFixed(1)}</span>
                </div>
                <span className="text-gray-300">•</span>
                <span className="text-sm text-gray-600">{talent.completedJobs} projektów</span>
                <span className="text-gray-300">•</span>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {talent.location?.address?.split(',')[0] || 'Warszawa'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-gray-200 overflow-x-auto scrollbar-hide flex-shrink-0">
          <div className="flex gap-1 px-6 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-red-600 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <OverviewTab talent={talent} viewMode={viewMode} />
          )}
          {activeTab === 'availability' && (
            <AvailabilityTab talent={talent} viewMode={viewMode} />
          )}
          {activeTab === 'gear' && (
            <GearTab talent={talent} viewMode={viewMode} />
          )}
          {activeTab === 'performance' && (
            <PerformanceTab talent={talent} viewMode={viewMode} />
          )}
          {activeTab === 'reviews' && (
            <ReviewsTab talent={talent} viewMode={viewMode} />
          )}
          {activeTab === 'actions' && viewMode === 'ADMIN' && (
            <ActionsTab talent={talent} />
          )}
        </div>
      </div>
    </div>
  );
}

// Overview Tab
function OverviewTab({ talent, viewMode }: { talent: TalentProfile; viewMode: ViewMode }) {
  const city = talent.location?.address?.split(',')[0] || 'Warszawa';
  
  // Mock extended data
  const bio = "Specjalizuję się w filmach o ciemnym, nastrojowym charakterze. 10 lat doświadczenia w produkcji teledysków i reklam. Pracowałem z markami takimi jak Nike, Adidas, Red Bull.";
  const specialization = "Dark, cinematic ads • Music videos • Social content";
  
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
          </div>
          <div className="text-2xl text-gray-900">{talent.rating.toFixed(1)}</div>
          <div className="text-sm text-gray-500">Rating</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Briefcase className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-2xl text-gray-900">{talent.completedJobs}</div>
          <div className="text-sm text-gray-500">Projekty</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Clock className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-2xl text-gray-900">92%</div>
          <div className="text-sm text-gray-500">On-time</div>
        </Card>
        {viewMode !== 'CLIENT' && (
          <Card className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <DollarSign className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-2xl text-gray-900">{talent.rate}</div>
            <div className="text-sm text-gray-500">PLN/h</div>
          </Card>
        )}
      </div>

      {/* Bio Section */}
      <Card className="p-6">
        <h3 className="text-gray-900 mb-3 flex items-center gap-2">
          <User className="w-5 h-5 text-red-600" />
          O mnie
        </h3>
        <p className="text-gray-600 leading-relaxed">{bio}</p>
        
        {specialization && (
          <div className="mt-4">
            <div className="text-sm text-gray-500 mb-2">Specjalizacja:</div>
            <div className="flex flex-wrap gap-2">
              {specialization.split('•').map((spec, idx) => (
                <Badge key={idx} variant="outline" className="text-gray-700">
                  {spec.trim()}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Roles & Skills */}
      <Card className="p-6">
        <h3 className="text-gray-900 mb-4">Role i umiejętności</h3>
        <div className="space-y-4">
          {/* Primary Role */}
          <div>
            <div className="text-sm text-gray-500 mb-2">Główne role:</div>
            <div className="flex flex-wrap gap-2">
              {talent.role.split('/').map((role, idx) => (
                <Badge key={idx} className="bg-red-600 text-white">
                  {role.trim()}
                </Badge>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <div className="text-sm text-gray-500 mb-2">Umiejętności:</div>
            <div className="grid grid-cols-2 gap-3">
              {talent.skills.map((skill, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm">{skill}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Contact Information */}
      <Card className="p-6">
        <h3 className="text-gray-900 mb-4">Dane kontaktowe</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Mail className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Email</div>
              <div className="text-gray-900">{talent.name.toLowerCase().replace(' ', '.')}@hitro.app</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <Phone className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Telefon</div>
              <div className="text-gray-900">+48 123 456 789</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pink-50 rounded-lg flex items-center justify-center">
              <Instagram className="w-5 h-5 text-pink-600" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Instagram</div>
              <a 
                href={`https://instagram.com/${talent.name.toLowerCase().replace(' ', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline flex items-center gap-1"
              >
                @{talent.name.toLowerCase().replace(' ', '')}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Linkedin className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-sm text-gray-500">LinkedIn</div>
              <a 
                href={`https://linkedin.com/in/${talent.name.toLowerCase().replace(' ', '-')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline flex items-center gap-1"
              >
                {talent.name}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </Card>

      {/* Client Facing Badge */}
      {talent.role.includes('Director') || talent.role.includes('Producer') ? (
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
            <div>
              <div className="text-green-900">Client-Facing</div>
              <div className="text-sm text-green-700">
                Ten talent może bezpośrednio komunikować się z klientami
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Admin Only - Internal Notes */}
      {viewMode === 'ADMIN' && (
        <Card className="p-6 bg-red-50 border-red-200">
          <h3 className="text-red-900 mb-3 flex items-center gap-2">
            <Award className="w-5 h-5" />
            Notatki wewnętrzne (Admin Only)
          </h3>
          <textarea
            className="w-full p-3 border border-red-200 rounded-lg text-gray-700"
            rows={4}
            placeholder="Dodaj notatki administracyjne..."
            defaultValue="Świetny talent, zawsze na czas. Polecam do projektów premium."
          />
        </Card>
      )}
    </div>
  );
}

// Availability Tab
function AvailabilityTab({ talent, viewMode }: { talent: TalentProfile; viewMode: ViewMode }) {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Card className="p-6">
        <h3 className="text-gray-900 mb-4">Dostępność czasowa</h3>
        
        {/* Warning if no availability set */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-orange-900 font-medium">Dostępność nie jest w pełni skonfigurowana</div>
              <div className="text-sm text-orange-700 mt-1">
                Ten talent nie ma pełnej dostępności. Uzupełnij ją, aby system mógł automatycznie dopasowywać do projektów.
              </div>
              {viewMode === 'ADMIN' && (
                <Button size="sm" className="mt-3">
                  Uzupełnij dostępność
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Calendar View Placeholder */}
        <div className="border border-gray-200 rounded-lg p-8 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">Kalendarz dostępności</p>
          <p className="text-sm text-gray-400 max-w-md mx-auto">
            Tutaj będzie wyświetlany szczegółowy kalendarz z godzinami dostępności, zajętymi slotami i projektami w toku.
          </p>
        </div>

        {/* Work Preferences */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-500 mb-2">Preferowane godziny</div>
            <div className="text-gray-900">9:00 - 18:00</div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-500 mb-2">Weekendy</div>
            <div className="text-gray-900">Dostępny</div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-500 mb-2">Strefa czasowa</div>
            <div className="text-gray-900">Europe/Warsaw (UTC+1)</div>
          </div>
        </div>
      </Card>

      {/* Travel Radius */}
      <Card className="p-6">
        <h3 className="text-gray-900 mb-4">Zasięg dojazdu</h3>
        <div className="flex items-center gap-4">
          <MapPin className="w-8 h-8 text-red-600" />
          <div>
            <div className="text-gray-900">{talent.maxDistance} km promień</div>
            <div className="text-sm text-gray-500">
              Talent jest dostępny w promieniu {talent.maxDistance} km od {talent.location?.address?.split(',')[0] || 'Warszawy'}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Gear Tab
function GearTab({ talent, viewMode }: { talent: TalentProfile; viewMode: ViewMode }) {
  const [showGearRentalModal, setShowGearRentalModal] = useState(false);
  const [selectedGearForRental, setSelectedGearForRental] = useState<string[]>([]);
  
  // Mock gear data
  const gearItems = [
    { id: '1', category: 'Camera', name: 'RED Komodo 6K', description: 'Cinema camera with RAW recording', isOwned: true, availableForRental: true, rentalRate: 1500 },
    { id: '2', category: 'Lens', name: 'Sigma Art Cine Set (18-35, 50-100)', description: 'Full frame cinema lenses', isOwned: true, availableForRental: true, rentalRate: 800 },
    { id: '3', category: 'Lighting', name: 'Aputure 300d II x2', description: 'LED daylight lights', isOwned: false, availableForRental: false, rentalRate: 0 },
    { id: '4', category: 'Audio', name: 'Sennheiser MKH 416', description: 'Shotgun microphone', isOwned: true, availableForRental: false, rentalRate: 0 },
    { id: '5', category: 'Accessories', name: 'DJI Ronin RS3 Pro', description: 'Gimbal stabilizer', isOwned: true, availableForRental: true, rentalRate: 400 },
  ];

  const handleGearRentalRequest = (data: GearRentalFormData) => {
    console.log('Gear Rental Request created:', data);
    toast.success('Gear Rental Request utworzony');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-900">Sprzęt filmowy</h3>
          <Badge variant="outline" className="text-sm">
            {gearItems.length} elementów
          </Badge>
        </div>

        <div className="space-y-3">
          {gearItems.map(item => (
            <div key={item.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-red-300 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Camera className="w-5 h-5 text-gray-500" />
                    <div>
                      <div className="text-gray-900 font-medium">{item.name}</div>
                      <div className="text-sm text-gray-500">{item.description}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-3">
                    <Badge variant="outline" className="text-xs">
                      {item.category}
                    </Badge>
                    {item.isOwned && (
                      <Badge className="bg-green-100 text-green-700 text-xs">
                        Własny sprzęt
                      </Badge>
                    )}
                    {item.availableForRental && (
                      <Badge className="bg-blue-100 text-blue-700 text-xs">
                        Dostępny do wynajmu
                      </Badge>
                    )}
                    {viewMode !== 'CLIENT' && item.availableForRental && (
                      <span className="text-sm text-gray-600">
                        {item.rentalRate} PLN/dzień
                      </span>
                    )}
                  </div>
                </div>

                {/* Admin Actions */}
                {viewMode === 'ADMIN' && (
                  <div className="flex flex-col gap-2">
                    {item.availableForRental && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setSelectedGearForRental([item.id]);
                          setShowGearRentalModal(true);
                        }}
                      >
                        Wynajmij sprzęt
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      Dodaj do projektu
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Gear Rental Request Info */}
      {viewMode === 'ADMIN' && (
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="text-blue-900 mb-3">💡 Wynajem sprzętu</h3>
          <p className="text-sm text-blue-700 mb-4">
            Możesz utworzyć zapytanie o wynajem sprzętu bez przypisywania talentu do projektu.
            Request zostanie wysłany do talentu do akceptacji.
          </p>
          <Button 
            size="sm" 
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => {
              setSelectedGearForRental([]);
              setShowGearRentalModal(true);
            }}
          >
            Utwórz Gear Rental Request
          </Button>
        </Card>
      )}

      {/* Gear Rental Modal */}
      {showGearRentalModal && (
        <CreateGearRentalModal
          talent={talent}
          preselectedGearIds={selectedGearForRental}
          onClose={() => {
            setShowGearRentalModal(false);
            setSelectedGearForRental([]);
          }}
          onSubmit={handleGearRentalRequest}
        />
      )}
    </div>
  );
}

// Performance Tab
function PerformanceTab({ talent, viewMode }: { talent: TalentProfile; viewMode: ViewMode }) {
  // Mock project history
  const projects = [
    { id: '1', name: 'Nike Air Max Campaign', client: 'Nike Poland', role: 'Director & DoP', status: 'completed', onTime: true, rating: 5 },
    { id: '2', name: 'Product Launch Video', client: 'Adidas', role: 'Camera Operator', status: 'completed', onTime: true, rating: 5 },
    { id: '3', name: 'Social Media Series', client: 'Red Bull', role: 'Director', status: 'in-progress', onTime: true, rating: null },
    { id: '4', name: 'Corporate Video', client: 'Microsoft', role: 'DoP', status: 'completed', onTime: false, rating: 4 },
  ];

  const completedProjects = projects.filter(p => p.status === 'completed');
  const onTimePercentage = Math.round((completedProjects.filter(p => p.onTime).length / completedProjects.length) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Performance Metrics - Admin Only */}
      {viewMode === 'ADMIN' && (
        <Card className="p-6">
          <h3 className="text-gray-900 mb-4">Metryki jakości (Admin Only)</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-green-50 rounded-lg text-center">
              <div className="text-3xl text-green-600 mb-1">{onTimePercentage}%</div>
              <div className="text-sm text-gray-600">On-time delivery</div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg text-center">
              <div className="text-3xl text-blue-600 mb-1">{completedProjects.length}</div>
              <div className="text-sm text-gray-600">Zakończone projekty</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg text-center">
              <div className="text-3xl text-purple-600 mb-1">
                {(completedProjects.reduce((acc, p) => acc + (p.rating || 0), 0) / completedProjects.length).toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">Średnia ocena</div>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg text-center">
              <div className="text-3xl text-orange-600 mb-1">85</div>
              <div className="text-sm text-gray-600">Reliability Score</div>
            </div>
          </div>

          {/* On-time Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Terminowość wykonania zadań</span>
              <span className="text-sm text-gray-900">{onTimePercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all"
                style={{ width: `${onTimePercentage}%` }}
              />
            </div>
          </div>
        </Card>
      )}

      {/* Project History */}
      <Card className="p-6">
        <h3 className="text-gray-900 mb-4">Historia projektów</h3>
        <div className="space-y-3">
          {projects.map(project => (
            <div key={project.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="text-gray-900 font-medium">{project.name}</div>
                  <div className="text-sm text-gray-500 mt-1">{project.client}</div>
                  <div className="flex items-center gap-3 mt-2">
                    <Badge variant="outline" className="text-xs">
                      {project.role}
                    </Badge>
                    <Badge 
                      className={
                        project.status === 'completed' 
                          ? 'bg-green-100 text-green-700 text-xs'
                          : 'bg-blue-100 text-blue-700 text-xs'
                      }
                    >
                      {project.status === 'completed' ? 'Zakończony' : 'W toku'}
                    </Badge>
                    {project.status === 'completed' && (
                      <>
                        {project.onTime ? (
                          <Badge className="bg-green-100 text-green-700 text-xs">
                            ✓ Na czas
                          </Badge>
                        ) : (
                          <Badge className="bg-orange-100 text-orange-700 text-xs">
                            ⚠ Opóźnienie
                          </Badge>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {project.rating && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm">{project.rating}/5</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// Reviews Tab
function ReviewsTab({ talent, viewMode }: { talent: TalentProfile; viewMode: ViewMode }) {
  // Mock reviews
  const adminReviews = [
    { id: '1', date: '2024-01-15', project: 'Nike Campaign', rating: 5, comment: 'Świetna komunikacja, bardzo profesjonalne podejście', tags: ['komunikacja', 'jakość', 'terminowość'], author: 'Admin' },
    { id: '2', date: '2024-02-20', project: 'Adidas Video', rating: 5, comment: 'Doskonała jakość obrazu, kreatywne podejście', tags: ['jakość obrazu', 'kreatywność'], author: 'Admin' },
  ];

  const clientReviews = [
    { id: '1', rating: 5, comment: 'Świetna współpraca, materiał dostarczony przed terminem!', isPublic: true },
    { id: '2', rating: 4, comment: 'Bardzo dobry profesjonalista, polecam', isPublic: true },
    { id: '3', rating: 5, comment: 'Excellent work, will work again', isPublic: true },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Overall Rating */}
      <Card className="p-6">
        <div className="text-center">
          <div className="text-5xl text-gray-900 mb-2">{talent.rating.toFixed(1)}</div>
          <div className="flex items-center justify-center gap-1 mb-2">
            {[1, 2, 3, 4, 5].map(i => (
              <Star 
                key={i} 
                className={`w-6 h-6 ${i <= talent.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
              />
            ))}
          </div>
          <div className="text-gray-500">
            Na podstawie {clientReviews.length} opinii klientów
          </div>
        </div>
      </Card>

      {/* Admin Reviews - Admin Only */}
      {viewMode === 'ADMIN' && (
        <Card className="p-6">
          <h3 className="text-red-900 mb-4">Opinie wewnętrzne (Admin Only)</h3>
          <div className="space-y-4">
            {adminReviews.map(review => (
              <div key={review.id} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-gray-900 font-medium">{review.project}</div>
                    <div className="text-sm text-gray-500">{new Date(review.date).toLocaleDateString('pl-PL')}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm">{review.rating}/5</span>
                  </div>
                </div>
                <p className="text-gray-700 mb-3">{review.comment}</p>
                <div className="flex flex-wrap gap-2">
                  {review.tags.map((tag, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {viewMode === 'ADMIN' && (
            <Button size="sm" variant="outline" className="mt-4">
              Dodaj opinię wewnętrzną
            </Button>
          )}
        </Card>
      )}

      {/* Client Reviews - Public */}
      <Card className="p-6">
        <h3 className="text-gray-900 mb-4">Opinie klientów</h3>
        <div className="space-y-4">
          {clientReviews.map(review => (
            <div key={review.id} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-1 mb-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                  />
                ))}
                {viewMode === 'ADMIN' && review.isPublic && (
                  <Badge variant="outline" className="ml-2 text-xs text-green-700">
                    Publiczna
                  </Badge>
                )}
              </div>
              <p className="text-gray-700">{review.comment}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// Actions Tab - Admin Only
function ActionsTab({ talent }: { talent: TalentProfile }) {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-gray-900 mb-2">Zaproś do projektu</h3>
            <p className="text-sm text-gray-600 mb-4">
              Przypisz talent do konkretnego projektu. System sprawdzi dostępność i potencjalne konflikty kalendarzowe.
            </p>
            <Button>
              Wybierz projekt...
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Zap className="w-6 h-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-gray-900 mb-2">Zaproponuj jako zamiennika</h3>
            <p className="text-sm text-gray-600 mb-4">
              Podmień innego talentu w już trwającym projekcie. System sprawdzi konflikty i przeniesie zadania.
            </p>
            <Button variant="outline">
              Wybierz projekt do podmiany...
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Camera className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-gray-900 mb-2">Wynajmij wyłącznie sprzęt</h3>
            <p className="text-sm text-gray-600 mb-4">
              Utwórz zapytanie o wynajem sprzętu bez przypisywania talentu do projektu.
            </p>
            <Button variant="outline">
              Utwórz Gear Rental Request
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <MessageSquare className="w-6 h-6 text-orange-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-gray-900 mb-2">Wyślij wiadomość</h3>
            <p className="text-sm text-gray-600 mb-4">
              Otwórz chat z talentem w kontekście konkretnego projektu.
            </p>
            <Button variant="outline">
              Otwórz chat...
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}