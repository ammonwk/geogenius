import React from 'react'

interface CountrySelectionProps {
  selectedCountries: string[]
  onCountryChange: (index: number, country: string) => void
}

const countries = [
  'Argentina',
  'Australia',
  'Brazil',
  'Canada',
  'China',
  'Colombia',
  'Egypt',
  'England',
  'France',
  'Germany',
  'Ghana',
  'Greece',
  'India',
  'Indonesia',
  'Italy',
  'Japan',
  'Kenya',
  'Mexico',
  'Morocco',
  'Netherlands',
  'New Zealand',
  'Nigeria',
  'Norway',
  'Peru',
  'Poland',
  'Portugal',
  'Russia',
  'Saudi Arabia',
  'Singapore',
  'South Africa',
  'South Korea',
  'Spain',
  'Sweden',
  'Switzerland',
  'Thailand',
  'Turkey',
  'United Arab Emirates',
  'United States',
  'Vietnam'
].sort()

const CountrySelection: React.FC<CountrySelectionProps> = ({ 
  selectedCountries, 
  onCountryChange 
}) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[0, 1, 2].map((index) => (
          <div key={index} className="relative">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor={`country-${index}`}
                className="block text-sm font-medium text-gray-700"
              >
                Target Country {index + 1}
              </label>
              {index > 0 && (
                <div className="text-xs text-indigo-600 font-medium flex items-center cursor-pointer hover:text-indigo-800 transition-colors">
                  {getCountryFlag(selectedCountries[index])}
                  <span className="ml-1">{selectedCountries[index]}</span>
                </div>
              )}
            </div>
            <div className="relative">
              <select
                id={`country-${index}`}
                value={selectedCountries[index]}
                onChange={(e) => onCountryChange(index, e.target.value)}
                className="block w-full pr-10 py-2.5 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md shadow-sm"
              >
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {getCountryFlag(country)} {country}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div className="mt-1.5">
              <p className="text-xs text-gray-500">
                We'll optimize your ad for {selectedCountries[index]}'s audience
              </p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-indigo-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-indigo-700">
              GeoGenius will generate localized advertisements for each selected country, optimizing text, visuals, and cultural references.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper function to get flag emoji for a country
function getCountryFlag(countryName: string): string {
  const flagEmojis: Record<string, string> = {
    'Argentina': '🇦🇷',
    'Australia': '🇦🇺',
    'Brazil': '🇧🇷',
    'Canada': '🇨🇦',
    'China': '🇨🇳',
    'Colombia': '🇨🇴',
    'Egypt': '🇪🇬',
    'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    'France': '🇫🇷',
    'Germany': '🇩🇪',
    'Ghana': '🇬🇭',
    'Greece': '🇬🇷',
    'India': '🇮🇳',
    'Indonesia': '🇮🇩',
    'Italy': '🇮🇹',
    'Japan': '🇯🇵',
    'Kenya': '🇰🇪',
    'Mexico': '🇲🇽',
    'Morocco': '🇲🇦',
    'Netherlands': '🇳🇱',
    'New Zealand': '🇳🇿',
    'Nigeria': '🇳🇬',
    'Norway': '🇳🇴',
    'Peru': '🇵🇪',
    'Poland': '🇵🇱',
    'Portugal': '🇵🇹',
    'Russia': '🇷🇺',
    'Saudi Arabia': '🇸🇦',
    'Singapore': '🇸🇬',
    'South Africa': '🇿🇦',
    'South Korea': '🇰🇷',
    'Spain': '🇪🇸',
    'Sweden': '🇸🇪',
    'Switzerland': '🇨🇭',
    'Thailand': '🇹🇭',
    'Turkey': '🇹🇷',
    'United Arab Emirates': '🇦🇪',
    'United States': '🇺🇸',
    'Vietnam': '🇻🇳'
  }
  
  return flagEmojis[countryName] || ''
}

export default CountrySelection