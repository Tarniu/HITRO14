import { X, Star, MapPin, Mail, Phone, Award, CheckCircle, ExternalLink, Briefcase, Calendar } from 'lucide-react';
import { mockTalents } from '../../data/mockTalents';

type TalentDetailDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  talentId: string;
  language?: 'pl' | 'en';
  showTasksInProject?: boolean;
  projectTasks?: Array<{ id: string; name: string; requiredRoles: string[] }>;
};

export function TalentDetailDrawer({
  isOpen,
  onClose,
  talentId,
  language = 'en',
  showTasksInProject = false,
  projectTasks = []
}: TalentDetailDrawerProps) {
  if (!isOpen) return null;

  const talent = mockTalents.find(t => t.id === talentId);

  if (!talent) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full p-6">
          <p className="text-gray-900">
            {language === 'pl' ? 'Talent nie znaleziony' : 'Talent not found'}
          </p>
          <button onClick={onClose} className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-lg">
            {language === 'pl' ? 'Zamknij' : 'Close'}
          </button>
        </div>
      </div>
    );
  }

  // Filter tasks for this talent if showing project tasks
  const talentTasks = showTasksInProject 
    ? projectTasks.filter(t => (t as any).ownerTalentId === talent.id)
    : [];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-6 flex items-start justify-between text-white rounded-t-2xl z-10">
          <div className="flex items-start gap-4 flex-1">
            <img
              src={talent.avatar}
              alt={talent.name}
              className="w-20 h-20 rounded-full border-4 border-white shadow-lg object-cover"
            />
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-1">{talent.name}</h2>
              <p className="text-purple-100 mb-3">{talent.role}</p>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-white" />
                  <span className="font-semibold">{talent.rating}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4" />
                  <span>{talent.completedJobs} {language === 'pl' ? 'projektów' : 'projects'}</span>
                </div>
                {talent.location?.address && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    <span>{talent.location.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Rate Card */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {language === 'pl' ? 'Stawka godzinowa' : 'Hourly Rate'}
                </p>
                <p className="text-3xl font-bold text-gray-900">${talent.rate}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* Bio */}
          {talent.bio && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {language === 'pl' ? 'O mnie' : 'About'}
              </h3>
              <p className="text-gray-700 leading-relaxed">{talent.bio}</p>
            </div>
          )}

          {/* Skills */}
          {talent.skills && talent.skills.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {language === 'pl' ? 'Umiejętności' : 'Skills'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {talent.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 bg-purple-100 text-purple-800 rounded-lg text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tasks in this project - only if showTasksInProject is true */}
          {showTasksInProject && talentTasks.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {language === 'pl' ? 'Zadania w tym projekcie' : 'Tasks in this Project'}
              </h3>
              <div className="space-y-2">
                {talentTasks.map(task => (
                  <div key={task.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="font-medium text-gray-900">{task.name}</p>
                    {task.requiredRoles && task.requiredRoles.length > 0 && (
                      <p className="text-sm text-gray-600 mt-1">{task.requiredRoles.join(', ')}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contact Information */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              {language === 'pl' ? 'Kontakt' : 'Contact'}
            </h3>
            <div className="space-y-3">
              {talent.email && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Mail className="w-4 h-4 text-blue-600" />
                  </div>
                  <a
                    href={`mailto:${talent.email}`}
                    className="text-blue-600 hover:underline"
                  >
                    {talent.email}
                  </a>
                </div>
              )}
              {talent.phone && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Phone className="w-4 h-4 text-green-600" />
                  </div>
                  <a
                    href={`tel:${talent.phone}`}
                    className="text-green-600 hover:underline"
                  >
                    {talent.phone}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Portfolio Links */}
          {(talent.portfolioUrl || talent.showreelUrl) && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {language === 'pl' ? 'Portfolio' : 'Portfolio'}
              </h3>
              <div className="space-y-2">
                {talent.portfolioUrl && (
                  <a
                    href={talent.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{language === 'pl' ? 'Zobacz portfolio' : 'View Portfolio'}</span>
                  </a>
                )}
                {talent.showreelUrl && (
                  <a
                    href={talent.showreelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{language === 'pl' ? 'Zobacz showreel' : 'View Showreel'}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Verification Badge */}
          {talent.verifiedAt && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-900">
                    {language === 'pl' ? 'Zweryfikowany przez HITRO' : 'Verified by HITRO'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {language === 'pl'
                      ? `Zweryfikowano: ${new Date(talent.verifiedAt).toLocaleDateString('pl-PL')}`
                      : `Verified: ${new Date(talent.verifiedAt).toLocaleDateString('en-US')}`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Performance Stats */}
          {talent.tasksTotal && talent.tasksTotal > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {language === 'pl' ? 'Statystyki wykonania' : 'Performance Stats'}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-gray-900">{talent.tasksTotal}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {language === 'pl' ? 'Zadań' : 'Tasks'}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-green-900">{talent.tasksDoneOnTime}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {language === 'pl' ? 'Na czas' : 'On Time'}
                  </p>
                </div>
                {talent.tasksDoneLate !== undefined && (
                  <div className="bg-orange-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-orange-900">{talent.tasksDoneLate}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {language === 'pl' ? 'Opóźnione' : 'Late'}
                    </p>
                  </div>
                )}
                {talent.avgDelayDays !== undefined && (
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-blue-900">{talent.avgDelayDays.toFixed(1)}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {language === 'pl' ? 'Śr. opóźn. (dni)' : 'Avg Delay (days)'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Availability (if exists) */}
          {talent.availability && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {language === 'pl' ? 'Dostępność' : 'Availability'}
              </h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-blue-900">
                  <Calendar className="w-5 h-5" />
                  <span className="text-sm">
                    {language === 'pl' 
                      ? 'Dostępny zgodnie z harmonogramem projektu' 
                      : 'Available according to project schedule'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200 rounded-b-2xl">
          <button
            onClick={onClose}
            className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            {language === 'pl' ? 'Zamknij' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
