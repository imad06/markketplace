import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, Users, Calendar, ArrowUpRight } from 'lucide-react';
import apiService from '../services/api.service';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatPrice } from '../utils/helpers';

const StatisticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');

  useEffect(() => {
    fetchStats();
  }, [timeRange]);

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

  const StatCard = ({ title, value, change, positive, icon: Icon, color }) => (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {change && (
          <div className={`flex items-center gap-1 ${positive ? 'text-green-600' : 'text-red-600'}`}>
            {positive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="text-sm font-semibold">{change}</span>
          </div>
        )}
      </div>
      <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );

  const ChartCard = ({ title, children }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      {children}
    </div>
  );

  // Données simulées pour les graphiques
  const monthlyData = [
    { month: 'Jan', value: 4500 },
    { month: 'Fév', value: 5200 },
    { month: 'Mar', value: 4800 },
    { month: 'Avr', value: 6100 },
    { month: 'Mai', value: 7200 },
    { month: 'Juin', value: 6800 }
  ];

  const topProducts = [
    { name: 'T-shirt Premium', sales: 145, revenue: 2900 },
    { name: 'Chaussures Sport', sales: 98, revenue: 5880 },
    { name: 'Sac à dos', sales: 87, revenue: 3480 },
    { name: 'Montre Connectée', sales: 65, revenue: 9750 },
    { name: 'Casque Audio', sales: 54, revenue: 4320 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Statistiques</h1>
          <p className="text-gray-600">Analysez les performances de votre boutique</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="week">7 derniers jours</option>
          <option value="month">30 derniers jours</option>
          <option value="year">Cette année</option>
        </select>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Revenus total"
          value={formatPrice(stats?.revenue?.total || 0)}
          change="+12.5%"
          positive={true}
          icon={DollarSign}
          color="bg-gradient-to-br from-green-500 to-green-600"
        />
        <StatCard
          title="Commandes"
          value={stats?.orders?.total || 0}
          change="+8.2%"
          positive={true}
          icon={ShoppingCart}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          title="Produits actifs"
          value={stats?.products?.active || 0}
          change="-2.4%"
          positive={false}
          icon={Package}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
        />
        <StatCard
          title="Taux de conversion"
          value="3.2%"
          change="+1.1%"
          positive={true}
          icon={Users}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
        />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique des ventes */}
        <ChartCard title="Évolution des ventes">
          <div className="space-y-3">
            {monthlyData.map((data, index) => {
              const maxValue = Math.max(...monthlyData.map(d => d.value));
              const percentage = (data.value / maxValue) * 100;
              
              return (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{data.month}</span>
                    <span className="font-semibold text-gray-900">{formatPrice(data.value)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>

        {/* Top produits */}
        <ChartCard title="Produits les plus vendus">
          <div className="space-y-4">
            {topProducts.map((product, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.sales} ventes</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatPrice(product.revenue)}</p>
                  <div className="flex items-center gap-1 text-green-600 text-sm">
                    <ArrowUpRight className="w-4 h-4" />
                    <span>+{(Math.random() * 20 + 5).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Statistiques détaillées */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Commandes par statut */}
        <ChartCard title="Commandes par statut">
          <div className="space-y-3">
            {[
              { label: 'En attente', value: stats?.orders?.pending || 0, color: 'bg-yellow-500' },
              { label: 'En traitement', value: 12, color: 'bg-blue-500' },
              { label: 'Expédiées', value: 28, color: 'bg-purple-500' },
              { label: 'Livrées', value: 156, color: 'bg-green-500' },
              { label: 'Annulées', value: 3, color: 'bg-red-500' }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm text-gray-600">{item.label}</span>
                </div>
                <span className="font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Revenus mensuels */}
        <ChartCard title="Revenus ce mois">
          <div className="space-y-4">
            <div className="text-center py-6">
              <p className="text-4xl font-bold text-gray-900 mb-2">
                {formatPrice(stats?.revenue?.monthly || 0)}
              </p>
              <div className="flex items-center justify-center gap-1 text-green-600">
                <TrendingUp className="w-5 h-5" />
                <span className="text-sm font-semibold">+15.3% vs mois dernier</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">42</p>
                <p className="text-sm text-gray-500">Commandes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{formatPrice(stats?.revenue?.monthly / 42 || 0)}</p>
                <p className="text-sm text-gray-500">Panier moyen</p>
              </div>
            </div>
          </div>
        </ChartCard>

        {/* Activité récente */}
        <ChartCard title="Activité récente">
          <div className="space-y-3">
            {[
              { type: 'order', text: 'Nouvelle commande #1234', time: 'Il y a 5 min', icon: ShoppingCart, color: 'text-blue-600' },
              { type: 'product', text: 'Produit ajouté', time: 'Il y a 1h', icon: Package, color: 'text-green-600' },
              { type: 'sale', text: 'Vente de 150€', time: 'Il y a 2h', icon: DollarSign, color: 'text-purple-600' },
              { type: 'order', text: 'Commande livrée', time: 'Il y a 3h', icon: Calendar, color: 'text-orange-600' }
            ].map((activity, index) => (
              <div key={index} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg transition">
                <div className={`p-2 rounded-lg bg-gray-100 ${activity.color}`}>
                  <activity.icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.text}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
};

export default StatisticsPage;