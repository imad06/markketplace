const supabase = require('../config/database');
const { validateRequired } = require('../utils/validation');

const getProducts = async (req, res) => {
  try {
    const userId = req.user.id;

    // Récupérer la boutique
    const { data: shop, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (shopError) throw shopError;

    // Récupérer les produits
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: products || []
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits',
      error: error.message
    });
  }
};

const getProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Récupérer la boutique
    const { data: shop, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (shopError) throw shopError;

    // Récupérer le produit
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('shop_id', shop.id)
      .single();

    if (error && error.code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    if (error) throw error;

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du produit',
      error: error.message
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const productData = req.body;

    // Validation
    const validation = validateRequired(['name', 'price', 'stock_quantity'], productData);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Champs requis manquants',
        missingFields: validation.missingFields
      });
    }

    // Récupérer la boutique
    const { data: shop, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (shopError) throw shopError;

    // Créer le produit
    const { data: product, error } = await supabase
      .from('products')
      .insert([{
        ...productData,
        shop_id: shop.id
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      data: product
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du produit',
      error: error.message
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const updates = req.body;

    // Ne pas autoriser la modification de certains champs
    delete updates.id;
    delete updates.shop_id;
    delete updates.created_at;

    // Récupérer la boutique
    const { data: shop, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (shopError) throw shopError;

    // Mettre à jour le produit
    const { data: product, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .eq('shop_id', shop.id)
      .select()
      .single();

    if (error && error.code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    if (error) throw error;

    res.json({
      success: true,
      message: 'Produit mis à jour avec succès',
      data: product
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du produit',
      error: error.message
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Récupérer la boutique
    const { data: shop, error: shopError } = await supabase
      .from('shops')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (shopError) throw shopError;

    // Supprimer le produit
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .eq('shop_id', shop.id);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Produit supprimé avec succès'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du produit',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
};