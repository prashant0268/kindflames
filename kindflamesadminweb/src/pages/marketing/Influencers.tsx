import { useState } from 'react';

interface Influencer {
  id: string;
  name: string;
  platform: 'Instagram' | 'TikTok' | 'YouTube' | 'Other';
  handle: string;
  followers: number;
  email: string;
  status: 'not_contacted' | 'contacted' | 'negotiating' | 'active' | 'inactive';
  lastContact: string;
  campaigns: number;
  totalReach: number;
  engagement: string;
  notes: string;
}

const Influencers = () => {
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedInfluencer, setSelectedInfluencer] = useState<Influencer | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    platform: 'Instagram' as const,
    handle: '',
    followers: 0,
    email: '',
    status: 'not_contacted' as const,
    lastContact: '',
    campaigns: 0,
    totalReach: 0,
    engagement: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      setInfluencers(prev =>
        prev.map(inf => inf.id === editingId ? { ...formData, id: editingId } : inf)
      );
    } else {
      setInfluencers(prev => [...prev, { ...formData, id: Date.now().toString() }]);
    }

    setShowForm(false);
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      platform: 'Instagram',
      handle: '',
      followers: 0,
      email: '',
      status: 'not_contacted',
      lastContact: '',
      campaigns: 0,
      totalReach: 0,
      engagement: '',
      notes: '',
    });
  };

  const handleEdit = (influencer: Influencer) => {
    setFormData(influencer);
    setEditingId(influencer.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this influencer?')) return;
    setInfluencers(prev => prev.filter(inf => inf.id !== id));
  };

  const getStatusColor = (status: Influencer['status']) => {
    switch (status) {
      case 'not_contacted': return 'bg-gray-100 text-gray-800';
      case 'contacted': return 'bg-blue-100 text-blue-800';
      case 'negotiating': return 'bg-yellow-100 text-yellow-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Instagram': return '📸';
      case 'TikTok': return '🎵';
      case 'YouTube': return '▶️';
      default: return '🌐';
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            ⭐ Influencer Marketing
          </h1>
          <p className="text-gray-500">Track influencer outreach and campaigns</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
        >
          + Add Influencer
        </button>
      </div>

      {/* Stats */}
      {influencers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Total Influencers</div>
            <div className="text-2xl font-bold">{influencers.length}</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Active Campaigns</div>
            <div className="text-2xl font-bold">
              {influencers.filter(i => i.status === 'active').length}
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Total Reach</div>
            <div className="text-2xl font-bold">
              {influencers.reduce((sum, i) => sum + i.totalReach, 0).toLocaleString()}
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Pending Contact</div>
            <div className="text-2xl font-bold">
              {influencers.filter(i => i.status === 'not_contacted').length}
            </div>
          </div>
        </div>
      )}

      {influencers.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">⭐</div>
          <h3 className="text-xl font-semibold mb-2">
            No influencers yet
          </h3>
          <p className="text-gray-500 mb-6">
            Start tracking influencer partnerships
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
          >
            Add First Influencer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {influencers.map((influencer) => (
            <div
              key={influencer.id}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedInfluencer(influencer)}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{getPlatformIcon(influencer.platform)}</div>
                  <div>
                    <h3 className="font-bold">{influencer.name}</h3>
                    <p className="text-sm text-gray-500">@{influencer.handle}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(influencer.status)}`}>
                  {influencer.status.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Followers:</span>
                  <span className="font-medium">{influencer.followers.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Campaigns:</span>
                  <span className="font-medium">{influencer.campaigns}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Reach:</span>
                  <span className="font-medium">{influencer.totalReach.toLocaleString()}</span>
                </div>
                {influencer.engagement && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Engagement:</span>
                    <span className="font-medium">{influencer.engagement}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => handleEdit(influencer)}
                  className="flex-1 p-2 bg-gray-100 rounded-md cursor-pointer hover:bg-gray-200 transition-colors text-sm"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(influencer.id)}
                  className="flex-1 p-2 bg-red-50 rounded-md cursor-pointer hover:bg-red-100 transition-colors text-sm"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedInfluencer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="text-4xl">{getPlatformIcon(selectedInfluencer.platform)}</div>
                <div>
                  <h2 className="text-2xl font-bold">{selectedInfluencer.name}</h2>
                  <p className="text-gray-500">@{selectedInfluencer.handle}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedInfluencer(null)}
                className="text-2xl text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Platform</div>
                  <div className="font-medium">{selectedInfluencer.platform}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Status</div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedInfluencer.status)}`}>
                    {selectedInfluencer.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Followers</div>
                  <div className="font-medium">{selectedInfluencer.followers.toLocaleString()}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Campaigns</div>
                  <div className="font-medium">{selectedInfluencer.campaigns}</div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500 mb-1">Email</div>
                <div className="font-medium">{selectedInfluencer.email || 'Not provided'}</div>
              </div>

              {selectedInfluencer.lastContact && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Last Contact</div>
                  <div className="font-medium">{new Date(selectedInfluencer.lastContact).toLocaleDateString()}</div>
                </div>
              )}

              {selectedInfluencer.notes && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Notes</div>
                  <div className="font-medium">{selectedInfluencer.notes}</div>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => {
                    setSelectedInfluencer(null);
                    handleEdit(selectedInfluencer);
                  }}
                  className="flex-1 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
                >
                  Edit Details
                </button>
                <button
                  onClick={() => setSelectedInfluencer(null)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg cursor-pointer font-medium hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editingId ? 'Edit Influencer' : 'New Influencer'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block mb-2 font-medium">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Platform *</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value as any })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="TikTok">TikTok</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-2 font-medium">Handle *</label>
                  <input
                    type="text"
                    value={formData.handle}
                    onChange={(e) => setFormData({ ...formData, handle: e.target.value })}
                    required
                    placeholder="@username"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Followers</label>
                  <input
                    type="number"
                    value={formData.followers}
                    onChange={(e) => setFormData({ ...formData, followers: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="not_contacted">Not Contacted</option>
                    <option value="contacted">Contacted</option>
                    <option value="negotiating">Negotiating</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-2 font-medium">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Total Reach</label>
                  <input
                    type="number"
                    value={formData.totalReach}
                    onChange={(e) => setFormData({ ...formData, totalReach: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Engagement Rate</label>
                  <input
                    type="text"
                    value={formData.engagement}
                    onChange={(e) => setFormData({ ...formData, engagement: e.target.value })}
                    placeholder="e.g., 5.2%"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-2 font-medium">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-6">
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
                    resetForm();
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

export default Influencers;
