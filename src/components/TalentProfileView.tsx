import { TalentProfile, TALENT_ROLE_LABELS, SKILL_LEVEL_LABELS } from '../types/userProfile';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  User,
  MapPin,
  Languages,
  Star,
  Award,
  Camera,
  Clock,
  Calendar,
  Globe,
  Edit,
  CheckCircle,
  Briefcase,
} from 'lucide-react';
import { motion } from 'motion/react';

type TalentProfileViewProps = {
  profile: TalentProfile;
  language?: 'pl' | 'en';
  isOwnProfile?: boolean;
  onEdit?: () => void;
};

export function TalentProfileView({
  profile,
  language = 'pl',
  isOwnProfile = false,
  onEdit,
}: TalentProfileViewProps) {
  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      basicInfo: { pl: 'Dane podstawowe', en: 'Basic Information' },
      skillsAndRoles: { pl: 'Umiejętności i role', en: 'Skills & Roles' },
      equipment: { pl: 'Sprzęt', en: 'Equipment' },
      availability: { pl: 'Dostępność i tryb pracy', en: 'Availability & Work Mode' },
      reputation: { pl: 'Historia i reputacja', en: 'History & Reputation' },
      portfolio: { pl: 'Portfolio', en: 'Portfolio' },
      clientFacing: { pl: 'Kontakt z klientem', en: 'Client-Facing' },
      yes: { pl: 'Tak', en: 'Yes' },
      no: { pl: 'Nie', en: 'No' },
      projects: { pl: 'Projektów', en: 'Projects' },
      rating: { pl: 'Ocena', en: 'Rating' },
      verified: { pl: 'Zweryfikowany', en: 'Verified' },
      cameras: { pl: 'Kamery', en: 'Cameras' },
      lenses: { pl: 'Obiektywy', en: 'Lenses' },
      lighting: { pl: 'Światło', en: 'Lighting' },
      audio: { pl: 'Audio', en: 'Audio' },
      other: { pl: 'Inne', en: 'Other' },
      workHours: { pl: 'Preferowane godziny', en: 'Preferred Hours' },
      weekends: { pl: 'Weekendy', en: 'Weekends' },
      travel: { pl: 'Wyjazdy', en: 'Travel' },
      remoteWork: { pl: 'Praca zdalna', en: 'Remote Work' },
      available: { pl: 'Dostępny', en: 'Available' },
      notAvailable: { pl: 'Niedostępny', en: 'Not Available' },
      viewPortfolio: { pl: 'Zobacz portfolio', en: 'View Portfolio' },
      viewShowreel: { pl: 'Zobacz showreel', en: 'View Showreel' },
      edit: { pl: 'Edytuj profil', en: 'Edit Profile' },
      day: { pl: 'Dzień', en: 'Day' },
      night: { pl: 'Noc', en: 'Night' },
      flexible: { pl: 'Elastycznie', en: 'Flexible' },
      local: { pl: 'Lokalnie', en: 'Local' },
      national: { pl: 'Kraj', en: 'National' },
      international: { pl: 'Międzynarodowo', en: 'International' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            {/* Profile Picture */}
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
              {profile.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt={profile.firstName}
                  className="w-full h-full object-cover"
                />
              ) : (
                `${profile.firstName[0]}${profile.lastName[0]}`
              )}
            </div>

            {/* Name & Basic Info */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold">
                  {profile.firstName} {profile.lastName}
                </h1>
                {profile.verified && (
                  <Badge className="bg-green-600 text-white">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {t('verified')}
                  </Badge>
                )}
              </div>

              {profile.pseudonym && (
                <p className="text-gray-600 mb-2">aka "{profile.pseudonym}"</p>
              )}

              <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                {profile.city && profile.country && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {profile.city}, {profile.country}
                  </div>
                )}
                {profile.languages && profile.languages.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Languages className="w-4 h-4" />
                    {profile.languages.join(', ')}
                  </div>
                )}
              </div>

              {profile.bio && <p className="text-gray-700 mt-3 max-w-2xl">{profile.bio}</p>}
            </div>
          </div>

          {isOwnProfile && onEdit && (
            <Button onClick={onEdit} variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              {t('edit')}
            </Button>
          )}
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <Badge
            className={
              profile.status === 'active'
                ? 'bg-green-100 text-green-800'
                : profile.status === 'on_break'
                ? 'bg-orange-100 text-orange-800'
                : 'bg-gray-100 text-gray-800'
            }
          >
            {profile.status === 'active'
              ? t('available')
              : profile.status === 'on_break'
              ? 'On Break'
              : t('notAvailable')}
          </Badge>

          {profile.clientFacing && (
            <Badge className="bg-blue-100 text-blue-800">
              <User className="w-3 h-3 mr-1" />
              {t('clientFacing')}: {t('yes')}
            </Badge>
          )}
        </div>
      </Card>

      {/* Skills & Roles */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-600" />
          {t('skillsAndRoles')}
        </h2>

        {/* Roles */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-600 mb-2">
            {language === 'pl' ? 'Role:' : 'Roles:'}
          </p>
          <div className="flex flex-wrap gap-2">
            {profile.roles.map((role) => (
              <Badge key={role} className="bg-indigo-100 text-indigo-800">
                <span className="mr-1">{TALENT_ROLE_LABELS[role].icon}</span>
                {TALENT_ROLE_LABELS[role][language]}
              </Badge>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div>
          <p className="text-sm font-semibold text-gray-600 mb-3">
            {language === 'pl' ? 'Umiejętności:' : 'Skills:'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {profile.skills.map((skill, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-1">
                  <p className="font-semibold text-sm">{skill.name}</p>
                  {skill.verified && (
                    <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                      <CheckCircle className="w-3 h-3" />
                      {t('verified')}
                    </p>
                  )}
                </div>
                <Badge className={SKILL_LEVEL_LABELS[skill.level].color}>
                  {'⭐'.repeat(skill.level)}
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>
      </Card>

      {/* Equipment */}
      {profile.equipment && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Camera className="w-5 h-5 text-indigo-600" />
            {t('equipment')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.equipment.cameras && profile.equipment.cameras.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  📹 {t('cameras')}
                </p>
                <ul className="space-y-1">
                  {profile.equipment.cameras.map((item, index) => (
                    <li key={index} className="text-sm text-gray-700 pl-4">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {profile.equipment.lenses && profile.equipment.lenses.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  🔭 {t('lenses')}
                </p>
                <ul className="space-y-1">
                  {profile.equipment.lenses.map((item, index) => (
                    <li key={index} className="text-sm text-gray-700 pl-4">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {profile.equipment.lighting && profile.equipment.lighting.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  💡 {t('lighting')}
                </p>
                <ul className="space-y-1">
                  {profile.equipment.lighting.map((item, index) => (
                    <li key={index} className="text-sm text-gray-700 pl-4">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {profile.equipment.audio && profile.equipment.audio.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  🎙️ {t('audio')}
                </p>
                <ul className="space-y-1">
                  {profile.equipment.audio.map((item, index) => (
                    <li key={index} className="text-sm text-gray-700 pl-4">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {profile.equipment.other && profile.equipment.other.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  🛠️ {t('other')}
                </p>
                <ul className="space-y-1">
                  {profile.equipment.other.map((item, index) => (
                    <li key={index} className="text-sm text-gray-700 pl-4">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Work Preferences */}
      {profile.workPreferences && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            {t('availability')}
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {profile.workPreferences.preferredHours && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">{t('workHours')}</p>
                <p className="font-semibold">
                  {profile.workPreferences.preferredHours === 'day'
                    ? t('day')
                    : profile.workPreferences.preferredHours === 'night'
                    ? t('night')
                    : t('flexible')}
                </p>
              </div>
            )}

            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">{t('weekends')}</p>
              <p className="font-semibold">
                {profile.workPreferences.weekendsAvailable ? t('yes') : t('no')}
              </p>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">{t('remoteWork')}</p>
              <p className="font-semibold">
                {profile.workPreferences.remoteWork ? t('yes') : t('no')}
              </p>
            </div>

            {profile.workPreferences.travelWillingness && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">{t('travel')}</p>
                <p className="font-semibold">
                  {profile.workPreferences.travelWillingness === 'local'
                    ? t('local')
                    : profile.workPreferences.travelWillingness === 'national'
                    ? t('national')
                    : t('international')}
                </p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Reputation */}
      {profile.reputation && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-indigo-600" />
            {t('reputation')}
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-indigo-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-indigo-600">
                {profile.reputation.totalProjects}
              </p>
              <p className="text-sm text-gray-600">{t('projects')}</p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-green-600">
                {profile.reputation.completedProjects}
              </p>
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'Ukończonych' : 'Completed'}
              </p>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg text-center">
              <div className="flex items-center justify-center gap-1">
                <p className="text-3xl font-bold text-yellow-600">
                  {profile.reputation.averageRating.toFixed(1)}
                </p>
                <Star className="w-6 h-6 text-yellow-600 fill-current" />
              </div>
              <p className="text-sm text-gray-600">{t('rating')}</p>
            </div>
          </div>

          {profile.reputation.highlights && profile.reputation.highlights.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-2">Highlights:</p>
              <div className="flex flex-wrap gap-2">
                {profile.reputation.highlights.map((highlight, index) => (
                  <Badge key={index} variant="outline">
                    {highlight}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {profile.reputation.badges && profile.reputation.badges.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-600 mb-2">
                {language === 'pl' ? 'Odznaki:' : 'Badges:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {profile.reputation.badges.map((badge) => (
                  <Badge key={badge.id} className="bg-purple-100 text-purple-800">
                    <span className="mr-1">{badge.icon}</span>
                    {badge.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Portfolio & Social */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5 text-indigo-600" />
          {t('portfolio')}
        </h2>

        <div className="flex flex-wrap gap-3">
          {profile.portfolioUrl && (
            <Button
              onClick={() => window.open(profile.portfolioUrl, '_blank')}
              variant="outline"
            >
              <Briefcase className="w-4 h-4 mr-2" />
              {t('viewPortfolio')}
            </Button>
          )}

          {profile.showreelUrl && (
            <Button
              onClick={() => window.open(profile.showreelUrl, '_blank')}
              className="bg-indigo-600 text-white"
            >
              <Camera className="w-4 h-4 mr-2" />
              {t('viewShowreel')}
            </Button>
          )}

          {profile.socialMedia?.instagram && (
            <Button
              onClick={() => window.open(profile.socialMedia?.instagram, '_blank')}
              variant="outline"
            >
              📸 Instagram
            </Button>
          )}

          {profile.socialMedia?.vimeo && (
            <Button
              onClick={() => window.open(profile.socialMedia?.vimeo, '_blank')}
              variant="outline"
            >
              🎬 Vimeo
            </Button>
          )}

          {profile.socialMedia?.youtube && (
            <Button
              onClick={() => window.open(profile.socialMedia?.youtube, '_blank')}
              variant="outline"
            >
              📺 YouTube
            </Button>
          )}

          {profile.socialMedia?.linkedin && (
            <Button
              onClick={() => window.open(profile.socialMedia?.linkedin, '_blank')}
              variant="outline"
            >
              💼 LinkedIn
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
