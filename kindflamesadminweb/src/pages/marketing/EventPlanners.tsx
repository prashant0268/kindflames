import { useState } from 'react';

interface EventPlanner {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  specialization: string;
  status: 'lead' | 'contacted' | 'active' | 'inactive';
  lastContact: string;
  events: PlannerEvent[];
  notes: string;
  socialMedia: {
    instagram?: string;
    website?: string;
  };
}

interface PlannerEvent {
  id: string;
  eventType: string;
  eventDate: string;
  quantity: number;
  value: number;
  status: 'pending' | 'confirmed' | 'completed';
}

const EventPlanners = () => {
  const [planners, setPlanners] = useState<EventPlanner[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedPlanner, setSelectedPlanner] = useState<EventPlanner | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    specialization: '',
    status: 'lead' as const,
    lastContact: '',
    notes: '',
    instagram: '',
    website: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const plannerData = {
      name: formData.name,
      company: formData.company,
      email: formData.email,
      phone: formData.phone,
      specialization: formData.specialization,
      status: formData.status,
      lastContact: formData.lastContact,
      notes: formData.notes,
      socialMedia: {
        instagram: formData.instagram,
        website: formData.website,
      },
    };

    if (editingId) {
      setPlanners(prev =>
        prev.map(p => p.id === editingId
          ? { ...plannerData, id: editingId, events: p.events }
          : p
        )
      );
    } else {
      setPlanners(prev => [...prev, {
        ...plannerData,
        id: Date.now().toString(),
        events: [],
      }]);
    }

    setShowForm(false);
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      company: '',
      email: '',
      phone: '',
      specialization: '',
      status: 'lead',
      lastContact: '',
      notes: '',
      instagram: '',
      website: '',
    });
  };

  const handleEdit = (planner: EventPlanner) => {
    setFormData({
      name: planner.name,
      company: planner.company,
      email: planner.email,
      phone: planner.phone,
      specialization: planner.specialization,
      status: planner.status,
      lastContact: planner.lastContact,
      notes: planner.notes,
      instagram: planner.socialMedia.instagram || '',
      website: planner.socialMedia.website || '',
    });
    setEditingId(planner.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this event planner?')) return;
    setPlanners(prev => prev.filter(p => p.id !== id));
  };

  const getStatusColor = (status: EventPlanner['status']) => {
    switch (status) {
      case 'lead': return 'bg-gray-100 text-gray-800';
      case 'contacted': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalRevenue = planners.reduce((sum, p) =>
    sum + p.events.filter(e => e.status === 'completed').reduce((s, e) => s + e.value, 0),
    0
  );

  const activePartnerships = planners.filter(p => p.status === 'active').length;

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            🎉 Event Planners
          </h1>
          <p className="text-gray-500">Coordinate with wedding & party planners</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
        >
          + Add Planner
        </button>
      </div>

      {/* Stats */}
      {planners.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Total Planners</div>
            <div className="text-2xl font-bold">{planners.length}</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Active Partnerships</div>
            <div className="text-2xl font-bold">{activePartnerships}</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Total Events</div>
            <div className="text-2xl font-bold">
              {planners.reduce((sum, p) => sum + p.events.length, 0)}
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Total Revenue</div>
            <div className="text-2xl font-bold text-green-600">${totalRevenue.toFixed(2)}</div>
          </div>
        </div>
      )}

      {planners.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">🎉</div>
          <h3 className="text-xl font-semibold mb-2">
            No event planners yet
          </h3>
          <p className="text-gray-500 mb-6">
            Start building relationships with event planners
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
          >
            Add First Planner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {planners.map((planner) => (
            <div
              key={planner.id}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedPlanner(planner)}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg">{planner.name}</h3>
                  <p className="text-sm text-gray-500">{planner.company}</p>
                  {planner.specialization && (
                    <p className="text-xs text-gray-400 mt-1">{planner.specialization}</p>
                  )}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(planner.status)}`}>
                  {planner.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {planner.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>📧</span>
                    <span className="truncate">{planner.email}</span>
                  </div>
                )}
                {planner.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>📞</span>
                    <span>{planner.phone}</span>
                  </div>
                )}
                {planner.lastContact && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>📅</span>
                    <span>Last: {new Date(planner.lastContact).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              {planner.events.length > 0 && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">Events</div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{planner.events.length} total</span>
                    <span className="text-sm text-green-600 font-medium">
                      ${planner.events.reduce((sum, e) => sum + e.value, 0).toFixed(0)}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => handleEdit(planner)}
                  className="flex-1 p-2 bg-gray-100 rounded-md cursor-pointer hover:bg-gray-200 transition-colors text-sm"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(planner.id)}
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
      {selectedPlanner && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedPlanner.name}</h2>
                <p className="text-gray-500">{selectedPlanner.company}</p>
                {selectedPlanner.specialization && (
                  <p className="text-sm text-gray-400 mt-1">{selectedPlanner.specialization}</p>
                )}
              </div>
              <button
                onClick={() => setSelectedPlanner(null)}
                className="text-2xl text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedPlanner.status)}`}>
                  {selectedPlanner.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedPlanner.email && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-500 mb-1">Email</div>
                    <a href={`mailto:${selectedPlanner.email}`} className="font-medium text-blue-600 hover:underline">
                      {selectedPlanner.email}
                    </a>
                  </div>
                )}
                {selectedPlanner.phone && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-500 mb-1">Phone</div>
                    <a href={`tel:${selectedPlanner.phone}`} className="font-medium text-blue-600 hover:underline">
                      {selectedPlanner.phone}
                    </a>
                  </div>
                )}
              </div>

              {(selectedPlanner.socialMedia.instagram || selectedPlanner.socialMedia.website) && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-2">Social Media</div>
                  <div className="flex gap-4">
                    {selectedPlanner.socialMedia.instagram && (
                      <a
                        href={selectedPlanner.socialMedia.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        📸 Instagram
                      </a>
                    )}
                    {selectedPlanner.socialMedia.website && (
                      <a
                        href={selectedPlanner.socialMedia.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        🌐 Website
                      </a>
                    )}
                  </div>
                </div>
              )}

              {selectedPlanner.lastContact && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Last Contact</div>
                  <div className="font-medium">{new Date(selectedPlanner.lastContact).toLocaleDateString()}</div>
                </div>
              )}

              {selectedPlanner.events.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-3">Events History</div>
                  <div className="space-y-2">
                    {selectedPlanner.events.map((event) => (
                      <div key={event.id} className="flex justify-between items-center p-3 bg-white rounded-lg">
                        <div>
                          <div className="font-medium">{event.eventType}</div>
                          <div className="text-xs text-gray-500">{new Date(event.eventDate).toLocaleDateString()}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">${event.value.toFixed(2)}</div>
                          <div className="text-xs text-gray-500">{event.quantity} units</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedPlanner.notes && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-2">Notes</div>
                  <p className="text-sm whitespace-pre-wrap">{selectedPlanner.notes}</p>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => {
                    setSelectedPlanner(null);
                    handleEdit(selectedPlanner);
                  }}
                  className="flex-1 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
                >
                  Edit Details
                </button>
                <button
                  onClick={() => setSelectedPlanner(null)}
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
              {editingId ? 'Edit Event Planner' : 'New Event Planner'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block mb-2 font-medium">Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      placeholder="Contact person name"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block mb-2 font-medium">Company *</label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      required
                      placeholder="Company or business name"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="email@example.com"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="(123) 456-7890"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block mb-2 font-medium">Specialization</label>
                    <input
                      type="text"
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      placeholder="e.g., Weddings, Corporate Events"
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
                      <option value="lead">Lead</option>
                      <option value="contacted">Contacted</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Last Contact</label>
                    <input
                      type="date"
                      value={formData.lastContact}
                      onChange={(e) => setFormData({ ...formData, lastContact: e.target.value })}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block mb-2 font-medium">Instagram</label>
                    <input
                      type="url"
                      value={formData.instagram}
                      onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                      placeholder="https://instagram.com/..."
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block mb-2 font-medium">Website</label>
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block mb-2 font-medium">Notes</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={4}
                      placeholder="Additional notes, preferences, history..."
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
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

export default EventPlanners;
