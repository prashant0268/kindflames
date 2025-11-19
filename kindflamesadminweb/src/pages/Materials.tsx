import { useState, useEffect } from 'react';
import { getMaterials, createMaterial, updateMaterial, deleteMaterial, getCategories } from '../firebase/firestore';
import { Material, Category } from '../types/firestore';

const Materials = () => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [formData, setFormData] = useState({
    categoryId: '',
    name: '',
    unitCost: '',
    unitMeasure: '',
    supplier: '',
    sku: '',
    notes: '',
    isActive: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [materialsData, categoriesData] = await Promise.all([
        getMaterials(),
        getCategories(),
      ]);
      setMaterials(materialsData as Material[]);
      setCategories(categoriesData as Category[]);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.categoryId) {
      alert('Please select a category');
      return;
    }

    if (!formData.unitCost || parseFloat(formData.unitCost) < 0) {
      alert('Please enter a valid unit cost');
      return;
    }

    try {
      const materialData = {
        categoryId: formData.categoryId,
        name: formData.name,
        unitCost: parseFloat(formData.unitCost),
        unitMeasure: formData.unitMeasure,
        supplier: formData.supplier,
        sku: formData.sku,
        notes: formData.notes,
        isActive: formData.isActive,
      };

      if (editingId) {
        await updateMaterial(editingId, materialData);
      } else {
        await createMaterial(materialData);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({
        categoryId: '',
        name: '',
        unitCost: '',
        unitMeasure: '',
        supplier: '',
        sku: '',
        notes: '',
        isActive: true,
      });
      loadData();
    } catch (error) {
      console.error('Error saving material:', error);
      alert('Failed to save material');
    }
  };

  const handleEdit = (material: Material) => {
    setFormData({
      categoryId: material.categoryId,
      name: material.name,
      unitCost: material.unitCost.toString(),
      unitMeasure: material.unitMeasure,
      supplier: material.supplier || '',
      sku: material.sku || '',
      notes: material.notes || '',
      isActive: material.isActive,
    });
    setEditingId(material.id!);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this material?')) return;

    try {
      await deleteMaterial(id);
      loadData();
    } catch (error) {
      console.error('Error deleting material:', error);
      alert('Failed to delete material');
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Unknown';
  };

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.color || '#667eea';
  };

  const getCategoryIcon = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.icon || '📁';
  };

  const filteredMaterials = filterCategory === 'all'
    ? materials
    : materials.filter(m => m.categoryId === filterCategory);

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            🧪 Materials
          </h1>
          <p className="text-gray-500">Manage your candle-making materials</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
        >
          + Add Material
        </button>
      </div>

      <div className="mb-8">
        <label className="block mb-2 font-medium">
          Filter by Category
        </label>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-3 border border-gray-300 rounded-lg bg-white min-w-[200px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.icon} {category.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : filteredMaterials.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">🧪</div>
          <h3 className="text-xl font-semibold mb-2">
            {filterCategory === 'all' ? 'No materials yet' : 'No materials in this category'}
          </h3>
          <p className="text-gray-500 mb-6">
            {filterCategory === 'all'
              ? 'Get started by adding your first material'
              : 'Try selecting a different category or add a new material'}
          </p>
          {filterCategory === 'all' && (
            <button
              onClick={() => setShowForm(true)}
              className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
            >
              Add Material
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((material) => (
            <div
              key={material.id}
              className="bg-white rounded-xl p-6 shadow-sm"
            >
              <div className="flex justify-between mb-4">
                <div
                  className="text-2xl w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ background: getCategoryColor(material.categoryId) }}
                >
                  {getCategoryIcon(material.categoryId)}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(material)}
                    className="p-2 bg-gray-100 rounded-md cursor-pointer hover:bg-gray-200 transition-colors"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(material.id!)}
                    className="p-2 bg-red-50 rounded-md cursor-pointer hover:bg-red-100 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <h3 className="font-semibold mb-1">
                {material.name}
              </h3>
              <div
                className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-4"
                style={{
                  background: getCategoryColor(material.categoryId) + '20',
                  color: getCategoryColor(material.categoryId),
                }}
              >
                {getCategoryName(material.categoryId)}
              </div>

              <div className="text-sm text-gray-500 mb-2">
                <div className="mb-1">
                  <strong>Unit Cost:</strong> ${material.unitCost.toFixed(2)} / {material.unitMeasure}
                </div>
                {material.supplier && (
                  <div className="mb-1">
                    <strong>Supplier:</strong> {material.supplier}
                  </div>
                )}
                {material.sku && (
                  <div className="mb-1">
                    <strong>SKU:</strong> {material.sku}
                  </div>
                )}
              </div>

              {material.notes && (
                <p className="text-sm text-gray-500 italic mt-3 pt-3 border-t border-gray-200">
                  {material.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-2xl my-8">
            <h2 className="text-2xl font-bold mb-6">
              {editingId ? 'Edit Material' : 'New Material'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block mb-2 font-medium">
                  Category *
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  required
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block mb-2 font-medium">
                  Material Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g., Soy Wax"
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block mb-2 font-medium">
                    Unit Cost ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.unitCost}
                    onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
                    required
                    placeholder="0.00"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block mb-2 font-medium">
                    Unit Measure *
                  </label>
                  <input
                    type="text"
                    value={formData.unitMeasure}
                    onChange={(e) => setFormData({ ...formData, unitMeasure: e.target.value })}
                    required
                    placeholder="e.g., lb, oz, each"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block mb-2 font-medium">
                    Supplier
                  </label>
                  <input
                    type="text"
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    placeholder="e.g., ABC Suppliers"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block mb-2 font-medium">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="e.g., SW-001"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block mb-2 font-medium">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  placeholder="Additional information about this material..."
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div className="mb-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-[18px] h-[18px] cursor-pointer"
                  />
                  <span className="font-medium">Active Material</span>
                </label>
                <p className="text-sm text-gray-500 mt-1 ml-[26px]">
                  Inactive materials will not appear in design calculations
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
                >
                  {editingId ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormData({
                      categoryId: '',
                      name: '',
                      unitCost: '',
                      unitMeasure: '',
                      supplier: '',
                      sku: '',
                      notes: '',
                      isActive: true,
                    });
                  }}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg cursor-pointer font-medium hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Materials;
