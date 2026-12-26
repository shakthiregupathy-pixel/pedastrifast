export interface CityStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  area: string;
}

export interface CityRoute {
  id: string;
  busNumber: string;
  name: string;
  start: string;
  destination: string;
  stopIds: string[];
  color: string;
  headwayMin: number;
  firstDeparture: string;
  lastDeparture: string;
}

export interface CityArea {
  id: string;
  name: string;
}

export interface CityData {
  id: string;
  name: string;
  center: [number, number];
  areas: CityArea[];
  stops: CityStop[];
  routes: CityRoute[];
}

const ROUTE_COLORS = ['#f97316', '#38bdf8', '#34d399', '#f43f5e', '#a78a4f', '#c084fc'];

function route(
  id: string,
  busNumber: string,
  name: string,
  start: string,
  destination: string,
  stopIds: string[],
  headwayMin: number,
  firstDeparture: string,
  lastDeparture: string,
): CityRoute {
  return {
    id,
    busNumber,
    name,
    start,
    destination,
    stopIds,
    color: ROUTE_COLORS[ROUTE_COLORS.length - 1],
    headwayMin,
    firstDeparture,
    lastDeparture,
  };
}

function assignColors(routes: CityRoute[]): CityRoute[] {
  return routes.map((r, i) => ({ ...r, color: ROUTE_COLORS[i % ROUTE_COLORS.length] }));
}

const puducherryStops: CityStop[] = [
  { id: 'py-wt-1', name: 'White Town (Goubert Ave)', lat: 11.9335, lng: 79.8296, area: 'white-town' },
  { id: 'py-wt-2', name: 'Promenade Beach Stop', lat: 11.9352, lng: 79.8315, area: 'white-town' },
  { id: 'py-wt-3', name: 'Bharathi Park', lat: 11.9365, lng: 79.8285, area: 'white-town' },
  { id: 'py-vd-1', name: 'Villupuram Road Junction', lat: 11.9275, lng: 79.8425, area: 'vilianur' },
  { id: 'py-vd-2', name: 'Villianur Bus Stand', lat: 11.9033, lng: 79.7625, area: 'vilianur' },
  { id: 'py-vd-3', name: 'Villianur Temple North', lat: 11.9061, lng: 79.7572, area: 'vilianur' },
  { id: 'py-md-1', name: 'Muthialpet Terminus', lat: 11.9505, lng: 79.8325, area: 'muthialpet' },
  { id: 'py-md-2', name: 'Lawspet Junction', lat: 11.9595, lng: 79.8197, area: 'muthialpet' },
  { id: 'py-md-3', name: 'Kalapet ECR', lat: 11.9745, lng: 79.8385, area: 'muthialpet' },
  { id: 'py-cu-1', name: 'Cuddalore Road Toll', lat: 11.9065, lng: 79.8155, area: 'cuddalore-rd' },
  { id: 'py-cu-2', name: 'Sedarapet Junction', lat: 11.9465, lng: 79.7635, area: 'cuddalore-rd' },
  { id: 'py-cu-3', name: 'Moolakulam Lake', lat: 11.9205, lng: 79.7985, area: 'cuddalore-rd' },
];

const puducherry = {
  id: 'puducherry',
  name: 'Puducherry',
  center: [11.934, 79.812] as [number, number],
  areas: [
    { id: 'white-town', name: 'White Town' },
    { id: 'vilianur', name: 'Villianur' },
    { id: 'muthialpet', name: 'Muthialpet' },
    { id: 'cuddalore-rd', name: 'Cuddalore Road' },
  ],
  stops: puducherryStops,
  routes: assignColors([
    route('py-r1', '12A', 'White Town – Villianur', 'White Town (Goubert Ave)', 'Villianur Bus Stand', ['py-wt-1', 'py-vd-1', 'py-vd-2'], 12, '06:00', '21:30'),
    route('py-r2', '21B', 'Beach Line Express', 'Promenade Beach Stop', 'Kalapet ECR', ['py-wt-2', 'py-md-1', 'py-md-3'], 18, '05:45', '22:00'),
    route('py-r3', '8C', 'Cuddalore Road Circular', 'Muthialpet Terminus', 'Cuddalore Road Toll', ['py-md-1', 'py-md-2', 'py-cu-1', 'py-cu-2', 'py-cu-3'], 15, '06:15', '21:00'),
    route('py-r4', '5D', 'Heritage Loop', 'Bharathi Park', 'Villianur Temple North', ['py-wt-3', 'py-wt-1', 'py-vd-1', 'py-vd-3'], 25, '07:00', '20:00'),
  ]),
};

