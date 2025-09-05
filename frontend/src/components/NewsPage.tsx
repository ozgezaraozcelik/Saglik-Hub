import React from 'react';
import NewsSection from './NewsSection';

const NewsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          Sağlık Haberleri
        </h1>
        <p className="text-xl text-gray-300 text-center mb-12 max-w-3xl mx-auto">
          En güncel sağlık haberlerini ve uzman görüşlerini takip edin
        </p>
      </div>
      <NewsSection />
    </div>
  );
};

export default NewsPage;