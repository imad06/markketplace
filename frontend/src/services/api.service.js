// frontend/src/services/api.service.js - Version avec upload
import { API_URL } from '../utils/constants';

class ApiService {
  constructor() {
    this.baseURL = API_URL;
  }

  getAuthHeader() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getAuthHeader(),
        ...options.headers,
      },
    };

    // Ne pas ajouter Content-Type si FormData (le navigateur le fait automatiquement)
    if (!(options.body instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Une erreur est survenue');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Auth
  async register(userData) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getProfile() {
    return this.request('/api/auth/profile');
  }

  // Shop
  async getShop() {
    return this.request('/api/shop');
  }

  async updateShop(shopData) {
    return this.request('/api/shop', {
      method: 'PUT',
      body: JSON.stringify(shopData),
    });
  }

  async getShopStats(timeRange = 'month') {
    return this.request(`/api/shop/stats?timeRange=${timeRange}`);
  }

  async getRevenueDetails(timeRange = 'month') {
    return this.request(`/api/shop/revenue-details?timeRange=${timeRange}`);
  }

  // Products - AVEC UPLOAD
  async getProducts() {
    return this.request('/api/products');
  }

  async getProduct(id) {
    return this.request(`/api/products/${id}`);
  }

  async createProduct(formData) {
    // formData doit être un FormData avec les fichiers
    return this.request('/api/products', {
      method: 'POST',
      body: formData, // FormData, pas JSON
    });
  }

  async updateProduct(id, formData) {
    return this.request(`/api/products/${id}`, {
      method: 'PUT',
      body: formData, // FormData, pas JSON
    });
  }

  async deleteProduct(id) {
    return this.request(`/api/products/${id}`, {
      method: 'DELETE',
    });
  }

  async deleteProductImage(productId, imageIndex) {
    return this.request(`/api/products/${productId}/images/${imageIndex}`, {
      method: 'DELETE',
    });
  }

  // Orders
  async getOrders(status = null) {
    const query = status ? `?status=${status}` : '';
    return this.request(`/api/orders${query}`);
  }

  async getOrder(id) {
    return this.request(`/api/orders/${id}`);
  }

  async createOrder(orderData) {
    return this.request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrderStatus(id, statusData) {
    return this.request(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusData),
    });
  }

  // Notifications
  async getNotifications(unreadOnly = false) {
    const query = unreadOnly ? '?unread_only=true' : '';
    return this.request(`/api/notifications${query}`);
  }

  async getUnreadCount() {
    return this.request('/api/notifications/unread-count');
  }

  async markNotificationAsRead(id) {
    return this.request(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  async markAllNotificationsAsRead() {
    return this.request('/api/notifications/read-all', {
      method: 'PATCH',
    });
  }

  async deleteNotification(id) {
    return this.request(`/api/notifications/${id}`, {
      method: 'DELETE',
    });
  }

  async deleteAllReadNotifications() {
    return this.request('/api/notifications/read/all', {
      method: 'DELETE',
    });
  }

  // Messages
  async getMessages() {
    return this.request('/api/messages');
  }

  async getMessage(id) {
    return this.request(`/api/messages/${id}`);
  }

  async createMessage(messageData) {
    return this.request('/api/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async updateMessageStatus(id, status) {
    return this.request(`/api/messages/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }
}

const apiServiceInstance = new ApiService();
export default apiServiceInstance;