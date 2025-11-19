import { useState, useEffect } from 'react';
import {
  getDesigns,
  createDesign,
  updateDesign,
  deleteDesign,
  getDesignWithMaterials,
  getMaterials,
} from '../firebase/firestore';
import { calculateDesignCost } from '../firebase/functions';
import { uploadDesignImages } from '../firebase/storage';
import { Design, Material, DesignLink } from '../types/firestore';
import { doc, setDoc, deleteDoc as firestoreDeleteDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

interface DesignMaterial {
  id?: string;
  materialId: string;
  quantity: number;
  notes?: string;
}

const Designs = () => {
  const [designs, setDesigns] = useState<Design[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null);
  const [designMaterials, setDesignMaterials] = useState<DesignMaterial[]>([]);
  const [showMaterialsModal, setShowMaterialsModal] = useState(false);
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [costData, setCostData] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    laborHours: '',
    laborRate: '',
    status: 'Development' as 'Active' | 'Archived' | 'Development',
    notes: '',
  });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [links, setLinks] = useState<DesignLink[]>([]);
  const [newLink, setNewLink] = useState({ url: '', platform: 'other', description: '' });
  const [uploading, setUploading] = useState(false);
  const [materialFormData, setMaterialFormData] = useState({
    materialId: '',
    quantity: '',
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [designsData, materialsData] = await Promise.all([
        getDesigns(),
        getMaterials(),
      ]);
      setDesigns(designsData as Design[]);
      setMaterials(materialsData as Material[]);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load designs');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.laborHours || parseFloat(formData.laborHours) < 0) {
      alert('Please enter valid labor hours');
      return;
    }

    if (!formData.laborRate || parseFloat(formData.laborRate) < 0) {
      alert('Please enter a valid labor rate');
      return;
    }

    try {
      setUploading(true);

      let designId = editingId;
      const designData: any = {
        name: formData.name,
        description: formData.description,
        laborHours: parseFloat(formData.laborHours),
        laborRate: parseFloat(formData.laborRate),
        status: formData.status,
        notes: formData.notes,
        links: links,
      };

      // Create or update design first to get the ID
      if (editingId) {
        designId = editingId;
        // Preserve existing images
        designData.imageUrls = uploadedImages;
      } else {
        designId = await createDesign(designData);
      }

      // Upload new images if any
      if (selectedFiles.length > 0 && designId) {
        const newImageUrls = await uploadDesignImages(designId, selectedFiles);
        const allImages = [...uploadedImages, ...newImageUrls];
        await updateDesign(designId, { imageUrls: allImages, links: links });
      } else if (editingId) {
        await updateDesign(editingId, { imageUrls: uploadedImages, links: links });
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: '',
        description: '',
        laborHours: '',
        laborRate: '',
        status: 'Development',
        notes: '',
      });
      setUploadedImages([]);
      setSelectedFiles([]);
      setLinks([]);
      loadData();
    } catch (error) {
      console.error('Error saving design:', error);
      alert('Failed to save design');
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (design: Design) => {
    setFormData({
      name: design.name,
      description: design.description || '',
      laborHours: design.laborHours.toString(),
      laborRate: design.laborRate.toString(),
      status: design.status,
      notes: design.notes || '',
    });
    setUploadedImages(design.imageUrls || []);
    setLinks(design.links || []);
    setSelectedFiles([]);
    setEditingId(design.id!);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this design?')) return;

    try {
      await deleteDesign(id);
      loadData();
    } catch (error) {
      console.error('Error deleting design:', error);
      alert('Failed to delete design');
    }
  };

  const handleManageMaterials = async (designId: string) => {
    try {
      const designWithMaterials = await getDesignWithMaterials(designId);
      if (designWithMaterials) {
        setDesignMaterials((designWithMaterials.materials || []) as DesignMaterial[]);
        setSelectedDesign(designId);
        setShowMaterialsModal(true);
        setCostData(null);
      }
    } catch (error) {
      console.error('Error loading design materials:', error);
      alert('Failed to load design materials');
    }
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!materialFormData.materialId || !materialFormData.quantity) {
      alert('Please select a material and enter quantity');
      return;
    }

    if (parseFloat(materialFormData.quantity) <= 0) {
      alert('Quantity must be greater than 0');
      return;
    }

    try {
      const materialRef = doc(db, 'designs', selectedDesign!, 'materials', materialFormData.materialId);
      await setDoc(materialRef, {
        materialId: materialFormData.materialId,
        quantity: parseFloat(materialFormData.quantity),
        notes: materialFormData.notes,
      });

      setShowAddMaterial(false);
      setMaterialFormData({ materialId: '', quantity: '', notes: '' });

      // Reload design materials
      const designWithMaterials = await getDesignWithMaterials(selectedDesign!);
      if (designWithMaterials) {
        setDesignMaterials((designWithMaterials.materials || []) as DesignMaterial[]);
      }
    } catch (error) {
      console.error('Error adding material:', error);
      alert('Failed to add material');
    }
  };

  const handleRemoveMaterial = async (materialId: string) => {
    if (!confirm('Remove this material from the design?')) return;

    try {
      const materialRef = doc(db, 'designs', selectedDesign!, 'materials', materialId);
      await firestoreDeleteDoc(materialRef);

      // Reload design materials
      const designWithMaterials = await getDesignWithMaterials(selectedDesign!);
      if (designWithMaterials) {
        setDesignMaterials((designWithMaterials.materials || []) as DesignMaterial[]);
      }
    } catch (error) {
      console.error('Error removing material:', error);
      alert('Failed to remove material');
    }
  };

  const handleCalculateCost = async () => {
    if (!selectedDesign) return;

    try {
      const result = await calculateDesignCost(selectedDesign);
      setCostData(result);
    } catch (error) {
      console.error('Error calculating cost:', error);
      alert('Failed to calculate cost. Make sure you have added materials to this design.');
    }
  };

  const getMaterialName = (materialId: string) => {
    const material = materials.find(m => m.id === materialId);
    return material?.name || 'Unknown Material';
  };

  const getMaterialUnit = (materialId: string) => {
    const material = materials.find(m => m.id === materialId);
    return material?.unitMeasure || '';
  };

  const filteredDesigns = filterStatus === 'all'
    ? designs
    : designs.filter(d => d.status === filterStatus);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return '#10b981';
      case 'Archived': return '#6b7280';
      case 'Development': return '#f59e0b';
      default: return '#667eea';
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleRemoveSelectedFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveUploadedImage = (imageUrl: string) => {
    setUploadedImages(prev => prev.filter(url => url !== imageUrl));
  };

  const detectPlatform = (url: string): string => {
    if (url.includes('pinterest.com') || url.includes('pin.it')) return 'pinterest';
    if (url.includes('instagram.com')) return 'instagram';
    if (url.includes('facebook.com')) return 'facebook';
    if (url.includes('twitter.com') || url.includes('x.com')) return 'twitter';
    return 'other';
  };

  const handleAddLink = () => {
    if (!newLink.url.trim()) {
      alert('Please enter a URL');
      return;
    }

    const platform = detectPlatform(newLink.url);
    setLinks(prev => [...prev, { ...newLink, platform }]);
    setNewLink({ url: '', platform: 'other', description: '' });
  };

  const handleRemoveLink = (index: number) => {
    setLinks(prev => prev.filter((_, i) => i !== index));
  };

  const getPlatformIcon = (platform?: string) => {
    switch (platform) {
      case 'pinterest': return '📌';
      case 'instagram': return '📷';
      case 'facebook': return '👍';
      case 'twitter': return '🐦';
      default: return '🔗';
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            🕯️ Designs
          </h1>
          <p className="text-gray-500">Create and manage your candle designs</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
        >
          + Add Design
        </button>
      </div>

      <div className="mb-8">
        <label className="block mb-2 font-medium">
          Filter by Status
        </label>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-3 border border-gray-300 rounded-lg bg-white min-w-[200px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Development">Development</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : filteredDesigns.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">🕯️</div>
          <h3 className="text-xl font-semibold mb-2">
            No designs yet
          </h3>
          <p className="text-gray-500 mb-6">
            Create your first candle design
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
          >
            Add Design
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDesigns.map((design) => (
            <div
              key={design.id}
              className="bg-white rounded-xl p-6 shadow-sm"
            >
              <div className="flex justify-between mb-4">
                <div
                  className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
                  style={{
                    background: getStatusColor(design.status) + '20',
                    color: getStatusColor(design.status),
                  }}
                >
                  {design.status}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(design)}
                    className="p-2 bg-gray-100 rounded-md cursor-pointer hover:bg-gray-200 transition-colors"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(design.id!)}
                    className="p-2 bg-red-50 rounded-md cursor-pointer hover:bg-red-100 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <h3 className="font-semibold mb-2 text-lg">
                {design.name}
              </h3>
              {design.description && (
                <p className="text-sm text-gray-500 mb-4">
                  {design.description}
                </p>
              )}

              {/* Images Preview */}
              {design.imageUrls && design.imageUrls.length > 0 && (
                <div className="mb-4">
                  <div className="grid grid-cols-3 gap-1">
                    {design.imageUrls.slice(0, 3).map((imageUrl, idx) => (
                      <div key={idx} className="relative pt-[100%] rounded-md overflow-hidden">
                        <img
                          src={imageUrl}
                          alt={`${design.name} ${idx + 1}`}
                          className="absolute top-0 left-0 w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                  {design.imageUrls.length > 3 && (
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      +{design.imageUrls.length - 3} more
                    </div>
                  )}
                </div>
              )}

              {/* Links Display */}
              {design.links && design.links.length > 0 && (
                <div className="mb-4 p-3 bg-gray-50 rounded-md">
                  <div className="text-xs font-semibold mb-2 text-gray-700">
                    Inspiration Links:
                  </div>
                  {design.links.slice(0, 2).map((link, idx) => (
                    <div key={idx} className="flex items-center gap-1 mb-1">
                      <span className="text-base">{getPlatformIcon(link.platform)}</span>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary no-underline overflow-hidden overflow-ellipsis whitespace-nowrap hover:underline"
                      >
                        {link.description || 'View link'}
                      </a>
                    </div>
                  ))}
                  {design.links.length > 2 && (
                    <div className="text-xs text-gray-500 mt-1">
                      +{design.links.length - 2} more links
                    </div>
                  )}
                </div>
              )}

              <div className="text-sm text-gray-700 mb-4">
                <div className="mb-1">
                  <strong>Labor:</strong> {design.laborHours} hrs @ ${design.laborRate}/hr
                </div>
                <div>
                  <strong>Labor Cost:</strong> ${(design.laborHours * design.laborRate).toFixed(2)}
                </div>
              </div>

              <button
                onClick={() => handleManageMaterials(design.id!)}
                className="w-full py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
              >
                📦 Manage Materials & Calculate Cost
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Design Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editingId ? 'Edit Design' : 'New Design'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block mb-2 font-medium">
                  Design Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g., Lavender Bliss Candle"
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div className="mb-4">
                <label className="block mb-2 font-medium">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Describe this design..."
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block mb-2 font-medium">
                    Labor Hours *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.laborHours}
                    onChange={(e) => setFormData({ ...formData, laborHours: e.target.value })}
                    required
                    placeholder="0.0"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block mb-2 font-medium">
                    Labor Rate ($/hr) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.laborRate}
                    onChange={(e) => setFormData({ ...formData, laborRate: e.target.value })}
                    required
                    placeholder="0.00"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block mb-2 font-medium">
                  Status *
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  required
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="Development">Development</option>
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block mb-2 font-medium">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  placeholder="Additional notes..."
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              {/* Image Upload Section */}
              <div className="mb-6 pt-4 border-t border-gray-200">
                <label className="block mb-2 font-semibold text-base">
                  Images
                </label>

                {/* Existing uploaded images */}
                {uploadedImages.length > 0 && (
                  <div className="mb-4">
                    <div className="text-sm text-gray-500 mb-2">
                      Current Images:
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                      {uploadedImages.map((imageUrl, index) => (
                        <div key={index} className="relative pt-[100%] rounded-lg overflow-hidden border border-gray-300">
                          <img
                            src={imageUrl}
                            alt={`Design ${index + 1}`}
                            className="absolute top-0 left-0 w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveUploadedImage(imageUrl)}
                            className="absolute top-1 right-1 bg-red-600 text-white rounded px-2 py-1 cursor-pointer text-xs hover:bg-red-700"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Selected files preview */}
                {selectedFiles.length > 0 && (
                  <div className="mb-4">
                    <div className="text-sm text-gray-500 mb-2">
                      New Images to Upload:
                    </div>
                    <div className="flex flex-col gap-2">
                      {selectedFiles.map((file, index) => (
                        <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                          <span className="text-sm">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSelectedFile(index)}
                            className="bg-red-50 text-red-600 rounded px-2 py-1 cursor-pointer text-xs hover:bg-red-100"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg cursor-pointer"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Upload multiple images (JPG, PNG, etc.)
                </p>
              </div>

              {/* Links Section */}
              <div className="mb-6 pt-4 border-t border-gray-200">
                <label className="block mb-2 font-semibold text-base">
                  Inspiration Links
                </label>

                {/* Existing links */}
                {links.length > 0 && (
                  <div className="mb-4">
                    {links.map((link, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-md mb-2">
                        <span className="text-xl">{getPlatformIcon(link.platform)}</span>
                        <div className="flex-1">
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary no-underline break-all hover:underline"
                          >
                            {link.url}
                          </a>
                          {link.description && (
                            <div className="text-xs text-gray-500 mt-1">
                              {link.description}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveLink(index)}
                          className="bg-red-50 text-red-600 rounded px-2 py-1 cursor-pointer text-xs hover:bg-red-100"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new link */}
                <div className="bg-gray-50 p-4 rounded-md">
                  <div className="mb-3">
                    <input
                      type="url"
                      value={newLink.url}
                      onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                      placeholder="https://pinterest.com/..."
                      className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                  <div className="mb-3">
                    <input
                      type="text"
                      value={newLink.description}
                      onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
                      placeholder="Description (optional)"
                      className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddLink}
                    className="px-4 py-2 bg-primary text-white rounded-md cursor-pointer text-sm font-medium hover:bg-primary-dark transition-colors"
                  >
                    + Add Link
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Add links from Pinterest, Instagram, or any other website
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className={`flex-1 py-3 text-white rounded-lg font-medium transition-colors ${
                    uploading
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-primary hover:bg-primary-dark cursor-pointer'
                  }`}
                >
                  {uploading ? 'Uploading...' : editingId ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormData({
                      name: '',
                      description: '',
                      laborHours: '',
                      laborRate: '',
                      status: 'Development',
                      notes: '',
                    });
                    setUploadedImages([]);
                    setSelectedFiles([]);
                    setLinks([]);
                    setNewLink({ url: '', platform: 'other', description: '' });
                  }}
                  className={`flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors ${
                    uploading ? 'cursor-not-allowed' : 'hover:bg-gray-200 cursor-pointer'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Materials Management Modal */}
      {showMaterialsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
          <div className="bg-white rounded-xl p-8 w-full max-w-3xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                Design Materials
              </h2>
              <button
                onClick={() => {
                  setShowMaterialsModal(false);
                  setSelectedDesign(null);
                  setDesignMaterials([]);
                  setCostData(null);
                }}
                className="px-4 py-2 bg-gray-100 rounded-md cursor-pointer hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>

            <div className="mb-6 flex flex-wrap gap-4">
              <button
                onClick={() => setShowAddMaterial(true)}
                className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
              >
                + Add Material
              </button>
              <button
                onClick={handleCalculateCost}
                disabled={designMaterials.length === 0}
                className={`px-6 py-3 text-white rounded-lg font-medium transition-colors ${
                  designMaterials.length === 0
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-green-500 cursor-pointer hover:bg-green-600'
                }`}
              >
                💰 Calculate Cost
              </button>
            </div>

            {designMaterials.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <p className="text-gray-500">No materials added yet. Add materials to calculate costs.</p>
              </div>
            ) : (
              <div className="mb-6">
                {designMaterials.map((dm) => (
                  <div
                    key={dm.materialId}
                    className="bg-gray-50 rounded-lg p-4 mb-3 flex justify-between items-center"
                  >
                    <div>
                      <div className="font-semibold mb-1">
                        {getMaterialName(dm.materialId)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Quantity: {dm.quantity} {getMaterialUnit(dm.materialId)}
                      </div>
                      {dm.notes && (
                        <div className="text-sm text-gray-500 italic">
                          {dm.notes}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveMaterial(dm.materialId)}
                      className="p-2 bg-red-50 rounded-md cursor-pointer hover:bg-red-100 transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}

            {costData && (
              <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-bold mb-4 text-green-500">
                  💰 Cost Breakdown
                </h3>
                <div className="text-sm mb-2">
                  <strong>Material Cost:</strong> ${costData.materialCost?.toFixed(2) || '0.00'}
                </div>
                <div className="text-sm mb-2">
                  <strong>Labor Cost:</strong> ${costData.laborCost?.toFixed(2) || '0.00'}
                </div>
                <div className="text-sm mb-2">
                  <strong>Overhead:</strong> ${costData.overhead?.toFixed(2) || '0.00'}
                </div>
                <div className="text-base font-bold mt-3 pt-3 border-t border-green-500">
                  Total Cost: ${costData.totalCost?.toFixed(2) || '0.00'}
                </div>
                <div className="text-base font-bold mt-2 text-green-500">
                  Suggested Retail: ${costData.retailPrice?.toFixed(2) || '0.00'}
                </div>
                <div className="text-sm mt-2 text-green-600">
                  Profit: ${costData.profit?.toFixed(2) || '0.00'} ({costData.profitMargin?.toFixed(1) || '0'}%)
                </div>
              </div>
            )}

            {showAddMaterial && (
              <div className="mt-6 bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-bold mb-4">
                  Add Material
                </h3>
                <form onSubmit={handleAddMaterial}>
                  <div className="mb-4">
                    <label className="block mb-2 font-medium">
                      Material *
                    </label>
                    <select
                      value={materialFormData.materialId}
                      onChange={(e) => setMaterialFormData({ ...materialFormData, materialId: e.target.value })}
                      required
                      className="w-full px-3 py-3 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Select a material</option>
                      {materials
                        .filter(m => !designMaterials.find(dm => dm.materialId === m.id))
                        .map((material) => (
                          <option key={material.id} value={material.id}>
                            {material.name} (${material.unitCost}/{material.unitMeasure})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="block mb-2 font-medium">
                      Quantity *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={materialFormData.quantity}
                      onChange={(e) => setMaterialFormData({ ...materialFormData, quantity: e.target.value })}
                      required
                      placeholder="0.00"
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block mb-2 font-medium">
                      Notes
                    </label>
                    <input
                      type="text"
                      value={materialFormData.notes}
                      onChange={(e) => setMaterialFormData({ ...materialFormData, notes: e.target.value })}
                      placeholder="Optional notes..."
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddMaterial(false);
                        setMaterialFormData({ materialId: '', quantity: '', notes: '' });
                      }}
                      className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg cursor-pointer font-medium hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Designs;
