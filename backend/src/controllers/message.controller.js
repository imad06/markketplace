// backend/src/controllers/message.controller.js
const supabase = require('../config/database');

const getMessages = async (req, res) => {
  try {
    const userId = req.user.id;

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

    const { data: messages, error } = await supabase
      .from('messages')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: messages || []
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des messages',
      error: error.message
    });
  }
};

const getMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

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

    const { data: message, error } = await supabase
      .from('messages')
      .select('*')
      .eq('id', id)
      .eq('shop_id', shop.id)
      .single();

    if (error && error.code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    if (error) throw error;

    res.json({
      success: true,
      data: message
    });
  } catch (error) {
    console.error('Get message error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du message',
      error: error.message
    });
  }
};

const createMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const { subject, message, priority = 'normal' } = req.body;

    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Sujet et message requis'
      });
    }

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

    const { data: newMessage, error } = await supabase
      .from('messages')
      .insert([{
        shop_id: shop.id,
        subject: subject.trim(),
        message: message.trim(),
        priority,
        status: 'open'
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Message créé avec succès',
      data: newMessage
    });
  } catch (error) {
    console.error('Create message error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du message',
      error: error.message
    });
  }
};

const updateMessageStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Statut requis'
      });
    }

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

    const { data: message, error } = await supabase
      .from('messages')
      .update({ status })
      .eq('id', id)
      .eq('shop_id', shop.id)
      .select()
      .single();

    if (error && error.code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    if (error) throw error;

    res.json({
      success: true,
      message: 'Statut mis à jour avec succès',
      data: message
    });
  } catch (error) {
    console.error('Update message status error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut',
      error: error.message
    });
  }
};

module.exports = {
  getMessages,
  getMessage,
  createMessage,
  updateMessageStatus
};