import { useState } from 'react';

interface ContentIdea {
  id: string;
  title: string;
  type: 'reel' | 'post' | 'story' | 'carousel';
  status: 'idea' | 'in_progress' | 'ready' | 'posted';
  competitorLinks: string[];
  steps: string[];
  caption: string;
  hashtags: string;
  scheduledDate: string;
  notes: string;
  createdAt: string;
}

const ContentCreation = () => {
  const [contents, setContents] = useState<ContentIdea[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedContent, setSelectedContent] = useState<ContentIdea | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'reel' as const,
    status: 'idea' as const,
    competitorLinks: [''],
    steps: [''],
    caption: '',
    hashtags: '',
    scheduledDate: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const contentData = {
      ...formData,
      competitorLinks: formData.competitorLinks.filter(l => l.trim()),
      steps: formData.steps.filter(s => s.trim()),
    };

    if (editingId) {
      setContents(prev =>
        prev.map(c => c.id === editingId ? { ...contentData, id: editingId, createdAt: c.createdAt } : c)
      );
    } else {
      setContents(prev => [...prev, {
        ...contentData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      }]);
    }

    setShowForm(false);
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      type: 'reel',
      status: 'idea',
      competitorLinks: [''],
      steps: [''],
      caption: '',
      hashtags: '',
      scheduledDate: '',
      notes: '',
    });
  };

  const handleEdit = (content: ContentIdea) => {
    setFormData({
      title: content.title,
      type: content.type,
      status: content.status,
      competitorLinks: content.competitorLinks.length > 0 ? content.competitorLinks : [''],
      steps: content.steps.length > 0 ? content.steps : [''],
      caption: content.caption,
      hashtags: content.hashtags,
      scheduledDate: content.scheduledDate,
      notes: content.notes,
    });
    setEditingId(content.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this content idea?')) return;
    setContents(prev => prev.filter(c => c.id !== id));
  };

  const addCompetitorLink = () => {
    setFormData({
      ...formData,
      competitorLinks: [...formData.competitorLinks, ''],
    });
  };

  const removeCompetitorLink = (index: number) => {
    setFormData({
      ...formData,
      competitorLinks: formData.competitorLinks.filter((_, i) => i !== index),
    });
  };

  const updateCompetitorLink = (index: number, value: string) => {
    const newLinks = [...formData.competitorLinks];
    newLinks[index] = value;
    setFormData({ ...formData, competitorLinks: newLinks });
  };

  const addStep = () => {
    setFormData({
      ...formData,
      steps: [...formData.steps, ''],
    });
  };

  const removeStep = (index: number) => {
    setFormData({
      ...formData,
      steps: formData.steps.filter((_, i) => i !== index),
    });
  };

  const updateStep = (index: number, value: string) => {
    const newSteps = [...formData.steps];
    newSteps[index] = value;
    setFormData({ ...formData, steps: newSteps });
  };

  const getStatusColor = (status: ContentIdea['status']) => {
    switch (status) {
      case 'idea': return 'bg-gray-100 text-gray-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'posted': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'reel': return '🎬';
      case 'post': return '📸';
      case 'story': return '📱';
      case 'carousel': return '🖼️';
      default: return '📄';
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            🎨 Content Creation
          </h1>
          <p className="text-gray-500">Plan and create Instagram content</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
        >
          + New Content Idea
        </button>
      </div>

      {/* Stats */}
      {contents.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-xs text-gray-500 mb-1">Ideas</div>
            <div className="text-xl font-bold">{contents.filter(c => c.status === 'idea').length}</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-xs text-gray-500 mb-1">In Progress</div>
            <div className="text-xl font-bold">{contents.filter(c => c.status === 'in_progress').length}</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-xs text-gray-500 mb-1">Ready</div>
            <div className="text-xl font-bold">{contents.filter(c => c.status === 'ready').length}</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-xs text-gray-500 mb-1">Posted</div>
            <div className="text-xl font-bold">{contents.filter(c => c.status === 'posted').length}</div>
          </div>
        </div>
      )}

      {contents.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">🎨</div>
          <h3 className="text-xl font-semibold mb-2">
            No content ideas yet
          </h3>
          <p className="text-gray-500 mb-6">
            Start planning your Instagram content
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
          >
            Create First Idea
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {contents.map((content) => (
            <div
              key={content.id}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedContent(content)}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{getTypeIcon(content.type)}</div>
                  <div>
                    <h3 className="font-bold">{content.title}</h3>
                    <p className="text-xs text-gray-500 capitalize">{content.type}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(content.status)}`}>
                  {content.status.replace('_', ' ')}
                </span>
              </div>

              {content.caption && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{content.caption}</p>
              )}

              {content.competitorLinks.length > 0 && (
                <div className="mb-3">
                  <div className="text-xs text-gray-500 mb-1">Competitor References:</div>
                  <div className="text-xs text-blue-600">{content.competitorLinks.length} link(s)</div>
                </div>
              )}

              {content.steps.length > 0 && (
                <div className="mb-3">
                  <div className="text-xs text-gray-500 mb-1">Steps to recreate:</div>
                  <div className="text-xs font-medium">{content.steps.length} step(s)</div>
                </div>
              )}

              {content.scheduledDate && (
                <div className="text-xs text-gray-500 mb-3">
                  📅 Scheduled: {new Date(content.scheduledDate).toLocaleDateString()}
                </div>
              )}

              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => handleEdit(content)}
                  className="flex-1 p-2 bg-gray-100 rounded-md cursor-pointer hover:bg-gray-200 transition-colors text-sm"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(content.id)}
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
      {selectedContent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="text-4xl">{getTypeIcon(selectedContent.type)}</div>
                <div>
                  <h2 className="text-2xl font-bold">{selectedContent.title}</h2>
                  <p className="text-gray-500 capitalize">{selectedContent.type}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedContent(null)}
                className="text-2xl text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedContent.status)}`}>
                  {selectedContent.status.replace('_', ' ')}
                </span>
                {selectedContent.scheduledDate && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                    📅 {new Date(selectedContent.scheduledDate).toLocaleDateString()}
                  </span>
                )}
              </div>

              {selectedContent.caption && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-2">Caption:</div>
                  <p className="text-sm whitespace-pre-wrap">{selectedContent.caption}</p>
                </div>
              )}

              {selectedContent.hashtags && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-2">Hashtags:</div>
                  <p className="text-sm text-blue-600">{selectedContent.hashtags}</p>
                </div>
              )}

              {selectedContent.competitorLinks.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-2">Competitor References:</div>
                  <ul className="space-y-2">
                    {selectedContent.competitorLinks.map((link, idx) => (
                      <li key={idx} className="text-sm">
                        <a href={link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">
                          {link}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedContent.steps.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-2">Steps to Recreate:</div>
                  <ol className="list-decimal list-inside space-y-2">
                    {selectedContent.steps.map((step, idx) => (
                      <li key={idx} className="text-sm">{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {selectedContent.notes && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-semibold mb-2">Notes:</div>
                  <p className="text-sm whitespace-pre-wrap">{selectedContent.notes}</p>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => {
                    setSelectedContent(null);
                    handleEdit(selectedContent);
                  }}
                  className="flex-1 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => setSelectedContent(null)}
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
          <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editingId ? 'Edit Content' : 'New Content Idea'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block mb-2 font-medium">Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      placeholder="e.g., Summer candle collection showcase"
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Type *</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="reel">Reel</option>
                      <option value="post">Post</option>
                      <option value="story">Story</option>
                      <option value="carousel">Carousel</option>
                    </select>
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="idea">Idea</option>
                      <option value="in_progress">In Progress</option>
                      <option value="ready">Ready</option>
                      <option value="posted">Posted</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block mb-2 font-medium">Scheduled Date</label>
                    <input
                      type="date"
                      value={formData.scheduledDate}
                      onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="font-medium">Competitor Ad References</label>
                    <button
                      type="button"
                      onClick={addCompetitorLink}
                      className="px-3 py-1 bg-primary text-white rounded-md text-sm cursor-pointer hover:bg-primary-dark transition-colors"
                    >
                      + Add Link
                    </button>
                  </div>
                  <div className="space-y-2">
                    {formData.competitorLinks.map((link, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="url"
                          value={link}
                          onChange={(e) => updateCompetitorLink(index, e.target.value)}
                          placeholder="https://instagram.com/p/..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                        {formData.competitorLinks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeCompetitorLink(index)}
                            className="px-3 py-2 bg-red-50 text-red-600 rounded-md cursor-pointer hover:bg-red-100 transition-colors"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="font-medium">Steps to Recreate</label>
                    <button
                      type="button"
                      onClick={addStep}
                      className="px-3 py-1 bg-primary text-white rounded-md text-sm cursor-pointer hover:bg-primary-dark transition-colors"
                    >
                      + Add Step
                    </button>
                  </div>
                  <div className="space-y-2">
                    {formData.steps.map((step, index) => (
                      <div key={index} className="flex gap-2">
                        <span className="px-3 py-2 bg-gray-100 rounded-md font-medium">{index + 1}</span>
                        <input
                          type="text"
                          value={step}
                          onChange={(e) => updateStep(index, e.target.value)}
                          placeholder="Describe this step..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                        {formData.steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeStep(index)}
                            className="px-3 py-2 bg-red-50 text-red-600 rounded-md cursor-pointer hover:bg-red-100 transition-colors"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block mb-2 font-medium">Caption</label>
                  <textarea
                    value={formData.caption}
                    onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                    rows={4}
                    placeholder="Write your caption here..."
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Hashtags</label>
                  <input
                    type="text"
                    value={formData.hashtags}
                    onChange={(e) => setFormData({ ...formData, hashtags: e.target.value })}
                    placeholder="#candles #handmade #kindflames"
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    placeholder="Additional notes, ideas, reminders..."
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

export default ContentCreation;
