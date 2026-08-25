import { cloneSettings } from '../extension/presets.js'

export default function UrlList({ domainName, localSettings, persistSettings, setUrlsVisible }) {
  const urls = [...(localSettings.domains[domainName].urls ?? [])].sort()

  return (
    <div
      className="urlList"
      id={`${domainName.slice(0, domainName.indexOf('.'))}URLS`}
      onMouseLeave={() => setUrlsVisible(false)}
    >
      {urls.map((url) => (
        <button
          key={url}
          type="button"
          onClick={() => {
            if (url === domainName) return setUrlsVisible(false)
            const next = cloneSettings(localSettings)
            next.domains[url] = next.domains[domainName]
            delete next.domains[domainName]
            setUrlsVisible(false)
            void persistSettings(next)
          }}
        >
          {url}
        </button>
      ))}
    </div>
  )
}