const chennaiStops: CityStop[] = [
  { id: 'ch-tn-1', name: 'T. Nagar Bus Terminus', lat: 13.0418, lng: 80.2341, area: 't-nagar' },
  { id: 'ch-tn-2', name: 'Pondy Bazaar', lat: 13.0398, lng: 80.2312, area: 't-nagar' },
  { id: 'ch-tn-3', name: 'Mambalam Station', lat: 13.0394, lng: 80.2296, area: 't-nagar' },
  { id: 'ch-ad-1', name: 'Adyar Signal', lat: 13.0067, lng: 80.257, area: 'adyar' },
  { id: 'ch-ad-2', name: 'Besant Nagar Beach', lat: 13.0002, lng: 80.2668, area: 'adyar' },
  { id: 'ch-ad-3', name: 'Indira Nagar', lat: 13.0122, lng: 80.2478, area: 'adyar' },
  { id: 'ch-eg-1', name: 'Marina Beach Road', lat: 13.0552, lng: 80.2824, area: 'egmore' },
  { id: 'ch-eg-2', name: 'Egmore Station', lat: 13.0732, lng: 80.2609, area: 'egmore' },
  { id: 'ch-eg-3', name: 'Chintadripet', lat: 13.0622, lng: 80.2725, area: 'egmore' },
  { id: 'ch-vd-1', name: 'Vadapalani Junction', lat: 13.0521, lng: 80.2124, area: 'vadapalani' },
  { id: 'ch-vd-2', name: 'Ashok Pillar', lat: 13.0399, lng: 80.2115, area: 'vadapalani' },
  { id: 'ch-vd-3', name: 'Virugambakam', lat: 13.0485, lng: 80.1935, area: 'vadapalani' },
];

const chennai = {
  id: 'chennai',
  name: 'Chennai',
  center: [13.048, 80.242] as [number, number],
  areas: [
    { id: 't-nagar', name: 'T. Nagar' },
    { id: 'adyar', name: 'Adyar' },
    { id: 'egmore', name: 'Egmore' },
    { id: 'vadapalani', name: 'Vadapalani' },
  ],
  stops: chennaiStops,
  routes: assignColors([
    route('ch-r1', 'A1', 'T. Nagar – Marina Express', 'T. Nagar Bus Terminus', 'Marina Beach Road', ['ch-tn-1', 'ch-tn-3', 'ch-eg-1'], 10, '05:30', '22:30'),
    route('ch-r2', 'B7', 'Adyar Coastal Link', 'Egmore Station', 'Besant Nagar Beach', ['ch-eg-2', 'ch-eg-3', 'ch-ad-1', 'ch-ad-2'], 14, '06:00', '22:00'),
    route('ch-r3', '25E', 'Vadapalani – Pondy Bazaar', 'Virugambakam', 'Pondy Bazaar', ['ch-vd-3', 'ch-vd-2', 'ch-vd-1', 'ch-tn-2'], 12, '05:45', '22:15'),
    route('ch-r4', '18M', 'City Center Loop', 'T. Nagar Bus Terminus', 'Egmore Station', ['ch-tn-1', 'ch-tn-2', 'ch-ad-3', 'ch-eg-3', 'ch-eg-2'], 16, '06:30', '21:45'),
  ]),
};

const coimbatoreStops: CityStop[] = [
  { id: 'cb-ga-1', name: 'Gandhipuram Bus Stand', lat: 11.0183, lng: 76.9674, area: 'gandhipuram' },
  { id: 'cb-ga-2', name: '100 Feet Road', lat: 11.0245, lng: 76.9742, area: 'gandhipuram' },
  { id: 'cb-ga-3', name: 'Saravanampatti Signal', lat: 11.0395, lng: 76.9825, area: 'gandhipuram' },
  { id: 'cb-rs-1', name: 'Ukkadam Bypass', lat: 10.9905, lng: 76.9485, area: 'rs-puram' },
  { id: 'cb-rs-2', name: 'RS Puram Market', lat: 11.0055, lng: 76.9552, area: 'rs-puram' },
  { id: 'cb-rs-3', name: 'Birdlund Road', lat: 11.0102, lng: 76.9495, area: 'rs-puram' },
  { id: 'cb-pe-1', name: 'Peelamedu Airport', lat: 11.0295, lng: 77.0405, area: 'peelamedu' },
  { id: 'cb-pe-2', name: 'Avinashi Road Signal', lat: 11.0225, lng: 77.0085, area: 'peelamedu' },
  { id: 'cb-pe-3', name: 'Hope College', lat: 11.0185, lng: 76.9905, area: 'peelamedu' },
  { id: 'cb-tw-1', name: 'Townhall Corner', lat: 10.9975, lng: 76.9625, area: 'townhall' },
  { id: 'cb-tw-2', name: 'Market Road', lat: 10.9935, lng: 76.9585, area: 'townhall' },
  { id: 'cb-tw-3', name: 'Big Tank Street', lat: 11.0015, lng: 76.9605, area: 'townhall' },
];

