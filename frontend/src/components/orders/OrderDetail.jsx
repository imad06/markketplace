import React from 'react';
import { X, Package, Truck, CheckCircle, XCircle, Clock } from 'lucide-react';
import Button from '../common/Button';
import { formatPrice, formatDateTime } from '..//../utils/helpers';
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, ORDER_STATUS } from '../../utils/constants';

const OrderDetail = ({ order, onClose, onUpdateStatus }) => {
  if (!order) return null;

  const getStatusIcon = (status) => {
    switch (status) {
      case ORDER_STATUS.PENDING:
        return <Clock className="w-6 h-6 text-yellow-600" />;
      case ORDER_STATUS.PROCESSING:
        return <Package className="w-6 h-6 text-blue-600" />;
      case ORDER_STATUS.SHIPPED:
        return <Truck className="w-6 h-6 text-purple-600" />;
      case ORDER_STATUS.DELIVERED:
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case ORDER_STATUS.CANCELLED:
        return <XCircle className="w-6 h-6 text-red-600" />;
      default:
        return <Package className="w-6 h-6 text-gray-600" />;
    }
  };

  const getNextStatusButton = () => {
    switch (order.status) {
      case ORDER_STATUS.PENDING:
        return (
          <Button
            variant="primary"
            onClick={() => onUpdateStatus(order.id, ORDER_STATUS.PROCESSING)}
          >
            <Package className="w-4 h-4 mr-2" />
            Marquer en traitement
          </Button>
        );
      case ORDER_STATUS.PROCESSING:
        return (
          <Button
            variant="primary"
            onClick={() => onUpdateStatus(order.id, ORDER_STATUS.SHIPPED)}
          >
            <Truck className="w-4 h-4 mr-2" />
            Marquer comme expédiée
          </Button>
        );
      case ORDER_STATUS.SHIPPED:
        return (
          <Button
            variant="success"
            onClick={() => onUpdateStatus(order.id, ORDER_STATUS.DELIVERED)}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Marquer comme livrée
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Commande #{order.id?.slice(0, 8) || 'N/A'}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {order.created_at ? formatDateTime(order.created_at) : 'Date inconnue'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Statut avec icône */}
          <div className="flex items-center space-x-3">
            {getStatusIcon(order.status)}
            <span className={`px-4 py-2 inline-flex text-sm leading-5 font-semibold rounded-full ${ORDER_STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}`}>
              {ORDER_STATUS_LABELS[order.status] || order.status}
            </span>
          </div>

          {/* Info client */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
              <Package className="w-5 h-5 mr-2" />
              Informations client
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-500">Nom</p>
                <p className="font-medium">{order.customer_name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-500">Email</p>
                <p className="font-medium">{order.customer_email || 'N/A'}</p>
              </div>
              {order.customer_phone && (
                <div>
                  <p className="text-gray-500">Téléphone</p>
                  <p className="font-medium">{order.customer_phone}</p>
                </div>
              )}
              {order.shipping_address && (
                <div className="md:col-span-2">
                  <p className="text-gray-500">Adresse de livraison</p>
                  <p className="font-medium">{order.shipping_address}</p>
                </div>
              )}
            </div>
          </div>

          {/* Articles commandés */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">Articles commandés</h3>
            <div className="space-y-2">
              {order.items && order.items.length > 0 ? (
                order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className="flex items-center space-x-4">
                      {item.product_image ? (
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <Package className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{item.product_name || 'Produit'}</p>
                        <p className="text-sm text-gray-500">
                          Quantité: {item.quantity || 1} × {formatPrice(item.price || 0)}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold text-lg">
                      {formatPrice((item.price || 0) * (item.quantity || 1))}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Aucun article dans cette commande
                </div>
              )}
            </div>
          </div>

          {/* Résumé de la commande */}
          <div className="border-t pt-4">
            <div className="space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Sous-total</span>
                <span>{formatPrice(order.subtotal || order.total_amount || 0)}</span>
              </div>
              {order.shipping_cost && (
                <div className="flex justify-between text-gray-600">
                  <span>Frais de livraison</span>
                  <span>{formatPrice(order.shipping_cost)}</span>
                </div>
              )}
              {order.tax && (
                <div className="flex justify-between text-gray-600">
                  <span>TVA</span>
                  <span>{formatPrice(order.tax)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-xl font-bold pt-2 border-t">
                <span>Total</span>
                <span className="text-primary-600">
                  {formatPrice(order.total_amount || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            {getNextStatusButton()}
            {order.status !== ORDER_STATUS.CANCELLED && order.status !== ORDER_STATUS.DELIVERED && (
              <Button
                variant="danger"
                onClick={() => {
                  if (window.confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) {
                    onUpdateStatus(order.id, ORDER_STATUS.CANCELLED);
                  }
                }}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Annuler la commande
              </Button>
            )}
            <Button variant="secondary" onClick={onClose} className="sm:ml-auto">
              Fermer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;