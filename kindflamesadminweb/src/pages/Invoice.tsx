import { useState } from 'react';

const Invoice = () => {
  const [formData, setFormData] = useState({
    orderNumber: '',
    customerEmail: '',
    customerName: '',
    dueDate: '',
    message: '',
  });

  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);

    // Simulate sending email
    await new Promise(resolve => setTimeout(resolve, 1500));

    alert(`Invoice sent successfully to ${formData.customerEmail}`);
    setSending(false);
    setFormData({
      orderNumber: '',
      customerEmail: '',
      customerName: '',
      dueDate: '',
      message: '',
    });
  };

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => {
              window.history.pushState({}, '', '/orders');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            className="text-2xl cursor-pointer hover:opacity-70"
          >
            ←
          </button>
          <div>
            <h1 className="text-3xl font-bold mb-2">
              💸 Send Invoice
            </h1>
            <p className="text-gray-500">Send invoice to customer via email</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold mb-6">Invoice Details</h2>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block mb-2 font-medium">
                Order Number *
              </label>
              <input
                type="text"
                value={formData.orderNumber}
                onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                required
                placeholder="e.g., ORD-12345"
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-2 font-medium">
                Customer Name *
              </label>
              <input
                type="text"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                required
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-2 font-medium">
                Customer Email *
              </label>
              <input
                type="email"
                value={formData.customerEmail}
                onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                required
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-2 font-medium">
                Due Date
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div className="mb-6">
              <label className="block mb-2 font-medium">
                Message (Optional)
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={4}
                placeholder="Add a personal message to the customer..."
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="submit"
                disabled={sending}
                className={`flex-1 py-3 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors ${
                  sending ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {sending ? 'Sending...' : '📧 Send Invoice'}
              </button>
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({}, '', '/orders');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg cursor-pointer font-medium hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        {/* Preview */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold mb-6">Invoice Preview</h2>

          <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-primary">🔥 Kind Flames</h3>
              <p className="text-sm text-gray-500">Handcrafted Candles</p>
            </div>

            <div className="mb-6 pb-6 border-b border-gray-300">
              <h4 className="font-bold mb-2">INVOICE</h4>
              <p className="text-sm text-gray-600">
                Order: {formData.orderNumber || 'ORD-XXXXX'}
              </p>
              <p className="text-sm text-gray-600">
                Date: {new Date().toLocaleDateString()}
              </p>
              {formData.dueDate && (
                <p className="text-sm text-gray-600">
                  Due: {new Date(formData.dueDate).toLocaleDateString()}
                </p>
              )}
            </div>

            <div className="mb-6 pb-6 border-b border-gray-300">
              <h4 className="font-bold mb-2">Bill To:</h4>
              <p className="text-sm">{formData.customerName || 'Customer Name'}</p>
              <p className="text-sm text-gray-600">{formData.customerEmail || 'customer@email.com'}</p>
            </div>

            {formData.message && (
              <div className="mb-6 pb-6 border-b border-gray-300">
                <p className="text-sm italic text-gray-600">{formData.message}</p>
              </div>
            )}

            <div className="mb-6">
              <h4 className="font-bold mb-2">Items:</h4>
              <div className="text-sm text-gray-500 italic">
                Order items will be included here
              </div>
            </div>

            <div className="pt-4 border-t border-gray-300">
              <div className="flex justify-between items-center">
                <span className="font-bold">Total:</span>
                <span className="text-xl font-bold">$0.00</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-300">
              <p className="text-xs text-gray-500 text-center">
                Thank you for your business!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold mb-4">Recent Invoices</h2>
        <div className="text-center py-8 text-gray-500">
          No recent invoices
        </div>
      </div>
    </div>
  );
};

export default Invoice;
