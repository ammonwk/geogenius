import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'

interface ImageUploaderProps {
  onImageUpload: (file: File | null) => void
  imagePreview: string | null
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, imagePreview }) => {
  const [isDragging, setIsDragging] = useState(false)

  // 10 MB in bytes
  const MAX_FILE_SIZE = 10 * 1024 * 1024;

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      if (file.size > MAX_FILE_SIZE) {
        toast.error('File size exceeds 10MB limit. Please choose a smaller file.', {
          style: {
            background: '#FEF2F2',
            color: '#B91C1C',
            border: '1px solid #FEE2E2'
          },
          duration: 4000
        });
        return;
      }
      
      onImageUpload(file);
    }
  }, [onImageUpload])

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: false,
    maxSize: MAX_FILE_SIZE,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
    onDropAccepted: () => setIsDragging(false),
    onDropRejected: (fileRejections) => {
      setIsDragging(false);
      
      // Check if rejection was due to file size
      const sizeError = fileRejections.some(rejection => 
        rejection.errors.some(error => error.code === 'file-too-large')
      );
      
      if (sizeError) {
        toast.error('File size exceeds 10MB limit. Please choose a smaller file.', {
          style: {
            background: '#FEF2F2',
            color: '#B91C1C',
            border: '1px solid #FEE2E2'
          },
          duration: 4000
        });
      }
    }
  })

  // Handle paste event
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile()
        if (file) {
          // Check file size
          if (file.size > MAX_FILE_SIZE) {
            toast.error('Pasted image exceeds 10MB limit. Please use a smaller image.', {
              style: {
                background: '#FEF2F2',
                color: '#B91C1C',
                border: '1px solid #FEE2E2'
              },
              duration: 4000
            });
            return;
          }
          
          onImageUpload(file);
        }
        break
      }
    }
  }, [onImageUpload, MAX_FILE_SIZE])

  return (
    <div 
      className="w-full" 
      onPaste={handlePaste}
      tabIndex={0} // Makes div focusable for paste events
    >
      {imagePreview ? (
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden border border-slate-200 shadow-sm">
            <img 
              src={imagePreview} 
              alt="Advertisement preview" 
              className="w-full h-auto object-cover"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                // Pass null to parent component to indicate image removal
                onImageUpload(null as any)
              }}
              className="absolute top-2 right-2 bg-white rounded-full p-1.5 shadow-sm hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
              title="Remove image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div
            {...getRootProps()}
            className="border border-dashed rounded-xl p-3 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50 transition-colors text-sm text-slate-500"
          >
            <input {...getInputProps()} />
            <span>Drop a new image, or click to replace</span>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl ${
            isDragging
              ? 'border-teal-500 bg-teal-50'
              : 'border-slate-200 hover:border-teal-400 hover:bg-teal-50'
          } transition-all duration-150 ease-in-out`}
        >
          <input {...getInputProps()} />
          <div className="px-6 py-10 text-center">
            <div className="mx-auto w-16 h-16 text-teal-400 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-teal-600 font-semibold mb-1">Drop your advertisement here</p>
            <p className="text-slate-500 text-sm mb-3">
              or <span className="text-teal-500 font-medium">browse files</span> from your computer
            </p>
            <p className="text-xs text-slate-400">
              Supports JPG, PNG, WEBP • Max 10MB
            </p>
            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-400">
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