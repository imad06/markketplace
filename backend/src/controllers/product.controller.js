// backend/src/controllers/product.controller.js - CORRECTION FINALE
const supabase = require('../config/database');
const { validateRequired } = require('../utils/validation');
const fs = require('fs');
const path = require('path');

const getProducts = async (req, res) => {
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

    console.log('Create product - Body:', productData);
    console.log('Create product - Files:', req.files);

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

    // Gérer les images uploadées
    const images = req.files ? req.files.map(file => `/uploads/products/${file.filename}`) : [];

    // Créer le produit
    const { data: product, error } = await supabase
      .from('products')
      .insert([{
        shop_id: shop.id,
        name: productData.name,
        description: productData.description || '',
        price: parseFloat(productData.price),
        stock_quantity: parseInt(productData.stock_quantity),
        category: productData.category || null,
        status: productData.status || 'active',
        images: images,
        image_url: images[0] || null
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
    const requestData = req.body;

    console.log('Update product - ID:', id);
    console.log('Update product - Body:', requestData);
    console.log('Update product - Files:', req.files);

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

    // Récupérer le produit existant
    const { data: existingProduct, error: fetchError } = await supabase
      .from('products')
      .select('images')
      .eq('id', id)
      .eq('shop_id', shop.id)
      .single();

    if (fetchError && fetchError.code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    if (fetchError) throw fetchError;

    // Gérer les images
    let finalImages = [];

    // 1. Récupérer les images existantes si elles sont passées dans le body
    if (requestData.existing_images) {
      try {
        finalImages = JSON.parse(requestData.existing_images);
        console.log('Parsed existing images:', finalImages);
      } catch (e) {
        console.error('Error parsing existing_images:', e);
        finalImages = existingProduct?.images || [];
      }
    } else {
      // Garder toutes les images existantes si rien n'est spécifié
      finalImages = existingProduct?.images || [];
    }

    // 2. Ajouter les nouvelles images uploadées
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/products/${file.filename}`);
      console.log('New images to add:', newImages);
      finalImages = [...finalImages, ...newImages];
    }

    // Limiter à 5 images maximum
    if (finalImages.length > 5) {
      finalImages = finalImages.slice(0, 5);
    }

    console.log('Final images array:', finalImages);

    const updateData = {
      name: requestData.name,
      description: requestData.description || '',
      price: parseFloat(requestData.price),
      stock_quantity: parseInt(requestData.stock_quantity),
      category: requestData.category || null,
      status: requestData.status || 'active',
      images: finalImages,
      image_url: finalImages[0] || null
    };
    console.log('Update data to send to Supabase:', updateData);

    // Mettre à jour le produit
    const { data: product, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .eq('shop_id', shop.id)
      .select()
      .single();

    if (error) {
      console.error('Supabase update error:', error);
      throw error;
    }

    console.log('Product updated successfully:', product);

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

const deleteProductImage = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id, imageId } = req.params;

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

    const { data: product } = await supabase
      .from('products')
      .select('images')
      .eq('id', id)
      .eq('shop_id', shop.id)
      .single();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    const imageIndex = parseInt(imageId);
    const images = product.images || [];

    if (imageIndex >= 0 && imageIndex < images.length) {
      // Supprimer le fichier physique
      const imagePath = path.join(__dirname, '../../', images[imageIndex]);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }

      // Mettre à jour la BDD
      images.splice(imageIndex, 1);

      const { error } = await supabase
        .from('products')
        .update({
          images,
          image_url: images[0] || null
        })
        .eq('id', id)
        .eq('shop_id', shop.id);

      if (error) throw error;
    }

    res.json({
      success: true,
      message: 'Image supprimée avec succès'
    });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'image',
      error: error.message
    });
  }
};

const deleteProduct = async (req, res) => {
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

    // Récupérer les images avant suppression
    const { data: product } = await supabase
      .from('products')
      .select('images')
      .eq('id', id)
      .eq('shop_id', shop.id)
      .single();

    // Supprimer les fichiers images
    if (product && product.images) {
      product.images.forEach(imagePath => {
        const fullPath = path.join(__dirname, '../../', imagePath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      });
    }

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
  deleteProduct,
  deleteProductImage
};