import { useState, useEffect } from 'react';
import { getDocuments } from '../firebase/firestore';

const Dashboard = () => {
  const [stats, setStats] = useState({
    categories: 0,
    materials: 0,
    designs: 0,
    activeDesigns: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [categories, materials, designs] = await Promise.all([
        getDocuments('categories'),
        getDocuments('materials'),
        getDocuments('designs'),
      ]);

      const activeDesigns = designs.filter((d: any) => d.status === 'Active').length;

      setStats({
        categories: categories.length,
        materials: materials.length,
        designs: designs.length,
        activeDesigns,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          Dashboard
        </h1>
        <p className="text-gray-500">Welcome to Kind Flames Admin Portal</p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p>Loading stats...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Categories"
            value={stats.categories}
            icon="📁"
            color="text-primary"
          />
          <StatCard
            title="Total Materials"
            value={stats.materials}
            icon="🧪"
            color="text-green-500"
          />
          <StatCard
            title="Total Designs"
            value={stats.designs}
            icon="🕯️"
            color="text-amber-500"
          />
          <StatCard
            title="Active Designs"
            value={stats.activeDesigns}
            icon="✨"
            color="text-red-500"
          />
        </div>
      )}

      <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
        <h2 className="text-2xl font-bold mb-6">
          Quick Start
        </h2>
        <div className="flex flex-col gap-4">
          <QuickAction
            title="Add Materials"
            description="Start by adding your candle-making materials (wax, scents, containers, etc.)"
            icon="🧪"
            href="/materials"
          />
          <QuickAction
            title="Create Designs"
            description="Design your candle products and associate materials with quantities"
            icon="🕯️"
            href="/designs"
          />
          <QuickAction
            title="Calculate Costs"
            description="Use the cost calculator to determine pricing and profit margins"
            icon="💰"
            href="/calculator"
          />
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: number;
  icon: string;
  color: string;
}

const StatCard = ({ title, value, icon, color }: StatCardProps) => (
  <div className="bg-white rounded-xl p-6 shadow-sm">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-gray-500 mb-2">
          {title}
        </p>
        <p className={`text-4xl font-bold ${color}`}>
          {value}
        </p>
      </div>
      <div className="text-4xl opacity-50">
        {icon}
      </div>
    </div>
  </div>
);

interface QuickActionProps {
  title: string;
  description: string;
  icon: string;
  href: string;
}

const QuickAction = ({ title, description, icon, href }: QuickActionProps) => (
  <a
    href={href}
    onClick={(e) => {
      e.preventDefault();
      window.history.pushState({}, '', href);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }}
    className="flex gap-4 p-4 bg-gray-50 rounded-lg no-underline text-inherit cursor-pointer hover:bg-gray-100 transition-colors"
  >
    <div className="text-3xl">{icon}</div>
    <div>
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  </a>
);

export default Dashboard;
