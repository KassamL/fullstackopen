import { useState } from 'react'


const Button = (props) => {
  return <button onClick={props.onClick}>{props.text}</button>
}

const Statistics = (props) => {
  // console.log('Statistics props:', props)
  if (props.all === 0) {
    return <p>JUNGE! Gibt halt noch kein Feedback du Lappen!</p>
  }
  return (
    <div>
      <h1>statistics</h1>
      <table>
          <tbody>
            <StatisticsLine text="good" value={props.good} />
            <StatisticsLine text="neutral" value={props.neutral} />
            <StatisticsLine text="bad" value={props.bad} />
            <StatisticsLine text="all" value={props.all} />
            <StatisticsLine text="average" value={props.average} />
            <StatisticsLine text="positive" value={props.positive} />
          </tbody>
      </table>
    </div>
  )
}

const StatisticsLine = (props) => {
  return (
    <tr>
      <td>{props.text} </td>
      <td>{props.value}</td>
    </tr>
  )
}


const App = () => {
  // save clicks of each button to its own state
  const [good, setGood] = useState(0)
  const [neutral, setNeutral] = useState(0)
  const [bad, setBad] = useState(0)
  const all = good + bad + bad
  const average = (good - bad) / all
  const positive = (good / all) * 100
  
  const anecdotes = [
    'If it hurts, do it more often.',
    'Adding manpower to a late software project makes it later!',
    'The first 90 percent of the code accounts for the first 90 percent of the development time...The remaining 10 percent of the code accounts for the other 90 percent of the development time.',
    'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    'Premature optimization is the root of all evil.',
    'Debugging is twice as hard as writing the code in the first place. Therefore, if you write the code as cleverly as possible, you are, by definition, not smart enough to debug it.',
    'Programming without an extremely heavy use of console.log is same as if a doctor would refuse to use x-rays or blood tests when diagnosing patients.',
    'The only way to go fast, is to go well.'
  ]
  
  const handleVote = () => {
    // console.log('selected before vote:', selected)
    // console.log('votes before:', votes)
    const copy = [...votes]
    copy[selected] += 1
    // console.log('votes after:', copy)
    setVotes(copy)
}

  const [selected, setSelected] = useState(0)
  const [votes, setVotes] = useState(new Array(anecdotes.length).fill(0))
  const mostVotesIndex = votes.indexOf(Math.max(...votes))
  // console.log('mostVotesIndex:', mostVotesIndex)
  // console.log('votes array:', votes)
  

  return (
    <div>
      <h1>give feedback</h1>
      <Button onClick={() => setGood(good+1)} text="good" />
      <Button onClick={() => setNeutral(neutral+1)} text="neutral" />
      <Button onClick={() => setBad(bad+1)} text="bad" />
      <Statistics
        good={good} 
        neutral={neutral} 
        bad={bad} 
        all={all} 
        average={average} 
        positive={positive} />
        <h1>Anecdote of the day</h1>
        <p>{anecdotes[selected]}</p>
        <p>has {votes[selected]} votes</p>
        <button onClick={handleVote}>vote</button>
        <button onClick={() => setSelected(Math.floor(Math.random() * anecdotes.length))}>
  next anecdote</button>
        <h1>Anecote with the most votes</h1>
        <p>{anecdotes[mostVotesIndex]}</p>
        <p>has {votes[mostVotesIndex]} votes</p>
    </div>
  )
}

export default App