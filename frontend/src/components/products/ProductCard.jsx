import React from 'react';
import { Edit, Trash2, Eye } from 'lucide-react';
import { formatPrice } from '../../utils/helpers';
import Button from '../common/Button';

const ProductCard = ({ product, onEdit, onDelete, onView }) => {
  // Utiliser stock_quantity au lieu de stock
  const stockQuantity = product.stock_quantity || 0;
  const isActive = product.status === 'active';

  return (
    <div className={`bg-white rounded-lg shadow hover:shadow-lg transition p-4 ${!isActive ? 'opacity-75' : ''}`}>
      <div className="aspect-w-16 aspect-h-9 mb-4 relative">
        <img
          src={product.image_url || 'https://via.placeholder.com/300x200?text=Produit'}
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
      </div>
      
      <h3 className="font-semibold text-lg text-gray-800 mb-2 truncate" title={product.name}>
        {product.name}
      </h3>
      
      {product.category && (
        <p className="text-xs text-gray-500 mb-2">
          {product.category}
        </p>
      )}
      
      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
        {product.description || 'Aucune description'}
      </p>
      
      <div className="flex items-center justify-between mb-4">
        <span className="text-2xl font-bold text-primary-600">
          {formatPrice(product.price)}
        </span>
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          stockQuantity > 10
            ? 'bg-green-100 text-green-800' 
            : stockQuantity > 0
            ? 'bg-yellow-100 text-yellow-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {stockQuantity > 0 ? `Stock: ${stockQuantity}` : 'Rupture'}
        </span>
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
    </div>
  );
};

export default ProductCard;