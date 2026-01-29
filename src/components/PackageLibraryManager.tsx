import { useState, useMemo } from 'react';
import { Package } from '../App';
import { packages as initialPackages } from '../data/packages';
import { PackageEditorModal } from './PackageEditorModal';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Package as PackageIcon,
  DollarSign,
  Clock,
  CheckCircle,
  Video,
  Camera,
  TrendingUp,
} from 'lucide-react';

type PackageLibraryManagerProps = {
  allPackages: Package[];
  setAllPackages: (packages: Package[]) => void;
};

export function PackageLibraryManager({ allPackages = [], setAllPackages }: PackageLibraryManagerProps) {
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [expandedPackageId, setExpandedPackageId] = useState<string | null>(null);

  // Filter packages
  const filteredPackages = useMemo(() => {
    if (!allPackages || allPackages.length === 0) return [];
    return allPackages.filter(pkg => {
      const matchesSearch =
        searchQuery === '' ||
        pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.styles.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
        pkg.vibes.some(v => v.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesType = selectedType === 'all' || pkg.type === selectedType;

      return matchesSearch && matchesType;
    });
  }, [allPackages, searchQuery, selectedType]);

  // CRUD Handlers
  const handleSavePackage = (pkg: Package) => {
    if (isCreatingNew) {
      setAllPackages([...allPackages, pkg]);
      console.log('✅ Created new package:', pkg);
    } else {
      setAllPackages(allPackages.map(p => (p.id === pkg.id ? pkg : p)));
      console.log('✅ Updated package:', pkg);
    }
    setIsCreatingNew(false);
    setEditingPackage(null);
  };

  const handleEditPackage = (pkg: Package, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPackage(pkg);
    setIsCreatingNew(false);
  };

  const handleDeletePackage = (pkg: Package, e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      window.confirm(
        `Are you sure you want to delete "${pkg.name}"?\n\nThis will not affect existing orders using this package.`
      )
    ) {
      setAllPackages(allPackages.filter(p => p.id !== pkg.id));
      console.log('🗑️ Deleted package:', pkg);
    }
  };

  const handleCreateNew = () => {
    setIsCreatingNew(true);
    setEditingPackage(null);
  };

  const handlePackageClick = (pkg: Package) => {
    setExpandedPackageId(expandedPackageId === pkg.id ? null : pkg.id);
  };

  // Stats
  const stats = useMemo(() => {
    return {
      total: allPackages.length,
      video: allPackages.filter(p => p.type === 'video').length,
      photo: allPackages.filter(p => p.type === 'photo').length,
      avgPrice: Math.round(
        allPackages.reduce((sum, p) => sum + p.price, 0) / allPackages.length
      ),
      totalTasks: allPackages.reduce((sum, p) => sum + p.defaultTasks.length, 0),
    };
  }, [allPackages]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
            <PackageIcon className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-gray-900">Package Library</h2>
            <p className="text-sm text-gray-600">
              {filteredPackages.length} of {allPackages.length} packages
            </p>
          </div>
        </div>
        <Button onClick={handleCreateNew}>
          <Plus className="w-4 h-4 mr-2" />
          New Package
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        <Card className="p-4 text-center">
          <PackageIcon className="w-6 h-6 text-gray-400 mx-auto mb-2" />
          <p className="text-2xl text-gray-900">{stats.total}</p>
          <p className="text-xs text-gray-600">Total Packages</p>
        </Card>
        <Card className="p-4 text-center">
          <Video className="w-6 h-6 text-blue-500 mx-auto mb-2" />
          <p className="text-2xl text-gray-900">{stats.video}</p>
          <p className="text-xs text-gray-600">Video Packages</p>
        </Card>
        <Card className="p-4 text-center">
          <Camera className="w-6 h-6 text-green-500 mx-auto mb-2" />
          <p className="text-2xl text-gray-900">{stats.photo}</p>
          <p className="text-xs text-gray-600">Photo Packages</p>
        </Card>
        <Card className="p-4 text-center">
          <DollarSign className="w-6 h-6 text-purple-500 mx-auto mb-2" />
          <p className="text-2xl text-gray-900">{stats.avgPrice.toLocaleString()}</p>
          <p className="text-xs text-gray-600">Avg Price (PLN)</p>
        </Card>
        <Card className="p-4 text-center">
          <CheckCircle className="w-6 h-6 text-orange-500 mx-auto mb-2" />
          <p className="text-2xl text-gray-900">{stats.totalTasks}</p>
          <p className="text-xs text-gray-600">Total Tasks</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search packages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="video">Video Production</option>
              <option value="photo">Photo Shoot</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredPackages.length === 0 ? (
          <Card className="p-12 text-center">
            <PackageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No packages found</p>
            <p className="text-sm text-gray-500 mt-1">
              Try adjusting your filters or create a new package
            </p>
          </Card>
        ) : (
          filteredPackages.map((pkg) => (
            <Card
              key={pkg.id}
              className="p-6 hover:shadow-md transition-all cursor-pointer"
              onClick={() => handlePackageClick(pkg)}
            >
              <div className="flex items-start gap-6">
                {/* Icon */}
                <div className="pt-1">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      pkg.type === 'video'
                        ? 'bg-blue-50 text-blue-600'
                        : 'bg-green-50 text-green-600'
                    }`}
                  >
                    {pkg.type === 'video' ? (
                      <Video className="w-6 h-6" />
                    ) : (
                      <Camera className="w-6 h-6" />
                    )}
                  </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-gray-900">{pkg.name}</h3>
                        <Badge
                          variant="secondary"
                          className={
                            pkg.type === 'video'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                          }
                        >
                          {pkg.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{pkg.description}</p>

                      {/* Quick Info */}
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{pkg.duration} days</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          <span>{pkg.defaultTasks.length} tasks</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          <span>{pkg.deliverables.length} deliverables</span>
                        </div>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Starting at</p>
                      <p className="text-2xl text-gray-900">
                        {pkg.price.toLocaleString()}
                        <span className="text-sm text-gray-600 ml-1">PLN</span>
                      </p>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {pkg.styles.slice(0, 3).map((style) => (
                      <Badge key={style} variant="secondary" className="text-xs">
                        {style}
                      </Badge>
                    ))}
                    {pkg.styles.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{pkg.styles.length - 3} more
                      </Badge>
                    )}
                  </div>

                  {/* Expanded Details */}
                  {expandedPackageId === pkg.id && (
                    <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
                      {/* Deliverables */}
                      <div>
                        <p className="text-sm text-gray-700 mb-2">Deliverables:</p>
                        <ul className="text-sm text-gray-600 space-y-1 ml-4">
                          {pkg.deliverables.map((item, idx) => (
                            <li key={idx} className="list-disc">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Styles & Vibes */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-700 mb-2">Styles:</p>
                          <div className="flex flex-wrap gap-1">
                            {pkg.styles.map((style) => (
                              <Badge key={style} variant="secondary" className="text-xs">
                                {style}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-700 mb-2">Vibes:</p>
                          <div className="flex flex-wrap gap-1">
                            {pkg.vibes.map((vibe) => (
                              <Badge key={vibe} variant="secondary" className="text-xs">
                                {vibe}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Default Tasks Summary */}
                      {pkg.defaultTasks.length > 0 && (
                        <div>
                          <p className="text-sm text-gray-700 mb-2">
                            Default Tasks ({pkg.defaultTasks.length}):
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {pkg.defaultTasks.map((task) => (
                              <div
                                key={task.id}
                                className="text-xs p-2 bg-gray-50 rounded border border-gray-200"
                              >
                                <p className="text-gray-900">{task.name}</p>
                                <p className="text-gray-600">
                                  {task.roleNeeded} · {task.durationEstimateHours}h
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => handleEditPackage(pkg, e)}
                        >
                          <Edit2 className="w-3 h-3 mr-2" />
                          Edit Package
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={(e) => handleDeletePackage(pkg, e)}
                        >
                          <Trash2 className="w-3 h-3 mr-2" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Editor Modal */}
      {(isCreatingNew || editingPackage) && (
        <PackageEditorModal
          pkg={editingPackage}
          onSave={handleSavePackage}
          onClose={() => {
            setIsCreatingNew(false);
            setEditingPackage(null);
          }}
        />
      )}
    </div>
  );
}