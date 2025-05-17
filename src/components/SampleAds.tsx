import React from 'react'

interface SampleAdsProps {
  onSelect: (sampleUrl: string) => void
}

const sampleAds = [
  {
    id: 1,
    name: 'Coffee Brand Ad',
    description: 'Coffee shop advertisement featuring a steaming cup',
    imagePath: '/sample-ads/coffee-ad.jpg'
  },
  {
    id: 2,
    name: 'Tech Product Ad',
    description: 'Modern tech gadget on minimalist background',
    imagePath: '/sample-ads/tech-ad.jpg'
  },
  {
    id: 3,
    name: 'Food Delivery Ad',
    description: 'Food delivery service with appetizing dishes',
    imagePath: '/sample-ads/food-ad.jpg'
  },
  {
    id: 4,
    name: 'Fashion Brand Ad',
    description: 'Clothing brand showcasing latest collection',
    imagePath: '/sample-ads/fashion-ad.jpg'
  },
  {
    id: 5,
    name: 'Fitness App Ad',
    description: 'Fitness application promotion with active people',
    imagePath: '/sample-ads/fitness-ad.jpg'
  }
]

const SampleAds: React.FC<SampleAdsProps> = ({ onSelect }) => {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500 mb-3">
        Don't have an ad ready? Select one of our sample advertisements to get started.
      </p>
      
      <div className="grid grid-cols-1 gap-4">
        {sampleAds.map((sample) => (
          <div 
            key={sample.id}
            className="border border-slate-200 rounded-xl overflow-hidden hover:border-teal-300 hover:shadow-sm transition-all cursor-pointer group"
            onClick={() => onSelect(sample.imagePath)}
          >
            <div className="aspect-video bg-slate-50 relative overflow-hidden">
              {/* Placeholder for the actual image */}
              <div className="absolute inset-0 flex items-center justify-center bg-teal-50 text-teal-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent pt-10 pb-3 px-3">
                <span className="text-white font-medium text-sm">{sample.name}</span>
              </div>
            </div>
            <div className="p-3 flex items-center justify-between">
              <p className="text-xs text-slate-500">{sample.description}</p>
              <button 
                className="ml-4 text-xs font-medium text-teal-600 group-hover:text-teal-700 transition-colors flex items-center flex-shrink-0 bg-teal-50 group-hover:bg-teal-100 rounded-full px-2.5 py-1.5"
              >
                Use this sample
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 pt-4 border-t border-slate-200">
        <p className="text-xs text-slate-400 text-center">
          Sample images are illustrative placeholders for this non-commercial hackathon demonstration, used under Fair Use principles.
        </p>
      </div>
    </div>
  )
}

export default SampleAds