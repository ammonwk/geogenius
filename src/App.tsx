import { useState, useEffect, useCallback } from 'react'
import './App.css'
import ImageUploader from './components/ImageUploader'
import CountrySelection from './components/CountrySelection'
import ResultsDisplay from './components/ResultsDisplay'
import SampleAds from './components/SampleAds'
import ProgressLog from './components/ProgressLog'
import { io, Socket } from 'socket.io-client'
import axios from 'axios'

// API endpoint
const API_URL = 'http://localhost:6004/api';

function App() {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedCountries, setSelectedCountries] = useState(['Colombia', 'England', 'Nigeria'])
  const [isProcessing, setIsProcessing] = useState(false)
  const [results, setResults] = useState<{ country: string, image: string, status: string }[]>([])
  const [progressMessages, setProgressMessages] = useState<string[]>([])
  const [socket, setSocket] = useState<Socket | null>(null)
  const [socketConnected, setSocketConnected] = useState(false)
  const [activeTab, setActiveTab] = useState<'upload' | 'samples'>('upload')

  // Initialize Socket.IO connection
  useEffect(() => {
    const socketIo = io('http://localhost:6004');
    
    socketIo.on('connect', () => {
      console.log('Connected to Socket.IO server');
      setSocketConnected(true);
      setSocket(socketIo);
    });
    
    socketIo.on('disconnect', () => {
      console.log('Disconnected from Socket.IO server');
      setSocketConnected(false);
    });
    
    socketIo.on('progress', (message: string) => {
      setProgressMessages(prev => [...prev, message]);
    });
    
    socketIo.on('result', (result: { country: string, image: string }) => {
      setResults(prev => {
        const updatedResults = [...prev];
        const index = updatedResults.findIndex(r => r.country === result.country);
        
        if (index !== -1) {
          updatedResults[index] = {
            ...updatedResults[index],
            image: result.image,
            status: 'completed'
          };
        }
        
        return updatedResults;
      });
    });
    
    return () => {
      socketIo.disconnect();
    };
  }, []);

  const handleImageUpload = useCallback((file: File) => {
    setUploadedImage(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
    setActiveTab('upload')
  }, [])

  const handleSampleSelect = useCallback((sampleUrl: string) => {
    fetch(sampleUrl)
      .then(response => response.blob())
      .then(blob => {
        const file = new File([blob], 'sample-ad.jpg', { type: 'image/jpeg' })
        setUploadedImage(file)
        setImagePreview(sampleUrl)
      })
  }, [])

  const handleCountryChange = useCallback((index: number, country: string) => {
    setSelectedCountries(prev => {
      const newSelectedCountries = [...prev]
      newSelectedCountries[index] = country
      return newSelectedCountries
    })
  }, [])

  const handleLocalize = useCallback(async () => {
    if (!uploadedImage || !socket) return

    setIsProcessing(true)
    setProgressMessages(['Starting localization process...'])
    
    // Create initial results with pending status
    const initialResults = selectedCountries.map(country => ({
      country,
      image: '',
      status: 'pending'
    }))
    setResults(initialResults)

    try {
      const formData = new FormData()
      formData.append('image', uploadedImage)
      formData.append('countries', JSON.stringify(selectedCountries))
      formData.append('socketId', socket.id)

      // Send the request to the server
      const response = await axios.post(`${API_URL}/localize`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      if (response.data.success) {
        setProgressMessages(prev => [...prev, 'All localizations completed successfully!'])
      } else {
        throw new Error('Server reported an error')
      }
    } catch (error) {
      console.error('Error during localization:', error)
      setProgressMessages(prev => [...prev, 'Error occurred during localization process.'])
    } finally {
      setIsProcessing(false)
    }
  }, [uploadedImage, selectedCountries, socket])

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
      {/* Header */}
      <header className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-blue-700 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <div className="text-white mr-2">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM6.262 6.072a8.25 8.25 0 1 0 10.562-.766 4.5 4.5 0 0 1-1.318 1.357L14.25 7.5l.165.33a.809.809 0 0 1-1.086 1.085l-.604-.302a1.125 1.125 0 0 0-1.298.21l-.132.131c-.439.44-.439 1.152 0 1.591l.296.296c.256.257.622.374.98.314l1.17-.195c.323-.054.654.036.905.245l1.33 1.108c.32.267.46.694.358 1.1a8.7 8.7 0 0 1-2.288 4.04l-.723.724a1.125 1.125 0 0 1-1.298.21l-.153-.076a1.125 1.125 0 0 1-.622-1.006v-1.089c0-.298-.119-.585-.33-.796l-1.347-1.347a1.125 1.125 0 0 1-.21-1.298L9.75 12l-1.64-1.64a6 6 0 0 1-1.676-3.257l-.172-1.03Z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">GeoGenius</h1>
              <p className="text-blue-100 text-sm">AI-Powered Advertisement Localization</p>
            </div>
          </div>
          <div className="hidden md:flex space-x-4">
            <a href="#" className="text-blue-100 hover:text-white transition-colors">About</a>
            <a href="#" className="text-blue-100 hover:text-white transition-colors">Pricing</a>
            <a href="#" className="text-blue-100 hover:text-white transition-colors">Documentation</a>
            <a href="#" className="bg-white text-indigo-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50 transition-colors">Sign Up</a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Upload & Samples */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="border-b border-gray-100">
                <div className="flex">
                  <button 
                    onClick={() => setActiveTab('upload')} 
                    className={`flex-1 py-3 px-4 text-center font-medium text-sm ${
                      activeTab === 'upload' 
                        ? 'text-indigo-600 border-b-2 border-indigo-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Upload Ad
                  </button>
                  <button 
                    onClick={() => setActiveTab('samples')} 
                    className={`flex-1 py-3 px-4 text-center font-medium text-sm ${
                      activeTab === 'samples' 
                        ? 'text-indigo-600 border-b-2 border-indigo-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Sample Ads
                  </button>
                </div>
              </div>
              <div className="p-5">
                {activeTab === 'upload' ? (
                  <div className="space-y-4">
                    <ImageUploader 
                      onImageUpload={handleImageUpload} 
                      imagePreview={imagePreview}
                    />
                  </div>
                ) : (
                  <SampleAds onSelect={handleSampleSelect} />
                )}
              </div>
            </div>

            {/* Progress Log Panel */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">Process Status</h3>
                {isProcessing && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                    <svg className="animate-spin -ml-1 mr-2 h-3 w-3 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing
                  </span>
                )}
              </div>
              <ProgressLog messages={progressMessages} isProcessing={isProcessing} />
            </div>
          </div>

          {/* Right Column - Country Selection and Results */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-5">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Target Countries</h2>
              <CountrySelection 
                selectedCountries={selectedCountries} 
                onCountryChange={handleCountryChange}
              />
              
              <div className="mt-6">
                <button 
                  className={`w-full py-3 px-4 rounded-lg font-medium text-white shadow-sm transition-all ${
                    !uploadedImage || isProcessing || !socketConnected
                      ? 'bg-gray-300 cursor-not-allowed opacity-70'
                      : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 transform hover:scale-[1.02] active:scale-[0.98] hover:shadow'
                  }`}
                  onClick={handleLocalize}
                  disabled={!uploadedImage || isProcessing || !socketConnected}
                >
                  {isProcessing 
                    ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </span>
                    )
                    : !socketConnected 
                      ? 'Connecting to server...'
                      : 'Localize Advertisement'
                  }
                </button>
              </div>
            </div>

            {/* Results display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {selectedCountries.map((country, index) => {
                const result = results.find(r => r.country === country) || { 
                  country, 
                  image: '', 
                  status: 'idle' 
                };
                
                return (
                  <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <h3 className="font-medium text-gray-800">{country}</h3>
                    </div>
                    <div className="p-4">
                      {!result.image && result.status === 'idle' ? (
                        <div className="flex items-center justify-center h-48 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                          <div className="text-center text-gray-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-sm">Localized ad will appear here</p>
                          </div>
                        </div>
                      ) : result.status === 'pending' ? (
                        <div className="flex items-center justify-center h-48 bg-gray-50 rounded-lg">
                          <div className="text-center text-gray-500">
                            <svg className="animate-spin h-8 w-8 mx-auto mb-2 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <p className="text-sm">Localizing for {country}...</p>
                          </div>
                        </div>
                      ) : result.image ? (
                        <div className="relative group">
                          <img 
                            src={result.image} 
                            alt={`Localized ad for ${country}`} 
                            className="w-full h-auto rounded-lg shadow-sm group-hover:opacity-95 transition-all cursor-pointer"
                            onClick={() => window.open(result.image, '_blank')}
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="bg-black bg-opacity-60 rounded-lg px-3 py-2 text-white text-sm">
                              Click to view full size
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-48 bg-gray-50 rounded-lg">
                          <span className="text-gray-400">No image available</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">GeoGenius</h3>
              <p className="text-gray-500 text-sm">AI-powered advertisement localization for global markets.</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-3">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Features</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Pricing</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Enterprise</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Case Studies</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-3">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Documentation</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">API Reference</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Blog</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Community</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-3">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">About</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Careers</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Contact</a></li>
                <li><a href="#" className="text-gray-500 hover:text-indigo-600 transition-colors">Legal</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-500">© 2025 GeoGenius. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">Twitter</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">GitHub</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">LinkedIn</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App