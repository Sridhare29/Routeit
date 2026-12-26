export const SITE = {
  title: 'Routeit: find the smoother route to work in Chennai, by voice',
  description:
    'Routeit compares live traffic, delays and reported potholes on every route, then tells you the best one out loud. Free to use, no account needed.',
}

export const HERO = {
  headline: 'Reach work on the smoother route',
  subheadline:
    'Routeit compares live traffic, delays and reported potholes on every route to the office, then says the best one out loud. Ask by voice instead of looking at a map.',
  cta: 'Open the app and find a route',
  reassurance: 'Free to use. No account. Nothing to install.',
  proof: 'Tested on a daily Kolathur and OMR commute in Chennai',
  imageAlt:
    'The Routeit app comparing three routes from Kolathur to OMR on a map of Chennai. The recommended route is blue with short orange sections for slow traffic and red sections for jams, and a legend shows its duration and traffic delay.',
  caption:
    'A live result from a test run. The recommended route takes 89 minutes, including a 23 minute traffic delay.',
  legend: [
    { tone: 'jam', label: 'Traffic jam' },
    { tone: 'slow', label: 'Slow traffic' },
    { tone: 'normal', label: 'Normal or unavailable' },
  ],
}

export const TAGLINE = 'Know which road is clear, which is slow and which is rough, before you take it.'

export const PROBLEM = {
  heading: 'You cannot read a map while you drive',
  problem: {
    title: 'Without Routeit',
    text: 'Comparing three routes on a phone at a signal is slow and unsafe. So you take the usual road and hope the traffic is kind.',
  },
  solution: {
    title: 'With Routeit',
    text: 'Routeit compares every route before you set off and reads the result aloud: which is quickest, where traffic is slow and where potholes are reported.',
  },
}

export const BENEFITS = {
  heading: 'What you get on every trip',
  intro: 'Four things that help you choose a road in seconds.',
  items: [
    {
      icon: 'clock',
      title: 'Pick the quicker road',
      text: 'See each route’s duration, typical duration and traffic delay side by side, with the fastest, shortest and easiest routes labelled.',
    },
    {
      icon: 'traffic',
      title: 'See where traffic is slow',
      text: 'Orange marks slow traffic and red marks a jam, drawn on the road itself rather than hidden in a single delay number.',
    },
    {
      icon: 'microphone',
      title: 'Ask instead of looking',
      text: 'Say “Hey Root, which route has more traffic?” and hear the answer, with your words shown live on screen. Routeit checks live data again every time you ask.',
    },
    {
      icon: 'warning',
      title: 'Skip the rough roads',
      text: 'Potholes reported by commuters count against a route’s score, so a rough road ranks lower than a smooth one.',
    },
  ],
}

export const STEPS = {
  heading: 'How it works',
  items: [
    {
      title: 'Say or type where you are going',
      text: 'Say “Hey Root, find route from Anna Nagar to OMR”, or type two places if you prefer.',
    },
    {
      title: 'Routeit compares every route',
      text: 'It fetches live traffic and scores each route on minutes, turns, distance and reported potholes.',
    },
    {
      title: 'Listen and decide',
      text: 'Hear the recommended route, then ask follow up questions about traffic, potholes or detours.',
    },
  ],
}

export const PROOF = {
  heading: 'Built on a real commute',
  intro: 'Routeit is tested on the daily drive to the office. Commuter stories will appear here as they come in.',
  items: [
    {
      quote:
        'I could not check a map while driving to work, so I built Routeit to read the options out loud. I test it on my own commute.',
      author: '{{builder name}}, Chennai commuter',
    },
    { quote: '{{testimonial}}', author: '{{commuter name}}' },
    { quote: '{{testimonial}}', author: '{{commuter name}}' },
  ],
}

