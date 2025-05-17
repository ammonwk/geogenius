import React, { useEffect, useRef } from 'react'

interface ProgressLogProps {
  messages: string[]
  isProcessing: boolean
}

const ProgressLog: React.FC<ProgressLogProps> = ({ 
  messages,
  isProcessing
}) => {
  const logRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to the bottom when new messages arrive
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="p-5 flex items-center justify-center h-40 text-gray-400 text-sm">
        No activity to display. Start processing to see updates here.
      </div>
    )
  }

  return (
    <div 
      ref={logRef}
      className="p-4 max-h-60 overflow-y-auto bg-gray-50 space-y-2 text-sm"
    >
      {messages.map((message, index) => (
        <div 
          key={index} 
          className={`py-1.5 px-3 rounded-lg ${
            index === messages.length - 1 && isProcessing
              ? 'bg-indigo-50 border border-indigo-100 text-indigo-700'
              : message.toLowerCase().includes('error')
                ? 'bg-red-50 border border-red-100 text-red-700'
                : message.toLowerCase().includes('success')
                  ? 'bg-green-50 border border-green-100 text-green-700'
                  : 'bg-white border border-gray-100 text-gray-700'
          }`}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0 mt-0.5 mr-2">
              {index === messages.length - 1 && isProcessing ? (
                <svg className="animate-spin h-3.5 w-3.5 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : message.toLowerCase().includes('error') ? (
                <svg className="h-3.5 w-3.5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              ) : message.toLowerCase().includes('success') ? (
                <svg className="h-3.5 w-3.5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <p>{message}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ProgressLog