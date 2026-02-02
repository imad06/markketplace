// frontend/src/components/products/ProductCard.jsx - Version avec images
import React from 'react';
import { Edit, Trash2, Eye } from 'lucide-react';
import { formatPrice } from '../../utils/helpers';
import Button from '../common/Button';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const BASE_URL = API_URL.replace('/api', ''); // http://localhost:5000

const ProductCard = ({ product, onEdit, onDelete, onView }) => {
  const stockQuantity = product.stock_quantity || 0;
  const isActive = product.status === 'active';

  // Gérer les images - prendre la première du tableau ou l'image_url
  const getImageUrl = () => {
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      return `${BASE_URL}${product.images[0]}`;
    } else if (product.image_url) {
      return `${BASE_URL}${product.image_url}`;
    }
    return 'https://via.placeholder.com/300x200?text=Produit';
  };

  const imageUrl = getImageUrl();

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-md transition ${!isActive ? 'opacity-75' : ''}`}>
      <div className="relative mb-4">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-48 object-cover rounded-lg"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x200?text=Image+non+disponible';
          }}
        />
        {!isActive && (
          <div className="absolute top-2 right-2 bg-gray-800 text-white text-xs px-2 py-1 rounded">
            Inactif
          </div>
        )}
        {product.images && product.images.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
            +{product.images.length - 1} photo{product.images.length > 2 ? 's' : ''}
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-800 dark:text-white mb-1 truncate">{product.name}</h3>
        {product.category && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            {product.category}
          </p>
        )}
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-2 h-10">
          {product.description || 'Aucune description'}
        </p>

        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
            {formatPrice(product.price)}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-medium ${stockQuantity > 10
              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
              : stockQuantity > 0
                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
            }`}>
            {stockQuantity > 0 ? `Stock: ${stockQuantity}` : 'Rupture'}
          </span>
        </div>
      </div>

      <div className="flex space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(product)}
          className="flex-1"
        >
          <Eye className="w-4 h-4 mr-1" />
          Voir
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onEdit(product)}
          title="Modifier"
        >
          <Edit className="w-4 h-4" />
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(product.id)}
          title="Supprimer"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div >
  );
};

export default ProductCard;