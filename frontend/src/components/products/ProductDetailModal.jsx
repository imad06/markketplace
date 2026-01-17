import React, { useState } from 'react';
import { X, Package, DollarSign, Layers, Tag, Calendar, Image as ImageIcon } from 'lucide-react';
import Button from '../common/Button';
import { formatPrice, formatDateTime } from '../../utils/helpers';

const ProductDetailModal = ({ product, onClose, onEdit }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  if (!product) return null;

  // Gérer les images multiples
  const images = product.images && Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : product.image_url 
    ? [product.image_url]
    : ['https://via.placeholder.com/600x400?text=Aucune+image'];

  const stockStatus = product.stock_quantity > 10
    ? { text: 'En stock', color: 'text-green-600', bg: 'bg-green-100' }
    : product.stock_quantity > 0
    ? { text: 'Stock faible', color: 'text-yellow-600', bg: 'bg-yellow-100' }
    : { text: 'Rupture de stock', color: 'text-red-600', bg: 'bg-red-100' };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-800">Détails du produit</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Section Images */}
            <div>
              <div className="relative bg-gray-100 rounded-xl overflow-hidden mb-4">
                <img
                  src={images[currentImageIndex]}
                  alt={product.name}
                  className="w-full h-96 object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/600x400?text=Image+non+disponible';
                  }}
                />
                
                {/* Navigation images si plusieurs */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    
                    {/* Indicateur de position */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                      {currentImageIndex + 1} / {images.length}
                    </div>
                  </>
                )}
              </div>

              {/* Miniatures */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                        idx === currentImageIndex
                          ? 'border-primary-600'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Section Informations */}
            <div>
              {/* Nom et prix */}
              <div className="mb-6">
                <h3 className="text-3xl font-bold text-gray-900 mb-2">
                  {product.name}
                </h3>
                <div className="flex items-baseline gap-4">
                  <span className="text-4xl font-bold text-primary-600">
                    {formatPrice(product.price)}
                  </span>
                  {product.status !== 'active' && (
                    <span className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-full">
                      Inactif
                    </span>
                  )}
                </div>
              </div>

              {/* Statut du stock */}
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${stockStatus.bg} ${stockStatus.color} mb-6`}>
                <Package className="w-5 h-5" />
                <span className="font-semibold">
                  {stockStatus.text} ({product.stock_quantity} unités)
                </span>
              </div>

              {/* Description */}
              {product.description && (
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    Description
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Informations détaillées */}
              <div className="space-y-4 bg-gray-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Informations</h4>
                
                {product.category && (
                  <div className="flex items-center gap-3">
                    <Tag className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Catégorie</p>
                      <p className="font-medium text-gray-900">{product.category}</p>
                    </div>
                  </div>
                )}

                {product.sku && (
                  <div className="flex items-center gap-3">
                    <Layers className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">SKU</p>
                      <p className="font-medium text-gray-900">{product.sku}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Prix unitaire</p>
                    <p className="font-medium text-gray-900">{formatPrice(product.price)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Date de création</p>
                    <p className="font-medium text-gray-900">
                      {product.created_at ? formatDateTime(product.created_at) : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-6">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => {
                    onEdit(product);
                    onClose();
                  }}
                >
                  Modifier le produit
                </Button>
                <Button
                  variant="secondary"
                  onClick={onClose}
                >
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;