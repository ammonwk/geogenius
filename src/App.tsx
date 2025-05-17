import { useState, useEffect, useCallback } from 'react'
import './App.css'
import ImageUploader from './components/ImageUploader'
import CountrySelection from './components/CountrySelection'
import ProgressLog from './components/ProgressLog'
import SampleAds from './components/SampleAds'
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
      // Ensure socket.id is defined before appending
      if (socket && socket.id) {
        formData.append('socketId', socket.id)
      }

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Header - Simplified and using teal color */}
      <header className="px-6 py-4 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <div className="text-teal-500 mr-3">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                <path fillRule="evenodd" d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 0 1 .75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 0 1 9.75 22.5a.75.75 0 0 1-.75-.75v-4.131A15.838 15.838 0 0 1 6.382 15H2.25a.75.75 0 0 1-.75-.75 6.75 6.75 0 0 1 7.815-6.666ZM15 6.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z" clipRule="evenodd" />
                <path d="M5.26 17.242a.75.75 0 1 0-.897-1.203 5.243 5.243 0 0 0-2.05 5.022.75.75 0 0 0 .625.627 5.243 5.243 0 0 0 5.022-2.051.75.75 0 1 0-1.202-.897 3.744 3.744 0 0 1-3.008 1.51c0-1.23.592-2.323 1.51-3.008Z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-500 to-teal-400 bg-clip-text text-transparent">GeoGenius</h1>
              <p className="text-slate-500 text-sm">AI-Powered Ad Localization</p>
            </div>
          </div>
          <div className="text-sm flex items-center space-x-4">
            <span className="text-slate-500">Ammon Kunzler's Prova Hackathon 2025 Submission</span>
            <a 
              href="https://www.ammonkunzler.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-teal-500 hover:text-teal-600 transition-colors font-medium flex items-center"
            >
              About Me
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Upload & Samples */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="border-b border-slate-100">
                <div className="flex">
                  <button 
                    onClick={() => setActiveTab('upload')} 
                    className={`flex-1 py-3 px-4 text-center font-medium text-sm ${
                      activeTab === 'upload' 
                        ? 'text-teal-500 border-b-2 border-teal-500' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Upload Ad
                  </button>
                  <button 
                    onClick={() => setActiveTab('samples')} 
                    className={`flex-1 py-3 px-4 text-center font-medium text-sm ${
                      activeTab === 'samples' 
                        ? 'text-teal-500 border-b-2 border-teal-500' 
                        : 'text-slate-500 hover:text-slate-700'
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
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-semibold text-slate-700">Process Status</h3>
                {isProcessing && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700">
                    <svg className="animate-spin -ml-1 mr-2 h-3 w-3 text-teal-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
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
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden p-5">
              <h2 className="text-xl font-semibold text-slate-700 mb-4">Target Countries</h2>
              <CountrySelection 
                selectedCountries={selectedCountries} 
                onCountryChange={handleCountryChange}
              />
              
              <div className="mt-6">
                <button 
                  className={`w-full py-3 px-4 rounded-lg font-medium text-white shadow-sm transition-all ${
                    !uploadedImage || isProcessing || !socketConnected
                      ? 'bg-slate-300 cursor-not-allowed opacity-70'
                      : 'bg-teal-500 hover:bg-teal-600 transform hover:translate-y-[-1px] active:translate-y-[1px] hover:shadow'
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {selectedCountries.map((country, index) => {
                const result = results.find(r => r.country === country) || { 
                  country, 
                  image: '', 
                  status: 'idle' 
                };
                
                return (
                  <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                      <h3 className="font-medium text-slate-700 flex items-center">
                        <span className="mr-2">{country}</span>
                        {result.status === 'completed' && (
                          <span className="bg-teal-50 text-teal-600 text-xs py-0.5 px-2 rounded-full">
                            Localized
                          </span>
                        )}
                      </h3>
                    </div>
                    <div className="p-4">
                      {!result.image && result.status === 'idle' ? (
                        <div className="flex items-center justify-center h-48 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                          <div className="text-center text-slate-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-sm">Localized ad will appear here</p>
                          </div>
                        </div>
                      ) : result.status === 'pending' ? (
                        <div className="flex items-center justify-center h-48 bg-slate-50 rounded-lg">
                          <div className="text-center text-slate-500">
                            <svg className="animate-spin h-8 w-8 mx-auto mb-2 text-teal-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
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
                        <div className="flex items-center justify-center h-48 bg-slate-50 rounded-lg">
                          <span className="text-slate-400">No image available</span>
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

      {/* Footer - Simplified */}
      <footer className="bg-white border-t border-slate-100 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="text-teal-500 mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 0 1 .75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 0 1 9.75 22.5a.75.75 0 0 1-.75-.75v-4.131A15.838 15.838 0 0 1 6.382 15H2.25a.75.75 0 0 1-.75-.75 6.75 6.75 0 0 1 7.815-6.666ZM15 6.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-sm text-slate-500">GeoGenius: AI-powered advertisement localization</span>
            </div>
            <div className="text-sm text-slate-500 flex items-center space-x-2">
              <span>Prova 2025 Hackathon Submission by Ammon Kunzler</span>
              <span>•</span>
              <a 
                href="https://www.ammonkunzler.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-teal-500 hover:text-teal-600 transition-colors"
              >
                About Me
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App