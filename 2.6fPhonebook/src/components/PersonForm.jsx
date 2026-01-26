const PersonForm = ({
  onSubmit,
  newName,
  onNameChange,
  newNumber,
  onNumberChange,
}) => (
  <form onSubmit={onSubmit}>
    <div style={{ display: 'grid', gridTemplateColumns: '80px 260px', gap: '8px', alignItems: 'center' }}>
      <span>name</span>
      <input value={newName} onChange={onNameChange} />

      <span>number</span>
      <input value={newNumber} onChange={onNumberChange} />
    </div>

    <div style={{ marginTop: '8px' }}>
      <button type="submit">add</button>
    </div>
  </form>
)

export default PersonForm