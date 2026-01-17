import React from 'react';
import OrderList from '../components/orders/OrderList';

const OrdersPage = () => {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Mes commandes</h1>
        <p className="text-gray-600">
          Suivez et gérez toutes vos commandes en un seul endroit.
        </p>
      </div>
      <OrderList />
    </div>
  );
};

export default OrdersPage;
