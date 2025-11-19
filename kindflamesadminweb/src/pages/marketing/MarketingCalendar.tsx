import { useState, useEffect } from 'react';
import { CampaignTheme, CampaignNote } from '../../types/firestore';
import {
  getCampaignThemes,
  createCampaignTheme,
  updateCampaignTheme,
  deleteCampaignTheme,
  getCampaignNotes,
  getCampaignNotesForDate,
  createCampaignNote,
  updateCampaignNote,
  deleteCampaignNote,
  Timestamp,
} from '../../firebase/firestore';
import { getColorForDate, getUniqueThemes, getThemesForDate } from '../../utils/campaignThemes';
import { uploadBytes, ref as storageRef, getDownloadURL } from 'firebase/storage';
import { storage } from '../../firebase/config';

interface MonthView {
  month: number;
  year: number;
  firstDay: number;
  daysInMonth: number;
}

export const MarketingCalendar = () => {
  const [themes, setThemes] = useState<CampaignTheme[]>([]);
  const [allNotes, setAllNotes] = useState<CampaignNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Modals
  const [showDateModal, setShowDateModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);


  // Edit states
  const [editingTheme, setEditingTheme] = useState<CampaignTheme | null>(null);
  const [editingNote, setEditingNote] = useState<CampaignNote | null>(null);
  const [themeForm, setThemeForm] = useState({
    name: '',
    description: '',
    color: '#667eea',
    textColor: '#FFFFFF',
    startDate: '',
    endDate: '',
    year: new Date().getFullYear(),
    isActive: true,
    fragrances: [] as string[],
    imageFile: null as File | null,
  });
  const [fragranceInput, setFragranceInput] = useState('');
  const [noteForm, setNoteForm] = useState({
    title: '',
    description: '',
    type: 'note' as 'task' | 'note' | 'reminder',
    priority: 'medium' as 'low' | 'medium' | 'high',
    completed: false,
  });

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [themesData, notesData] = await Promise.all([
        getCampaignThemes(),
        getCampaignNotes(),
      ]);
      setThemes(themesData as CampaignTheme[]);
      setAllNotes(notesData as CampaignNote[]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };


  const getMonthViews = (): MonthView[] => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const views: MonthView[] = [];

    for (let i = 0; i < 4; i++) {
      const monthOffset = currentMonth + currentOffset + i;
      const date = new Date(currentYear, monthOffset, 1);
      const month = date.getMonth();
      const year = date.getFullYear();
      const firstDay = date.getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      views.push({ month, year, firstDay, daysInMonth });
    }

    return views;
  };

  const handlePrevious = () => {
    setCurrentOffset(prev => prev - 4);
  };

  const handleNext = () => {
    setCurrentOffset(prev => prev + 4);
  };

  const handleDateClick = (date: Date) => {
    // Get the theme for this date
    const themesForDate = getThemesForDate(date, themes);

    if (themesForDate.length > 0) {
      // If there's a theme, open the edit modal for the first theme
      openEditThemeModal(themesForDate[0]);
    } else {
      // If no theme, open add theme modal with this date pre-filled
      setEditingTheme(null);
      setThemeForm({
        name: '',
        description: '',
        color: '#667eea',
        textColor: '#FFFFFF',
        startDate: date.toISOString().split('T')[0],
        endDate: date.toISOString().split('T')[0],
        year: date.getFullYear(),
        isActive: true,
        fragrances: [],
        imageFile: null,
      });
      setFragranceInput('');
      setShowThemeModal(true);
    }
  };

  const openAddThemeModal = () => {
    setEditingTheme(null);
    setThemeForm({
      name: '',
      description: '',
      color: '#667eea',
      textColor: '#FFFFFF',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      year: new Date().getFullYear(),
      isActive: true,
      fragrances: [],
      imageFile: null,
    });
    setFragranceInput('');
    setShowThemeModal(true);
  };

  const openEditThemeModal = (theme: CampaignTheme) => {
    setEditingTheme(theme);
    const firstRange = theme.dateRanges[0];
    setThemeForm({
      name: theme.name,
      description: theme.description || '',
      color: theme.color,
      textColor: theme.textColor || '#FFFFFF',
      startDate: firstRange ? firstRange.startDate.toDate().toISOString().split('T')[0] : '',
      endDate: firstRange ? firstRange.endDate.toDate().toISOString().split('T')[0] : '',
      year: firstRange ? firstRange.year : new Date().getFullYear(),
      isActive: theme.isActive,
      fragrances: theme.fragrances || [],
      imageFile: null,
    });
    setFragranceInput('');
    setShowThemeModal(true);
  };

  const handleSaveTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let imageUrl = editingTheme?.imageUrl;

      // Upload image if provided
      if (themeForm.imageFile) {
        const imageRef = storageRef(storage, `theme-images/${Date.now()}_${themeForm.imageFile.name}`);
        await uploadBytes(imageRef, themeForm.imageFile);
        imageUrl = await getDownloadURL(imageRef);
      }

      const newDateRange = {
        startDate: Timestamp.fromDate(new Date(themeForm.startDate)),
        endDate: Timestamp.fromDate(new Date(themeForm.endDate)),
        year: themeForm.year,
      };

      let dateRanges = [newDateRange];

      // If editing, merge with existing date ranges
      if (editingTheme && editingTheme.dateRanges) {
        // Check if this year already exists
        const existingRangeIndex = editingTheme.dateRanges.findIndex(r => r.year === themeForm.year);
        if (existingRangeIndex >= 0) {
          // Replace existing range for this year
          dateRanges = [...editingTheme.dateRanges];
          dateRanges[existingRangeIndex] = newDateRange;
        } else {
          // Add new year range
          dateRanges = [...editingTheme.dateRanges, newDateRange];
        }
      }

      const themeData = {
        name: themeForm.name,
        description: themeForm.description,
        color: themeForm.color,
        textColor: themeForm.textColor,
        dateRanges: dateRanges,
        isActive: themeForm.isActive,
        fragrances: themeForm.fragrances,
        imageUrl: imageUrl,
      };

      if (editingTheme && editingTheme.id) {
        await updateCampaignTheme(editingTheme.id, themeData);
      } else {
        await createCampaignTheme(themeData);
      }

      await loadData();
      setShowThemeModal(false);
      alert(`Theme ${editingTheme ? 'updated' : 'created'} successfully!`);
    } catch (error) {
      console.error('Error saving theme:', error);
      alert('Error saving theme. Check console for details.');
    }
  };

  const handleDeleteTheme = async (themeId: string) => {
    if (!confirm('Are you sure you want to delete this theme?')) return;

    try {
      await deleteCampaignTheme(themeId);
      await loadData();
      alert('Theme deleted successfully!');
    } catch (error) {
      console.error('Error deleting theme:', error);
      alert('Error deleting theme. Check console for details.');
    }
  };

  const openAddNoteModal = (date: Date) => {
    setSelectedDate(date);
    setEditingNote(null);
    setNoteForm({
      title: '',
      description: '',
      type: 'note',
      priority: 'medium',
      completed: false,
    });
    setShowNoteModal(true);
  };

  const openEditNoteModal = (note: CampaignNote) => {
    setEditingNote(note);
    setNoteForm({
      title: note.title,
      description: note.description || '',
      type: note.type,
      priority: note.priority || 'medium',
      completed: note.completed || false,
    });
    setShowNoteModal(true);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate && !editingNote) return;

    try {
      const noteData = {
        title: noteForm.title,
        description: noteForm.description,
        type: noteForm.type,
        priority: noteForm.priority,
        completed: noteForm.completed,
        date: editingNote
          ? editingNote.date
          : Timestamp.fromDate(selectedDate!),
      };

      if (editingNote && editingNote.id) {
        await updateCampaignNote(editingNote.id, noteData);
      } else {
        await createCampaignNote(noteData);
      }

      await loadData();
      setShowNoteModal(false);
      alert(`Note ${editingNote ? 'updated' : 'created'} successfully!`);
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Error saving note. Check console for details.');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      await deleteCampaignNote(noteId);
      await loadData();
      alert('Note deleted successfully!');
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Error deleting note. Check console for details.');
    }
  };

  const toggleNoteComplete = async (note: CampaignNote) => {
    if (!note.id) return;
    try {
      await updateCampaignNote(note.id, { completed: !note.completed });
      await loadData();
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  const getNotesForDate = (date: Date): CampaignNote[] => {
    return allNotes.filter(note => {
      const noteDate = note.date.toDate();
      return noteDate.toDateString() === date.toDateString();
    });
  };

  const renderMonth = (view: MonthView) => {
    const { month, year, firstDay, daysInMonth } = view;
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="aspect-square p-1"></div>
      );
    }

    // Cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const themesForDate = getThemesForDate(date, themes);
      const notesForDate = getNotesForDate(date);
      const hasNotes = notesForDate.length > 0;
      const hasTasks = notesForDate.some(n => n.type === 'task' && !n.completed);

      const isToday =
        date.getDate() === new Date().getDate() &&
        date.getMonth() === new Date().getMonth() &&
        date.getFullYear() === new Date().getFullYear();

      // Create tooltip text with campaign info
      const tooltipText = themesForDate.length > 0
        ? themesForDate.map(theme => {
            const relevantRange = theme.dateRanges?.find(range => {
              const start = range.startDate.toDate();
              const end = range.endDate.toDate();
              return date >= start && date <= end;
            });
            if (relevantRange) {
              const start = relevantRange.startDate.toDate();
              const end = relevantRange.endDate.toDate();
              const startStr = `${start.getMonth() + 1}/${start.getDate()}/${start.getFullYear()}`;
              const endStr = `${end.getMonth() + 1}/${end.getDate()}/${end.getFullYear()}`;
              return `${theme.name}: ${startStr} - ${endStr}`;
            }
            return theme.name;
          }).join('\n')
        : '';

      // Render based on number of overlapping themes
      if (themesForDate.length === 0) {
        // No theme - gray background
        days.push(
          <div
            key={day}
            onClick={() => handleDateClick(date)}
            title={tooltipText || undefined}
            className="aspect-square p-1 cursor-pointer hover:opacity-80 transition-opacity relative"
            style={{ backgroundColor: '#F3F4F6' }}
          >
            <div
              className={`w-full h-full flex flex-col rounded ${
                isToday ? 'ring-2 ring-blue-600 ring-offset-1' : ''
              }`}
              style={{ color: '#1F2937' }}
            >
              <div className="text-[10px] md:text-xs font-semibold p-1">{day}</div>
            </div>
            {hasNotes && (
              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-500"></div>
            )}
            {hasTasks && (
              <div className="absolute top-1 right-1 mt-3 w-2 h-2 rounded-full bg-red-500"></div>
            )}
          </div>
        );
      } else if (themesForDate.length === 1) {
        // Single theme - normal display
        const theme = themesForDate[0];
        days.push(
          <div
            key={day}
            onClick={() => handleDateClick(date)}
            title={tooltipText}
            className="aspect-square p-1 cursor-pointer hover:opacity-80 transition-opacity relative"
            style={{ backgroundColor: theme.color }}
          >
            <div
              className={`w-full h-full flex flex-col rounded ${
                isToday ? 'ring-2 ring-blue-600 ring-offset-1' : ''
              }`}
              style={{ color: theme.textColor || '#000000' }}
            >
              <div className="text-[10px] md:text-xs font-semibold p-1">{day}</div>
              <div className="flex-1 flex items-center justify-center px-1 pb-1">
                <div className="text-[8px] md:text-[10px] text-center leading-tight">
                  {theme.name}
                </div>
              </div>
            </div>
            {hasNotes && (
              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-500"></div>
            )}
            {hasTasks && (
              <div className="absolute top-1 right-1 mt-3 w-2 h-2 rounded-full bg-red-500"></div>
            )}
          </div>
        );
      } else if (themesForDate.length === 2) {
        // Two themes - diagonal split
        const theme1 = themesForDate[0];
        const theme2 = themesForDate[1];
        days.push(
          <div
            key={day}
            onClick={() => handleDateClick(date)}
            title={tooltipText}
            className="aspect-square p-1 cursor-pointer hover:opacity-80 transition-opacity relative overflow-hidden"
          >
            <div className="w-full h-full relative">
              {/* Diagonal triangle background */}
              <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
                <polygon
                  points="0,0 100,0 0,100"
                  style={{ fill: theme1.color }}
                  vectorEffect="non-scaling-stroke"
                />
                <polygon
                  points="100,0 100,100 0,100"
                  style={{ fill: theme2.color }}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <div
                className={`relative w-full h-full flex flex-col rounded ${
                  isToday ? 'ring-2 ring-blue-600 ring-offset-1' : ''
                }`}
                style={{ color: theme1.textColor || '#000000' }}
              >
                <div className="text-[10px] md:text-xs font-semibold p-1">{day}</div>
              </div>
            </div>
            {hasNotes && (
              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-500"></div>
            )}
            {hasTasks && (
              <div className="absolute top-1 right-1 mt-3 w-2 h-2 rounded-full bg-red-500"></div>
            )}
          </div>
        );
      } else {
        // Three or more themes - stacked horizontal rectangles
        days.push(
          <div
            key={day}
            onClick={() => handleDateClick(date)}
            title={tooltipText}
            className="aspect-square p-1 cursor-pointer hover:opacity-80 transition-opacity relative overflow-hidden"
          >
            <div className="w-full h-full relative flex flex-col">
              {themesForDate.slice(0, 3).map((theme, idx) => (
                <div
                  key={idx}
                  className="flex-1"
                  style={{ backgroundColor: theme.color }}
                />
              ))}
              <div
                className={`absolute inset-0 flex flex-col rounded ${
                  isToday ? 'ring-2 ring-blue-600 ring-offset-1' : ''
                }`}
                style={{ color: themesForDate[0].textColor || '#000000' }}
              >
                <div className="text-[10px] md:text-xs font-semibold p-1">{day}</div>
              </div>
            </div>
            {hasNotes && (
              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-500"></div>
            )}
            {hasTasks && (
              <div className="absolute top-1 right-1 mt-3 w-2 h-2 rounded-full bg-red-500"></div>
            )}
          </div>
        );
      }
    }

    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-3 md:p-4">
          <h3 className="text-lg md:text-xl font-bold text-center">
            {monthNames[month]} {year}
          </h3>
        </div>
        <div className="p-2 md:p-4">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(day => (
              <div
                key={day}
                className="text-center text-xs md:text-sm font-semibold text-gray-600 py-1"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days}
          </div>
        </div>
      </div>
    );
  };

  const renderDateModal = () => {
    if (!showDateModal || !selectedDate) return null;

    const activeThemes = themes.filter(theme => {
      if (!theme.isActive) return false;
      if (!theme.dateRanges || theme.dateRanges.length === 0) return false;
      const dateTime = selectedDate.getTime();

      return theme.dateRanges.some(range => {
        const startTime = range.startDate.toDate().getTime();
        const endTime = range.endDate.toDate().getTime();
        return dateTime >= startTime && dateTime <= endTime;
      });
    });

    const notesForDate = getNotesForDate(selectedDate);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </h3>
            <button
              onClick={() => setShowDateModal(false)}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              &times;
            </button>
          </div>

          {/* Active Themes */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-700 mb-3">Campaign Themes:</h4>
            {activeThemes.length === 0 ? (
              <p className="text-gray-500 text-sm">No campaign themes for this date.</p>
            ) : (
              <div className="space-y-2">
                {activeThemes.map(theme => (
                  <div
                    key={theme.id}
                    className="p-3 rounded-lg shadow-sm"
                    style={{ backgroundColor: theme.color, color: theme.textColor }}
                  >
                    <div className="font-bold">{theme.name}</div>
                    {theme.description && (
                      <div className="text-sm mt-1">{theme.description}</div>
                    )}
                    {theme.category && (
                      <div className="text-xs mt-1 opacity-80">Category: {theme.category}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes and Tasks */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-semibold text-gray-700">Notes & Tasks:</h4>
              <button
                onClick={() => openAddNoteModal(selectedDate)}
                className="text-purple-600 hover:text-purple-800 text-sm font-medium"
              >
                + Add Note/Task
              </button>
            </div>
            {notesForDate.length === 0 ? (
              <p className="text-gray-500 text-sm">No notes or tasks for this date.</p>
            ) : (
              <div className="space-y-2">
                {notesForDate.map(note => (
                  <div
                    key={note.id}
                    className={`p-3 rounded-lg border ${
                      note.type === 'task'
                        ? note.completed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-yellow-50 border-yellow-200'
                        : 'bg-blue-50 border-blue-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {note.type === 'task' && (
                            <input
                              type="checkbox"
                              checked={note.completed}
                              onChange={() => toggleNoteComplete(note)}
                              className="h-4 w-4 text-purple-600 rounded"
                            />
                          )}
                          <div className={`font-semibold ${note.completed ? 'line-through text-gray-500' : ''}`}>
                            {note.title}
                          </div>
                          <span className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-700">
                            {note.type}
                          </span>
                          {note.priority && (
                            <span className={`text-xs px-2 py-1 rounded ${
                              note.priority === 'high' ? 'bg-red-200 text-red-700' :
                              note.priority === 'medium' ? 'bg-yellow-200 text-yellow-700' :
                              'bg-green-200 text-green-700'
                            }`}>
                              {note.priority}
                            </span>
                          )}
                        </div>
                        {note.description && (
                          <div className="text-sm text-gray-600 mt-1 ml-6">{note.description}</div>
                        )}
                      </div>
                      <div className="flex gap-2 ml-2">
                        <button
                          onClick={() => openEditNoteModal(note)}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => note.id && handleDeleteNote(note.id)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderThemeModal = () => {
    if (!showThemeModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">
              {editingTheme ? 'Edit Theme' : 'Add New Theme'}
            </h3>
            <button
              onClick={() => setShowThemeModal(false)}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSaveTheme}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Theme Name *</label>
                <input
                  type="text"
                  value={themeForm.name}
                  onChange={(e) => setThemeForm({ ...themeForm, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={themeForm.description}
                  onChange={(e) => setThemeForm({ ...themeForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Background Color *</label>
                  <input
                    type="color"
                    value={themeForm.color}
                    onChange={(e) => setThemeForm({ ...themeForm, color: e.target.value })}
                    className="w-full h-10 rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Text Color *</label>
                  <input
                    type="color"
                    value={themeForm.textColor}
                    onChange={(e) => setThemeForm({ ...themeForm, textColor: e.target.value })}
                    className="w-full h-10 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Year *</label>
                  <input
                    type="number"
                    value={themeForm.year}
                    onChange={(e) => setThemeForm({ ...themeForm, year: parseInt(e.target.value) })}
                    required
                    min="2020"
                    max="2030"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={themeForm.startDate}
                    onChange={(e) => setThemeForm({ ...themeForm, startDate: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Date *</label>
                  <input
                    type="date"
                    value={themeForm.endDate}
                    onChange={(e) => setThemeForm({ ...themeForm, endDate: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Theme Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setThemeForm({ ...themeForm, imageFile: file });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {editingTheme?.imageUrl && (
                  <div className="mt-2">
                    <img src={editingTheme.imageUrl} alt="Current theme" className="h-20 w-auto rounded" />
                    <p className="text-xs text-gray-500 mt-1">Current image (upload new to replace)</p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Fragrances</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={fragranceInput}
                    onChange={(e) => setFragranceInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (fragranceInput.trim()) {
                          setThemeForm({
                            ...themeForm,
                            fragrances: [...themeForm.fragrances, fragranceInput.trim()]
                          });
                          setFragranceInput('');
                        }
                      }
                    }}
                    placeholder="Add fragrance (press Enter)"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (fragranceInput.trim()) {
                        setThemeForm({
                          ...themeForm,
                          fragrances: [...themeForm.fragrances, fragranceInput.trim()]
                        });
                        setFragranceInput('');
                      }
                    }}
                    className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {themeForm.fragrances.map((fragrance, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                    >
                      {fragrance}
                      <button
                        type="button"
                        onClick={() => {
                          setThemeForm({
                            ...themeForm,
                            fragrances: themeForm.fragrances.filter((_, i) => i !== index)
                          });
                        }}
                        className="hover:text-purple-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={themeForm.isActive}
                  onChange={(e) => setThemeForm({ ...themeForm, isActive: e.target.checked })}
                  className="h-4 w-4 text-purple-600 rounded"
                />
                <label htmlFor="isActive" className="ml-2 text-sm">
                  Active
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="submit"
                className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
              >
                {editingTheme ? 'Update Theme' : 'Create Theme'}
              </button>
              <button
                type="button"
                onClick={() => setShowThemeModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderNoteModal = () => {
    if (!showNoteModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-lg w-full">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">
              {editingNote ? 'Edit Note/Task' : 'Add Note/Task'}
            </h3>
            <button
              onClick={() => setShowNoteModal(false)}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSaveNote}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input
                  type="text"
                  value={noteForm.title}
                  onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={noteForm.description}
                  onChange={(e) => setNoteForm({ ...noteForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select
                    value={noteForm.type}
                    onChange={(e) => setNoteForm({ ...noteForm, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="note">Note</option>
                    <option value="task">Task</option>
                    <option value="reminder">Reminder</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Priority</label>
                  <select
                    value={noteForm.priority}
                    onChange={(e) => setNoteForm({ ...noteForm, priority: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              {noteForm.type === 'task' && (
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="completed"
                    checked={noteForm.completed}
                    onChange={(e) => setNoteForm({ ...noteForm, completed: e.target.checked })}
                    className="h-4 w-4 text-purple-600 rounded"
                  />
                  <label htmlFor="completed" className="ml-2 text-sm">
                    Completed
                  </label>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="submit"
                className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
              >
                {editingNote ? 'Update' : 'Create'}
              </button>
              <button
                type="button"
                onClick={() => setShowNoteModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600">Loading calendar...</p>
          </div>
        </div>
      </div>
    );
  }

  const monthViews = getMonthViews();

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Marketing Calendar</h1>
            <p className="text-gray-600 mt-1 text-sm md:text-base">
              View campaign themes and plan your marketing activities
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={openAddThemeModal}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm md:text-base"
            >
              + Add Theme
            </button>
          </div>
        </div>
      </div>


      {/* Navigation */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={handlePrevious}
          className="bg-purple-600 text-white px-4 md:px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 text-sm md:text-base"
        >
          <span>&larr;</span>
          <span className="hidden md:inline">Previous 4 Months</span>
          <span className="md:hidden">Prev</span>
        </button>
        <div className="text-sm md:text-base text-gray-600 font-medium">
          {currentOffset === 0 ? 'Current Period' : `${currentOffset > 0 ? '+' : ''}${currentOffset} months`}
        </div>
        <button
          onClick={handleNext}
          className="bg-purple-600 text-white px-4 md:px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 text-sm md:text-base"
        >
          <span className="hidden md:inline">Next 4 Months</span>
          <span className="md:hidden">Next</span>
          <span>&rarr;</span>
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {monthViews.map((view, index) => (
          <div key={`${view.year}-${view.month}-${index}`}>
            {renderMonth(view)}
          </div>
        ))}
      </div>

      {/* Legend */}
      {themes.length > 0 && (
        <div className="mt-8 bg-white rounded-lg shadow-md p-4 md:p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Campaign Theme Legend</h3>
            <div className="text-sm text-gray-600">
              <span className="inline-block w-2 h-2 rounded-full bg-red-500 mr-1"></span> Pending Tasks
              <span className="inline-block w-2 h-2 rounded-full bg-blue-500 ml-3 mr-1"></span> Has Notes
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {getUniqueThemes(themes)
              .filter(t => t.isActive)
              .sort((a, b) => {
                // Get the first month displayed in the current view
                const firstMonth = monthViews[0];
                const firstDayOfView = new Date(firstMonth.year, firstMonth.month, 1);

                // Helper to check if a theme is currently active (overlapping with first day of view)
                const isActiveOn = (theme: CampaignTheme, date: Date) => {
                  if (!theme.dateRanges) return false;
                  return theme.dateRanges.some(range => {
                    const start = range.startDate.toDate();
                    const end = range.endDate.toDate();
                    return date >= start && date <= end;
                  });
                };

                // Helper to get the earliest start date for upcoming campaigns
                const getNextStartDate = (theme: CampaignTheme, afterDate: Date) => {
                  if (!theme.dateRanges) return new Date(9999, 0, 1);

                  const upcomingRanges = theme.dateRanges.filter(range => {
                    return range.startDate.toDate() > afterDate;
                  }).sort((x, y) =>
                    x.startDate.toDate().getTime() - y.startDate.toDate().getTime()
                  );

                  return upcomingRanges.length > 0
                    ? upcomingRanges[0].startDate.toDate()
                    : new Date(9999, 0, 1);
                };

                // Check if campaigns are active on the first day of view
                const aActive = isActiveOn(a, firstDayOfView);
                const bActive = isActiveOn(b, firstDayOfView);

                // Priority 1: Active campaigns come first
                if (aActive && !bActive) return -1;
                if (!aActive && bActive) return 1;

                // Priority 2: If both are active, sort by start date (earliest first)
                if (aActive && bActive) {
                  const aRange = a.dateRanges?.find(range => {
                    const start = range.startDate.toDate();
                    const end = range.endDate.toDate();
                    return firstDayOfView >= start && firstDayOfView <= end;
                  });
                  const bRange = b.dateRanges?.find(range => {
                    const start = range.startDate.toDate();
                    const end = range.endDate.toDate();
                    return firstDayOfView >= start && firstDayOfView <= end;
                  });

                  if (aRange && bRange) {
                    return aRange.startDate.toDate().getTime() - bRange.startDate.toDate().getTime();
                  }
                }

                // Priority 3: Neither active - sort by next start date
                const aNext = getNextStartDate(a, firstDayOfView);
                const bNext = getNextStartDate(b, firstDayOfView);
                return aNext.getTime() - bNext.getTime();
              })
              .map(theme => {
                // Format date ranges for display
                const dateRangesText = theme.dateRanges && theme.dateRanges.length > 0
                  ? theme.dateRanges.map(range => {
                      const start = range.startDate.toDate();
                      const end = range.endDate.toDate();
                      const startStr = `${start.getMonth() + 1}/${start.getDate()}`;
                      const endStr = `${end.getMonth() + 1}/${end.getDate()}`;
                      return `${startStr}-${endStr} (${range.year})`;
                    }).join(', ')
                  : 'No dates set';

                return (
                  <div
                    key={theme.id}
                    className="flex items-center justify-between gap-2 p-3 rounded shadow-sm"
                    style={{ backgroundColor: theme.color }}
                  >
                    <div className="flex-1">
                      <div className="text-sm font-medium flex items-baseline gap-2" style={{ color: theme.textColor }}>
                        <span>{theme.name}</span>
                        {dateRangesText && (
                          <span className="text-xs opacity-70 font-normal">
                            {dateRangesText}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditThemeModal(theme)}
                        className="text-xs px-2 py-1 bg-white bg-opacity-30 hover:bg-opacity-50 rounded"
                        style={{ color: theme.textColor }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => theme.id && handleDeleteTheme(theme.id)}
                        className="text-xs px-2 py-1 bg-white bg-opacity-30 hover:bg-opacity-50 rounded"
                        style={{ color: theme.textColor }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {renderDateModal()}
      {renderThemeModal()}
      {renderNoteModal()}
    </div>
  );
};

export default MarketingCalendar;
