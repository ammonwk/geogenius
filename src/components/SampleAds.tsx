import React from 'react'

interface SampleAdsProps {
  onSelect: (sampleUrl: string) => void
}

const sampleAds = [
  {
    id: 1,
    name: 'Coca-Cola Ad',
    description: 'Refreshing drink advertisement',
    imagePath: '/sample-ads/coca-cola.jpg'
  },
  {
    id: 2,
    name: 'Colgate Ad',
    description: 'Toothpaste advertisement promoting oral health',
    imagePath: '/sample-ads/colgate.jpg'
  },
  {
    id: 3,
    name: 'Ford Ad',
    description: 'Automobile advertisement showcasing vehicle features',
    imagePath: '/sample-ads/ford.jpg'
  },
  {
    id: 4,
    name: 'Gatorade Ad',
    description: 'Sports drink advertisement for athletes',
    imagePath: '/sample-ads/gatorade.jpg'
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
            className="border border-slate-200 rounded-xl overflow-hidden hover:border-teal-300 hover:shadow-sm transition-all group"
          >
            <div className="aspect-video bg-slate-50 relative overflow-hidden">
              <img 
                src={sample.imagePath} 
                alt={sample.name}
                className="absolute inset-0 w-full h-full object-cover cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(sample.imagePath);
                }}
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent pt-10 pb-3 px-3">
                <span className="text-white font-medium text-sm">{sample.name}</span>
              </div>
            </div>
            <div className="p-3 flex items-center justify-between">
              <p className="text-xs text-slate-500">{sample.description}</p>
              <button 
                className="ml-4 text-xs font-medium text-teal-600 group-hover:text-teal-700 transition-colors flex items-center flex-shrink-0 bg-teal-50 group-hover:bg-teal-100 rounded-full px-2.5 py-1.5"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent the parent div's onClick from firing
                  onSelect(sample.imagePath);
                }}
              >
                Localize this ad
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