const coimbatore = {
  id: 'coimbatore',
  name: 'Coimbatore',
  center: [11.012, 76.972] as [number, number],
  areas: [
    { id: 'gandhipuram', name: 'Gandhipuram' },
    { id: 'rs-puram', name: 'RS Puram' },
    { id: 'peelamedu', name: 'Peelamedu' },
    { id: 'townhall', name: 'Townhall' },
  ],
  stops: coimbatoreStops,
  routes: assignColors([
    route('cb-r1', 'S1', 'Gandhipuram – Airport Flyer', 'Gandhipuram Bus Stand', 'Peelamedu Airport', ['cb-ga-1', 'cb-ga-3', 'cb-pe-2', 'cb-pe-1'], 15, '05:00', '22:30'),
    route('cb-r2', 'S7', 'Townhall – 100 Feet Road', 'Townhall Corner', 'Saravanampatti Signal', ['cb-tw-1', 'cb-tw-2', 'cb-ga-2', 'cb-ga-3'], 20, '06:00', '21:30'),
    route('cb-r3', 'M5', 'Ukkadam Circular', 'Ukkadam Bypass', 'Hope College', ['cb-rs-1', 'cb-rs-2', 'cb-tw-3', 'cb-pe-3'], 18, '06:15', '21:45'),
    route('cb-r4', 'A3', 'Market – Birdlund Link', 'Market Road', 'Birdlund Road', ['cb-tw-2', 'cb-rs-2', 'cb-rs-3'], 22, '07:00', '20:30'),
  ]),
};

const maduraiStops: CityStop[] = [
  { id: 'md-me-1', name: 'Mattuthavani Terminus', lat: 9.9395, lng: 78.1215, area: 'mattuthavani' },
  { id: 'md-me-2', name: 'Kalavasal Junction', lat: 9.9245, lng: 78.1055, area: 'mattuthavani' },
  { id: 'md-me-3', name: 'Anna Nagar West', lat: 9.9312, lng: 78.1125, area: 'mattuthavani' },
  { id: 'md-tm-1', name: 'Meenakshi Temple East', lat: 9.9195, lng: 78.1193, area: 'temple-city' },
  { id: 'md-tm-2', name: 'Periyar Bus Stand', lat: 9.9185, lng: 78.1145, area: 'temple-city' },
  { id: 'md-tm-3', name: 'Town Hall Road', lat: 9.9172, lng: 78.1112, area: 'temple-city' },
  { id: 'md-kk-1', name: 'K.K. Nagar Causeway', lat: 9.9495, lng: 78.1285, area: 'kk-nagar' },
  { id: 'md-kk-2', name: 'Goripalayam', lat: 9.9295, lng: 78.1295, area: 'kk-nagar' },
  { id: 'md-kk-3', name: 'Teppakulam East', lat: 9.9365, lng: 78.1365, area: 'kk-nagar' },
  { id: 'md-an-1', name: 'Anaiyur Road', lat: 9.9585, lng: 78.1025, area: 'anaiyur' },
  { id: 'md-an-2', name: 'Anaiyur Market', lat: 9.9625, lng: 78.0985, area: 'anaiyur' },
  { id: 'md-an-3', name: 'Nagamalai Gate', lat: 9.9455, lng: 78.0895, area: 'anaiyur' },
];

const madurai = {
  id: 'madurai',
  name: 'Madurai',
  center: [9.931, 78.114] as [number, number],
  areas: [
    { id: 'mattuthavani', name: 'Mattuthavani' },
    { id: 'temple-city', name: 'Temple City Center' },
    { id: 'kk-nagar', name: 'K.K. Nagar' },
    { id: 'anaiyur', name: 'Anaiyur' },
  ],
  stops: maduraiStops,
  routes: assignColors([
    route('md-r1', '4A', 'Temple – Mattuthavani', 'Periyar Bus Stand', 'Mattuthavani Terminus', ['md-tm-2', 'md-tm-1', 'md-me-3', 'md-me-1'], 11, '05:30', '22:00'),
    route('md-r2', '10B', 'Anaiyur – Town Hall', 'Anaiyur Market', 'Town Hall Road', ['md-an-2', 'md-an-1', 'md-kk-1', 'md-tm-3'], 17, '06:00', '21:30'),
    route('md-r3', '7C', 'Teppakulam – Kalavasal', 'Teppakulam East', 'Kalavasal Junction', ['md-kk-3', 'md-kk-2', 'md-me-2'], 14, '06:15', '21:15'),
    route('md-r4', '2D', 'Goripalayam Circular', 'Goripalayam', 'Nagamalai Gate', ['md-kk-2', 'md-me-1', 'md-an-3'], 20, '06:45', '20:45'),
  ]),
};

