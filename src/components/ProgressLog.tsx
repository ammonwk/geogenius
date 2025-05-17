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
      <div className="p-5 flex items-center justify-center h-40 text-slate-400 text-sm">
        No activity to display. Start processing to see updates here.
      </div>
    )
  }

  return (
    <div 
      ref={logRef}
      className="p-4 max-h-60 overflow-y-auto bg-slate-50 space-y-2 text-sm"
    >
      {messages.map((message, index) => (
        <div 
          key={index} 
          className={`py-1.5 px-3 rounded-lg transition-all ${
            index === messages.length - 1 
              ? 'animate-pulse-subtle' 
              : ''
          } ${
            index === messages.length - 1 && isProcessing
              ? 'bg-teal-50 border border-teal-100 text-teal-800 shadow-sm'
              : message.toLowerCase().includes('error')
                ? 'bg-red-50 border border-red-300 text-red-700 font-medium shadow-sm'
                : message.toLowerCase().includes('success') || message.toLowerCase().includes('completed')
                  ? 'bg-teal-50 border border-teal-100 text-teal-700'
                  : 'bg-white border border-slate-100 text-slate-700'
          }`}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0 mt-0.5 mr-2">
              {index === messages.length - 1 && isProcessing ? (
                <svg className="animate-spin h-3.5 w-3.5 text-teal-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : message.toLowerCase().includes('error') ? (
                <svg className="h-3.5 w-3.5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              ) : message.toLowerCase().includes('success') || message.toLowerCase().includes('completed') ? (
                <svg className="h-3.5 w-3.5 text-teal-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <p className="leading-5">{message}</p>
          </div>
        </div>
      ))}
      
      {isProcessing && (
        <div className="pt-1 pb-0.5 px-3 text-xs text-slate-400 italic animate-pulse">
          System is processing...
        </div>
      )}
    </div>
  )
}

export default ProgressLog