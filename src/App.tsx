import { useState, useEffect, useCallback } from 'react'
import './App.css'
import ImageUploader from './components/ImageUploader'
import CountrySelection from './components/CountrySelection'
import ResultsDisplay from './components/ResultsDisplay'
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
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-center text-indigo-600">GeoGenius</h1>
          <p className="text-center text-gray-600 mt-2">
            Create hyper-local advertisements with AI
          </p>
        </header>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left column: Image upload */}
              <div className="border-r-0 md:border-r border-gray-200 pr-0 md:pr-8">
                <h2 className="text-xl font-semibold mb-4">Upload Advertisement</h2>
                <ImageUploader 
                  onImageUpload={handleImageUpload} 
                  imagePreview={imagePreview}
                />
              </div>

              {/* Right column: Country selection */}
              <div className="pl-0 md:pl-8">
                <h2 className="text-xl font-semibold mb-4">Select Target Countries</h2>
                <CountrySelection 
                  selectedCountries={selectedCountries} 
                  onCountryChange={handleCountryChange}
                />
                
                <div className="mt-8">
                  <button 
                    className={`w-full py-3 px-4 rounded-lg font-medium ${
                      !uploadedImage || isProcessing || !socketConnected
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                    onClick={handleLocalize}
                    disabled={!uploadedImage || isProcessing || !socketConnected}
                  >
                    {isProcessing 
                      ? 'Processing...' 
                      : !socketConnected 
                        ? 'Connecting to server...'
                        : 'Localize Advertisement'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Progress and results section */}
          {(isProcessing || results.some(r => r.image) || progressMessages.length > 0) && (
            <div className="border-t border-gray-200 p-6">
              <ResultsDisplay 
                results={results}
                progressMessages={progressMessages}
                isProcessing={isProcessing}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App