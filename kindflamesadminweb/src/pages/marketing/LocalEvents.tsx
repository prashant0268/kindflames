import { useState } from 'react';

interface LocalEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  address: string;
  boothFee: number;
  status: 'planned' | 'confirmed' | 'completed' | 'cancelled';
  expectedTraffic: string;
  inventoryPlan: string;
  sales: number;
  expenses: number;
  profit: number;
  notes: string;
  photos: string[];
  checklist: ChecklistItem[];
}

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

const LocalEvents = () => {
  const [events, setEvents] = useState<LocalEvent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<LocalEvent | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    location: '',
    address: '',
    boothFee: 0,
    status: 'planned' as const,
    expectedTraffic: '',
    inventoryPlan: '',
    sales: 0,
    expenses: 0,
    notes: '',
  });

  const defaultChecklist: ChecklistItem[] = [
    { id: '1', text: 'Reserve booth/table', completed: false },
    { id: '2', text: 'Prepare inventory', completed: false },
    { id: '3', text: 'Pack display materials', completed: false },
    { id: '4', text: 'Print price signs', completed: false },
    { id: '5', text: 'Prepare payment system', completed: false },
    { id: '6', text: 'Load vehicle', completed: false },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const profit = formData.sales - formData.expenses - formData.boothFee;

    if (editingId) {
      setEvents(prev =>
        prev.map(evt => evt.id === editingId
          ? { ...formData, id: editingId, profit, photos: evt.photos, checklist: evt.checklist }
          : evt
        )
      );
    } else {
      setEvents(prev => [...prev, {
        ...formData,
        id: Date.now().toString(),
        profit,
        photos: [],
        checklist: defaultChecklist,
      }]);
    }

    setShowForm(false);
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      date: '',
      location: '',
      address: '',
      boothFee: 0,
      status: 'planned',
      expectedTraffic: '',
      inventoryPlan: '',
      sales: 0,
      expenses: 0,
      notes: '',
    });
  };

  const handleEdit = (event: LocalEvent) => {
    setFormData({
      name: event.name,
      date: event.date,
      location: event.location,
      address: event.address,
      boothFee: event.boothFee,
      status: event.status,
      expectedTraffic: event.expectedTraffic,
      inventoryPlan: event.inventoryPlan,
      sales: event.sales,
      expenses: event.expenses,
      notes: event.notes,
    });
    setEditingId(event.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const toggleChecklistItem = (eventId: string, itemId: string) => {
    setEvents(prev =>
      prev.map(evt => {
        if (evt.id === eventId) {
          return {
            ...evt,
            checklist: evt.checklist.map(item =>
              item.id === itemId ? { ...item, completed: !item.completed } : item
            ),
          };
        }
        return evt;
      })
    );
  };

  const getStatusColor = (status: LocalEvent['status']) => {
    switch (status) {
      case 'planned': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const upcomingEvents = events.filter(e => {
    const eventDate = new Date(e.date);
    return eventDate >= new Date() && e.status !== 'cancelled' && e.status !== 'completed';
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const pastEvents = events.filter(e => {
    const eventDate = new Date(e.date);
    return eventDate < new Date() || e.status === 'completed';
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalRevenue = events.filter(e => e.status === 'completed').reduce((sum, e) => sum + e.profit, 0);

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            🎪 Local Events
          </h1>
          <p className="text-gray-500">Manage in-person sales events</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
        >
          + Add Event
        </button>
      </div>

      {/* Stats */}
      {events.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Total Events</div>
            <div className="text-2xl font-bold">{events.length}</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Upcoming</div>
            <div className="text-2xl font-bold">{upcomingEvents.length}</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Completed</div>
            <div className="text-2xl font-bold">
              {events.filter(e => e.status === 'completed').length}
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">Total Profit</div>
            <div className="text-2xl font-bold text-green-600">${totalRevenue.toFixed(2)}</div>
          </div>
        </div>
      )}

      {events.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">🎪</div>
          <h3 className="text-xl font-semibold mb-2">
            No events scheduled
          </h3>
          <p className="text-gray-500 mb-6">
            Start tracking your local sales events
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
          >
            Add First Event
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Upcoming Events */}
          {upcomingEvents.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Upcoming Events</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg">{event.name}</h3>
                        <p className="text-sm text-gray-500">{event.location}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(event.status)}`}>
                        {event.status}
                      </span>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <span>📅</span>
                        <span>{new Date(event.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span>📍</span>
                        <span className="text-gray-600">{event.address}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span>💰</span>
                        <span>Booth Fee: ${event.boothFee.toFixed(2)}</span>
                      </div>
                    </div>

                    {event.checklist && (
                      <div className="mb-4">
                        <div className="text-xs text-gray-500 mb-2">
                          Checklist: {event.checklist.filter(i => i.completed).length}/{event.checklist.length}
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{
                              width: `${(event.checklist.filter(i => i.completed).length / event.checklist.length) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedEvent(event)}
                        className="flex-1 p-2 bg-primary text-white rounded-md cursor-pointer hover:bg-primary-dark transition-colors text-sm"
                      >
                        👁️ View
                      </button>
                      <button
                        onClick={() => handleEdit(event)}
                        className="flex-1 p-2 bg-gray-100 rounded-md cursor-pointer hover:bg-gray-200 transition-colors text-sm"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        className="p-2 bg-red-50 rounded-md cursor-pointer hover:bg-red-100 transition-colors text-sm"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past Events */}
          {pastEvents.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Past Events</h2>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sales</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expenses</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profit</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {pastEvents.map((event) => (
                        <tr key={event.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="font-medium">{event.name}</div>
                            <div className="text-sm text-gray-500">{event.location}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {new Date(event.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-green-600">
                            ${event.sales.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-red-600">
                            ${(event.expenses + event.boothFee).toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-bold">
                            ${event.profit.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => setSelectedEvent(event)}
                              className="p-2 bg-gray-100 rounded-md cursor-pointer hover:bg-gray-200 transition-colors"
                            >
                              👁️
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedEvent.name}</h2>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedEvent.status)}`}>
                  {selectedEvent.status}
                </span>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-2xl text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Date</div>
                  <div className="font-medium">{new Date(selectedEvent.date).toLocaleDateString()}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Location</div>
                  <div className="font-medium">{selectedEvent.location}</div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500 mb-1">Address</div>
                <div className="font-medium">{selectedEvent.address}</div>
              </div>

              {selectedEvent.checklist && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-3">Event Checklist</div>
                  <div className="space-y-2">
                    {selectedEvent.checklist.map((item) => (
                      <label key={item.id} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => toggleChecklistItem(selectedEvent.id, item.id)}
                          className="w-4 h-4 cursor-pointer"
                        />
                        <span className={item.completed ? 'line-through text-gray-500' : ''}>{item.text}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="text-sm text-gray-500 mb-1">Sales</div>
                  <div className="font-bold text-green-600">${selectedEvent.sales.toFixed(2)}</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg text-center">
                  <div className="text-sm text-gray-500 mb-1">Expenses</div>
                  <div className="font-bold text-red-600">${(selectedEvent.expenses + selectedEvent.boothFee).toFixed(2)}</div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="text-sm text-gray-500 mb-1">Profit</div>
                  <div className="font-bold text-blue-600">${selectedEvent.profit.toFixed(2)}</div>
                </div>
              </div>

              {selectedEvent.notes && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-2">Notes</div>
                  <p className="text-sm whitespace-pre-wrap">{selectedEvent.notes}</p>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => {
                    setSelectedEvent(null);
                    handleEdit(selectedEvent);
                  }}
                  className="flex-1 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => setSelectedEvent(null)}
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
              {editingId ? 'Edit Event' : 'New Event'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block mb-2 font-medium">Event Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g., Downtown Farmers Market"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2 font-medium">Date *</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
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
                      <option value="planned">Planned</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block mb-2 font-medium">Location *</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                    placeholder="e.g., Main Street Plaza"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Full address"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block mb-2 font-medium">Booth Fee</label>
                    <input
                      type="number"
                      value={formData.boothFee}
                      onChange={(e) => setFormData({ ...formData, boothFee: parseFloat(e.target.value) || 0 })}
                      step="0.01"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Sales</label>
                    <input
                      type="number"
                      value={formData.sales}
                      onChange={(e) => setFormData({ ...formData, sales: parseFloat(e.target.value) || 0 })}
                      step="0.01"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Expenses</label>
                    <input
                      type="number"
                      value={formData.expenses}
                      onChange={(e) => setFormData({ ...formData, expenses: parseFloat(e.target.value) || 0 })}
                      step="0.01"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2 font-medium">Expected Traffic</label>
                  <input
                    type="text"
                    value={formData.expectedTraffic}
                    onChange={(e) => setFormData({ ...formData, expectedTraffic: e.target.value })}
                    placeholder="e.g., 500-1000 people"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Inventory Plan</label>
                  <textarea
                    value={formData.inventoryPlan}
                    onChange={(e) => setFormData({ ...formData, inventoryPlan: e.target.value })}
                    rows={3}
                    placeholder="What products to bring..."
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    placeholder="Additional notes..."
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

export default LocalEvents;
