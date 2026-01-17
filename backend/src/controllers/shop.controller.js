const supabase = require('../config/database');
const { validateRequired } = require('../utils/validation');

const getShop = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: shop, error } = await supabase
      .from('shops')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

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

    // Ne pas autoriser la modification de certains champs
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

    // Récupérer la boutique
    const { data: shop, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (shopError) throw shopError;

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

    const { data: orders } = await supabase
      .from('orders')
      .select('total_amount, status, created_at')
      .eq('shop_id', shop.id);

    // Calculer le revenu total
    const totalRevenue = orders
      ? orders
          .filter(order => order.status !== 'cancelled')
          .reduce((sum, order) => sum + parseFloat(order.total_amount), 0)
      : 0;

    // Calculer le revenu du mois en cours
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = orders
      ? orders
          .filter(order => {
            const orderDate = new Date(order.created_at);
            return (
              orderDate.getMonth() === currentMonth &&
              orderDate.getFullYear() === currentYear &&
              order.status !== 'cancelled'
            );
          })
          .reduce((sum, order) => sum + parseFloat(order.total_amount), 0)
      : 0;

    res.json({
      success: true,
      data: {
        products: {
          total: totalProducts || 0,
          active: activeProducts || 0
        },
        orders: {
          total: totalOrders || 0,
          pending: pendingOrders || 0
        },
        revenue: {
          total: totalRevenue,
          monthly: monthlyRevenue
        }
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

module.exports = {
  getShop,
  updateShop,
  getShopStats
};