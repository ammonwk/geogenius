import React, { useState } from 'react'

interface ResultsDisplayProps {
  results: Array<{
    country: string
    image: string
    status: string
  }>
  progressMessages: string[]
  isProcessing: boolean
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  results,
  progressMessages,
  isProcessing
}) => {
  const [expandedImage, setExpandedImage] = useState<string | null>(null)

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Results</h2>
      
      {/* Progress messages */}
      <div className="mb-6 bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto">
        <h3 className="font-medium text-gray-700 mb-2">Progress Updates</h3>
        <ul className="space-y-1">
          {progressMessages.map((message, index) => (
            <li key={index} className="text-sm text-gray-600 flex items-start">
              <span className="text-indigo-500 mr-2">
                {index === progressMessages.length - 1 && isProcessing ? (
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </span>
              {message}
            </li>
          ))}
        </ul>
      </div>

      {/* Results grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {results.map((result, index) => (
          <div key={index} className="border rounded-lg overflow-hidden bg-white">
            <div className="p-3 border-b bg-gray-50">
              <h3 className="font-medium">{result.country}</h3>
            </div>
            <div className="p-4">
              {result.status === 'pending' ? (
                <div className="flex items-center justify-center h-48 bg-gray-100 rounded">
                  <div className="text-gray-400 flex flex-col items-center">
                    <svg className="animate-spin h-8 w-8 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Processing...</span>
                  </div>
                </div>
              ) : result.image ? (
                <div className="cursor-pointer" onClick={() => setExpandedImage(result.image)}>
                  <img
                    src={result.image}
                    alt={`Localized advertisement for ${result.country}`}
                    className="w-full h-auto rounded hover:opacity-90 transition-opacity"
                  />
                  <p className="text-xs text-center text-gray-500 mt-2">
                    Click to enlarge
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-center h-48 bg-gray-100 rounded">
                  <span className="text-gray-400">No image available</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Full-size image modal */}
      {expandedImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setExpandedImage(null)}
        >
          <div className="max-w-4xl max-h-full relative">
            <button 
              className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
              onClick={() => setExpandedImage(null)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img 
              src={expandedImage} 
              alt="Enlarged advertisement" 
              className="max-w-full max-h-[80vh] object-contain rounded"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ResultsDisplay