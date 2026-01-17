const bcrypt = require('bcryptjs');
const supabase = require('../config/database');
const { generateToken } = require('../utils/jwt.utils');
const { validateEmail, validatePassword, validateRequired } = require('../utils/validation');

const register = async (req, res) => {
  try {
    const { email, password, full_name, phone, shop_name } = req.body;

    // Validation des champs requis
    const validation = validateRequired(['email', 'password', 'full_name'], req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Champs requis manquants: ' + validation.missingFields.join(', ')
      });
    }

    // Validation de l'email
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Format d\'email invalide'
      });
    }

    // Validation du mot de passe
    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Le mot de passe doit contenir au moins 6 caractères'
      });
    }

    // Validation du nom
    if (full_name.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Le nom doit contenir au moins 3 caractères'
      });
    }

    // Vérifier si l'utilisateur existe déjà
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà utilisé'
      });
    }

    // Hasher le mot de passe
    const password_hash = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert([{ 
        email: email.trim().toLowerCase(), 
        password_hash, 
        full_name: full_name.trim(), 
        phone: phone?.trim() || null 
      }])
      .select()
      .single();

    if (userError) {
      console.error('User creation error:', userError);
      throw new Error('Erreur lors de la création de l\'utilisateur');
    }

    // Créer la boutique
    const shopName = shop_name?.trim() || `Boutique de ${full_name.trim()}`;
    const { data: shop, error: shopError } = await supabase
      .from('shops')
      .insert([{
        user_id: user.id,
        name: shopName,
        status: 'active'
      }])
      .select()
      .single();

    if (shopError) {
      console.error('Shop creation error:', shopError);
      // Supprimer l'utilisateur si la création de la boutique échoue
      await supabase.from('users').delete().eq('id', user.id);
      throw new Error('Erreur lors de la création de la boutique');
    }

    // Générer le token
    const token = generateToken({ userId: user.id, email: user.email });

    res.status(201).json({
      success: true,
      message: 'Inscription réussie',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          phone: user.phone
        },
        shop: {
          id: shop.id,
          name: shop.name,
          status: shop.status
        }
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'inscription',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe requis'
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Format d\'email invalide'
      });
    }

    // Trouver l'utilisateur
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.trim().toLowerCase())
      .single();

    if (userError || !user) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Récupérer la boutique
    const { data: shop } = await supabase
      .from('shops')
      .select('*')
      .eq('user_id', user.id)
      .single();

    // Générer le token
    const token = generateToken({ userId: user.id, email: user.email });

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          phone: user.phone
        },
        shop: shop ? {
          id: shop.id,
          name: shop.name,
          status: shop.status,
          description: shop.description,
          logo_url: shop.logo_url
        } : null
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la connexion',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Récupérer l'utilisateur
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, email, full_name, phone, created_at')
      .eq('id', userId)
      .single();

    if (userError) {
      throw new Error('Utilisateur non trouvé');
    }

    // Récupérer la boutique
    const { data: shop } = await supabase
      .from('shops')
      .select('*')
      .eq('user_id', userId)
      .single();

    res.json({
      success: true,
      data: {
        user,
        shop
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du profil',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  register,
  login,
  getProfile
};