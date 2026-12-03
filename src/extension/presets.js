const defaultGeneral = {
  active: true,
  activeTimeCheck: false,
  activeTimeFrom: '08:00',
  activeTimeTo: '17:30',
  weekdays: {
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: false,
    7: false,
  },
  showReminderBar: true,
}

const presets = {
  'facebook.com': {
    presetId: 'facebook',
    urls: ['facebook.com'],
    active: true,
    blocked: false,
    sets: {
      feed: {
        title: 'Feed & Stories',
        active: true,
        selectors: [
          '[data-eclipser-facebook-home-main]',
          '[role="main"] [role="feed"]',
          '[data-pagelet="Stories"]',
          '[aria-label="Stories"]',
        ],
      },
      post: {
        title: 'New Post',
        active: true,
        selectors: [
          '[aria-label="Create a post"]',
          '[data-pagelet="FeedComposer"]',
          '[data-pagelet="VideoChatHomeUnit"]',
        ],
      },
      navigation: {
        title: 'Left Menu',
        active: true,
        selectors: [
          '[data-pagelet="LeftRail"]',
          '[role="navigation"][aria-label="Shortcuts"]',
        ],
      },
      chat: {
        title: 'Chat',
        active: true,
        selectors: [
          '[data-eclipser-facebook-chat-button]',
          '[data-pagelet="ChatTab"]',
          '[aria-label="Chats"]',
          '[aria-label="New message"]',
          '[data-testid="mwchat-tab"]',
        ],
      },
      right: {
        title: 'Right Side Panel',
        active: true,
        selectors: [
          '[data-pagelet="RightRail"]',
          '[role="complementary"]',
        ],
      },
    },
  },
  'linkedin.com': {
    presetId: 'linkedin',
    urls: ['linkedin.com'],
    active: true,
    blocked: false,
    sets: {
      feed: {
        title: 'Feed',
        active: true,
        selectors: [
          '[data-testid="mainFeed"]',
          'main .scaffold-finite-scroll__content',
          'main .feed-container-theme',
          'main [data-finite-scroll-hotkey-context="FEED"]',
        ],
      },
      social: {
        title: 'Likes & Comments',
        active: true,
        selectors: [
          '[data-testid="mainFeed"] button[aria-label^="Reaction button state:" i]',
          '[data-testid="mainFeed"] button[aria-label*="reactions menu" i]',
          '[data-testid="mainFeed"] button[aria-label*="comment" i]',
          '[data-testid="mainFeed"] button[aria-label*="repost" i]',
          '[data-testid="mainFeed"] button[aria-label*="send" i]',
          '.social-details-social-activity',
          '.social-actions-button',
          '.feed-shared-social-action-bar',
        ],
      },
      messaging: {
        title: 'Messaging',
        active: true,
        selectors: ['#interop-outlet', '.msg-overlay-container', '.msg-overlay-list-bubble'],
      },
      left: {
        title: 'Left Side Column',
        active: true,
        selectors: [
          'aside[aria-label="Sidebar"]',
          '.scaffold-layout__sidebar',
          '.feed-identity-module',
        ],
      },
      right: {
        title: 'Right Side Column',
        active: true,
        selectors: ['aside[aria-label="Aside"]', '.scaffold-layout__aside'],
      },
    },
  },
  'youtube.com': {
    presetId: 'youtube',
    urls: ['youtube.com'],
    active: true,
    blocked: false,
    sets: {
      recommended: {
        title: 'Home Recommendations',
        active: true,
        selectors: [
          'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer',
          'ytd-browse[page-subtype="home"] #primary',
          '#masthead-ad',
        ],
      },
      navigation: {
        title: 'Side Menu',
        active: true,
        selectors: ['ytd-guide-renderer', '#guide', 'ytd-mini-guide-renderer', '#mini-guide'],
      },
      thumbnails: {
        title: 'Thumbnails',
        active: false,
        selectors: ['ytd-thumbnail img', 'yt-thumbnail-view-model img'],
      },
      info: {
        title: 'Video Info',
        active: false,
        selectors: ['ytd-watch-metadata', '#above-the-fold #meta'],
      },
      comments: {
        title: 'Comments',
        active: true,
        selectors: ['ytd-comments#comments', 'ytm-comment-section-renderer'],
      },
      related: {
        title: 'Related Videos',
        active: true,
        selectors: [
          '#secondary',
          'ytd-watch-next-secondary-results-renderer',
          '.ytp-endscreen-content',
          '.ytp-ce-element',
        ],
      },
    },
  },
  'amazon.co.uk': {
    presetId: 'amazon',
    urls: [
      'amazon.ae', 'amazon.ca', 'amazon.cn', 'amazon.co.jp', 'amazon.co.uk',
      'amazon.com', 'amazon.com.au', 'amazon.com.br', 'amazon.com.mx',
      'amazon.de', 'amazon.es', 'amazon.fr', 'amazon.in', 'amazon.it',
      'amazon.nl', 'amazon.pl', 'amazon.sa', 'amazon.se', 'amazon.sg',
      'amazon.com.tr',
    ],
    active: true,
    blocked: false,
    sets: {
      recommendations: {
        title: 'Recommendations',
        active: true,
        selectors: [
          '#gwm-Deck',
          '[id^="md-grid-"]',
          '#gw-layout',
          '#rhf',
          '[data-csa-c-content-id*="recommend"]',
          '[data-a-carousel-options*="recommend"]',
        ],
      },
      banners: {
        title: 'Banners',
        active: true,
        selectors: [
          '.dcl-html-carousel',
          '#desktop-banner',
          '#desktop-grid-1',
          '[data-csa-c-content-id*="hero"]',
          '[class*="billboard"]',
        ],
      },
      footer: {
        title: 'Footer',
        active: true,
        selectors: ['#navFooter'],
      },
    },
  },
  'x.com': {
    presetId: 'x',
    urls: ['x.com', 'twitter.com'],
    active: true,
    blocked: false,
    sets: {
      feed: {
        title: 'Home Timeline',
        active: true,
        selectors: [
          '[data-eclipser-x-composer]',
          '[aria-label="Timeline: Your Home Timeline"]',
          '[data-testid="primaryColumn"] section[role="region"]',
        ],
      },
      navigation: {
        title: 'Left Menu',
        active: true,
        selectors: ['header[role="banner"]'],
      },
      right: {
        title: 'Right Column',
        active: true,
        selectors: [
          '[data-testid="GrokDrawer"]',
          '[data-testid="chat-drawer-root"]',
          '[data-testid="sidebarColumn"]',
          '[aria-label="Timeline: Trending now"]',
          '[aria-label="Who to follow"]',
        ],
      },
    },
  },
  'netflix.com': {
    presetId: 'netflix',
    urls: ['netflix.com'],
    active: true,
    blocked: false,
    sets: {
      featured: {
        title: 'Featured Trailer',
        active: true,
        selectors: [
          '.billboard-row',
          '[data-uia="billboard"]',
          '[data-uia="entry-point-background"]',
          '[data-uia="entry-point-carousel"]',
        ],
      },
      continueWatching: {
        title: 'Continue Watching',
        active: true,
        selectors: [
          '[data-eclipser-netflix-row="continueWatching"]',
          '[data-list-context="continueWatching"]',
        ],
      },
      myList: {
        title: 'My List',
        active: true,
        selectors: [
          '[data-eclipser-netflix-row="myList"]',
          '[data-list-context="queue"]',
        ],
      },
      recentlyAdded: {
        title: 'Recently Added',
        active: true,
        selectors: [
          '[data-eclipser-netflix-row="recentlyAdded"]',
          '[data-list-context="recentlyAdded"]',
        ],
      },
      recommendations: {
        title: 'Recommendations',
        active: true,
        selectors: [
          '[data-eclipser-netflix-row="recommendations"]',
          '#member-footer',
          '[data-list-context="genre"]',
          '.lolomoRow:not([data-list-context="recentlyAdded"]):not([data-list-context="queue"]):not([data-list-context="continueWatching"])',
        ],
      },
    },
  },
}

export function cloneSettings(settings) {
  if (typeof structuredClone === 'function') return structuredClone(settings)
  return JSON.parse(JSON.stringify(settings))
}

export function createDefaultSettings() {
  return cloneSettings({ general: defaultGeneral, domains: presets })
}

export function findPresetForDomain(domainName) {
  return Object.entries(presets).find(([key, preset]) =>
    key === domainName || preset.urls?.includes(domainName),
  )
}
