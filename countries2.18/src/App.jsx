import axios from 'axios';
import { useState } from 'react'
import { useEffect } from 'react'


function App() {

  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(null);

  useEffect(() => {
    axios.get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        console.log('countries fetched', response.data);
        setCountries(response.data)
      })
      .catch(error => console.error('Error fetching countries:', error));
  }, []);


 
  const filteredCountries = countries.filter(country => country.name.common.toLowerCase().includes(search.toLowerCase()));



  return (
    <div>
      <h1>Countries</h1>
      find countries <input type="text" value={search} onChange={e => setSearch(e.target.value)} />
      {filteredCountries.length > 10 ? (
        <p>Too many matches, specify another filter</p>
      ) : filteredCountries.length === 1 ? (
        <div>
          <h1>{filteredCountries[0].name.common}</h1>
          <p>Capital: {filteredCountries[0].capital}</p>
          <p>Population: {filteredCountries[0].population}</p>
          <img src={filteredCountries[0].flags.png} alt={filteredCountries[0].name.common} />
          <h2>Languages</h2>
          <ul>
            {Object.values(filteredCountries[0].languages).map(language => (
              <li key={language}>{language}</li>
            ))}
          </ul>
        </div>
      ) : (
        filteredCountries.map(country => (
          <p key={country.cca2}>{country.name.common} <button onClick={() => setSelectedCountry(country)}>show</button></p>))
      )}
      {selectedCountry && (
        <div>
          <h1>{selectedCountry.name.common}</h1>
          <p>Capital: {selectedCountry.capital}</p>
          <p>Population: {selectedCountry.population}</p>
          <img src={selectedCountry.flags.png} alt={selectedCountry.name.common} />
        </div>
      )}
      <p>Matches: {filteredCountries.length}</p>
    </div>
  )
}

export default App







