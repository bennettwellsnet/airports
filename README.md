# US Airports Map (FAA data)

Interactive map of **United States airports** using free **FAA** data, enriched with **OurAirports** (IATA, scheduled service, Wikipedia, runway lengths).

## Features

- **Major / commercial hubs** filter (scheduled service, high chart + IAP, or long runway)
- **Min runway length** filter (3k–10k ft)
- **Distance from me** — browser geolocation or city search; nearest 10/25/50/100
- **Detail links** — FAA ADIP, AirNav, Wikipedia, SkyVector, Google Maps
- **Compare two airports** — elevation, runway, public/private, IAP, scheduled, hub
- Search by name, local ID, IATA, ICAO, city, state
- CONUS / public / operational filters

## Data

| Field | Source |
|-------|--------|
| Location, type, public/private, status, IAP, chart flags | FAA `US_Airport` FeatureServer |
| IATA, scheduled service, Wikipedia, home link | OurAirports `airports.csv` |
| Longest runway (ft) | OurAirports `runways.csv` |

**US only.** Snapshot: `public/data/us-airports.json`

### Monthly refresh

```bash
npm run refresh:airports
# then rebuild / redeploy dist to the website
npm run build
```

Suggested cadence: **monthly**, or after a major FAA NASR cycle if you need fresher facility status.

## Run

```bash
cd us-airports-map
npm install
npm run dev
```

```bash
npm run build    # → dist/ with base `/airports/`
```

## Stack

React · TypeScript · Vite · Tailwind · Leaflet · react-leaflet · marker clustering  
Geocoding: Nominatim (city search)

**Not for navigation.** Always verify with official FAA charts and NOTAMs.

Not affiliated with the FAA.
