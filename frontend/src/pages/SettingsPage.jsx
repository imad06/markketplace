// ============================================
// frontend/src/pages/SettingsPage.jsx
// ============================================
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { Store, User, Lock } from 'lucide-react';

const SettingsPage = () => {
  const { user, shop } = useAuth();
  const [activeTab, setActiveTab] = useState('shop');

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Paramètres</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez les paramètres de votre compte et de votre boutique.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
        <div className="border-b border-gray-200 dark:border-gray-800">
          <div className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('shop')}
              className={`py-4 border-b-2 font-medium text-sm ${activeTab === 'shop'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              <Store className="w-5 h-5 inline-block mr-2" />
              Boutique
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-4 border-b-2 font-medium text-sm ${activeTab === 'profile'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              <User className="w-5 h-5 inline-block mr-2" />
              Profil
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`py-4 border-b-2 font-medium text-sm ${activeTab === 'security'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              <Lock className="w-5 h-5 inline-block mr-2" />
              Sécurité
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'shop' && (
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold mb-4 dark:text-white">Informations de la boutique</h3>
              <Input
                label="Nom de la boutique"
                name="shopName"
                defaultValue={shop?.name}
              />
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  rows="4"
                  defaultValue={shop?.description}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <Button variant="primary">Enregistrer les modifications</Button>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold mb-4 dark:text-white">Informations personnelles</h3>
              <Input label="Nom complet" name="name" defaultValue={user?.name} />
              <Input label="Email" type="email" name="email" defaultValue={user?.email} />
              <Button variant="primary">Enregistrer les modifications</Button>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold mb-4 dark:text-white">Modifier le mot de passe</h3>
              <Input label="Mot de passe actuel" type="password" name="currentPassword" />
              <Input label="Nouveau mot de passe" type="password" name="newPassword" />
              <Input
                label="Confirmer le nouveau mot de passe"
                type="password"
                name="confirmPassword"
              />
              <Button variant="primary">Changer le mot de passe</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