const bengaluruStops: CityStop[] = [
  { id: 'bl-mg-1', name: 'Majestic Bus Station', lat: 12.9767, lng: 77.5713, area: 'majestic' },
  { id: 'bl-mg-2', name: 'City Market', lat: 12.9635, lng: 77.5775, area: 'majestic' },
  { id: 'bl-mg-3', name: 'Sheshadri Road', lat: 12.9825, lng: 77.5745, area: 'majestic' },
  { id: 'bl-kk-1', name: 'Koramangala Water Tank', lat: 12.9345, lng: 77.6165, area: 'koramangala' },
  { id: 'bl-kk-2', name: 'Forum Mall Stop', lat: 12.9348, lng: 77.613, area: 'koramangala' },
  { id: 'bl-kk-3', name: 'Sony World Signal', lat: 12.9352, lng: 77.6205, area: 'koramangala' },
  { id: 'bl-wh-1', name: 'Whitefield ITPL', lat: 12.9855, lng: 77.7365, area: 'whitefield' },
  { id: 'bl-wh-2', name: 'Marathahalli Bridge', lat: 12.9565, lng: 77.7015, area: 'whitefield' },
  { id: 'bl-wh-3', name: 'Kundalahalli Gate', lat: 12.9595, lng: 77.7175, area: 'whitefield' },
  { id: 'bl-in-1', name: 'Indiranagar 100ft Rd', lat: 12.9715, lng: 77.6415, area: 'indiranagar' },
  { id: 'bl-in-2', name: 'Domlur Flyover', lat: 12.9685, lng: 77.6305, area: 'indiranagar' },
  { id: 'bl-in-3', name: 'Halasuru Metro', lat: 12.9785, lng: 77.6255, area: 'indiranagar' },
];

const bengaluru = {
  id: 'bengaluru',
  name: 'Bengaluru',
  center: [12.965, 77.63] as [number, number],
  areas: [
    { id: 'majestic', name: 'Majestic' },
    { id: 'koramangala', name: 'Koramangala' },
    { id: 'whitefield', name: 'Whitefield' },
    { id: 'indiranagar', name: 'Indiranagar' },
  ],
  stops: bengaluruStops,
  routes: assignColors([
    route('bl-r1', '500D', 'Majestic – ITPL Tech Line', 'Majestic Bus Station', 'Whitefield ITPL', ['bl-mg-1', 'bl-mg-3', 'bl-in-1', 'bl-wh-1'], 9, '05:00', '23:00'),
    route('bl-r2', 'KBS-2', 'Koramangala Connector', 'Majestic Bus Station', 'Sony World Signal', ['bl-mg-2', 'bl-kk-2', 'bl-kk-3'], 13, '05:45', '22:30'),
    route('bl-r3', '333E', 'Whitefield – Domlur Express', 'Whitefield ITPL', 'Domlur Flyover', ['bl-wh-1', 'bl-wh-3', 'bl-wh-2', 'bl-in-2'], 11, '05:30', '22:45'),
    route('bl-r4', '201R', 'Market – Halasuru Metro', 'City Market', 'Halasuru Metro', ['bl-mg-2', 'bl-mg-1', 'bl-in-3'], 15, '06:00', '21:30'),
  ]),
};

export const CITIES: CityData[] = [puducherry, chennai, coimbatore, madurai, bengaluru];

export function getCity(cityId: string): CityData {
  return CITIES.find((c) => c.id === cityId) ?? CITIES[0];
}

export function getStop(city: CityData, stopId: string): CityStop | undefined {
  return city.stops.find((s) => s.id === stopId);
}

export function routesServingStop(city: CityData, stopId: string): CityRoute[] {
  return city.routes.filter((r) => r.stopIds.includes(stopId));
}

export function stopsForRoute(city: CityData, route: CityRoute): CityStop[] {
  return route.stopIds
    .map((id) => getStop(city, id))
    .filter((s): s is CityStop => Boolean(s));
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
