import Set from './Set.jsx'

export default function SetList({ domainName, localSettings, persistSettings }) {
  const setKeys = Object.keys(localSettings.domains[domainName].sets).sort()
  return (
    <div className="setList">
      {setKeys.map((setKey) => (
        <Set
          key={setKey}
          setKey={setKey}
          domainName={domainName}
          localSettings={localSettings}
          persistSettings={persistSettings}
        />
      ))}
    </div>
  )
}
