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
          <div key={index} className="relative group">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor={`country-${index}`}
                className="block text-sm font-medium text-slate-700"
              >
                Target Country {index + 1}
              </label>
              <div className="text-xs text-teal-600 font-medium flex items-center">
                {getCountryFlag(selectedCountries[index])}
              </div>
            </div>
            <div className="relative transition-all rounded-lg group-hover:ring-1 group-hover:ring-teal-300">
              <select
                id={`country-${index}`}
                value={selectedCountries[index]}
                onChange={(e) => onCountryChange(index, e.target.value)}
                className="block w-full py-2.5 pl-3 pr-10 text-base border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm rounded-lg shadow-sm"
              >
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {getCountryFlag(country)} {country}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div className="mt-1.5">
              <p className="text-xs text-slate-500">
                {getLocalizedMessage(selectedCountries[index])}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-teal-50 rounded-lg p-4 border border-teal-100">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-teal-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-teal-700">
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

// Helper function for localized messages
function getLocalizedMessage(countryName: string): string {
  const messages: Record<string, string> = {
    'Argentina': 'Adaptará el estilo y lenguaje para Argentina',
    'Australia': 'Tailored for Australian audience and culture',
    'Brazil': 'Adaptado para o público brasileiro',
    'Canada': 'Optimized for Canadian cultural preferences',
    'China': '针对中国市场和文化优化',
    'Colombia': 'Adaptado al español colombiano y cultura local',
    'Egypt': 'مُحسّن للجمهور والثقافة المصرية',
    'England': 'Tailored for English audience and local culture',
    'France': 'Adapté à la culture et au public français',
    'Germany': 'Angepasst an deutsche Kultur und Sprache',
    'Ghana': 'Tailored for Ghanaian audiences and preferences',
    'Greece': 'Προσαρμοσμένο για το ελληνικό κοινό',
    'India': 'Adapted for Indian cultural context and languages',
    'Indonesia': 'Disesuaikan untuk audiens Indonesia',
    'Italy': 'Adattato alla cultura e al pubblico italiano',
    'Japan': '日本の文化や言語に最適化',
    'Kenya': 'Optimized for Kenyan audience and preferences',
    'Mexico': 'Adaptado al público y cultura mexicana',
    'Morocco': 'محسّن للجمهور والثقافة المغربية',
    'Netherlands': 'Aangepast voor Nederlandse publiek en cultuur',
    'New Zealand': 'Tailored for Kiwi audiences and local culture',
    'Nigeria': 'Optimized for Nigerian audience and culture',
    'Norway': 'Tilpasset for norsk publikum og kultur',
    'Peru': 'Adaptado al público y cultura peruana',
    'Poland': 'Dostosowane do polskiej kultury i języka',
    'Portugal': 'Adaptado para o público e cultura portuguesa',
    'Russia': 'Адаптировано для российской аудитории',
    'Saudi Arabia': 'محسّن للجمهور والثقافة السعودية',
    'Singapore': 'Adapted for Singaporean multicultural context',
    'South Africa': 'Optimized for South African audiences',
    'South Korea': '한국 문화와 언어에 최적화',
    'Spain': 'Adaptado al público y cultura española',
    'Sweden': 'Anpassad för svensk publik och kultur',
    'Switzerland': 'Adapted for Swiss multilingual audience',
    'Thailand': 'ปรับให้เหมาะกับวัฒนธรรมไทย',
    'Turkey': 'Türk kültürüne ve diline uyarlanmış',
    'United Arab Emirates': 'محسّن للجمهور والثقافة الإماراتية',
    'United States': 'Optimized for US market and cultural context',
    'Vietnam': 'Tối ưu hóa cho văn hóa và ngôn ngữ Việt Nam'
  }
  
  return messages[countryName] || `Optimized for ${countryName}'s audience`
}

export default CountrySelection