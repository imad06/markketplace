import React, { useState } from 'react';
import { MessageSquare, Send, Search, Paperclip, Smile, MoreVertical, Phone, Video, Archive, Trash2, Star } from 'lucide-react';
import Button from '../components/common/Button';

const MessagesPage = () => {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const conversations = [
    {
      id: 1,
      name: 'Marie Dubois',
      avatar: 'MD',
      lastMessage: 'Bonjour, est-ce que le produit est toujours disponible ?',
      time: '10:30',
      unread: 2,
      online: true,
      messages: [
        { id: 1, text: 'Bonjour, je suis intéressée par votre produit', sender: 'client', time: '10:25' },
        { id: 2, text: 'Bonjour ! Oui bien sûr, lequel vous intéresse ?', sender: 'me', time: '10:26' },
        { id: 3, text: 'Le T-shirt en coton bio taille M', sender: 'client', time: '10:28' },
        { id: 4, text: 'Bonjour, est-ce que le produit est toujours disponible ?', sender: 'client', time: '10:30' }
      ]
    },
    {
      id: 2,
      name: 'Pierre Martin',
      avatar: 'PM',
      lastMessage: 'Merci pour votre réponse rapide !',
      time: 'Hier',
      unread: 0,
      online: false,
      messages: [
        { id: 1, text: 'Quels sont les délais de livraison ?', sender: 'client', time: 'Hier 14:20' },
        { id: 2, text: 'Les délais sont de 3-5 jours ouvrés', sender: 'me', time: 'Hier 14:25' },
        { id: 3, text: 'Merci pour votre réponse rapide !', sender: 'client', time: 'Hier 14:26' }
      ]
    },
    {
      id: 3,
      name: 'Sophie Bernard',
      avatar: 'SB',
      lastMessage: 'Parfait, je passe commande',
      time: 'Hier',
      unread: 0,
      online: true,
      messages: []
    },
    {
      id: 4,
      name: 'Lucas Petit',
      avatar: 'LP',
      lastMessage: 'Avez-vous des promotions en cours ?',
      time: '2 jours',
      unread: 1,
      online: false,
      messages: []
    }
  ];

  const filteredConversations = conversations.filter(conv =>
    conv.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = () => {
    if (messageText.trim() && selectedConversation) {
      // Logique d'envoi de message ici
      console.log('Sending:', messageText);
      setMessageText('');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Messages</h1>
        <p className="text-gray-600">
          Communiquez avec vos clients en temps réel
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
        {/* Liste des conversations */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          {/* Header de la liste */}
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher une conversation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Liste scrollable */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>Aucune conversation trouvée</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`w-full p-4 hover:bg-gray-50 transition text-left ${
                      selectedConversation?.id === conv.id ? 'bg-primary-50' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                          selectedConversation?.id === conv.id ? 'bg-primary-600' : 'bg-gray-400'
                        }`}>
                          {conv.avatar}
                        </div>
                        {conv.online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-semibold text-gray-900 truncate">{conv.name}</p>
                          <span className="text-xs text-gray-500">{conv.time}</span>
                        </div>
                        <p className="text-sm text-gray-600 truncate">{conv.lastMessage}</p>
                      </div>
                      {conv.unread > 0 && (
                        <div className="w-6 h-6 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center font-semibold">
                          {conv.unread}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Zone de conversation */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
          {selectedConversation ? (
            <>
              {/* Header de la conversation */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {selectedConversation.avatar}
                    </div>
                    {selectedConversation.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{selectedConversation.name}</p>
                    <p className="text-xs text-gray-500">
                      {selectedConversation.online ? 'En ligne' : 'Hors ligne'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                    <Phone className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                    <Video className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                    <Star className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                    <MoreVertical className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {selectedConversation.messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>Aucun message dans cette conversation</p>
                    </div>
                  </div>
                ) : (
                  selectedConversation.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-xs lg:max-w-md ${message.sender === 'me' ? 'order-2' : 'order-1'}`}>
                        <div className={`px-4 py-2 rounded-2xl ${
                          message.sender === 'me'
                            ? 'bg-primary-600 text-white rounded-br-none'
                            : 'bg-white text-gray-900 rounded-bl-none shadow-sm'
                        }`}>
                          <p className="text-sm">{message.text}</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 px-2">{message.time}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Input de message */}
              <div className="p-4 border-t border-gray-200 bg-white">
                <div className="flex items-end gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                    <Paperclip className="w-5 h-5 text-gray-600" />
                  </button>
                  <div className="flex-1 relative">
                    <textarea
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder="Écrivez votre message..."
                      rows="1"
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                    />
                    <button className="absolute right-3 bottom-3 hover:bg-gray-100 rounded-lg p-1 transition">
                      <Smile className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                  <Button
                    variant="primary"
                    onClick={handleSendMessage}
                    disabled={!messageText.trim()}
                    className="!px-4 !py-3"
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">Sélectionnez une conversation</p>
                <p className="text-sm text-gray-400 mt-1">
                  Choisissez une conversation pour commencer à discuter
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;