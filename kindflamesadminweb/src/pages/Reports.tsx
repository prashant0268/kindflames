import { useState, useEffect } from 'react';
import { getDesigns, getMaterials, getCategories } from '../firebase/firestore';
import { Design, Material, Category } from '../types/firestore';

const Reports = () => {
  const [designs, setDesigns] = useState<Design[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'designs' | 'materials'>('overview');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [designsData, materialsData, categoriesData] = await Promise.all([
        getDesigns(),
        getMaterials(),
        getCategories(),
      ]);
      setDesigns(designsData as Design[]);
      setMaterials(materialsData as Material[]);
      setCategories(categoriesData as Category[]);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  // Overview Statistics
  const totalDesigns = designs.length;
  const activeDesigns = designs.filter(d => d.status === 'Active').length;
  const developmentDesigns = designs.filter(d => d.status === 'Development').length;
  const archivedDesigns = designs.filter(d => d.status === 'Archived').length;

  const totalMaterials = materials.length;
  const activeMaterials = materials.filter(m => m.isActive).length;
  const inactiveMaterials = materials.filter(m => !m.isActive).length;

  const totalCategories = categories.length;

  const avgLaborRate = designs.length > 0
    ? designs.reduce((sum, d) => sum + d.laborRate, 0) / designs.length
    : 0;

  const avgLaborHours = designs.length > 0
    ? designs.reduce((sum, d) => sum + d.laborHours, 0) / designs.length
    : 0;

  const totalLaborCost = designs.reduce((sum, d) => sum + (d.laborHours * d.laborRate), 0);

  // Material Cost Statistics
  const avgMaterialCost = materials.length > 0
    ? materials.reduce((sum, m) => sum + m.unitCost, 0) / materials.length
    : 0;

  const mostExpensiveMaterial = materials.length > 0
    ? materials.reduce((max, m) => m.unitCost > max.unitCost ? m : max)
    : null;

  const leastExpensiveMaterial = materials.length > 0
    ? materials.reduce((min, m) => m.unitCost < min.unitCost ? m : min)
    : null;

  // Materials by Category
  const materialsByCategory = categories.map(cat => ({
    category: cat.name,
    icon: cat.icon,
    color: cat.color,
    count: materials.filter(m => m.categoryId === cat.id).length,
  }));

  // Design Status Distribution
  const statusDistribution = [
    { status: 'Active', count: activeDesigns, color: '#10b981' },
    { status: 'Development', count: developmentDesigns, color: '#f59e0b' },
    { status: 'Archived', count: archivedDesigns, color: '#6b7280' },
  ];

  const TabButton = ({ label, value }: { label: string; value: typeof activeTab }) => (
    <button
      onClick={() => setActiveTab(value)}
      className={`px-6 py-3 border border-gray-300 rounded-lg cursor-pointer font-medium transition-all ${
        activeTab === value
          ? 'bg-primary text-white'
          : 'bg-white text-gray-700 hover:bg-gray-50'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          📈 Reports
        </h1>
        <p className="text-gray-500">View analytics and insights about your business</p>
      </div>

      <div className="flex flex-wrap gap-4 mb-8">
        <TabButton label="Overview" value="overview" />
        <TabButton label="Designs" value="designs" />
        <TabButton label="Materials" value="materials" />
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div>
              {/* Key Metrics */}
              <h2 className="text-2xl font-bold mb-4">
                Key Metrics
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Total Designs
                  </div>
                  <div className="text-3xl font-bold text-primary">
                    {totalDesigns}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Active Materials
                  </div>
                  <div className="text-3xl font-bold text-green-500">
                    {activeMaterials}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Categories
                  </div>
                  <div className="text-3xl font-bold text-amber-500">
                    {totalCategories}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Total Labor Cost
                  </div>
                  <div className="text-3xl font-bold text-green-600">
                    ${totalLaborCost.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Design Status Distribution */}
              <h2 className="text-2xl font-bold mb-4">
                Design Status Distribution
              </h2>
              <div className="bg-white rounded-xl p-6 shadow-sm mb-12">
                {statusDistribution.map((item) => (
                  <div key={item.status} className="mb-4 last:mb-0">
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">{item.status}</span>
                      <span className="text-gray-500">{item.count} designs</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${totalDesigns > 0 ? (item.count / totalDesigns) * 100 : 0}%`,
                          background: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Materials by Category */}
              <h2 className="text-2xl font-bold mb-4">
                Materials by Category
              </h2>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                {materialsByCategory.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No categories or materials yet
                  </p>
                ) : (
                  materialsByCategory.map((item) => (
                    <div key={item.category} className="mb-4 last:mb-0">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{item.icon || '📁'}</span>
                          <span className="font-medium">{item.category}</span>
                        </div>
                        <span className="text-gray-500">{item.count} materials</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${totalMaterials > 0 ? (item.count / totalMaterials) * 100 : 0}%`,
                            background: item.color || '#667eea',
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'designs' && (
            <div>
              {/* Design Statistics */}
              <h2 className="text-2xl font-bold mb-4">
                Design Statistics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Total Designs
                  </div>
                  <div className="text-3xl font-bold text-primary mb-2">
                    {totalDesigns}
                  </div>
                  <div className="text-xs text-gray-500">
                    {activeDesigns} active • {developmentDesigns} in development
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Avg Labor Rate
                  </div>
                  <div className="text-3xl font-bold text-green-500 mb-2">
                    ${avgLaborRate.toFixed(2)}/hr
                  </div>
                  <div className="text-xs text-gray-500">
                    Across all designs
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Avg Labor Hours
                  </div>
                  <div className="text-3xl font-bold text-amber-500 mb-2">
                    {avgLaborHours.toFixed(1)} hrs
                  </div>
                  <div className="text-xs text-gray-500">
                    Per design average
                  </div>
                </div>
              </div>

              {/* Design List */}
              <h2 className="text-2xl font-bold mb-4">
                All Designs
              </h2>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                {designs.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No designs yet
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b-2 border-gray-200">
                          <th className="text-left p-3 font-semibold">Name</th>
                          <th className="text-left p-3 font-semibold">Status</th>
                          <th className="text-right p-3 font-semibold">Labor Hours</th>
                          <th className="text-right p-3 font-semibold">Labor Rate</th>
                          <th className="text-right p-3 font-semibold">Labor Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {designs.map((design) => (
                          <tr key={design.id} className="border-b border-gray-100">
                            <td className="p-3">{design.name}</td>
                            <td className="p-3">
                              <span
                                className="inline-block px-3 py-1 rounded-xl text-xs font-semibold"
                                style={{
                                  background: design.status === 'Active' ? '#10b98120' : design.status === 'Development' ? '#f59e0b20' : '#6b728020',
                                  color: design.status === 'Active' ? '#10b981' : design.status === 'Development' ? '#f59e0b' : '#6b7280',
                                }}
                              >
                                {design.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">{design.laborHours} hrs</td>
                            <td className="p-3 text-right">${design.laborRate.toFixed(2)}/hr</td>
                            <td className="p-3 text-right font-semibold">
                              ${(design.laborHours * design.laborRate).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'materials' && (
            <div>
              {/* Material Statistics */}
              <h2 className="text-2xl font-bold mb-4">
                Material Statistics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Total Materials
                  </div>
                  <div className="text-3xl font-bold text-primary mb-2">
                    {totalMaterials}
                  </div>
                  <div className="text-xs text-gray-500">
                    {activeMaterials} active • {inactiveMaterials} inactive
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="text-sm text-gray-500 mb-2">
                    Avg Unit Cost
                  </div>
                  <div className="text-3xl font-bold text-green-500 mb-2">
                    ${avgMaterialCost.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500">
                    Across all materials
                  </div>
                </div>

                {mostExpensiveMaterial && (
                  <div className="bg-white rounded-xl p-6 shadow-sm">
                    <div className="text-sm text-gray-500 mb-2">
                      Most Expensive
                    </div>
                    <div className="text-lg font-bold text-red-600 mb-1">
                      {mostExpensiveMaterial.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      ${mostExpensiveMaterial.unitCost.toFixed(2)}/{mostExpensiveMaterial.unitMeasure}
                    </div>
                  </div>
                )}

                {leastExpensiveMaterial && (
                  <div className="bg-white rounded-xl p-6 shadow-sm">
                    <div className="text-sm text-gray-500 mb-2">
                      Least Expensive
                    </div>
                    <div className="text-lg font-bold text-green-600 mb-1">
                      {leastExpensiveMaterial.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      ${leastExpensiveMaterial.unitCost.toFixed(2)}/{leastExpensiveMaterial.unitMeasure}
                    </div>
                  </div>
                )}
              </div>

              {/* Material List */}
              <h2 className="text-2xl font-bold mb-4">
                All Materials
              </h2>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                {materials.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No materials yet
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b-2 border-gray-200">
                          <th className="text-left p-3 font-semibold">Name</th>
                          <th className="text-left p-3 font-semibold">Status</th>
                          <th className="text-right p-3 font-semibold">Unit Cost</th>
                          <th className="text-left p-3 font-semibold">Unit Measure</th>
                          <th className="text-left p-3 font-semibold">Supplier</th>
                        </tr>
                      </thead>
                      <tbody>
                        {materials.map((material) => (
                          <tr key={material.id} className="border-b border-gray-100">
                            <td className="p-3">{material.name}</td>
                            <td className="p-3">
                              <span
                                className="inline-block px-3 py-1 rounded-xl text-xs font-semibold"
                                style={{
                                  background: material.isActive ? '#10b98120' : '#6b728020',
                                  color: material.isActive ? '#10b981' : '#6b7280',
                                }}
                              >
                                {material.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="p-3 text-right font-semibold">
                              ${material.unitCost.toFixed(2)}
                            </td>
                            <td className="p-3">{material.unitMeasure}</td>
                            <td className="p-3 text-gray-500">
                              {material.supplier || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reports;
