import { useState } from 'react';

interface OrderItem {
  id: string;
  product: string;
  quantity: number;
  price: number;
}

const NewOrder = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    notes: '',
  });

  const [items, setItems] = useState<OrderItem[]>([
    { id: '1', product: '', quantity: 1, price: 0 },
  ]);

  const addItem = () => {
    setItems([...items, { id: Date.now().toString(), product: '', quantity: 1, price: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof OrderItem, value: string | number) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const order = {
      ...formData,
      items,
      total: calculateTotal(),
      orderNumber: `ORD-${Date.now()}`,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
    };

    console.log('New Order:', order);
    alert('Order created successfully!');

    // Navigate back to orders
    window.history.pushState({}, '', '/orders');
    window.dispatchEvent(new PopStateEvent('popstate'));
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
              ➕ New Order
            </h1>
            <p className="text-gray-500">Create a new customer order</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Customer Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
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

            <div>
              <label className="block mb-2 font-medium">
                Email *
              </label>
              <input
                type="email"
                value={formData.customerEmail}
                onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                required
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Phone
              </label>
              <input
                type="tel"
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Shipping Address
              </label>
              <input
                type="text"
                value={formData.shippingAddress}
                onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Order Items</h2>
            <button
              type="button"
              onClick={addItem}
              className="px-4 py-2 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors text-sm"
            >
              + Add Item
            </button>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="md:col-span-5">
                  <label className="block mb-2 font-medium text-sm">
                    Product *
                  </label>
                  <input
                    type="text"
                    value={item.product}
                    onChange={(e) => updateItem(item.id, 'product', e.target.value)}
                    required
                    placeholder="Product name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block mb-2 font-medium text-sm">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                    required
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block mb-2 font-medium text-sm">
                    Price *
                  </label>
                  <input
                    type="number"
                    value={item.price}
                    onChange={(e) => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-1 flex items-end">
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1}
                    className={`w-full px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                      items.length === 1
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-red-50 text-red-600 hover:bg-red-100'
                    }`}
                  >
                    🗑️
                  </button>
                </div>

                <div className="md:col-span-12 text-right">
                  <span className="text-sm text-gray-500">
                    Subtotal: <strong>${(item.quantity * item.price).toFixed(2)}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="text-right text-2xl font-bold">
              Total: ${calculateTotal().toFixed(2)}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Additional Notes</h2>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={4}
            placeholder="Special instructions, delivery notes, etc."
            className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="submit"
            className="flex-1 py-4 bg-primary text-white rounded-lg cursor-pointer font-medium hover:bg-primary-dark transition-colors text-lg"
          >
            Create Order
          </button>
          <button
            type="button"
            onClick={() => {
              window.history.pushState({}, '', '/orders');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-lg cursor-pointer font-medium hover:bg-gray-200 transition-colors text-lg"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewOrder;
