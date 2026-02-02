const supabase = require('../config/database');

// Récupérer toutes les notifications
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { unread_only } = req.query;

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
      .from('notifications')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })
      .limit(50); // Limiter à 50 notifications

    // Filtrer par non lues si demandé
    if (unread_only === 'true') {
      query = query.eq('read', false);
    }

    const { data: notifications, error } = await query;

    if (error) throw error;

    // Compter les non lues
    const { count: unreadCount } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('shop_id', shop.id)
      .eq('read', false);

    res.json({
      success: true,
      data: {
        notifications: notifications || [],
        unread_count: unreadCount || 0
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des notifications',
      error: error.message
    });
  }
};

// Marquer une notification comme lue
const markAsRead = async (req, res) => {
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

    // Mettre à jour la notification
    const { data: notification, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id)
      .eq('shop_id', shop.id)
      .select()
      .single();

    if (error && error.code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }

    if (error) throw error;

    res.json({
      success: true,
      message: 'Notification marquée comme lue',
      data: notification
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message
    });
  }
};

// Marquer toutes les notifications comme lues
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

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

    // Mettre à jour toutes les notifications non lues
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('shop_id', shop.id)
      .eq('read', false);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Toutes les notifications ont été marquées comme lues'
    });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message
    });
  }
};

// Supprimer une notification
const deleteNotification = async (req, res) => {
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

    // Supprimer la notification
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id)
      .eq('shop_id', shop.id);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Notification supprimée'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression',
      error: error.message
    });
  }
};

// Supprimer toutes les notifications lues
const deleteAllRead = async (req, res) => {
  try {
    const userId = req.user.id;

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

    // Supprimer toutes les notifications lues
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('shop_id', shop.id)
      .eq('read', true);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Toutes les notifications lues ont été supprimées'
    });
  } catch (error) {
    console.error('Delete all read error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression',
      error: error.message
    });
  }
};

// Obtenir le nombre de notifications non lues
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    // Récupérer la boutique
    const { data: shops, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .limit(1);

    if (shopError) throw shopError;
    const shop = shops?.[0];

    // Compter les non lues
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('shop_id', shop.id)
      .eq('read', false);

    if (error) throw error;

    res.json({
      success: true,
      data: {
        unread_count: count || 0
      }
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du comptage',
      error: error.message
    });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllRead,
  getUnreadCount
};