export const FAQ = {
  heading: 'Questions before you try it',
  items: [
    {
      q: 'Is the traffic data live?',
      a: 'Yes. Every time you search or ask a question, Routeit requests current traffic from the Google Routes API and compares each route’s current duration with its typical duration. Traffic changes quickly, so a result describes the moment you asked, not a forecast.',
    },
    {
      q: 'Does it cover my area?',
      a: 'Routeit is built and tested around Chennai, where the default route runs from Kolathur to OMR. It accepts any address that Google Maps can find in India, but results outside Chennai have not been tested yet.',
    },
    {
      q: 'Does voice work on my phone?',
      a: 'Voice depends on your browser’s speech recognition, which Chrome and Edge provide. Routeit shows a notice when your browser does not support it, and typing still works. Keep the page open with the screen on while Root listens. Phone support varies by device and has not been tested on every model.',
    },
    {
      q: 'Is it free?',
      a: 'Yes. Routeit is free to use. You do not need an account, and there is nothing to install.',
    },
    {
      q: 'How does Routeit choose the recommended route?',
      a: 'It scores each route by its minutes, plus a small penalty for every turn, every kilometre and every reported pothole. The lowest score is recommended, and the fastest, shortest and easiest routes are labelled.',
    },
    {
      q: 'Where do pothole reports come from?',
      a: 'From Routeit users. You can report a pothole at your location or pick a spot on the map. Reports within about 15 metres are merged, and a route counts reported potholes within 25 metres of its path. Counts start low and grow as more people report.',
    },
    {
      q: 'What happens to my location and voice?',
      a: 'Your location is used only when you choose to report a pothole at your location. Voice is handled by your browser’s speech recognition service, and Routeit does not store recordings. The privacy page explains the details.',
    },
    {
      q: 'Can I use it while driving?',
      a: 'Set up your route before you leave and use voice for follow up questions. Do not type or tap while driving, and follow local traffic laws.',
    },
  ],
}

export const FINAL_CTA = {
  heading: 'Check your route before the traffic does',
  text: 'Compare every route to work in one place and hear which one to take.',
}

export const LEGAL = {
  privacy: {
    title: 'Privacy policy',
    description: 'What Routeit collects, what it sends to other services and what it stores.',
    updated: '{{last updated date}}',
    sections: [
      {
        heading: 'What Routeit collects',
        text: 'Routeit has no accounts and does not use analytics or advertising cookies. The places you enter are sent to the Routeit server so it can request routes. Pothole reports are stored as a latitude, a longitude and a timestamp, with nothing that identifies you.',
      },
      {
        heading: 'Services that receive your data',
        text: 'The places you enter are sent to the Google Routes API to calculate routes. The map is loaded from Google Maps. Your browser’s speech recognition service, which Chrome and Edge run on their own servers, processes your voice. Routeit does not receive or store audio.',
      },
      {
        heading: 'Location',
        text: 'Routeit reads your device location only when you choose to report a pothole at your location. The coordinates are saved with the report.',
      },
      {
        heading: 'Your choices',
        text: 'Routeit saves one setting in your browser, the light or dark theme. Clear your site data to remove it. To ask about a pothole report, contact {{contact email}}.',
      },
    ],
  },
  terms: {
    title: 'Terms of use',
    description: 'The terms for using Routeit.',
    updated: '{{last updated date}}',
    sections: [
      {
        heading: 'Using Routeit',
        text: 'Routeit is free to use. It gives route and traffic information to help you plan a trip. It is not a replacement for your own judgement or for road signs.',
      },
      {
        heading: 'Drive safely',
        text: 'Set up your route before you leave. Do not type or tap while driving, and follow local traffic laws.',
      },
      {
        heading: 'Accuracy',
        text: 'Traffic and route data come from Google and change quickly. Pothole counts come from user reports and may be incomplete. Routeit provides the service as it is, without a guarantee that any route is clear or safe.',
      },
      {
        heading: 'Reports you submit',
        text: 'Do not submit false pothole reports. Routeit may remove reports that look wrong.',
      },
      {
        heading: 'Questions',
        text: 'To contact the team, write to {{contact email}}.',
      },
    ],
  },
}

export const NOT_FOUND = {
  title: 'Page not found',
  text: 'The page you opened does not exist. It may have moved, or the link may be mistyped.',
}
