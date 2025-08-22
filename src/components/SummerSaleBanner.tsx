'use client';

import { showSummerSale } from '@/lib/flags';

export default function SummerSaleBanner() {
  return (
    <showSummerSale.Enabled>
      <div className="bg-gradient-to-r from-orange-400 to-red-500 text-white p-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-bold mb-2">🌞 Summer Holiday Sale!</h2>
          <p className="text-lg">
            Get 20% off all premium fishing features - Limited time only!
          </p>
          <button className="mt-2 bg-white text-red-500 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors">
            Claim Discount
          </button>
        </div>
      </div>
    </showSummerSale.Enabled>
  );
}