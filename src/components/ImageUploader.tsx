import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'

interface ImageUploaderProps {
  onImageUpload: (file: File) => void
  imagePreview: string | null
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, imagePreview }) => {
  const [isDragging, setIsDragging] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      onImageUpload(acceptedFiles[0])
    }
  }, [onImageUpload])

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: false,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
    onDropAccepted: () => setIsDragging(false),
    onDropRejected: () => setIsDragging(false)
  })

  // Handle paste event
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile()
        if (file) {
          onImageUpload(file)
        }
        break
      }
    }
  }, [onImageUpload])

  return (
    <div 
      className="w-full" 
      onPaste={handlePaste}
      tabIndex={0} // Makes div focusable for paste events
    >
      {imagePreview ? (
        <div className="space-y-4">
          <div className="relative rounded-lg overflow-hidden border border-gray-200 shadow-sm">
            <img 
              src={imagePreview} 
              alt="Advertisement preview" 
              className="w-full h-auto object-cover"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onImageUpload(new File([], ''))
              }}
              className="absolute top-2 right-2 bg-white rounded-full p-1.5 shadow-md hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              title="Remove image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div
            {...getRootProps()}
            className="border border-dashed rounded-lg p-3 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors text-sm text-gray-500"
          >
            <input {...getInputProps()} />
            <span>Drop a new image, or click to replace</span>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50'
              : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
          } transition-all duration-150 ease-in-out`}
        >
          <input {...getInputProps()} />
          <div className="px-6 py-10 text-center">
            <div className="mx-auto w-16 h-16 text-indigo-400 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-indigo-600 font-semibold mb-1">Drop your advertisement here</p>
            <p className="text-gray-500 text-sm mb-3">
              or <span className="text-indigo-500 font-medium">browse files</span> from your computer
            </p>
            <p className="text-xs text-gray-400">
              Supports JPG, PNG, WEBP • Max 10MB
            </p>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-400">
                💡 You can also paste an image directly from your clipboard
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ImageUploader