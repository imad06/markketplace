// frontend/src/pages/MessagesPage.jsx - Version connectée à la BDD
import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Search, Plus, X, AlertCircle, CheckCircle } from 'lucide-react';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import apiService from '../services/api.service';
import { formatDateTime } from '../utils/helpers';

const MessagesPage = () => {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showNewMessageForm, setShowNewMessageForm] = useState(false);
  const [newMessage, setNewMessage] = useState({
    subject: '',
    message: '',
    priority: 'normal'
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiService.getMessages();
      if (response.success) {
        setMessages(response.data || []);
      } else {
        setError('Impossible de charger les messages');
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      setError('Erreur de chargement des messages');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMessage = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!newMessage.subject.trim() || !newMessage.message.trim()) {
      setError('Le sujet et le message sont requis');
      return;
    }

    try {
      const response = await apiService.createMessage(newMessage);
      if (response.success) {
        setSuccessMessage('Message créé avec succès');
        setNewMessage({ subject: '', message: '', priority: 'normal' });
        setShowNewMessageForm(false);
        fetchMessages();
      } else {
        setError(response.message || 'Erreur lors de la création');
      }
    } catch (error) {
      console.error('Error creating message:', error);
      setError('Impossible de créer le message');
    }
  };

  const handleUpdateStatus = async (messageId, newStatus) => {
    try {
      const response = await apiService.updateMessageStatus(messageId, newStatus);
      if (response.success) {
        setSuccessMessage('Statut mis à jour');
        fetchMessages();
        // Mettre à jour le message sélectionné
        if (selectedMessage?.id === messageId) {
          setSelectedMessage({ ...selectedMessage, status: newStatus });
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
      setError('Impossible de mettre à jour le statut');
    }
  };

  const filteredMessages = messages.filter(msg =>
    msg.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.message?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'normal': return 'bg-blue-100 text-blue-800';
      case 'low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'open': return 'Ouvert';
      case 'in_progress': return 'En cours';
      case 'resolved': return 'Résolu';
      case 'closed': return 'Fermé';
      default: return status;
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="py-20" />;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Messages & Support</h1>
        <p className="text-gray-600">
          Gérez vos demandes de support et messages
        </p>
      </div>

      {/* Messages d'état */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
          <CheckCircle className="w-5 h-5 mr-2" />
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
        {/* Liste des messages */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-800">Tous les messages</h2>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowNewMessageForm(true)}
              >
                <Plus className="w-4 h-4 mr-1" />
                Nouveau
              </Button>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              />
            </div>
          </div>

          {/* Liste scrollable */}
          <div className="flex-1 overflow-y-auto">
            {filteredMessages.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">
                  {searchTerm ? 'Aucun message trouvé' : 'Aucun message'}
                </p>
                {!searchTerm && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setShowNewMessageForm(true)}
                    className="mt-3"
                  >
                    Créer un message
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredMessages.map((msg) => (
                  <button
                    key={msg.id}
                    onClick={() => setSelectedMessage(msg)}
                    className={`w-full p-4 hover:bg-gray-50 transition text-left ${
                      selectedMessage?.id === msg.id ? 'bg-primary-50 border-l-4 border-primary-600' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-semibold text-gray-900 truncate pr-2">
                        {msg.subject}
                      </p>
                      <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${getPriorityColor(msg.priority)}`}>
                        {msg.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                      {msg.message}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {formatDateTime(msg.created_at)}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(msg.status)}`}>
                        {getStatusLabel(msg.status)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Détail du message */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
          {selectedMessage ? (
            <>
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedMessage.subject}
                    </h2>
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <span>Créé le {formatDateTime(selectedMessage.created_at)}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedMessage.priority)}`}>
                        Priorité: {selectedMessage.priority}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedMessage.status)}`}>
                        {getStatusLabel(selectedMessage.status)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Message content */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {selectedMessage.message}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="p-6 border-t border-gray-200 bg-gray-50">
                <p className="text-sm text-gray-600 mb-3 font-medium">Changer le statut:</p>
                <div className="flex gap-2 flex-wrap">
                  {selectedMessage.status !== 'in_progress' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedMessage.id, 'in_progress')}
                    >
                      Marquer en cours
                    </Button>
                  )}
                  {selectedMessage.status !== 'resolved' && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedMessage.id, 'resolved')}
                    >
                      Marquer résolu
                    </Button>
                  )}
                  {selectedMessage.status !== 'closed' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedMessage.id, 'closed')}
                    >
                      Fermer
                    </Button>
                  )}
                  {selectedMessage.status === 'closed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedMessage.id, 'open')}
                    >
                      Réouvrir
                    </Button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">Sélectionnez un message</p>
                <p className="text-sm text-gray-400 mt-1">
                  Choisissez un message dans la liste pour voir les détails
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Nouveau Message */}
      {showNewMessageForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Nouveau message</h2>
              <button
                onClick={() => {
                  setShowNewMessageForm(false);
                  setNewMessage({ subject: '', message: '', priority: 'normal' });
                  setError('');
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateMessage} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sujet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newMessage.subject}
                    onChange={(e) => setNewMessage({ ...newMessage, subject: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Ex: Problème avec une commande"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priorité
                  </label>
                  <select
                    value={newMessage.priority}
                    onChange={(e) => setNewMessage({ ...newMessage, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="low">Basse</option>
                    <option value="normal">Normale</option>
                    <option value="high">Haute</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={newMessage.message}
                    onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
                    rows="6"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Décrivez votre demande en détail..."
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button type="submit" variant="primary" className="flex-1">
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer le message
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowNewMessageForm(false);
                    setNewMessage({ subject: '', message: '', priority: 'normal' });
                    setError('');
                  }}
                >
                  Annuler
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesPage;