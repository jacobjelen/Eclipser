import Domain from './Domain.jsx'

export default function DomainList({ currentDomain, localSettings, persistSettings }) {
  const domainNames = Object.keys(localSettings.domains)
  const orderedDomains = [
    ...(currentDomain && domainNames.includes(currentDomain) ? [currentDomain] : []),
    ...domainNames.filter((domain) => domain !== currentDomain).sort(),
  ]

  if (orderedDomains.length === 0) return <div className="notice">No domains saved.</div>

  return (
    <div className="domainList">
      {orderedDomains.map((domainName) => (
        <Domain
          key={domainName}
          domainName={domainName}
          expand={domainName === currentDomain}
          localSettings={localSettings}
          persistSettings={persistSettings}
        />
      ))}
    </div>
  )
}
