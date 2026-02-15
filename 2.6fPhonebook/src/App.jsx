import { useState, useEffect } from 'react'
import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'
import Notification from './components/Notifications'


const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [search, setSearch] = useState('')
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
  }, [])

  const personsToShow = persons.filter(person => person.name.toLowerCase().includes(search.toLowerCase()))

  const handleNameChange = (event) => {setNewName(event.target.value)}
  const handleNumberChange = (event) => {setNewNumber(event.target.value)}
  const handleSearch = (event) => {setSearch(event.target.value)}

  const addPerson = (event) => {
    event.preventDefault()

    const exists = persons.find(person => person.name.toLowerCase() === newName.toLowerCase())

    if (exists) {
      const confirmUpdate = window.confirm(`${newName} is already in the Phonebook, replace the old number with the new one?`)
      if (confirmUpdate) {
      personService
        .update(exists.id, { name: newName, number: newNumber })
        .then(returnedPerson => {
          setPersons(persons.map(person => person.id === returnedPerson.id ? returnedPerson : person))
          setNewName('')
          setNewNumber('')
          setNotification({message:`Updated ${newName}`, type: 'success'})
          setTimeout(() => {
            setNotification(null)
          }, 5000)
        })
        .catch(() => {
          setNotification({message: `${newName} was already added to the phonebook`, type: 'error'})
          setTimeout(() => {
            setNotification(null)
          }, 5000)
          })
        }
      return
    }

    const personObject = { name: newName, number: newNumber }

    personService
      .create(personObject)
      .then(returnedPerson => {
        setPersons(persons.concat(returnedPerson))
        setNewName('')
        setNewNumber('')
        
        setNotification({message: `Added ${newName}`, type: 'success'})
        setTimeout(() => {
          setNotification(null)
        }, 5000)
      })
      .catch(error => {
        setNotification({message: `Error! ${error.response.data.error}`, type: 'error'})
        setTimeout(() => {
          setNotification(null)
        }, 5000)
      })
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete ${name}?`)) {
      personService
        .remove(id)
        .then(() => {
          setPersons(persons.filter(person => person.id !== id))
          setNotification({message: `Deleted ${name}`, type: 'success'})
          setTimeout(() => {
            setNotification(null)
          }, 5000)
        })
        .catch(() => {
          setNotification({message: `${name} has already been removed from the server`, type: 'error'})
          setPersons(persons.filter(p => p.id !== id))
          setTimeout(() => {
            setNotification(null)
          }, 5000)
        })
      
    }
  }


  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={notification} />

      <Filter search={search} onSearchChange={handleSearch} />

      <h2>add a new</h2>

      <PersonForm 
        onSubmit={addPerson}
        newName={newName}
        onNameChange={handleNameChange}
        newNumber={newNumber}
        onNumberChange={handleNumberChange}
        />

      <h2>Numbers</h2>

      <Persons persons={personsToShow} onDelete={handleDelete} />
    </div>
  )
}

export default App