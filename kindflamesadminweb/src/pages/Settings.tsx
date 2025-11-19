import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { updateSetting, getSetting } from '../firebase/firestore';

const Settings = () => {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'business' | 'app' | 'account'>('business');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [businessSettings, setBusinessSettings] = useState({
    overheadPercentage: '20',
    markupPercentage: '100',
    defaultLaborRate: '25',
    companyName: 'Kind Flames',
    currency: 'USD',
  });
  const [appSettings, setAppSettings] = useState({
    defaultRoute: '/',
    useMarketingCalendarAsHome: false,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      // Load settings from Firestore (if they exist)
      const defaultRouteSetting = await getSetting('defaultRoute');
      if (defaultRouteSetting && defaultRouteSetting.value) {
        setAppSettings(prev => ({
          ...prev,
          defaultRoute: defaultRouteSetting.value,
          useMarketingCalendarAsHome: defaultRouteSetting.value === '/marketing/calendar',
        }));
      }
      // For now, using default values for business settings
      // In a real app, you'd fetch these from the settings collection
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBusinessSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Save settings to Firestore
      await updateSetting('overheadPercentage', parseFloat(businessSettings.overheadPercentage));
      await updateSetting('markupPercentage', parseFloat(businessSettings.markupPercentage));
      await updateSetting('defaultLaborRate', parseFloat(businessSettings.defaultLaborRate));
      await updateSetting('companyName', businessSettings.companyName);
      await updateSetting('currency', businessSettings.currency);

      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAppSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Save app settings to Firestore
      const routeValue = appSettings.useMarketingCalendarAsHome ? '/marketing/calendar' : '/';
      await updateSetting('defaultRoute', routeValue);

      alert('Application settings saved successfully! Please refresh the page for changes to take effect.');
    } catch (error) {
      console.error('Error saving app settings:', error);
      alert('Failed to save app settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      await signOut();
    }
  };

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
          ⚙️ Settings
        </h1>
        <p className="text-gray-500">Configure your application settings</p>
      </div>

      <div className="flex flex-wrap gap-4 mb-8">
        <TabButton label="Business Settings" value="business" />
        <TabButton label="Application" value="app" />
        <TabButton label="Account" value="account" />
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <>
          {activeTab === 'business' && (
            <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm max-w-3xl">
              <h2 className="text-xl font-bold mb-6">
                Business Configuration
              </h2>

              <form onSubmit={handleSaveBusinessSettings}>
                <div className="mb-6">
                  <label className="block mb-2 font-medium">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={businessSettings.companyName}
                    onChange={(e) => setBusinessSettings({ ...businessSettings, companyName: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Your business name
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block mb-2 font-medium">
                      Overhead Percentage (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={businessSettings.overheadPercentage}
                      onChange={(e) => setBusinessSettings({ ...businessSettings, overheadPercentage: e.target.value })}
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Applied to total production cost
                    </p>
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">
                      Markup Percentage (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="500"
                      value={businessSettings.markupPercentage}
                      onChange={(e) => setBusinessSettings({ ...businessSettings, markupPercentage: e.target.value })}
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Profit margin for retail pricing
                    </p>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block mb-2 font-medium">
                    Default Labor Rate ($/hr)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={businessSettings.defaultLaborRate}
                    onChange={(e) => setBusinessSettings({ ...businessSettings, defaultLaborRate: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Default hourly rate for new designs
                  </p>
                </div>

                <div className="mb-8">
                  <label className="block mb-2 font-medium">
                    Currency
                  </label>
                  <select
                    value={businessSettings.currency}
                    onChange={(e) => setBusinessSettings({ ...businessSettings, currency: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="USD">USD - US Dollar ($)</option>
                    <option value="EUR">EUR - Euro (€)</option>
                    <option value="GBP">GBP - British Pound (£)</option>
                    <option value="CAD">CAD - Canadian Dollar (C$)</option>
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    Currency for pricing and costs
                  </p>
                </div>

                {/* Calculation Preview */}
                <div className="bg-gray-50 rounded-lg p-6 mb-8">
                  <h3 className="text-base font-semibold mb-4">
                    Pricing Calculation Example
                  </h3>
                  <div className="text-sm mb-2">
                    <strong>Example:</strong> If a design has $10 in materials and $15 in labor:
                  </div>
                  <div className="text-sm text-gray-500 mb-1">
                    1. Total Cost: $10 + $15 = $25
                  </div>
                  <div className="text-sm text-gray-500 mb-1">
                    2. With {businessSettings.overheadPercentage}% overhead: $25 × 1.{businessSettings.overheadPercentage} = ${(25 * (1 + parseFloat(businessSettings.overheadPercentage) / 100)).toFixed(2)}
                  </div>
                  <div className="text-sm text-gray-500 mb-1">
                    3. With {businessSettings.markupPercentage}% markup: ${(25 * (1 + parseFloat(businessSettings.overheadPercentage) / 100)).toFixed(2)} × {(1 + parseFloat(businessSettings.markupPercentage) / 100).toFixed(2)} = ${(25 * (1 + parseFloat(businessSettings.overheadPercentage) / 100) * (1 + parseFloat(businessSettings.markupPercentage) / 100)).toFixed(2)}
                  </div>
                  <div className="text-sm font-semibold text-green-500 mt-3">
                    Suggested Retail Price: ${(25 * (1 + parseFloat(businessSettings.overheadPercentage) / 100) * (1 + parseFloat(businessSettings.markupPercentage) / 100)).toFixed(2)}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className={`px-8 py-3 text-white rounded-lg font-medium text-base transition-colors ${
                    saving
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-primary cursor-pointer hover:bg-primary-dark'
                  }`}
                >
                  {saving ? 'Saving...' : 'Save Settings'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'app' && (
            <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm max-w-3xl">
              <h2 className="text-xl font-bold mb-6">
                Application Settings
              </h2>

              <form onSubmit={handleSaveAppSettings}>
                <div className="mb-6">
                  <label className="block mb-3 font-medium">
                    Default Landing Page
                  </label>

                  <div className="space-y-3">
                    <div className="flex items-start">
                      <input
                        type="checkbox"
                        id="useMarketingCalendar"
                        checked={appSettings.useMarketingCalendarAsHome}
                        onChange={(e) => setAppSettings({
                          ...appSettings,
                          useMarketingCalendarAsHome: e.target.checked,
                          defaultRoute: e.target.checked ? '/marketing/calendar' : '/',
                        })}
                        className="mt-1 h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <label htmlFor="useMarketingCalendar" className="ml-3 cursor-pointer">
                        <div className="font-medium">Use Marketing Calendar as Home Page</div>
                        <div className="text-sm text-gray-500 mt-1">
                          When enabled, the Marketing Calendar will be displayed when you log in instead of the Dashboard.
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-blue-700">
                          <strong>Current setting:</strong> {appSettings.useMarketingCalendarAsHome ? 'Marketing Calendar' : 'Dashboard'}
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                          You can always access the Dashboard from the sidebar navigation.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className={`px-8 py-3 text-white rounded-lg font-medium text-base transition-colors ${
                    saving
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-primary cursor-pointer hover:bg-primary-dark'
                  }`}
                >
                  {saving ? 'Saving...' : 'Save Settings'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm max-w-3xl">
              <h2 className="text-xl font-bold mb-6">
                Account Information
              </h2>

              <div className="mb-8">
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-3xl text-white font-bold"
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    }}
                  >
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-lg mb-1">
                      {user?.email}
                    </div>
                    <div className="text-sm text-gray-500">
                      Firebase User ID: {user?.uid}
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-6 mb-8">
                  <div className="mb-4 last:mb-0">
                    <div className="text-sm text-gray-500 mb-1">
                      Email Address
                    </div>
                    <div className="font-medium">{user?.email}</div>
                  </div>
                  <div className="mb-4 last:mb-0">
                    <div className="text-sm text-gray-500 mb-1">
                      Account Created
                    </div>
                    <div className="font-medium">
                      {user?.metadata?.creationTime || 'Unknown'}
                    </div>
                  </div>
                  <div className="mb-4 last:mb-0">
                    <div className="text-sm text-gray-500 mb-1">
                      Last Sign In
                    </div>
                    <div className="font-medium">
                      {user?.metadata?.lastSignInTime || 'Unknown'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-lg font-semibold mb-4">
                  Danger Zone
                </h3>
                <div className="border border-red-200 rounded-lg p-6 bg-red-50">
                  <div>
                    <div className="font-semibold mb-2">
                      Sign Out
                    </div>
                    <p className="text-sm text-gray-500 mb-4">
                      You will be logged out of your account and redirected to the login page.
                    </p>
                    <button
                      onClick={handleSignOut}
                      className="px-6 py-3 bg-red-600 text-white rounded-lg cursor-pointer font-medium hover:bg-red-700 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Settings;
