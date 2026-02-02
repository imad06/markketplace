const supabase = require('../config/database');

const getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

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

    // Construire la requête
    let query = supabase
      .from('orders')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false });

    // Filtrer par statut si fourni
    if (status) {
      query = query.eq('status', status);
    }

    const { data: orders, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data: orders || []
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commandes',
      error: error.message
    });
  }
};

const getOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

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

    // Récupérer la commande
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', id)
      .eq('shop_id', shop.id)
      .single();

    if (orderError && orderError.code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      });
    }
    if (orderError) throw orderError;

    // Récupérer les articles de la commande
    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', id);

    if (itemsError) throw itemsError;

    res.json({
      success: true,
      data: {
        ...order,
        items: items || []
      }
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la commande',
      error: error.message
    });
  }
};
const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { customer_name, customer_email, customer_phone, customer_address, items, payment_method, notes } = req.body;
    // Validation
    if (!customer_name || !customer_email || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Informations client et articles requis'
      });
    }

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

    // Calculer le total
    let total_amount = 0;
    const orderItems = [];

    for (const item of items) {
      const { data: product } = await supabase
        .from('products')
        .select('*')
        .eq('id', item.product_id)
        .single();

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Produit ${item.product_id} non trouvé`
        });
      }

      const subtotal = parseFloat(product.price) * item.quantity;
      total_amount += subtotal;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        product_price: product.price,
        quantity: item.quantity,
        subtotal
      });
    }

    // Générer un numéro de commande unique
    const order_number = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Créer la commande
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([{
        shop_id: shop.id,
        order_number,
        customer_name,
        customer_email,
        customer_phone,
        customer_address,
        total_amount,
        payment_method,
        notes,
        status: 'pending',
        payment_status: 'pending'
      }])
      .select()
      .single();

    if (orderError) throw orderError;

    // Créer les articles de commande
    const itemsWithOrderId = orderItems.map(item => ({
      ...item,
      order_id: order.id
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(itemsWithOrderId);

    if (itemsError) throw itemsError;

    res.status(201).json({
      success: true,
      message: 'Commande créée avec succès',
      data: {
        ...order,
        items: itemsWithOrderId
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la commande',
      error: error.message
    });
  }
};
const updateOrderStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status, payment_status } = req.body;
    if (!status && !payment_status) {
      return res.status(400).json({
        success: false,
        message: 'Statut requis'
      });
    }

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

    // Mettre à jour la commande
    const updates = {};
    if (status) updates.status = status;
    if (payment_status) updates.payment_status = payment_status;

    const { data: order, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', id)
      .eq('shop_id', shop.id)
      .select()
      .single();

    if (error && error.code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      });
    }

    if (error) throw error;

    res.json({
      success: true,
      message: 'Commande mise à jour avec succès',
      data: order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la commande',
      error: error.message
    });
  }
};
module.exports = {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus
};

