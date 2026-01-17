import React, { useState, useEffect } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import { PRODUCT_CATEGORIES } from '../../utils/constants';
import { X, AlertCircle, Plus, Trash2, Image as ImageIcon } from 'lucide-react';

const ProductForm = ({ product, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category: '',
    images: [],
    status: 'active'
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        stock_quantity: product.stock_quantity || '',
        category: product.category || '',
        images: product.images || (product.image_url ? [product.image_url] : []),
        status: product.status || 'active'
      });
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (checked ? 'active' : 'inactive') : value
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
    setGeneralError('');
  };

  const handleAddImage = () => {
    if (!newImageUrl.trim()) {
      setErrors({ ...errors, images: 'Veuillez entrer une URL d\'image valide' });
      return;
    }

    try {
      new URL(newImageUrl);
      setFormData({
        ...formData,
        images: [...formData.images, newImageUrl.trim()]
      });
      setNewImageUrl('');
      setErrors({ ...errors, images: '' });
    } catch (e) {
      setErrors({ ...errors, images: 'L\'URL n\'est pas valide' });
    }
  };

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index)
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name || !formData.name.trim()) {
      newErrors.name = 'Le nom du produit est obligatoire';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Le nom doit contenir au moins 3 caractères';
    }

    if (!formData.price) {
      newErrors.price = 'Le prix est obligatoire';
    } else {
      const priceValue = parseFloat(formData.price);
      if (isNaN(priceValue) || priceValue <= 0) {
        newErrors.price = 'Le prix doit être supérieur à 0';
      }
    }

    if (formData.stock_quantity === '') {
      newErrors.stock_quantity = 'La quantité en stock est obligatoire';
    } else {
      const stockValue = parseInt(formData.stock_quantity);
      if (isNaN(stockValue) || stockValue < 0) {
        newErrors.stock_quantity = 'Le stock ne peut pas être négatif';
      }
    }

    if (!formData.category) {
      newErrors.category = 'Veuillez sélectionner une catégorie';
    }

    if (formData.images.length === 0) {
      newErrors.images = 'Ajoutez au moins une image pour votre produit';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    
    if (!validateForm()) {
      setGeneralError('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    try {
      const submitData = {
        name: formData.name.trim(),
        description: formData.description?.trim() || '',
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity),
        category: formData.category,
        images: formData.images,
        image_url: formData.images[0] || '', // Pour compatibilité
        status: formData.status
      };

      await onSubmit(submitData);
    } catch (error) {
      setGeneralError(error.message || 'Une erreur est survenue');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10 rounded-t-2xl">
          <h2 className="text-2xl font-bold text-gray-800">
            {product ? 'Modifier le produit' : 'Nouveau produit'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            disabled={loading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {generalError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start mb-6">
              <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <span>{generalError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Colonne gauche - Informations */}
            <div className="space-y-4">
              <Input
                label="Nom du produit"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="Ex: T-shirt en coton bio"
                required
                disabled={loading}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Décrivez votre produit..."
                  disabled={loading}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Prix (€)"
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  error={errors.price}
                  placeholder="0.00"
                  required
                  disabled={loading}
                />

                <Input
                  label="Stock"
                  type="number"
                  name="stock_quantity"
                  value={formData.stock_quantity}
                  onChange={handleChange}
                  min="0"
                  error={errors.stock_quantity}
                  placeholder="0"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Catégorie <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.category ? 'border-red-500' : 'border-gray-300'
                  }`}
                  disabled={loading}
                >
                  <option value="">-- Sélectionner --</option>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-500">{errors.category}</p>
                )}
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="status"
                  name="status"
                  checked={formData.status === 'active'}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  disabled={loading}
                />
                <label htmlFor="status" className="ml-2 text-sm text-gray-700">
                  Produit actif (visible)
                </label>
              </div>
            </div>

            {/* Colonne droite - Images */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Images du produit <span className="text-red-500">*</span>
                </label>
                
                {/* Ajouter une image */}
                <div className="flex gap-2 mb-3">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    disabled={loading}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleAddImage}
                    disabled={loading}
                  >
                    <Plus className="w-5 h-5" />
                  </Button>
                </div>

                {errors.images && (
                  <p className="text-sm text-red-500 mb-3">{errors.images}</p>
                )}

                {/* Liste des images */}
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {formData.images.length === 0 ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">Aucune image ajoutée</p>
                      <p className="text-gray-400 text-xs mt-1">
                        Ajoutez des URLs d'images ci-dessus
                      </p>
                    </div>
                  ) : (
                    formData.images.map((img, index) => (
                      <div
                        key={index}
                        className="relative group bg-gray-50 rounded-lg p-2 flex items-center gap-3 border border-gray-200"
                      >
                        <img
                          src={img}
                          alt={`Produit ${index + 1}`}
                          className="w-20 h-20 object-cover rounded"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/100?text=Erreur';
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-600 truncate">
                            Image {index + 1}
                          </p>
                          <p className="text-xs text-gray-400 truncate">{img}</p>
                        </div>
                        {index === 0 && (
                          <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded">
                            Principale
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="p-2 hover:bg-red-100 rounded-lg transition text-red-600"
                          disabled={loading}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  💡 La première image sera l'image principale
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6 pt-6 border-t">
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              disabled={loading}
            >
              {loading ? 'Enregistrement...' : (product ? 'Modifier' : 'Créer le produit')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={loading}
            >
              Annuler
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;