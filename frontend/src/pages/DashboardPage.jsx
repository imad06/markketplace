import React, { useState, useEffect } from 'react';
import StatCard from '../components/dashboard/StatCard';
import { DollarSign, ShoppingCart, Package, MessageSquare } from 'lucide-react';
import apiService from '../services/api.service';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatPrice } from '../utils/helpers';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await apiService.getShopStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="py-20" />;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Ventes du jour"
          value={formatPrice(stats?.todaySales || 0)}
          change="+12%"
          positive={true}
          icon={DollarSign}
        />
        <StatCard
          title="Commandes"
          value={stats?.totalOrders || 0}
          change="+8%"
          positive={true}
          icon={ShoppingCart}
        />
        <StatCard
          title="Produits"
          value={stats?.totalProducts || 0}
          change="-2%"
          positive={false}
          icon={Package}
        />
        <StatCard
          title="Messages"
          value={stats?.unreadMessages || 0}
          change="+5%"
          positive={true}
          icon={MessageSquare}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Bienvenue sur votre tableau de bord</h3>
          <p className="text-gray-600 mb-4">
            Gérez votre boutique, suivez vos commandes et analysez vos performances depuis cet espace.
          </p>
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>💡 Astuce:</strong> Explorez les différentes sections du menu pour découvrir toutes les fonctionnalités disponibles.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Activité récente</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <ShoppingCart className="w-5 h-5 text-primary-600" />
              <div>
                <p className="text-sm font-medium">Nouvelle commande reçue</p>
                <p className="text-xs text-gray-500">Il y a 2 heures</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <Package className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Produit ajouté au catalogue</p>
                <p className="text-xs text-gray-500">Il y a 5 heures</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Nouveau message client</p>
                <p className="text-xs text-gray-500">Hier</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
