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
    <div className="space-y-4">
      {[0, 1, 2].map((index) => (
        <div key={index} className="relative">
          <label
            htmlFor={`country-${index}`}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Target Country {index + 1}
          </label>
          <select
            id={`country-${index}`}
            value={selectedCountries[index]}
            onChange={(e) => onCountryChange(index, e.target.value)}
            className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>
      ))}
      <div className="mt-2 text-sm text-gray-500">
        <p>We'll generate localized advertisements for each selected country.</p>
      </div>
    </div>
  )
}

export default CountrySelection