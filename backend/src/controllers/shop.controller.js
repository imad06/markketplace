// backend/src/controllers/shop.controller.js - Version complète
const supabase = require('../config/database');

const getShop = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: shops, error } = await supabase
      .from('shops')
      .select('*')
      .eq('user_id', userId)
      .limit(1);

    if (error) throw error;
    const shop = shops?.[0];

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    res.json({
      success: true,
      data: shop
    });
  } catch (error) {
    console.error('Get shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la boutique',
      error: error.message
    });
  }
};

const updateShop = async (req, res) => {
  try {
    const userId = req.user.id;
    const updates = req.body;

    delete updates.id;
    delete updates.user_id;
    delete updates.created_at;

    const { data: shop, error } = await supabase
      .from('shops')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      message: 'Boutique mise à jour avec succès',
      data: shop
    });
  } catch (error) {
    console.error('Update shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la boutique',
      error: error.message
    });
  }
};

const getShopStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = 'month' } = req.query;

    // Récupérer la boutique
    const { data: shops, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .limit(1);

    if (shopError) throw shopError;
    const shop = shops?.[0];

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Calculer les dates
    const now = new Date();
    let startDate = new Date();

    switch (timeRange) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1);
    }

    // Statistiques des produits
    const { count: totalProducts } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('shop_id', shop.id);

    const { count: activeProducts } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('shop_id', shop.id)
      .eq('status', 'active');

    // Statistiques des commandes
    const { count: totalOrders } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('shop_id', shop.id);

    const { count: pendingOrders } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('shop_id', shop.id)
      .eq('status', 'pending');

    // Toutes les commandes avec items
    const { data: orders } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('shop_id', shop.id);

    // Commandes de la période
    const { data: periodOrders } = await supabase
      .from('orders')
      .select('*')
      .eq('shop_id', shop.id)
      .gte('created_at', startDate.toISOString());

    // Calculer les revenus
    const totalRevenue = orders
      ? orders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, o) => sum + parseFloat(o.total_amount), 0)
      : 0;

    const periodRevenue = periodOrders
      ? periodOrders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, o) => sum + parseFloat(o.total_amount), 0)
      : 0;

    // Calculer les revenus mensuels (6 derniers mois)
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date();
      monthStart.setMonth(monthStart.getMonth() - i);
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);

      const { data: monthOrders } = await supabase
        .from('orders')
        .select('total_amount, status')
        .eq('shop_id', shop.id)
        .gte('created_at', monthStart.toISOString())
        .lt('created_at', monthEnd.toISOString());

      const revenue = monthOrders
        ? monthOrders
          .filter(o => o.status !== 'cancelled')
          .reduce((sum, o) => sum + parseFloat(o.total_amount), 0)
        : 0;

      monthlyRevenue.push({
        month: monthStart.toLocaleDateString('fr-FR', { month: 'short' }),
        value: revenue,
        orders: monthOrders ? monthOrders.length : 0
      });
    }

    // Top produits
    const { data: allOrderItems } = await supabase
      .from('order_items')
      .select(`
        product_id,
        product_name,
        quantity,
        subtotal,
        orders!inner(shop_id, status)
      `)
      .eq('orders.shop_id', shop.id)
      .neq('orders.status', 'cancelled');

    const productSales = {};
    allOrderItems?.forEach(item => {
      if (!productSales[item.product_id]) {
        productSales[item.product_id] = {
          name: item.product_name,
          sales: 0,
          revenue: 0
        };
      }
      productSales[item.product_id].sales += item.quantity;
      productSales[item.product_id].revenue += parseFloat(item.subtotal);
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Commandes par statut
    const ordersByStatus = {
      pending: orders?.filter(o => o.status === 'pending').length || 0,
      processing: orders?.filter(o => o.status === 'processing').length || 0,
      shipped: orders?.filter(o => o.status === 'shipped').length || 0,
      delivered: orders?.filter(o => o.status === 'delivered').length || 0,
      cancelled: orders?.filter(o => o.status === 'cancelled').length || 0
    };

    // Activité récente
    const { data: recentActivity } = await supabase
      .from('orders')
      .select('id, order_number, status, total_amount, created_at')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })
      .limit(5);

    res.json({
      success: true,
      data: {
        products: {
          total: totalProducts || 0,
          active: activeProducts || 0
        },
        orders: {
          total: totalOrders || 0,
          pending: pendingOrders || 0,
          byStatus: ordersByStatus
        },
        revenue: {
          total: totalRevenue,
          period: periodRevenue,
          monthly: monthlyRevenue
        },
        topProducts,
        recentActivity: recentActivity || [],
        timeRange
      }
    });
  } catch (error) {
    console.error('Get shop stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

// Nouvelle route pour les détails des revenus
const getRevenueDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = 'month' } = req.query;

    const { data: shops, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .limit(1);

    if (shopError) throw shopError;
    const shop = shops?.[0];

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    const now = new Date();
    let startDate = new Date();

    switch (timeRange) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .eq('shop_id', shop.id)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: false });

    const paidOrders = orders?.filter(o => o.payment_status === 'paid') || [];
    const pendingOrders = orders?.filter(o => o.payment_status === 'pending') || [];

    res.json({
      success: true,
      data: {
        total: paidOrders.reduce((sum, o) => sum + parseFloat(o.total_amount), 0),
        pending: pendingOrders.reduce((sum, o) => sum + parseFloat(o.total_amount), 0),
        paidOrders,
        pendingOrders,
        timeRange
      }
    });
  } catch (error) {
    console.error('Get revenue details error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des détails',
      error: error.message
    });
  }
};

module.exports = {
  getShop,
  updateShop,
  getShopStats,
  getRevenueDetails
};