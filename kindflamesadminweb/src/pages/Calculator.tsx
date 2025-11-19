import { useState, useEffect } from 'react';
import { getDesigns } from '../firebase/firestore';
import { calculateDesignCost } from '../firebase/functions';
import { Design } from '../types/firestore';

interface CostData {
  designId: string;
  designName: string;
  materialCost: number;
  laborCost: number;
  overhead: number;
  totalCost: number;
  retailPrice: number;
  profit: number;
  profitMargin: number;
}

const Calculator = () => {
  const [designs, setDesigns] = useState<Design[]>([]);
  const [costData, setCostData] = useState<{ [key: string]: CostData }>({});
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'name' | 'cost' | 'profit'>('name');

  useEffect(() => {
    loadDesigns();
  }, []);

  const loadDesigns = async () => {
    try {
      const data = await getDesigns();
      setDesigns(data as Design[]);
    } catch (error) {
      console.error('Error loading designs:', error);
      alert('Failed to load designs');
    } finally {
      setLoading(false);
    }
  };

  const handleCalculateCost = async (designId: string) => {
    setCalculating(prev => [...prev, designId]);
    try {
      const result = await calculateDesignCost(designId);
      setCostData(prev => ({
        ...prev,
        [designId]: result as CostData,
      }));
    } catch (error) {
      console.error('Error calculating cost:', error);
      alert('Failed to calculate cost. Make sure this design has materials added.');
    } finally {
      setCalculating(prev => prev.filter(id => id !== designId));
    }
  };

  const handleCalculateAll = async () => {
    for (const design of designs) {
      if (design.id && !calculating.includes(design.id)) {
        await handleCalculateCost(design.id);
      }
    }
  };

  const getSortedDesigns = () => {
    const designsWithCosts = designs.filter(d => d.id && costData[d.id]);
    const designsWithoutCosts = designs.filter(d => !d.id || !costData[d.id]);

    switch (sortBy) {
      case 'cost':
        return [
          ...designsWithCosts.sort((a, b) => {
            const costA = costData[a.id!]?.totalCost || 0;
            const costB = costData[b.id!]?.totalCost || 0;
            return costB - costA;
          }),
          ...designsWithoutCosts,
        ];
      case 'profit':
        return [
          ...designsWithCosts.sort((a, b) => {
            const profitA = costData[a.id!]?.profitMargin || 0;
            const profitB = costData[b.id!]?.profitMargin || 0;
            return profitB - profitA;
          }),
          ...designsWithoutCosts,
        ];
      default:
        return [...designs].sort((a, b) => a.name.localeCompare(b.name));
    }
  };

  const totalCosts = Object.values(costData).reduce((sum, data) => sum + data.totalCost, 0);
  const totalRetail = Object.values(costData).reduce((sum, data) => sum + data.retailPrice, 0);
  const totalProfit = Object.values(costData).reduce((sum, data) => sum + data.profit, 0);
  const avgProfitMargin = Object.values(costData).length > 0
    ? Object.values(costData).reduce((sum, data) => sum + data.profitMargin, 0) / Object.values(costData).length
    : 0;

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            💰 Cost Calculator
          </h1>
          <p className="text-gray-500">Calculate and compare costs for all designs</p>
        </div>
        <button
          onClick={handleCalculateAll}
          disabled={calculating.length > 0}
          className={`px-6 py-3 text-white rounded-lg font-medium transition-colors ${
            calculating.length > 0
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-green-500 cursor-pointer hover:bg-green-600'
          }`}
        >
          {calculating.length > 0 ? 'Calculating...' : '🔄 Calculate All'}
        </button>
      </div>

      {/* Summary Cards */}
      {Object.keys(costData).length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-2">
              Total Production Cost
            </div>
            <div className="text-2xl font-bold text-primary">
              ${totalCosts.toFixed(2)}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-2">
              Total Retail Value
            </div>
            <div className="text-2xl font-bold text-green-500">
              ${totalRetail.toFixed(2)}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-2">
              Total Profit Potential
            </div>
            <div className="text-2xl font-bold text-green-600">
              ${totalProfit.toFixed(2)}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-sm text-gray-500 mb-2">
              Avg Profit Margin
            </div>
            <div className="text-2xl font-bold text-amber-500">
              {avgProfitMargin.toFixed(1)}%
            </div>
          </div>
        </div>
      )}

      {/* Sort Controls */}
      <div className="mb-8">
        <label className="block mb-2 font-medium">
          Sort By
        </label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-3 border border-gray-300 rounded-lg bg-white min-w-[200px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          <option value="name">Design Name</option>
          <option value="cost">Total Cost (High to Low)</option>
          <option value="profit">Profit Margin (High to Low)</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : designs.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">💰</div>
          <h3 className="text-xl font-semibold mb-2">
            No designs to calculate
          </h3>
          <p className="text-gray-500">
            Create some designs first, then return here to calculate costs
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {getSortedDesigns().map((design) => {
            const cost = design.id ? costData[design.id] : null;
            const isCalculating = design.id ? calculating.includes(design.id) : false;

            return (
              <div
                key={design.id}
                className="bg-white rounded-xl p-6 shadow-sm"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">
                      {design.name}
                    </h3>
                    <div
                      className="inline-block px-3 py-1 rounded-xl text-xs font-semibold"
                      style={{
                        background: design.status === 'Active' ? '#10b98120' : '#f59e0b20',
                        color: design.status === 'Active' ? '#10b981' : '#f59e0b',
                      }}
                    >
                      {design.status}
                    </div>
                  </div>
                  <button
                    onClick={() => design.id && handleCalculateCost(design.id)}
                    disabled={isCalculating}
                    className={`px-4 py-2 text-white rounded-md text-sm font-medium transition-colors ${
                      isCalculating
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-primary cursor-pointer hover:bg-primary-dark'
                    }`}
                  >
                    {isCalculating ? '...' : cost ? '🔄' : '💰'}
                  </button>
                </div>

                {!cost ? (
                  <div className="bg-gray-50 rounded-lg p-8 text-center">
                    <p className="text-sm text-gray-500">
                      Click the calculate button to get cost breakdown
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                      <div>
                        <div className="text-gray-500 mb-1">Material Cost</div>
                        <div className="font-semibold">${cost.materialCost.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-gray-500 mb-1">Labor Cost</div>
                        <div className="font-semibold">${cost.laborCost.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-gray-500 mb-1">Overhead</div>
                        <div className="font-semibold">${cost.overhead.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-gray-500 mb-1">Total Cost</div>
                        <div className="font-semibold text-primary">${cost.totalCost.toFixed(2)}</div>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4 mt-4">
                      <div className="flex justify-between mb-2">
                        <div className="font-semibold text-base">
                          Retail Price
                        </div>
                        <div className="font-semibold text-base text-green-500">
                          ${cost.retailPrice.toFixed(2)}
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <div className="text-gray-500">
                          Profit ({cost.profitMargin.toFixed(1)}%)
                        </div>
                        <div className="font-semibold text-green-600">
                          ${cost.profit.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`mt-4 p-3 rounded-md text-xs font-medium text-center ${
                        cost.profitMargin >= 50
                          ? 'bg-green-50 text-green-600'
                          : cost.profitMargin >= 30
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {cost.profitMargin >= 50 ? '✅ Excellent margin' : cost.profitMargin >= 30 ? '⚠️ Good margin' : '❗ Low margin'}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Calculator;
