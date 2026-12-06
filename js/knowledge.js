/* =========================================================
   Sentinel Canada — KNOWLEDGE BASE for the chat assistant
   Each entry is one passage the assistant can retrieve.
   Add or edit passages here; the same text can be loaded
   into the backend's vector store later.
   ========================================================= */

const KNOWLEDGE = [
  { title: 'What Sentinel Canada is', tags: 'about sentinel project what is purpose',
    text: 'Sentinel Canada is an AI early-warning system for climate disasters. It combines satellite, weather and river data with machine-learning forecasts to warn communities about wildfires, floods, severe storms and extreme heat hours to days before they hit.' },

  { title: 'Alert levels', tags: 'level levels advisory watch warning emergency severity meaning',
    text: 'Alerts have four levels. Advisory (1): conditions are worth watching. Watch (2): the hazard is possible, so get ready. Warning (3): the hazard is likely or already happening, so act now. Emergency (4): immediate danger, so follow official evacuation orders right away.' },

  { title: 'AI risk score', tags: 'risk score number 100 meaning ai model',
    text: 'The AI risk score runs from 0 to 100 and estimates how likely and how severe the hazard is for a community. Scores of 70 or more cross the warning threshold, shown as the dashed line on the forecast chart.' },

  { title: 'Lead time', tags: 'lead time impact hours when how soon warning time',
    text: 'Lead time, shown as "Impact in", is the number of hours until the hazard is expected to reach the community. More lead time means more time to prepare, which is the main goal of early warning.' },

  { title: 'How the AI forecast works', tags: 'forecast predict prediction 7 day model machine learning band uncertainty',
    text: 'The forecast tab shows the predicted risk for the next 7 days. The shaded band is the model uncertainty: it gets wider further into the future because predictions become less certain. The factor bars explain which conditions push the risk up (red) or down (blue).' },

  { title: 'Why the AI flagged an alert', tags: 'why flagged drivers factors explain explainable contribution shap',
    text: 'Each alert lists the factors behind the prediction, such as temperature, humidity, wind, dry fuel, river level or snowmelt. These are model feature contributions, so residents and responders can see why the AI raised the risk instead of trusting a black box.' },

  { title: 'Data sources', tags: 'data source sources satellite nasa firms cwfis eccc water survey where from',
    text: 'Sentinel is planned to use NASA FIRMS satellite fire hot spots, the Canadian Wildland Fire Information System, Environment and Climate Change Canada weather data and Water Survey of Canada river levels. The current prototype uses sample data.' },

  { title: 'How the system works', tags: 'how works pipeline detect predict warn act agent langgraph claude architecture',
    text: 'Sentinel works in four stages. Detect: data is collected every few minutes. Predict: models score each community\'s risk up to 7 days ahead. Warn: a LangGraph agent powered by Claude writes plain-language alerts. Act: residents get checklists and directions, and responders see where to send help first.' },

  { title: 'Wildfire safety', tags: 'wildfire fire forest smoke evacuate safety tips what to do',
    text: 'During a wildfire alert: keep a go-bag ready and your vehicle fuelled, clear dry leaves and debris around your home, close windows and doors if smoke arrives, and follow evacuation orders immediately. Do not wait to see flames before leaving.' },

  { title: 'Wildfire smoke', tags: 'smoke air quality mask breathing health indoors',
    text: 'If wildfire smoke reaches your area, stay indoors with windows closed, use a portable air cleaner if you have one, and limit outdoor activity. People with heart or lung conditions, older adults, children and pregnant people should take extra care. Seek medical help for trouble breathing.' },

  { title: 'Flood safety', tags: 'flood flooding river water rising basement safety tips what to do',
    text: 'During a flood alert: move valuables and important documents off basement floors, check your sump pump, clear drains, and avoid riverside roads. Never walk or drive through flood water: 15 cm of moving water can knock a person down and 60 cm can float a car.' },

  { title: 'Severe storm and tornado safety', tags: 'storm thunderstorm tornado hail wind lightning shelter safety',
    text: 'During a severe storm alert: secure outdoor items, charge your devices and stay away from windows. If a tornado warning is issued, go to a basement or a small interior room on the lowest floor. Stay indoors until 30 minutes after the last thunder.' },

  { title: 'Extreme heat safety', tags: 'heat hot temperature heatwave cooling dehydration safety',
    text: 'During extreme heat: drink water often even if you are not thirsty, avoid outdoor work at midday, spend time in cool places such as cooling centres or libraries, and check on older neighbours and people who live alone. Never leave children or pets in a parked car.' },

  { title: '72-hour emergency kit', tags: 'kit emergency 72 hour supplies prepare go bag water food',
    text: 'Be ready to manage on your own for at least 72 hours. A basic kit includes water (about 4 litres per person per day, including cooking and washing), non-perishable food, a flashlight, a radio, spare batteries, a phone power bank, a first-aid kit, medications, copies of ID and insurance, and cash.' },

  { title: 'Evacuation plan', tags: 'evacuate evacuation plan route meeting place leave home',
    text: 'Plan two ways out of your neighbourhood and a meeting place outside the risk zone. Keep a go-bag by the door, know where you will stay, and follow routes given by local officials. Use the Directions button on an alert to open the location in Google Maps.' },

  { title: 'Pets in emergencies', tags: 'pet pets dog cat animal carrier',
    text: 'Include your pets in your plan: pack food, water, medication, a carrier or leash and their records. Not all shelters accept animals, so identify pet-friendly places to stay in advance.' },

  { title: 'Emergencies and 911', tags: '911 emergency danger help call police fire ambulance',
    text: 'If you are in immediate danger, call 911. Sentinel is an early-warning tool and does not replace emergency services or official orders from local authorities.' },

  { title: 'Official alerts', tags: 'official alert ready government authority trust',
    text: 'For official public alerts in Canada, follow Alert Ready and your provincial and local authorities. Sentinel is a student prototype, and the alerts shown on this site are sample data, not real warnings.' },

  { title: 'Getting alerts', tags: 'subscribe sign up signup notifications text email sms postal code',
    text: 'Use the sign-up form at the bottom of the page: enter your postal code, choose the hazards you care about and how you want to be reached (text message, email or app notification). In this prototype the form is a demo and does not send messages yet.' },

  { title: 'Using the map', tags: 'map region regions tour previous next filter how use site navigate',
    text: 'Choose a region from the top bar to focus the map. The panel tours alerts from highest to lowest risk: use the arrow buttons or your keyboard arrow keys. Hazard buttons in the top bar turn wildfire, flood, storm and heat alerts on or off.' }
];
