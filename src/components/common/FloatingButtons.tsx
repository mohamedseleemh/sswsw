'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingCart, Settings } from 'lucide-react';

// Custom SVG Icons
const ShoppingCartIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03L21.7 4H5.21l-.94-2H1zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
  </svg>
);

const WhatsAppIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488"/>
  </svg>
);

const TelegramIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

interface ButtonConfig {
  id: string;
  label: string;
  url: string;
  isActive: boolean;
  icon: React.ReactNode;
  bgColor: string;
  hoverColor: string;
  shadowColor: string;
}

const FloatingButtons: React.FC = () => {
  const [showAdmin, setShowAdmin] = useState(false);
  const [buttons, setButtons] = useState<ButtonConfig[]>([
    {
      id: 'buy',
      label: 'شراء الآن',
      url: '#products',
      isActive: true,
      icon: <ShoppingCartIcon size={22} />,
      bgColor: 'bg-gradient-to-r from-pink-500 to-rose-500',
      hoverColor: 'hover:from-pink-600 hover:to-rose-600',
      shadowColor: 'shadow-pink-500/25'
    },
    {
      id: 'whatsapp',
      label: 'تواصل واتساب',
      url: 'https://wa.me/1234567890?text=مرحباً، أريد الاستفسار عن منتجاتكم',
      isActive: true,
      icon: <WhatsAppIcon size={22} />,
      bgColor: 'bg-gradient-to-r from-green-500 to-emerald-500',
      hoverColor: 'hover:from-green-600 hover:to-emerald-600',
      shadowColor: 'shadow-green-500/25'
    },
    {
      id: 'telegram',
      label: 'تواصل تليجرام',
      url: 'https://t.me/sendreenbeauty',
      isActive: true,
      icon: <TelegramIcon size={22} />,
      bgColor: 'bg-gradient-to-r from-blue-500 to-cyan-500',
      hoverColor: 'hover:from-blue-600 hover:to-cyan-600',
      shadowColor: 'shadow-blue-500/25'
    }
  ]);

  // Load settings from localStorage
  useEffect(() => {
    const savedButtons = localStorage.getItem('floatingButtons');
    if (savedButtons) {
      try {
        setButtons(JSON.parse(savedButtons));
      } catch (error) {
        console.error('Error loading floating buttons settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = (newButtons: ButtonConfig[]) => {
    setButtons(newButtons);
    localStorage.setItem('floatingButtons', JSON.stringify(newButtons));
  };

  const toggleButton = (id: string) => {
    const newButtons = buttons.map(button =>
      button.id === id ? { ...button, isActive: !button.isActive } : button
    );
    saveSettings(newButtons);
  };

  const updateUrl = (id: string, newUrl: string) => {
    const newButtons = buttons.map(button =>
      button.id === id ? { ...button, url: newUrl } : button
    );
    saveSettings(newButtons);
  };

  const handleButtonClick = (url: string) => {
    if (url && url !== '#') {
      window.open(url, '_blank');
    }
  };

  return (
    <>
      {/* Floating Buttons */}
      <div className="fixed left-4 top-1/2 transform -translate-y-1/2 z-50 space-y-3">
        {buttons
          .filter(button => button.isActive)
          .map((button) => (
            <button
              key={button.id}
              onClick={() => handleButtonClick(button.url)}
              className={`
                ${button.bgColor} ${button.hoverColor}
                text-white p-3 rounded-full shadow-lg
                transition-all duration-300 ease-in-out
                hover:scale-110 hover:shadow-xl
                animate-bounce-gentle
                group relative
              `}
              title={button.label}
            >
              {button.icon}
              
              {/* Tooltip */}
              <span className="
                absolute right-full mr-3 top-1/2 transform -translate-y-1/2
                bg-gray-800 text-white text-sm px-2 py-1 rounded
                opacity-0 group-hover:opacity-100
                transition-opacity duration-200
                whitespace-nowrap
                animate-fade-in
              ">
                {button.label}
              </span>
            </button>
          ))
        }
        
        {/* Admin Toggle Button */}
        <button
          onClick={() => setShowAdmin(!showAdmin)}
          className="
            bg-gray-600 hover:bg-gray-700
            text-white p-2 rounded-full shadow-lg
            transition-all duration-300 ease-in-out
            hover:scale-110
          "
          title="إعدادات الأدمن"
        >
          <Settings size={16} />
        </button>
      </div>

      {/* Admin Panel */}
      {showAdmin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-96 overflow-y-auto animate-fade-in">
            <h3 className="text-lg font-bold mb-4 text-gray-800">إعدادات الأزرار الثابتة</h3>
            
            {buttons.map((button) => (
              <div key={button.id} className="mb-4 p-3 border rounded">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-700">{button.label}</span>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={button.isActive}
                      onChange={() => toggleButton(button.id)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-600">نشط</span>
                  </label>
                </div>
                
                <input
                  type="url"
                  value={button.url}
                  onChange={(e) => updateUrl(button.id, e.target.value)}
                  placeholder="رابط الزر"
                  className="w-full p-2 border rounded text-sm"
                  dir="ltr"
                />
              </div>
            ))}
            
            <button
              onClick={() => setShowAdmin(false)}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
            >
              حفظ وإغلاق
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingButtons;