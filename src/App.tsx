import { useState, useEffect, useCallback } from 'react'
import './App.css'
import ImageUploader from './components/ImageUploader'
import CountrySelection from './components/CountrySelection'
import ProgressLog from './components/ProgressLog'
import SampleAds from './components/SampleAds'
import { io, Socket } from 'socket.io-client'
import axios from 'axios'
import toast, { Toaster } from 'react-hot-toast'

interface RateLimitStatus {
  available: number;
  used: number;
  max: number;
  waitTimeMs: number;
  canGenerate: boolean;
}

// API endpoint - determine if we're in production or development
const isProduction = window.location.hostname !== 'localhost';
const API_URL = isProduction ? '/api' : 'http://localhost:6004/api';

function App() {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedCountries, setSelectedCountries] = useState(['France', 'Brazil', 'Japan'])
  const [isProcessing, setIsProcessing] = useState(false)
  const [results, setResults] = useState<{ country: string, image: string, status: string }[]>([])
  const [progressMessages, setProgressMessages] = useState<string[]>([])
  const [socket, setSocket] = useState<Socket | null>(null)
  const [socketConnected, setSocketConnected] = useState(false)
  const [activeTab, setActiveTab] = useState<'upload' | 'samples'>('upload')
  const [rateLimitStatus, setRateLimitStatus] = useState<RateLimitStatus>({
    available: 20,
    used: 0,
    max: 20,
    waitTimeMs: 0,
    canGenerate: true
  })
  const [waitTimeRemaining, setWaitTimeRemaining] = useState<number>(0)
  const [modalVisible, setModalVisible] = useState(false)
  const [modalImage, setModalImage] = useState<{src: string, country: string} | null>(null)

  // Initialize Socket.IO connection
  useEffect(() => {
    // In production, connect to the same host, in development use localhost with port
    const socketUrl = isProduction ? window.location.origin : 'http://localhost:6004';
    const socketIo = io(socketUrl);
    
    socketIo.on('connect', () => {
      console.log('Connected to Socket.IO server');
      setSocketConnected(true);
      setSocket(socketIo);
      
      // Fetch initial rate limit status
      fetchRateLimitStatus();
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
    
    socketIo.on('error', (error: { country: string, error: string }) => {
      setResults(prev => {
        const updatedResults = [...prev];
        const index = updatedResults.findIndex(r => r.country === error.country);
        
        if (index !== -1) {
          updatedResults[index] = {
            ...updatedResults[index],
            status: 'error'
          };
        }
        
        return updatedResults;
      });
      
      // Show toast notification for socket error
      toast.error(`Error generating image for ${error.country}`);
    });
    
    socketIo.on('rateLimitStatus', (status: RateLimitStatus) => {
      setRateLimitStatus(status);
      if (status.waitTimeMs > 0) {
        setWaitTimeRemaining(Math.ceil(status.waitTimeMs / 1000));
      }
    });
    
    return () => {
      socketIo.disconnect();
    };
  }, []);
  
  // Countdown timer for rate limit wait time
  useEffect(() => {
    if (waitTimeRemaining <= 0) return;
    
    const timer = setInterval(() => {
      setWaitTimeRemaining(prev => {
        const newValue = prev - 1;
        if (newValue <= 0) {
          // If timer reaches zero, refresh the rate limit status
          fetchRateLimitStatus();
          return 0;
        }
        return newValue;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [waitTimeRemaining]);
  
  // Fetch rate limit status from the API
  const fetchRateLimitStatus = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/rate-limit-status`);
      setRateLimitStatus(response.data);
      if (response.data.waitTimeMs > 0) {
        setWaitTimeRemaining(Math.ceil(response.data.waitTimeMs / 1000));
      } else {
        setWaitTimeRemaining(0);
      }
    } catch (error) {
      console.error('Error fetching rate limit status:', error);
    }
  }, []);

  const handleImageUpload = useCallback((file: File | null) => {
    if (file === null) {
      // Reset the state when null is passed (image removal)
      setUploadedImage(null)
      setImagePreview(null)
      return
    }
    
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
        // Switch to the upload tab to show the selected image
        setActiveTab('upload')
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
        // Refresh rate limit status after successful generation
        fetchRateLimitStatus()
      } else {
        throw new Error('Server reported an error')
      }
    } catch (error) {
      console.error('Error during localization:', error)
      
      if (axios.isAxiosError(error) && error.response?.status === 429) {
        // Handle rate limit exceeded error
        const errorData = error.response.data
        setProgressMessages(prev => [...prev, 
          `Rate limit exceeded. Please wait ${Math.ceil(errorData.waitTimeMs/1000)} seconds.`,
          `Available generations: ${errorData.availableGenerations}/${errorData.requiredGenerations} needed.`
        ])
        
        // Update wait time and rate limit status
        if (errorData.waitTimeMs) {
          setWaitTimeRemaining(Math.ceil(errorData.waitTimeMs / 1000))
        }
        
        // Refresh rate limit status
        fetchRateLimitStatus()
      } else if (axios.isAxiosError(error)) {
        const errorMessage = 'An error may have occurred during the localization process...';
        setProgressMessages(prev => [...prev, errorMessage]);
        toast.error(errorMessage);
        
        // Reset all pending results to error state
        setResults(prev => prev.map(result => 
          result.status === 'pending' ? { ...result, status: 'error' } : result
        ));
      }
    } finally {
      setIsProcessing(false)
    }
  }, [uploadedImage, selectedCountries, socket, fetchRateLimitStatus])

  // Function to close the modal
  const closeModal = useCallback(() => {
    setModalVisible(false);
    setModalImage(null);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <Toaster 
        position="top-right" 
        toastOptions={{
          duration: 5000,
          error: {
            style: {
              background: '#FEF2F2',
              color: '#B91C1C',
              border: '1px solid #FEE2E2'
            },
            duration: 6000
          }
        }}
      />
      {/* Header - Simplified and using teal color */}
      <header className="px-6 pb-4 bg-white border-b border-slate-100 shadow-sm">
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
              
              <div className="mt-4">
                <div className="flex flex-wrap items-baseline justify-between text-sm text-slate-500 mb-2">
                  {/* Left Part */}
                  <span>
                    Available generations: {rateLimitStatus.available}/{rateLimitStatus.max}
                  </span>

                  {/* Right Part - This will wrap to a new line on small screens */}
                  <div className="w-full sm:w-auto text-right mt-1 sm:mt-0">
                    <span>Go Pro for commercial use</span>
                    {waitTimeRemaining > 0 && (
                      // Add a left margin if on the same line as OpenAI text (sm screens and up)
                      // It will naturally be on a new line (block behavior) if OpenAI text is too long or on xs screens
                      <span className="text-amber-600 sm:ml-2 block xs:inline"> {/* Adjusted for potentially needing its own line within the right block */}
                        Next available in: {waitTimeRemaining}s
                      </span>
                    )}
                  </div>
                </div>
                <button
                  className={`w-full py-3 px-4 rounded-lg font-medium text-white shadow-sm transition-all ${
                    !uploadedImage || isProcessing || !socketConnected || !rateLimitStatus.canGenerate || rateLimitStatus.available < selectedCountries.length
                      ? 'bg-slate-300 cursor-not-allowed opacity-70'
                      : 'bg-teal-500 hover:bg-teal-600 transform hover:translate-y-[-1px] active:translate-y-[1px] hover:shadow'
                  }`}
                  onClick={handleLocalize}
                  disabled={!uploadedImage || isProcessing || !socketConnected || !rateLimitStatus.canGenerate || rateLimitStatus.available < selectedCountries.length}
                >
                  {isProcessing 
                    ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing... This may take a minute or two...
                      </span>
                    )
                    : !socketConnected 
                      ? 'Connecting to server...'
                      : !rateLimitStatus.canGenerate
                        ? `Rate limit reached (Wait ${waitTimeRemaining}s)`
                        : rateLimitStatus.available < selectedCountries.length
                          ? `Not enough generations (Need ${selectedCountries.length})`
                          : 'Localize Advertisement'
                  }
                </button>
                {rateLimitStatus.available < selectedCountries.length && rateLimitStatus.available > 0 && !isProcessing && (
                  <p className="mt-2 text-xs text-amber-600 text-center">
                    You need {selectedCountries.length} generations but only have {rateLimitStatus.available} available.
                    Try selecting fewer countries or wait for more capacity.
                  </p>
                )}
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
                        {result.status === 'error' && (
                          <span className="bg-red-50 text-red-600 text-xs py-0.5 px-2 rounded-full">
                            Error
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
                      ) : result.status === 'error' ? (
                        <div className="flex items-center justify-center h-48 bg-red-50 rounded-lg border border-red-100">
                          <div className="text-center text-red-500 px-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <p className="text-sm font-medium">Error generating image</p>
                            <p className="text-xs mt-1">Please try again later</p>
                          </div>
                        </div>
                      ) : result.image ? (
                        <div className="relative group"
                          onClick={() => {
                            setModalImage({ src: result.image, country });
                            setModalVisible(true);
                          }}
                        >
                          <img 
                            src={result.image} 
                            alt={`Localized ad for ${country}`} 
                            className="w-full h-auto rounded-lg shadow-sm group-hover:opacity-95 transition-all cursor-pointer"
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="bg-black bg-opacity-60 rounded-lg px-3 py-2 text-white text-sm pointer-events-none">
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
              <span>© 2025 Ammon Kunzler. Prova Hackathon Submission. All Rights Reserved.</span>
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

      {/* Image Modal */}
      {modalVisible && modalImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden">
            <button 
              className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-70 transition-all"
              onClick={closeModal}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img 
              src={modalImage.src} 
              alt={`Localized ad for ${modalImage.country}`}
              className="max-h-[85vh] max-w-full object-contain rounded shadow-xl"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white p-4 text-center">
              <h3 className="text-lg font-medium">Localized Ad for {modalImage.country}</h3>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App