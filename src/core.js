// ---- Airline Tycoon core: data, economy, simulation (no DOM) ----
const MODELS = [
  { id: 'atr72', name: 'ATR 72-600', seats: 70, range: 1500, speed: 510, price: 26e6 },
  { id: 'e190', name: 'Embraer E190-E2', seats: 100, range: 5300, speed: 830, price: 58e6 },
  { id: 'a220', name: 'Airbus A220-300', seats: 140, range: 6300, speed: 830, price: 85e6 },
  { id: 'b738', name: 'Boeing 737-800', seats: 175, range: 5400, speed: 840, price: 95e6 },
  { id: 'a321', name: 'Airbus A321neo', seats: 220, range: 7400, speed: 840, price: 130e6 },
  { id: 'b789', name: 'Boeing 787-9', seats: 290, range: 14000, speed: 900, price: 260e6 },
  { id: 'a359', name: 'Airbus A350-900', seats: 325, range: 15000, speed: 910, price: 300e6 },
  { id: 'b77w', name: 'Boeing 777-300ER', seats: 400, range: 13500, speed: 905, price: 340e6 },
  { id: 'a388', name: 'Airbus A380-800', seats: 520, range: 14800, speed: 900, price: 450e6 },
];
const MODEL = Object.fromEntries(MODELS.map(m => [m.id, m]));

// name, iata, lat, lon, metro pop (M), tourism multiplier
const CITIES = [
  ['New York', 'JFK', 40.64, -73.78, 20], ['Los Angeles', 'LAX', 33.94, -118.41, 13], ['Chicago', 'ORD', 41.98, -87.9, 9],
  ['Atlanta', 'ATL', 33.64, -84.43, 6.5], ['Dallas', 'DFW', 32.9, -97.04, 8], ['Denver', 'DEN', 39.86, -104.67, 3.2],
  ['San Francisco', 'SFO', 37.62, -122.38, 7], ['Seattle', 'SEA', 47.45, -122.31, 4], ['Miami', 'MIA', 25.79, -80.29, 6.2, 1.3],
  ['Houston', 'IAH', 29.98, -95.34, 7], ['Boston', 'BOS', 42.36, -71.01, 4.9], ['Washington', 'IAD', 38.95, -77.46, 6.3],
  ['Las Vegas', 'LAS', 36.08, -115.15, 2.3, 1.4], ['Honolulu', 'HNL', 21.32, -157.92, 1, 2], ['Anchorage', 'ANC', 61.17, -150.0, 0.4],
  ['Toronto', 'YYZ', 43.68, -79.63, 6.4], ['Vancouver', 'YVR', 49.19, -123.18, 2.6], ['Montreal', 'YUL', 45.47, -73.74, 4.3],
  ['Mexico City', 'MEX', 19.44, -99.07, 21], ['Cancun', 'CUN', 21.04, -86.87, 1, 2], ['Panama City', 'PTY', 9.07, -79.38, 2],
  ['Bogota', 'BOG', 4.7, -74.15, 11], ['Lima', 'LIM', -12.02, -77.11, 11], ['Sao Paulo', 'GRU', -23.43, -46.47, 22],
  ['Rio de Janeiro', 'GIG', -22.81, -43.25, 13, 1.3], ['Buenos Aires', 'EZE', -34.82, -58.54, 15], ['Santiago', 'SCL', -33.39, -70.79, 7],
  ['London', 'LHR', 51.47, -0.45, 14], ['Paris', 'CDG', 49.01, 2.55, 11], ['Amsterdam', 'AMS', 52.31, 4.76, 3],
  ['Frankfurt', 'FRA', 50.03, 8.57, 5.6], ['Madrid', 'MAD', 40.47, -3.56, 6.7], ['Barcelona', 'BCN', 41.3, 2.08, 5.6, 1.3],
  ['Rome', 'FCO', 41.8, 12.25, 4.3, 1.3], ['Milan', 'MXP', 45.63, 8.72, 5], ['Zurich', 'ZRH', 47.46, 8.55, 1.5],
  ['Munich', 'MUC', 48.35, 11.79, 3], ['Vienna', 'VIE', 48.11, 16.57, 2.9], ['Istanbul', 'IST', 41.28, 28.75, 15.5],
  ['Moscow', 'SVO', 55.97, 37.41, 12.5], ['Stockholm', 'ARN', 59.65, 17.92, 2.4], ['Copenhagen', 'CPH', 55.62, 12.65, 2],
  ['Dublin', 'DUB', 53.43, -6.27, 2], ['Lisbon', 'LIS', 38.77, -9.13, 3], ['Athens', 'ATH', 37.94, 23.94, 3.5, 1.3],
  ['Reykjavik', 'KEF', 63.99, -22.6, 0.25, 1.5], ['Cairo', 'CAI', 30.12, 31.4, 21], ['Lagos', 'LOS', 6.58, 3.32, 15],
  ['Johannesburg', 'JNB', -26.14, 28.24, 10], ['Cape Town', 'CPT', -33.97, 18.6, 4.8, 1.3], ['Nairobi', 'NBO', -1.32, 36.93, 5],
  ['Addis Ababa', 'ADD', 8.98, 38.8, 5], ['Casablanca', 'CMN', 33.37, -7.59, 4], ['Dakar', 'DSS', 14.67, -17.07, 3.5],
  ['Dubai', 'DXB', 25.25, 55.36, 4, 1.5], ['Doha', 'DOH', 25.27, 51.61, 2.5], ['Riyadh', 'RUH', 24.96, 46.7, 7.5],
  ['Tel Aviv', 'TLV', 32.01, 34.89, 4], ['Delhi', 'DEL', 28.56, 77.1, 32], ['Mumbai', 'BOM', 19.09, 72.87, 21],
  ['Bangalore', 'BLR', 13.2, 77.71, 13], ['Karachi', 'KHI', 24.9, 67.16, 16], ['Dhaka', 'DAC', 23.84, 90.4, 22],
  ['Bangkok', 'BKK', 13.69, 100.75, 11, 1.4], ['Singapore', 'SIN', 1.36, 103.99, 6, 1.2], ['Kuala Lumpur', 'KUL', 2.75, 101.71, 8],
  ['Jakarta', 'CGK', -6.13, 106.66, 11], ['Bali', 'DPS', -8.75, 115.17, 0.8, 2], ['Manila', 'MNL', 14.51, 121.02, 14],
  ['Hong Kong', 'HKG', 22.31, 113.91, 7.5], ['Shanghai', 'PVG', 31.14, 121.8, 27], ['Beijing', 'PEK', 40.08, 116.58, 21],
  ['Guangzhou', 'CAN', 23.39, 113.3, 14], ['Seoul', 'ICN', 37.46, 126.44, 18], ['Tokyo', 'HND', 35.55, 139.78, 37],
  ['Osaka', 'KIX', 34.43, 135.23, 19], ['Taipei', 'TPE', 25.08, 121.23, 7], ['Ho Chi Minh City', 'SGN', 10.82, 106.65, 9],
  ['Sydney', 'SYD', -33.94, 151.18, 5.3, 1.2], ['Melbourne', 'MEL', -37.67, 144.84, 5.1], ['Perth', 'PER', -31.94, 115.97, 2.1],
  ['Brisbane', 'BNE', -27.38, 153.12, 2.5], ['Auckland', 'AKL', -37.01, 174.79, 1.7, 1.2], ['Nadi', 'NAN', -17.76, 177.44, 0.2, 2],
  ['Almaty', 'ALA', 43.35, 77.04, 2],

  ['Phoenix','PHX',33.43,-112.01,5],['Minneapolis','MSP',44.88,-93.22,3.7],['Detroit','DTW',42.21,-83.35,4.3],['Philadelphia','PHL',39.87,-75.24,6.1],
  ['Orlando','MCO',28.43,-81.31,2.7,1.6],['San Diego','SAN',32.73,-117.19,3.3],['Salt Lake City','SLC',40.79,-111.98,1.3],['New Orleans','MSY',29.99,-90.26,1.3,1.3],
  ['Nashville','BNA',36.12,-86.68,2],['Portland','PDX',45.59,-122.6,2.5],['Calgary','YYC',51.11,-114.02,1.6],['Halifax','YHZ',44.88,-63.51,0.5],
  ['Maui','OGG',20.9,-156.43,0.17,2],['Nuuk','GOH',64.19,-51.68,0.05,1.5],['San Juan','SJU',18.44,-66.0,2,1.5],['Havana','HAV',22.99,-82.41,2.1,1.2],
  ['Kingston','KIN',17.94,-76.79,1.2,1.5],['Nassau','NAS',25.04,-77.47,0.4,2],['Punta Cana','PUJ',18.57,-68.36,0.2,2],['Bermuda','BDA',32.36,-64.68,0.06,2],
  ['Barbados','BGI',13.07,-59.49,0.28,2],['Cayman Islands','GCM',19.29,-81.36,0.06,2],['Aruba','AUA',12.5,-70.0,0.1,2],['Guatemala City','GUA',14.58,-90.53,3],
  ['San Jose','SJO',9.99,-84.21,1.4,1.4],['Monterrey','MTY',25.78,-100.11,5],['Guadalajara','GDL',20.52,-103.31,5.3],['Los Cabos','SJD',23.15,-109.72,0.3,2],
  ['Quito','UIO',-0.14,-78.49,2.8],['Medellin','MDE',6.17,-75.43,4],['Montevideo','MVD',-34.84,-56.03,1.9],['Asuncion','ASU',-25.24,-57.52,3],
  ['La Paz','LPB',-16.51,-68.19,2],['Caracas','CCS',10.6,-66.99,3],['Cusco','CUZ',-13.54,-71.94,0.5,2],['Brasilia','BSB',-15.87,-47.92,4.7],
  ['Salvador','SSA',-12.91,-38.33,4,1.2],['Manaus','MAO',-3.04,-60.05,2.2],['Recife','REC',-8.13,-34.92,4],['Fortaleza','FOR',-3.78,-38.53,4,1.2],
  ['Punta Arenas','PUQ',-53.0,-70.85,0.15,1.5],['Ushuaia','USH',-54.84,-68.3,0.08,1.8],['Santa Cruz','VVI',-17.64,-63.14,2],['Galapagos','GPS',-0.45,-90.27,0.05,2],
  ['Easter Island','IPC',-27.16,-109.42,0.05,2],['Brussels','BRU',50.9,4.48,2.1],['Berlin','BER',52.37,13.5,6],['Hamburg','HAM',53.63,10.0,3],
  ['Manchester','MAN',53.35,-2.27,3],['Edinburgh','EDI',55.95,-3.37,1.4,1.3],['Helsinki','HEL',60.32,24.96,1.5],['Oslo','OSL',60.19,11.1,1.6],
  ['Gothenburg','GOT',57.66,12.28,1],['Warsaw','WAW',52.17,20.97,3.1],['Prague','PRG',50.1,14.26,2.7,1.3],['Budapest','BUD',47.44,19.26,3,1.2],
  ['Bucharest','OTP',44.57,26.08,2.3],['Sofia','SOF',42.7,23.41,1.7],['Belgrade','BEG',44.82,20.31,1.7],['Kyiv','KBP',50.35,30.9,3.5],
  ['St Petersburg','LED',59.8,30.26,5.4],['Nice','NCE',43.66,7.22,1,1.6],['Malaga','AGP',36.67,-4.5,1.2,1.5],['Palma','PMI',39.55,2.73,0.4,2],
  ['Naples','NAP',40.88,14.29,3.1,1.3],['Venice','VCE',45.51,12.35,0.9,1.6],['Dubrovnik','DBV',42.56,18.27,0.05,2],['Santorini','JTR',36.4,25.48,0.05,2],
  ['Porto','OPO',41.24,-8.68,1.7],['Tbilisi','TBS',41.67,44.95,1.2],['Yerevan','EVN',40.15,44.4,1.1],['Baku','GYD',40.47,50.05,2.3],
  ['Larnaca','LCA',34.88,33.62,0.5,1.5],['Malta','MLA',35.86,14.48,0.5,1.5],['Riga','RIX',56.92,23.97,0.6],['Vilnius','VNO',54.63,25.28,0.5],
  ['Luxembourg','LUX',49.63,6.2,0.6],['Svalbard','LYR',78.25,15.47,0.05,1.5],['Algiers','ALG',36.69,3.22,3.9],['Tunis','TUN',36.85,10.23,2.7],
  ['Marrakech','RAK',31.61,-8.04,1,1.6],['Accra','ACC',5.6,-0.17,4],['Abidjan','ABJ',5.26,-3.93,5.6],['Kinshasa','FIH',-4.39,15.44,15],
  ['Luanda','LAD',-8.86,13.23,8.3],['Dar es Salaam','DAR',-6.88,39.2,7],['Zanzibar','ZNZ',-6.22,39.22,0.9,2],['Entebbe','EBB',0.04,32.44,3.5],
  ['Kigali','KGL',-1.97,30.14,1.3],['Mauritius','MRU',-20.43,57.68,0.5,2],['Seychelles','SEZ',-4.67,55.52,0.1,2],['Antananarivo','TNR',-18.8,47.48,3.4],
  ['Maputo','MPM',-25.92,32.57,1.8],['Harare','HRE',-17.93,31.09,2.1],['Windhoek','WDH',-22.48,17.46,0.4,1.4],['Muscat','MCT',23.59,58.28,1.6],
  ['Abu Dhabi','AUH',24.43,54.65,1.5,1.3],['Kuwait City','KWI',29.23,47.97,3],['Amman','AMM',31.72,35.99,2.2],['Beirut','BEY',33.82,35.49,2.4],
  ['Jeddah','JED',21.68,39.16,4.7],['Tehran','IKA',35.42,51.15,9],['Chennai','MAA',12.99,80.17,11],['Kolkata','CCU',22.65,88.45,15],
  ['Hyderabad','HYD',17.24,78.43,10],['Colombo','CMB',7.18,79.88,5.6],['Male','MLE',4.19,73.53,0.5,2.2],['Kathmandu','KTM',27.7,85.36,1.5,1.4],
  ['Lahore','LHE',31.52,74.4,13],['Islamabad','ISB',33.55,72.83,2],['Tashkent','TAS',41.26,69.28,2.9],['Ulaanbaatar','UBN',47.84,106.77,1.6],
  ['Novosibirsk','OVB',55.01,82.65,1.6],['Vladivostok','VVO',43.4,132.15,0.6],['Yekaterinburg','SVX',56.74,60.8,1.5],['Chengdu','CTU',30.58,103.95,16],
  ['Shenzhen','SZX',22.64,113.81,13],['Xian','XIY',34.44,108.75,13],['Chongqing','CKG',29.72,106.64,16],['Wuhan','WUH',30.78,114.21,12],
  ['Hangzhou','HGH',30.23,120.43,11],['Phnom Penh','PNH',11.55,104.84,2.2],['Siem Reap','REP',13.41,103.81,0.3,2],['Yangon','RGN',16.91,96.13,5.4],
  ['Hanoi','HAN',21.22,105.81,8],['Da Nang','DAD',16.04,108.2,1.2,1.4],['Phuket','HKT',8.11,98.32,0.4,2],['Cebu','CEB',10.31,123.98,3,1.2],
  ['Surabaya','SUB',-7.38,112.79,3],['Okinawa','OKA',26.2,127.65,1.3,1.5],['Sapporo','CTS',42.78,141.69,2.7,1.3],['Fukuoka','FUK',33.59,130.45,2.6],
  ['Nagoya','NGO',34.86,136.81,9],['Busan','PUS',35.18,128.94,3.4],['Jeju','CJU',33.51,126.49,0.7,1.6],['Brunei','BWN',4.94,114.93,0.4],
  ['Port Moresby','POM',-9.44,147.22,0.4],['Guam','GUM',13.48,144.8,0.17,1.6],['Tahiti','PPT',-17.56,-149.61,0.28,2],['Queenstown','ZQN',-45.02,168.74,0.05,2],
  ['Christchurch','CHC',-43.49,172.53,0.5],['Wellington','WLG',-41.33,174.81,0.45],['Adelaide','ADL',-34.95,138.53,1.4],['Darwin','DRW',-12.41,130.88,0.15],
  ['Cairns','CNS',-16.89,145.76,0.15,1.8],['Gold Coast','OOL',-28.16,153.51,0.7,1.5],['Noumea','NOU',-22.02,166.21,0.27,1.5],['Rarotonga','RAR',-21.2,-159.81,0.05,2],
  ['Charlotte','CLT',35.21,-80.94,2.8],['Baltimore','BWI',39.18,-76.67,2.8],['Tampa','TPA',27.98,-82.53,3.2,1.2],['San Antonio','SAT',29.53,-98.47,2.6],['Austin','AUS',30.2,-97.67,2.3],['Raleigh','RDU',35.88,-78.79,1.4],['Kansas City','MCI',39.3,-94.71,2.2],['St Louis','STL',38.75,-90.37,2.8],['Cleveland','CLE',41.41,-81.85,2],['Pittsburgh','PIT',40.49,-80.23,2.4],['Cincinnati','CVG',39.05,-84.67,2.2],['Indianapolis','IND',39.72,-86.29,2.1],['Columbus','CMH',39.99,-82.89,2.1],['Sacramento','SMF',38.7,-121.59,2.4],['San Jose CA','SJC',37.36,-121.93,2],['Portland ME','PWM',43.65,-70.31,0.5,1.3],['Albuquerque','ABQ',35.04,-106.61,0.9],['Boise','BOI',43.56,-116.22,0.8],['Juneau','JNU',58.35,-134.58,0.05,1.5],['Ottawa','YOW',45.32,-75.67,1.4],['Quebec City','YQB',46.79,-71.39,0.8,1.2],['Edmonton','YEG',53.31,-113.58,1.4],['Winnipeg','YWG',49.91,-97.24,0.8],['St Johns','YYT',47.62,-52.75,0.2],['Yellowknife','YZF',62.46,-114.44,0.05],['Iqaluit','YFB',63.76,-68.56,0.05],['Fairbanks','FAI',64.82,-147.86,0.1],['Kona','KOA',19.74,-156.05,0.2,2],['Palm Springs','PSP',33.83,-116.51,0.5,1.3],['Aspen','ASE',39.22,-106.87,0.05,2],['Key West','EYW',24.56,-81.76,0.08,2],['Jackson Hole','JAC',43.61,-110.74,0.05,2],['Charleston','CHS',32.9,-80.04,0.8,1.4],['Tijuana','TIJ',32.54,-116.97,2],['Merida','MID',20.94,-89.66,1.3],['Puerto Vallarta','PVR',20.68,-105.25,0.5,2],['Oaxaca','OAX',17.0,-96.73,0.3,1.4],['San Salvador','SAL',13.44,-89.06,2.4],['Tegucigalpa','TGU',14.06,-87.22,1.5],['Managua','MGA',12.14,-86.17,1.5],['Belize City','BZE',17.54,-88.31,0.4,1.5],['Santo Domingo','SDQ',18.43,-69.67,3.5],['Port-au-Prince','PAP',18.58,-72.29,2.8],['Port of Spain','POS',10.6,-61.34,0.6],['Martinique','FDF',14.59,-61.0,0.4,1.5],['Curacao','CUR',12.19,-68.96,0.15,1.8],['St Lucia','UVF',13.73,-60.95,0.18,2],['Antigua','ANU',17.14,-61.79,0.1,2],['Turks and Caicos','PLS',21.77,-72.27,0.05,2],['Cartagena','CTG',10.44,-75.51,1.1,1.6],['Guayaquil','GYE',-2.16,-79.88,3],['Cali','CLO',3.54,-76.38,2.8],['Cordoba','COR',-31.32,-64.21,1.6],['Mendoza','MDZ',-32.83,-68.79,1],['Bariloche','BRC',-41.15,-71.16,0.13,1.8],['Salta','SLA',-24.86,-65.49,0.6],['Florianopolis','FLN',-27.67,-48.55,1,1.5],['Porto Alegre','POA',-29.99,-51.17,4],['Curitiba','CWB',-25.53,-49.18,3.6],['Belo Horizonte','CNF',-19.62,-43.97,6],['Belem','BEL',-1.38,-48.48,2.5],['Foz do Iguacu','IGU',-25.6,-54.49,0.3,1.8],['Paramaribo','PBM',5.45,-55.19,0.3],['Arequipa','AQP',-16.34,-71.58,1],['Iquitos','IQT',-3.79,-73.31,0.5],['Antofagasta','ANF',-23.44,-70.44,0.6],['Falkland Islands','PSY',-51.69,-57.78,0.05,1.5],['Birmingham','BHX',52.45,-1.75,2.9],['Glasgow','GLA',55.87,-4.43,1.8],['Belfast','BFS',54.66,-6.22,0.6],['Bristol','BRS',51.38,-2.72,1],['Newcastle','NCL',55.04,-1.69,1],['Cork','ORK',51.84,-8.49,0.4],['Shannon','SNN',52.7,-8.92,0.3],['Lyon','LYS',45.73,5.09,2.3],['Marseille','MRS',43.44,5.22,1.8,1.2],['Toulouse','TLS',43.63,1.36,1.4],['Bordeaux','BOD',44.83,-0.72,1.2],['Geneva','GVA',46.24,6.11,1,1.3],['Basel','BSL',47.59,7.53,0.8],['Stuttgart','STR',48.69,9.22,2.7],['Dusseldorf','DUS',51.29,6.77,5],['Cologne','CGN',50.87,7.14,3.5],['Hannover','HAJ',52.46,9.69,1.1],['Nuremberg','NUE',49.5,11.08,1.2],['Rotterdam','RTM',51.96,4.44,2.3],['Seville','SVQ',37.42,-5.9,1.5,1.2],['Valencia','VLC',39.49,-0.48,1.6,1.2],['Bilbao','BIO',43.3,-2.91,1],['Tenerife','TFS',28.04,-16.57,0.9,2],['Gran Canaria','LPA',27.93,-15.39,0.85,2],['Ibiza','IBZ',38.87,1.37,0.15,2],['Faro','FAO',37.01,-7.97,0.45,1.8],['Madeira','FNC',32.69,-16.77,0.25,2],['Azores','PDL',37.74,-25.7,0.14,1.6],['Florence','FLR',43.81,11.2,1,1.4],['Bologna','BLQ',44.53,11.29,1],['Catania','CTA',37.47,15.07,1],['Palermo','PMO',38.18,13.1,1.2,1.2],['Cagliari','CAG',39.25,9.06,0.4,1.4],['Turin','TRN',45.2,7.65,1.8],['Thessaloniki','SKG',40.52,22.97,1],['Heraklion','HER',35.34,25.18,0.3,2],['Rhodes','RHO',36.41,28.09,0.12,2],['Izmir','ADB',38.29,27.16,4.3],['Antalya','AYT',36.9,30.8,2.5,2],['Ankara','ESB',40.13,32.99,5.7],['Split','SPU',43.54,16.3,0.2,1.8],['Zagreb','ZAG',45.74,16.07,1.1],['Ljubljana','LJU',46.22,14.46,0.5],['Sarajevo','SJJ',43.82,18.33,0.4],['Tirana','TIA',41.42,19.72,0.9],['Skopje','SKP',41.96,21.62,0.5],['Chisinau','KIV',46.93,28.93,0.7],['Minsk','MSQ',53.88,28.03,2],['Krakow','KRK',50.08,19.78,1.4,1.2],['Gdansk','GDN',54.38,18.47,1.1],['Bratislava','BTS',48.17,17.21,0.7],['Tallinn','TLL',59.41,24.83,0.6,1.2],['Bergen','BGO',60.29,5.22,0.4,1.2],['Tromso','TOS',69.68,18.92,0.08,1.8],['Stavanger','SVG',58.88,5.64,0.3],['Billund','BLL',55.74,9.15,0.3],['Rovaniemi','RVN',66.56,25.83,0.06,2],['Faroe Islands','FAE',62.06,-7.28,0.05],['Kazan','KZN',55.61,49.28,1.3],['Sochi','AER',43.45,39.96,0.5,1.5],['Krasnoyarsk','KJA',56.17,92.49,1.1],['Irkutsk','IKT',52.27,104.39,0.6],['Khabarovsk','KHV',48.53,135.19,0.6],['Yakutsk','YKS',62.09,129.77,0.3],['Petropavlovsk','PKC',53.17,158.45,0.18],['Anadyr','DYR',64.74,177.74,0.05],['Luxor','LXR',25.67,32.7,0.5,2],['Sharm el Sheikh','SSH',27.98,34.39,0.1,2],['Hurghada','HRG',27.18,33.8,0.3,2],['Tripoli','TIP',32.66,13.16,1.2],['Khartoum','KRT',15.59,32.55,6],['Asmara','ASM',15.29,38.91,1],['Djibouti','JIB',11.55,43.16,0.9],['Mogadishu','MGQ',2.01,45.3,2.5],['Mombasa','MBA',-4.03,39.59,1.3,1.5],['Kilimanjaro','JRO',-3.43,37.07,0.5,1.8],['Lusaka','LUN',-15.33,28.45,3],['Victoria Falls','VFA',-18.1,25.84,0.1,2],['Lilongwe','LLW',-13.79,33.78,1],['Durban','DUR',-29.97,30.95,3.9,1.2],['Gaborone','GBE',-24.56,25.92,0.3],['Lome','LFW',6.17,1.25,2],['Cotonou','COO',6.36,2.38,1.5],['Abuja','ABV',9.0,7.26,3.6],['Douala','DLA',4.01,9.72,3.8],['Libreville','LBV',0.46,9.41,0.8],['Brazzaville','BZV',-4.25,15.25,2.4],['Conakry','CKY',9.58,-13.61,2],['Freetown','FNA',8.62,-13.2,1.2],['Monrovia','ROB',6.23,-10.36,1.5],['Bamako','BKO',12.53,-7.95,3],['Ouagadougou','OUA',12.35,-1.51,3],['Niamey','NIM',13.48,2.18,1.3],['Ndjamena','NDJ',12.13,15.03,1.5],['Oran','ORN',35.62,-0.62,1.1],['Tangier','TNG',35.73,-5.92,1],['Agadir','AGA',30.33,-9.41,0.9,1.5],['Nouakchott','NKC',18.1,-15.95,1.3],['Praia','RAI',14.94,-23.49,0.17,1.5],['Reunion','RUN',-20.89,55.51,0.9,1.5],['Kano','KAN',12.05,8.52,4],['Port Harcourt','PHC',5.02,6.95,1.9],['Dammam','DMM',26.47,49.8,1.5],['Medina','MED',24.55,39.7,1.5],['Bahrain','BAH',26.27,50.63,1.5],['Baghdad','BGW',33.26,44.23,7],['Erbil','EBL',36.24,43.96,1.4],['Isfahan','IFN',32.75,51.86,2],['Mashhad','MHD',36.24,59.64,3.4],['Shiraz','SYZ',29.54,52.59,1.6],['Kabul','KBL',34.57,69.21,4.6],['Bishkek','FRU',43.06,74.48,1],['Dushanbe','DYU',38.54,68.82,0.9],['Ashgabat','ASB',37.99,58.36,1],['Astana','NQZ',51.02,71.47,1.3],['Salalah','SLL',17.04,54.09,0.4,1.5],['Ahmedabad','AMD',23.07,72.63,8],['Pune','PNQ',18.58,73.92,6.6],['Jaipur','JAI',26.82,75.81,3.9,1.4],['Goa','GOI',15.38,73.83,0.6,2],['Kochi','COK',10.15,76.4,2.2],['Thiruvananthapuram','TRV',8.48,76.92,1.7],['Lucknow','LKO',26.76,80.88,3.8],['Varanasi','VNS',25.45,82.86,1.5,1.4],['Amritsar','ATQ',31.71,74.8,1.2],['Guwahati','GAU',26.1,91.59,1.1],['Chittagong','CGP',22.25,91.81,5],['Paro','PBH',27.4,89.42,0.1,2],['Mandalay','MDL',21.7,95.98,1.5],['Vientiane','VTE',17.99,102.56,0.9],['Luang Prabang','LPQ',19.9,102.16,0.1,2],['Chiang Mai','CNX',18.77,98.96,1.2,1.6],['Krabi','KBV',8.1,98.99,0.1,2],['Koh Samui','USM',9.55,100.06,0.07,2],['Penang','PEN',5.3,100.28,1.8,1.3],['Langkawi','LGK',6.33,99.73,0.1,2],['Kota Kinabalu','BKI',5.94,116.05,0.6,1.4],['Kuching','KCH',1.49,110.34,0.7],['Medan','KNO',3.64,98.88,2.5],['Yogyakarta','YIA',-7.9,110.06,0.9,1.4],['Lombok','LOP',-8.76,116.28,0.5,1.6],['Makassar','UPG',-5.06,119.55,1.5],['Manado','MDC',1.55,124.93,0.5],['Davao','DVO',7.13,125.65,1.8],['Palawan','PPS',9.74,118.76,0.3,2],['Boracay','MPH',11.92,121.95,0.1,2],['Dili','DIL',-8.55,125.52,0.3],['Tianjin','TSN',39.12,117.35,14],['Qingdao','TAO',36.27,120.37,10],['Dalian','DLC',38.97,121.54,7],['Shenyang','SHE',41.64,123.48,9],['Harbin','HRB',45.62,126.25,10],['Nanjing','NKG',31.74,118.86,9],['Xiamen','XMN',24.54,118.13,5],['Kunming','KMG',25.1,102.93,8],['Urumqi','URC',43.91,87.47,4],['Lhasa','LXA',29.3,90.91,0.9,1.8],['Sanya','SYX',18.3,109.41,1,1.8],['Guilin','KWL',25.22,110.04,1.5,1.6],['Zhengzhou','CGO',34.52,113.84,10],['Changsha','CSX',28.19,113.22,8],['Macau','MFM',22.15,113.59,0.7,1.8],['Kaohsiung','KHH',22.58,120.35,2.8],['Hiroshima','HIJ',34.44,132.92,2],['Sendai','SDJ',38.14,140.92,2.3],['Kagoshima','KOJ',31.8,130.72,1],['Pyongyang','FNJ',39.22,125.67,3],['Ishigaki','ISG',24.34,124.19,0.05,2],['Hobart','HBA',-42.84,147.51,0.25,1.4],['Canberra','CBR',-35.31,149.19,0.45],['Alice Springs','ASP',-23.81,133.9,0.05,1.8],['Uluru','AYQ',-25.19,130.98,0.05,2],['Townsville','TSV',-19.25,146.77,0.2],['Dunedin','DUD',-45.93,170.2,0.13],['Rotorua','ROT',-38.11,176.32,0.07,1.8],['Suva','SUV',-18.04,178.56,0.18,1.5],['Port Vila','VLI',-17.7,168.32,0.05,2],['Honiara','HIR',-9.43,160.05,0.08],['Apia','APW',-13.83,-172.01,0.04,1.8],['Tonga','TBU',-21.24,-175.15,0.07,1.8],['Majuro','MAJ',7.06,171.27,0.05],['Palau','ROR',7.37,134.54,0.05,2],['Saipan','SPN',15.12,145.73,0.05,1.5],['Bora Bora','BOB',-16.44,-151.75,0.05,2.5],
  ['Oklahoma City','OKC',35.39,-97.6,1.4],['Tulsa','TUL',36.2,-95.89,1],['Memphis','MEM',35.04,-89.98,1.3],['Louisville','SDF',38.17,-85.74,1.3],['Milwaukee','MKE',42.95,-87.9,1.6],['Omaha','OMA',41.3,-95.89,0.95],['Des Moines','DSM',41.53,-93.66,0.7],['Buffalo','BUF',42.94,-78.73,1.1],['Rochester NY','ROC',43.12,-77.67,1.1],['Albany','ALB',42.75,-73.8,0.9],['Hartford','BDL',41.94,-72.68,1.2],['Providence','PVD',41.72,-71.43,1.6],['Jacksonville','JAX',30.49,-81.69,1.6],['Fort Lauderdale','FLL',26.07,-80.15,2,1.2],['Fort Myers','RSW',26.54,-81.76,0.8,1.4],['West Palm Beach','PBI',26.68,-80.1,1.5,1.2],['Richmond','RIC',37.51,-77.32,1.3],['Norfolk','ORF',36.9,-76.2,1.8],['Greensboro','GSO',36.1,-79.94,0.8],['Birmingham AL','BHM',33.56,-86.75,1.1],['Huntsville','HSV',34.64,-86.78,0.5],['Little Rock','LIT',34.73,-92.22,0.75],['Jackson MS','JAN',32.31,-90.08,0.6],['Baton Rouge','BTR',30.53,-91.15,0.85],['Lubbock','LBB',33.66,-101.82,0.3],['El Paso','ELP',31.81,-106.38,0.87],['Tucson','TUS',32.12,-110.94,1],['Reno','RNO',39.5,-119.77,0.5,1.2],['Fresno','FAT',36.78,-119.72,1],['Santa Barbara','SBA',34.43,-119.84,0.45,1.2],['Long Beach','LGB',33.82,-118.15,1.5],['Orange County','SNA',33.68,-117.87,3],['Burbank','BUR',34.2,-118.36,1.5],['Oakland','OAK',37.72,-122.22,2.5],['Spokane','GEG',47.62,-117.53,0.6],['Bozeman','BZN',45.78,-111.15,0.12,1.6],['Billings','BIL',45.81,-108.54,0.18],['Fargo','FAR',46.92,-96.82,0.25],['Sioux Falls','FSD',43.58,-96.74,0.28],['Madison','MSN',43.14,-89.34,0.68],['Grand Rapids','GRR',42.88,-85.52,1.1],['Dayton','DAY',39.9,-84.22,0.8],['Charleston WV','CRW',38.37,-81.59,0.2],['Knoxville','TYS',35.81,-83.99,0.9],['Chattanooga','CHA',35.04,-85.2,0.55],['Savannah','SAV',32.13,-81.2,0.4,1.3],['Myrtle Beach','MYR',33.68,-78.93,0.5,1.6],['Pensacola','PNS',30.47,-87.19,0.5,1.3],['Mobile','MOB',30.69,-88.24,0.43],['Burlington VT','BTV',44.47,-73.15,0.22],['Manchester NH','MHT',42.93,-71.44,0.42],['Bangor','BGR',44.81,-68.83,0.15],['Santa Fe','SAF',35.62,-106.09,0.15,1.5],['Colorado Springs','COS',38.8,-104.7,0.75],['Eugene','EUG',44.12,-123.21,0.38],['Missoula','MSO',46.92,-114.09,0.12],['Wichita','ICT',37.65,-97.43,0.65],['Lihue','LIH',21.98,-159.34,0.07,2],['Hilo','ITO',19.72,-155.05,0.2,1.6],['St Thomas','STT',18.34,-64.97,0.05,2],['Nome','OME',64.51,-165.45,0.05],['Kodiak','ADQ',57.75,-152.49,0.05],['Utqiagvik','BRW',71.29,-156.77,0.05],['Victoria','YYJ',48.65,-123.43,0.4,1.3],['Kelowna','YLW',49.96,-119.38,0.2,1.3],['Saskatoon','YXE',52.17,-106.7,0.35],['Regina','YQR',50.43,-104.67,0.25],['London ON','YXU',43.03,-81.15,0.55],['Hamilton ON','YHM',43.17,-79.93,0.8],['Moncton','YQM',46.11,-64.68,0.17],['Fredericton','YFC',45.87,-66.53,0.1],['Thunder Bay','YQT',48.37,-89.32,0.12],['Whitehorse','YXY',60.71,-135.07,0.05,1.4],['Gander','YQX',48.94,-54.57,0.05],['Charlottetown','YYG',46.29,-63.12,0.07],['Sydney NS','YQY',46.16,-60.05,0.1],['Resolute','YRB',74.72,-94.97,0.05],['Cozumel','CZM',20.52,-86.93,0.1,2],['Mazatlan','MZT',23.16,-106.27,0.5,1.5],['Acapulco','ACA',16.76,-99.75,0.8,1.7],['Veracruz','VER',19.14,-96.19,0.8],['Chihuahua','CUU',28.7,-105.96,0.9],['Hermosillo','HMO',29.1,-111.05,0.9],['Culiacan','CUL',24.76,-107.47,0.9],['Leon','BJX',21.12,-101.68,1.8],['Puebla','PBC',19.16,-98.37,3],['Tampico','TAM',22.29,-97.87,0.9],['Villahermosa','VSA',17.99,-92.82,0.7],['Tuxtla Gutierrez','TGZ',16.56,-93.03,0.6],['Roatan','RTB',16.32,-86.52,0.05,2],['San Pedro Sula','SAP',15.45,-87.92,1],['David','DAV',8.39,-82.43,0.15],['Varadero','VRA',23.03,-81.44,0.05,2],['Montego Bay','MBJ',18.5,-77.91,0.2,2],['Freeport','FPO',26.56,-78.7,0.05],['Sint Maarten','SXM',18.04,-63.11,0.05,2],['Guadeloupe','PTP',16.27,-61.53,0.4,1.5],['Grenada','GND',12.0,-61.79,0.11,1.8],['Bonaire','BON',12.13,-68.27,0.05,2],['Tortola','EIS',18.44,-64.54,0.05,2],['Santiago DR','STI',19.41,-70.6,0.9],['Puerto Plata','POP',19.76,-70.57,0.3,1.6],['Maracaibo','MAR',10.56,-71.73,2.2],['Valencia VE','VLN',10.15,-67.93,1.5],['Barranquilla','BAQ',10.89,-74.78,2.3],['Bucaramanga','BGA',7.13,-73.18,1],['Pereira','PEI',4.81,-75.74,0.7],['San Andres','ADZ',12.58,-81.71,0.07,1.8],['Cuenca','CUE',-2.89,-78.98,0.6],['Trujillo','TRU',-8.08,-79.11,1],['Piura','PIU',-5.21,-80.62,0.7],['Juliaca','JUL',-15.47,-70.16,0.3],['Santa Marta','SMR',11.12,-74.23,0.5,1.4],['Cochabamba','CBB',-17.42,-66.18,1.3],['Sucre','SRE',-19.01,-65.29,0.3],['Uyuni','UYU',-20.44,-66.85,0.05,2],['Natal','NAT',-5.77,-35.37,1.5,1.4],['Maceio','MCZ',-9.51,-35.79,1.3,1.4],['Goiania','GYN',-16.63,-49.22,2.6],['Campo Grande','CGR',-20.47,-54.67,0.9],['Cuiaba','CGB',-15.65,-56.12,0.9],['Sao Luis','SLZ',-2.59,-44.23,1.4],['Vitoria','VIX',-20.26,-40.29,1.9],['Campinas','VCP',-23.01,-47.14,3],['Porto Velho','PVH',-8.71,-63.9,0.5],['Boa Vista','BVB',2.85,-60.69,0.4],['Rosario','ROS',-32.9,-60.78,1.3],['Neuquen','NQN',-38.95,-68.16,0.4],['El Calafate','FTE',-50.28,-72.05,0.05,2],['Comodoro Rivadavia','CRD',-45.79,-67.47,0.2],['Tucuman','TUC',-26.84,-65.1,1],['Puerto Iguazu','IGR',-25.74,-54.47,0.1,1.8],['Punta del Este','PDP',-34.86,-55.09,0.1,1.6],['Temuco','ZCO',-38.77,-72.64,0.5],['Puerto Montt','PMC',-41.44,-73.09,0.4,1.2],['Iquique','IQQ',-20.54,-70.18,0.4],['Calama','CJC',-22.5,-68.9,0.2,1.3],['La Serena','LSC',-29.92,-71.2,0.5],['Ciudad del Este','AGT',-25.46,-54.84,0.3],['Bremen','BRE',53.05,8.79,0.6],['Leipzig','LEJ',51.42,12.24,1],['Dresden','DRS',51.13,13.77,0.8],['Karlsruhe','FKB',48.78,8.08,0.5],['Memmingen','FMM',47.99,10.24,0.2],['Salzburg','SZG',47.79,13.0,0.4,1.4],['Innsbruck','INN',47.26,11.34,0.15,1.7],['Graz','GRZ',46.99,15.44,0.5],['Linz','LNZ',48.23,14.19,0.3],['Maastricht','MST',50.91,5.77,0.4],['Eindhoven','EIN',51.45,5.37,0.8],['Antwerp','ANR',51.19,4.46,1],['Charleroi','CRL',50.46,4.45,0.6],['Liege','LGG',50.64,5.44,0.6],['Nantes','NTE',47.15,-1.61,1],['Strasbourg','SXB',48.54,7.63,0.8],['Montpellier','MPL',43.58,3.96,0.8],['Biarritz','BIQ',43.47,-1.52,0.3,1.4],['Ajaccio','AJA',41.92,8.8,0.1,1.7],['Bastia','BIA',42.55,9.48,0.1,1.7],['Brest','BES',48.45,-4.42,0.4],['Lille','LIL',50.56,3.09,1.2],['Leeds Bradford','LBA',53.87,-1.66,1.1],['Liverpool','LPL',53.33,-2.85,1.4],['Southampton','SOU',50.95,-1.36,0.8],['Cardiff','CWL',51.4,-3.34,0.5],['Aberdeen','ABZ',57.2,-2.2,0.4],['Inverness','INV',57.54,-4.05,0.1,1.5],['Exeter','EXT',50.73,-3.41,0.4],['Jersey','JER',49.21,-2.2,0.1,1.5],['Isle of Man','IOM',54.08,-4.62,0.08,1.3],['Kerry','KIR',52.18,-9.52,0.1,1.4],['Knock','NOC',53.91,-8.82,0.1],['Girona','GRO',41.9,2.76,0.2,1.5],['Alicante','ALC',38.28,-0.56,1.4,1.6],['Murcia','RMU',37.8,-1.12,0.6],['Granada','GRX',37.19,-3.78,0.5,1.4],['Santiago de Compostela','SCQ',42.9,-8.41,0.15,1.5],['A Coruna','LCG',43.3,-8.38,0.4],['Menorca','MAH',39.86,4.22,0.1,1.8],['Lanzarote','ACE',28.95,-13.61,0.15,2],['Fuerteventura','FUE',28.45,-13.86,0.12,2],['La Palma','SPC',28.63,-17.76,0.08,1.5],['Vigo','VGO',42.23,-8.63,0.4],['Zaragoza','ZAZ',41.67,-1.04,0.8],['Pamplona','PNA',42.77,-1.65,0.35],['Bari','BRI',41.14,16.76,1.2],['Brindisi','BDS',40.66,17.95,0.4],['Pisa','PSA',43.68,10.39,0.5],['Verona','VRN',45.4,10.89,0.9],['Trieste','TRS',45.83,13.48,0.25],['Bergamo','BGY',45.67,9.7,1.1],['Olbia','OLB',40.9,9.52,0.1,1.7],['Lamezia Terme','SUF',38.9,16.24,0.3],['Pescara','PSR',42.43,14.18,0.3],['Genoa','GOA',44.41,8.84,0.9],['Corfu','CFU',39.6,19.91,0.1,2],['Mykonos','JMK',37.44,25.35,0.05,2.5],['Chania','CHQ',35.53,24.15,0.15,2],['Kos','KGS',36.79,27.09,0.05,2],['Zakynthos','ZTH',37.75,20.88,0.05,2],['Kefalonia','EFL',38.12,20.5,0.05,2],['Varna','VAR',43.23,27.83,0.4,1.3],['Burgas','BOJ',42.57,27.52,0.3,1.4],['Cluj-Napoca','CLJ',46.78,23.69,0.7],['Timisoara','TSR',45.81,21.34,0.4],['Iasi','IAS',47.18,27.62,0.5],['Podgorica','TGD',42.36,19.25,0.2],['Pristina','PRN',42.57,21.04,0.5],['Kaunas','KUN',54.96,24.08,0.4],['Lviv','LWO',49.81,23.96,0.8],['Odesa','ODS',46.43,30.68,1],['Kharkiv','HRK',49.92,36.29,1.4],['Wroclaw','WRO',51.1,16.89,0.7],['Poznan','POZ',52.42,16.83,0.8],['Katowice','KTW',50.47,19.08,2.5],['Ostrava','OSR',49.7,18.11,0.6],['Brno','BRQ',49.15,16.69,0.4],['Kosice','KSC',48.66,21.24,0.25],['Malmo','MMX',55.54,13.37,0.7],['Visby','VBY',57.66,18.35,0.05,1.6],['Umea','UME',63.79,20.28,0.12],['Lulea','LLA',65.54,22.12,0.08],['Kiruna','KRN',67.82,20.34,0.05,1.5],['Trondheim','TRD',63.46,10.92,0.28],['Bodo','BOO',67.27,14.36,0.05],['Alesund','AES',62.56,6.12,0.08],['Kristiansand','KRS',58.2,8.09,0.1],['Tampere','TMP',61.41,23.6,0.4],['Turku','TKU',60.51,22.26,0.3],['Oulu','OUL',64.93,25.35,0.25],['Ivalo','IVL',68.61,27.41,0.05,1.5],['Akureyri','AEY',65.66,-18.07,0.05,1.5],['Kirkenes','KKN',69.73,29.89,0.05],['Nizhny Novgorod','GOJ',56.23,43.78,1.2],['Samara','KUF',53.5,50.16,1.2],['Rostov-on-Don','ROV',47.26,39.82,1.1],['Volgograd','VOG',48.78,44.35,1],['Ufa','UFA',54.56,55.88,1.1],['Perm','PEE',57.91,56.02,1],['Omsk','OMS',54.97,73.31,1.1],['Chelyabinsk','CEK',55.31,61.5,1.2],['Tyumen','TJM',57.19,65.32,0.8],['Murmansk','MMK',68.78,32.75,0.3],['Kaliningrad','KGD',54.89,20.59,0.5],['Krasnodar','KRR',45.03,39.17,1],['Mineralnye Vody','MRV',44.22,43.08,0.5],['Makhachkala','MCX',42.82,47.65,0.6],['Norilsk','NSK',69.31,87.33,0.18],['Surgut','SGC',61.34,73.4,0.4],['Yuzhno-Sakhalinsk','UUS',46.89,142.72,0.2],['Chita','HTA',52.03,113.31,0.35],['Ulan-Ude','UUD',51.81,107.44,0.4],['Barnaul','BAX',53.36,83.54,0.6],['Tomsk','TOF',56.38,85.21,0.6],['Kemerovo','KEJ',55.27,86.11,0.55],['Alexandria','HBE',30.92,29.7,5.2],['Aswan','ASW',23.96,32.82,0.4,1.6],['Marsa Alam','RMF',25.56,34.58,0.05,2],['Fez','FEZ',33.93,-4.98,1.2,1.3],['Rabat','RBA',34.05,-6.75,2],['Essaouira','ESU',31.4,-9.68,0.08,1.5],['Ouarzazate','OZZ',30.94,-6.9,0.07,1.5],['Constantine','CZL',36.28,6.62,0.9],['Annaba','AAE',36.82,7.81,0.6],['Monastir','MIR',35.76,10.75,0.4,1.6],['Djerba','DJE',33.88,10.78,0.15,1.8],['Sfax','SFA',34.72,10.69,0.3],['Benghazi','BEN',32.1,20.27,0.8],['Banjul','BJL',13.34,-16.65,0.5,1.4],['Bissau','OXB',11.89,-15.65,0.5],['Kumasi','KMS',6.71,-1.59,3],['Tamale','TML',9.56,-0.86,0.5],['Bobo-Dioulasso','BOY',11.16,-4.33,0.5],['Enugu','ENU',6.47,7.56,0.8],['Kaduna','KAD',10.7,7.32,1],['Calabar','CBQ',4.98,8.35,0.5],['Yaounde','NSI',3.72,11.55,3],['Bangui','BGF',4.4,18.52,0.9],['Malabo','SSG',3.76,8.71,0.3],['Sao Tome','TMS',0.38,6.71,0.08,1.5],['Pointe-Noire','PNR',-4.82,11.89,1],['Lubumbashi','FBM',-11.59,27.53,2.5],['Goma','GOM',-1.67,29.24,1],['Bujumbura','BJM',-3.32,29.32,1],['Juba','JUB',4.87,31.6,0.5],['Hargeisa','HGA',9.52,44.09,0.8],['Arusha','ARK',-3.37,36.63,0.6,1.5],['Mwanza','MWZ',-2.44,32.93,1],['Kisumu','KIS',-0.09,34.73,0.6],['Beira','BEW',-19.8,34.91,0.6],['Nampula','APL',-15.1,39.28,0.7],['Livingstone','LVI',-17.82,25.82,0.15,1.8],['Ndola','NLA',-12.99,28.66,0.5],['Bulawayo','BUQ',-20.02,28.62,0.7],['Blantyre','BLZ',-15.68,34.97,1],['Francistown','FRW',-21.16,27.47,0.1],['Maun','MUB',-19.97,23.43,0.06,2],['Kasane','BBK',-17.83,25.16,0.05,2],['Walvis Bay','WVB',-22.98,14.65,0.1,1.5],['Gqeberha','PLZ',-33.98,25.62,1.2],['East London','ELS',-33.04,27.83,0.5],['Bloemfontein','BFN',-29.09,26.3,0.5],['George','GRJ',-34.0,22.38,0.15,1.5],['Mpumalanga','MQP',-25.38,31.1,0.6,1.4],['Mayotte','DZA',-12.8,45.28,0.28],['Moroni','HAH',-11.53,43.27,0.3],['Nosy Be','NOS',-13.31,48.31,0.05,2],['Rodrigues','RRG',-19.76,63.36,0.05,1.5],['Aqaba','AQJ',29.61,35.02,0.15,1.6],['Haifa','HFA',32.81,35.04,0.9],['Eilat','ETM',29.72,35.0,0.05,1.8],['Basra','BSR',30.55,47.66,2.5],['Najaf','NJF',31.99,44.4,0.8],['Sulaymaniyah','ISU',35.56,45.32,1],['Aleppo','ALP',36.18,37.22,2],['Damascus','DAM',33.41,36.52,2.5],['Tabriz','TBZ',38.13,46.24,1.6],['Kish Island','KIH',26.52,53.98,0.05,1.5],['Bandar Abbas','BND',27.22,56.37,0.6],['Sanaa','SAH',15.48,44.22,3],['Aden','ADE',12.83,45.03,1],['Taif','TIF',21.48,40.54,1.2],['Abha','AHB',18.24,42.66,1],['Tabuk','TUU',28.37,36.62,0.6],['Al Ain','AAN',24.26,55.61,0.7],['Ras Al Khaimah','RKT',25.61,55.94,0.4,1.3],['Fujairah','FJR',25.11,56.32,0.2],['Samarkand','SKD',39.7,66.98,0.55,1.6],['Bukhara','BHK',39.77,64.48,0.3,1.5],['Osh','OSS',40.61,72.79,0.3],['Shymkent','CIT',42.36,69.48,1.1],['Karaganda','KGF',49.67,73.33,0.5],['Aktau','SCO',43.86,51.09,0.2],['Atyrau','GUW',47.12,51.82,0.3],['Urgench','UGC',41.58,60.64,0.3],['Batumi','BUS',41.61,41.6,0.15,1.5],['Gyumri','LWN',40.75,43.86,0.12],['Mazar-i-Sharif','MZR',36.71,67.21,0.5],['Herat','HEA',34.21,62.23,0.6],['Kandahar','KDH',31.51,65.85,0.6],['Quetta','UET',30.25,66.94,1.2],['Peshawar','PEW',33.99,71.51,2.3],['Faisalabad','LYP',31.36,72.99,3.5],['Multan','MUX',30.2,71.42,2],['Sialkot','SKT',32.54,74.36,0.8],['Gwadar','GWD',25.23,62.33,0.1],['Nagpur','NAG',21.09,79.05,2.5],['Indore','IDR',22.72,75.8,2.2],['Bhopal','BHO',23.29,77.34,1.8],['Patna','PAT',25.59,85.09,2.1],['Ranchi','IXR',23.31,85.32,1.1],['Bhubaneswar','BBI',20.24,85.82,1],['Visakhapatnam','VTZ',17.72,83.22,2],['Coimbatore','CJB',11.03,77.04,2.1],['Madurai','IXM',9.83,78.09,1.5],['Mangalore','IXE',12.96,74.89,0.6],['Chandigarh','IXC',30.67,76.79,1.2],['Srinagar','SXR',33.99,74.77,1.3,1.5],['Leh','IXL',34.14,77.55,0.05,2],['Port Blair','IXZ',11.64,92.73,0.14,1.8],['Udaipur','UDR',24.62,73.89,0.5,1.6],['Jodhpur','JDH',26.25,73.05,1.1,1.3],['Agra','AGR',27.16,77.96,1.8,1.5],['Dehradun','DED',30.19,78.18,0.7],['Raipur','RPR',21.18,81.74,1.6],['Surat','STV',21.11,72.74,6],['Vadodara','BDQ',22.34,73.23,2],['Imphal','IMF',24.76,93.9,0.4],['Agartala','IXA',23.89,91.25,0.5],['Dibrugarh','DIB',27.48,95.02,0.2],['Sylhet','ZYL',24.96,91.87,0.9],['Coxs Bazar','CXB',21.45,91.96,0.2,1.6],['Jaffna','JAF',9.79,80.07,0.2],['Pokhara','PKR',28.2,83.98,0.4,1.6],['Hambantota','HRI',6.28,81.12,0.1],['Hue','HUI',16.4,107.7,0.4,1.4],['Nha Trang','CXR',12.23,109.19,0.5,1.7],['Phu Quoc','PQC',10.17,103.99,0.1,2],['Haiphong','HPH',20.82,106.72,2],['Da Lat','DLI',11.75,108.37,0.4,1.5],['Can Tho','VCA',10.09,105.71,1.2],['Bagan','NYU',21.17,94.93,0.05,2],['Naypyidaw','NYT',19.62,96.2,1],['Sihanoukville','KOS',10.58,103.64,0.15,1.6],['Hat Yai','HDY',6.93,100.4,0.8],['Udon Thani','UTH',17.39,102.79,0.6],['Khon Kaen','KKC',16.47,102.78,0.5],['Chiang Rai','CEI',19.95,99.88,0.3,1.4],['Bangkok Don Mueang','DMK',13.91,100.61,3,1.2],['Pattaya','UTP',12.68,101.0,1,1.8],['Johor Bahru','JHB',1.64,103.67,2.5],['Ipoh','IPH',4.57,101.09,0.8],['Kuantan','KUA',3.77,103.21,0.5],['Kota Bharu','KBR',6.17,102.29,0.6],['Alor Setar','AOR',6.19,100.4,0.5],['Sandakan','SDK',5.9,118.06,0.4],['Miri','MYY',4.32,113.99,0.4],['Bandung','BDO',-6.9,107.58,3],['Semarang','SRG',-6.97,110.37,1.8],['Solo','SOC',-7.52,110.76,1],['Malang','MLG',-7.93,112.71,1],['Balikpapan','BPN',-1.27,116.89,1],['Banjarmasin','BDJ',-3.44,114.76,1],['Pontianak','PNK',-0.15,109.4,0.8],['Palembang','PLM',-2.9,104.7,1.8],['Padang','PDG',-0.79,100.28,1],['Pekanbaru','PKU',0.46,101.44,1],['Batam','BTH',1.12,104.12,1.2,1.2],['Banda Aceh','BTJ',5.52,95.42,0.4],['Labuan Bajo','LBJ',-8.49,119.89,0.05,2],['Kupang','KOE',-10.17,123.67,0.5],['Jayapura','DJJ',-2.58,140.52,0.4],['Ambon','AMQ',-3.71,128.09,0.4],['Ternate','TTE',0.83,127.38,0.2],['Iloilo','ILO',10.83,122.49,1],['Bacolod','BCD',10.78,123.0,0.6],['Cagayan de Oro','CGY',8.41,124.61,0.7],['Zamboanga','ZAM',6.92,122.06,1],['Clark','CRK',15.19,120.56,2],['Tacloban','TAC',11.23,125.03,0.3],['Siargao','IAO',9.86,126.01,0.05,2],['Laoag','LAO',18.18,120.53,0.2],['Jinan','TNA',36.86,117.22,8],['Hefei','HFE',31.78,117.3,8],['Fuzhou','FOC',25.94,119.66,7],['Nanchang','KHN',28.86,115.9,6],['Nanning','NNG',22.61,108.17,7],['Guiyang','KWE',26.54,106.8,6],['Taiyuan','TYN',37.75,112.63,5],['Shijiazhuang','SJW',38.28,114.7,10],['Lanzhou','LHW',36.52,103.62,4],['Hohhot','HET',40.85,111.82,3],['Yinchuan','INC',38.32,106.39,2.5],['Xining','XNN',36.53,102.04,2.5],['Haikou','HAK',19.93,110.46,2.5,1.3],['Zhuhai','ZUH',22.01,113.38,2],['Wenzhou','WNZ',27.91,120.85,9],['Ningbo','NGB',29.83,121.46,9],['Wuxi','WUX',31.49,120.43,7],['Changchun','CGQ',43.99,125.68,8],['Yantai','YNT',37.4,121.37,7],['Lijiang','LJG',26.68,100.25,1.3,1.8],['Jiuzhaigou','JZH',32.85,103.69,0.1,2],['Zhangjiajie','DYG',29.1,110.44,1.5,1.7],['Huangshan','TXN',29.73,118.26,1.4,1.7],['Kashgar','KHG',39.54,76.02,0.7],['Taichung','RMQ',24.26,120.62,2.8],['Hualien','HUN',24.02,121.62,0.3,1.5],['Kinmen','KNH',24.43,118.36,0.15],['Khovd','HVD',47.95,91.63,0.05],['Daegu','TAE',35.89,128.66,2.5],['Gwangju','KWJ',35.13,126.81,1.5],['Cheongju','CJJ',36.72,127.5,0.9],['Yangyang','YNY',38.06,128.67,0.1],['Kumamoto','KMJ',32.84,130.86,1.2],['Nagasaki','NGS',32.92,129.91,0.8,1.3],['Oita','OIT',33.48,131.74,0.5],['Matsuyama','MYJ',33.83,132.7,0.5],['Takamatsu','TAK',34.21,134.02,0.7],['Kochi Japan','KCZ',33.55,133.67,0.35],['Okayama','OKJ',34.76,133.85,1.4],['Komatsu','KMQ',36.39,136.41,1.1],['Niigata','KIJ',37.96,139.12,0.8],['Toyama','TOY',36.65,137.19,0.5],['Matsumoto','MMJ',36.17,137.92,0.2,1.3],['Shizuoka','FSZ',34.8,138.19,0.7],['Aomori','AOJ',40.73,140.69,0.3],['Akita','AXT',39.62,140.22,0.3],['Hakodate','HKD',41.77,140.82,0.27,1.4],['Asahikawa','AKJ',43.67,142.45,0.3],['Kushiro','KUH',43.04,144.19,0.17],['Memanbetsu','MMB',43.88,144.16,0.05,1.4],['Wakkanai','WKJ',45.4,141.8,0.05],['Miyako','MMY',24.78,125.3,0.05,2],['Amami','ASJ',28.43,129.71,0.05,1.5],['Tokyo Narita','NRT',35.77,140.39,6,1.2],['Kobe','UKB',34.63,135.22,1.5],['Yamaguchi','UBJ',33.93,131.28,0.3],['Newcastle AU','NTL',-32.79,151.83,0.5],['Sunshine Coast','MCY',-26.6,153.09,0.35,1.4],['Launceston','LST',-41.54,147.21,0.15],['Broome','BME',-17.95,122.23,0.05,1.7],['Kalgoorlie','KGI',-30.79,121.46,0.05],['Port Hedland','PHE',-20.38,118.63,0.05],['Karratha','KTA',-20.71,116.77,0.05],['Geraldton','GET',-28.8,114.7,0.05],['Mildura','MQL',-34.23,142.09,0.05],['Ballina','BNK',-28.83,153.56,0.05,1.4],['Hamilton Island','HTI',-20.36,148.95,0.05,2.5],['Whitsunday Coast','PPP',-20.5,148.55,0.05,2.3],['Mackay','MKY',-21.17,149.18,0.1],['Rockhampton','ROK',-23.38,150.48,0.08],['Gladstone','GLT',-23.87,151.22,0.05],['Hervey Bay','HVB',-25.32,152.88,0.06],['Albury','ABX',-36.07,146.96,0.05],['Wagga Wagga','WGA',-35.17,147.46,0.05],['Napier','NPE',-39.47,176.87,0.06],['Palmerston North','PMR',-40.32,175.62,0.09],['Nelson','NSN',-41.3,173.22,0.05],['Invercargill','IVC',-46.41,168.31,0.05],['Hamilton NZ','HLZ',-37.87,175.33,0.2],['Tauranga','TRG',-37.67,176.2,0.15,1.2],['New Plymouth','NPL',-39.01,174.18,0.08],['Wanaka','WKA',-44.72,169.25,0.05,1.8],['Labasa','LBS',-16.47,179.34,0.05],['Lae','LAE',-6.57,146.73,0.1],['Mount Hagen','HGU',-5.83,144.3,0.05],['Madang','MAG',-5.21,145.79,0.05],['Nauru','INU',-0.55,166.92,0.05],['Tarawa','TRW',1.38,173.15,0.05],['Funafuti','FUN',-8.52,179.2,0.05],['Kiritimati','CXI',1.99,-157.35,0.05],['Pago Pago','PPG',-14.33,-170.71,0.05],['Pohnpei','PNI',6.98,158.21,0.05],['Chuuk','TKK',7.46,151.84,0.05],['Yap','YAP',9.5,138.08,0.05],['Kosrae','KSA',5.36,162.96,0.05],['Tinian','TIQ',14.99,145.62,0.05],['Niue','IUE',-19.08,-169.93,0.05,1.8],['Aitutaki','AIT',-18.83,-159.76,0.05,2.5],['Moorea','MOZ',-17.49,-149.76,0.05,2.2],['Raiatea','RFP',-16.72,-151.47,0.05,2],['Marquesas','NHV',-8.8,-140.23,0.05],['Wallis','WLS',-13.24,-176.2,0.05],['Lifou','LIF',-20.77,167.24,0.05,1.5],['Tanna','TAH',-19.46,169.22,0.05,2],['Espiritu Santo','SON',-15.51,167.22,0.05,1.8],['Norfolk Island','NLK',-29.04,167.94,0.05,1.8],['Lord Howe Island','LDH',-31.54,159.08,0.05,2],['Pituffik','THU',76.53,-68.7,0.05],['Kangerlussuaq','SFJ',67.02,-50.69,0.05],['Ilulissat','JAV',69.24,-51.05,0.05,1.8],['Narsarsuaq','UAK',61.16,-45.43,0.05],['St Helena','HLE',-15.96,-5.65,0.05,1.6],['Ascension Island','ASI',-7.97,-14.39,0.05],['Diego Garcia','NKW',-7.31,72.41,0.05],['Cocos Islands','CCK',-12.19,96.83,0.05,1.3],['Christmas Island','XCH',-10.45,105.69,0.05],['Gan','GAN',-0.69,73.16,0.05,1.8],
].map(([name, code, lat, lon, pop, tour]) => ({ name, code, lat, lon, pop: Math.max(0.05, pop), tour: tour || 1 }));

const START_CASH = 80e6;
const WIN_NW = 1e9;

function dist(a, b) {
  const A = CITIES[a], B = CITIES[b], R = 6371, r = Math.PI / 180;
  const dLat = (B.lat - A.lat) * r, dLon = (B.lon - A.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(A.lat * r) * Math.cos(B.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const refFare = d => 30 + 0.09 * d;
function baseDemand(a, b, d) {
  const A = CITIES[a], B = CITIES[b];
  return 40 * Math.pow(A.pop * B.pop, 0.8) * Math.sqrt(A.tour * B.tour) / (1 + d / 5000);
}
const comp0 = (a, b) => Math.min(0.45, 0.04 * Math.pow(CITIES[a].pop * CITIES[b].pop, 0.25));
const season = day => 1 + 0.1 * Math.sin(2 * Math.PI * (day - 100) / 365);
const legsPerDay = (m, d) => 18 / (d / m.speed + 1.25);
const legCost = (m, d, fuel, svc) => d * m.seats * 0.035 * (0.35 + 0.65 * fuel) * (0.85 + 0.4 * svc) + 1000 + 6 * m.seats;
const planeFixed = (m, age) => m.price * 0.0003 * (1 + Math.min(age, 7300) / 3650);
const planeValue = p => { const m = MODEL[p.m]; return m.price * Math.max(0.25, 1 - 0.05 * p.age / 365); };

function makeRoute(a, b) {
  const d = dist(a, b);
  return { a, b, d, base: baseDemand(a, b, d), comp: comp0(a, b), c0: comp0(a, b), price: 1, tot: 0, last: null };
}
const routeFee = d => 300e3 + d * 400;

function envOf(S) {
  const evs = S.events;
  return {
    fuel: S.fuel, rep: S.rep, svc: S.svc, day: S.day,
    costMult: evs.filter(e => e.k === 'cost').reduce((x, e) => x * e.mult, 1),
    demand: r => evs.filter(e => e.k === 'dem' && (e.city == null || e.city === r.a || e.city === r.b)).reduce((x, e) => x * e.mult, 1),
  };
}

// Economics of one route for one day at a given fare multiplier with the given planes.
function routeEval(env, r, price, planes) {
  const fare = refFare(r.d) * price;
  const dem = r.base * Math.pow(1 / price, 1.6) * (0.6 + 0.8 * env.rep / 100) * (1 - r.comp) * env.demand(r) * season(env.day);
  let cap = 0, cost = 0, legs = 0;
  for (const p of planes) {
    const m = MODEL[p.m], L = legsPerDay(m, r.d);
    cap += m.seats * L / 2; legs += L;
    cost += (L * legCost(m, r.d, env.fuel, env.svc) + planeFixed(m, p.age)) * env.costMult;
  }
  const pax = Math.min(dem, cap);
  cost += 2 * pax * 8 * env.svc;
  const rev = 2 * pax * fare;
  return { fare, dem, cap, pax, lf: cap ? pax / cap : 0, rev, cost, profit: rev - cost, legs };
}

function newState(name, hub) {
  return {
    name, hub, cash: START_CASH, day: 0, fuel: 1, rep: 50, svc: 0.5, planes: [], routes: [], loans: 0,
    hist: [], log: [], events: [], negDays: 0, nextId: 1, last: { rev: 0, cost: 0, profit: 0, pax: 0 },
    yr: { rev: 0, cost: 0, pax: 0 }, over: false, won: false, totPax: 0,
  };
}
const fleetValue = S => S.planes.reduce((s, p) => s + planeValue(p), 0);
const netWorth = S => S.cash + fleetValue(S) - S.loans;
const loanLimit = S => 20e6 + 0.7 * fleetValue(S);
const routePlanes = (S, r) => S.planes.filter(p => p.route === r.id);
const findRoute = (S, a, b) => S.routes.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));
function log(S, txt, kind) { S.log.unshift({ day: S.day, txt, kind: kind || 'info' }); if (S.log.length > 40) S.log.pop(); }

// ---- Actions (return an error string, or null on success) ----
function buyPlane(S, id) {
  const m = MODEL[id];
  if (S.cash < m.price) return 'Not enough cash';
  S.cash -= m.price;
  const p = { id: S.nextId++, m: id, age: 0, route: null };
  S.planes.push(p);
  return null;
}
function sellPlane(S, pid) {
  const i = S.planes.findIndex(p => p.id === pid);
  if (i < 0) return 'No such aircraft';
  S.cash += planeValue(S.planes[i]) * 0.85;
  S.planes.splice(i, 1);
  return null;
}
const MAX_PRICE = 1.6, MIN_PRICE = 0.6;
function openRoute(S, a, b) {
  if (findRoute(S, a, b)) return 'Route already exists';
  const r = makeRoute(a, b);
  if (r.d < 150) return 'Too close together';
  const fee = routeFee(r.d);
  if (S.cash < fee) return 'Not enough cash';
  S.cash -= fee; r.id = S.nextId++;
  S.routes.push(r);
  return null;
}
function closeRoute(S, rid) {
  S.planes.forEach(p => { if (p.route === rid) p.route = null; });
  S.routes = S.routes.filter(r => r.id !== rid);
}
function assign(S, pid, rid) {
  const p = S.planes.find(p => p.id === pid), r = S.routes.find(r => r.id === rid);
  if (!p || !r) return 'Invalid';
  if (MODEL[p.m].range < r.d) return 'Out of range';
  p.route = rid;
  return null;
}
function takeLoan(S, amt) {
  if (S.loans + amt > loanLimit(S)) return 'Loan limit reached';
  S.loans += amt; S.cash += amt; return null;
}
function repayLoan(S, amt) {
  amt = Math.min(amt, S.loans);
  if (amt <= 0) return 'No loans';
  if (S.cash < amt) return 'Not enough cash';
  S.loans -= amt; S.cash -= amt; return null;
}

// ---- One day of simulation ----
function randomEvent(S) {
  const roll = Math.random(), d = S.day;
  if (roll < 0.2) { S.fuel = Math.min(2, S.fuel + 0.45); log(S, 'Oil crisis: fuel prices spike', 'bad'); }
  else if (roll < 0.35) { S.events.push({ k: 'dem', mult: 0.8, until: d + 120 }); log(S, 'Recession: travel demand down 20%', 'bad'); }
  else if (roll < 0.5) { S.events.push({ k: 'dem', mult: 1.12, until: d + 120 }); log(S, 'Economic boom: travel demand up 12%', 'good'); }
  else if (roll < 0.7) {
    const c = Math.floor(Math.random() * CITIES.length);
    S.events.push({ k: 'dem', city: c, mult: 1.5, until: d + 30 });
    log(S, `Festival in ${CITIES[c].name}: demand +50% for a month`, 'good');
  } else if (roll < 0.82) { S.events.push({ k: 'cost', mult: 1.15, until: d + 30 }); log(S, 'Industry strike: operating costs +15% for a month', 'bad'); }
  else if (roll < 0.92 && S.routes.length) {
    const r = S.routes[Math.floor(Math.random() * S.routes.length)];
    r.comp = Math.min(0.7, r.comp + 0.12);
    log(S, `Rival airline launches ${CITIES[r.a].code}-${CITIES[r.b].code}`, 'bad');
  } else { S.rep = Math.max(0, S.rep - 6); log(S, 'Bad press: reputation damaged', 'bad'); }
}

function tick(S) {
  if (S.over) return;
  S.day++;
  S.events = S.events.filter(e => e.until > S.day);
  S.fuel = Math.max(0.6, Math.min(2, S.fuel + (1 - S.fuel) * 0.01 + (Math.random() - 0.5) * 0.03));
  if (Math.random() < 1 / 45) randomEvent(S);
  const env = envOf(S);
  let rev = 0, cost = 0, pax = 0, lfSum = 0, lfN = 0;
  const served = new Set();
  for (const r of S.routes) {
    const ps = routePlanes(S, r);
    const ev = routeEval(env, r, r.price, ps);
    r.last = ev; r.tot += ev.profit;
    rev += ev.rev; cost += ev.cost; pax += 2 * ev.pax;
    if (ps.length) { served.add(r.a); served.add(r.b); lfSum += ev.lf; lfN++; }
    const margin = ev.rev ? ev.profit / ev.rev : 0;
    r.comp += (Math.min(0.7, r.c0 + 0.3 * Math.max(0, Math.min(0.6, margin))) - r.comp) * 0.015;
  }
  for (const p of S.planes) {
    if (!p.route) cost += planeFixed(MODEL[p.m], p.age) * env.costMult;
    p.age++;
  }
  cost += 4000 + 600 * S.planes.length + 1500 * served.size + S.loans * 0.08 / 365;
  S.cash += rev - cost;
  S.totPax += pax;
  S.last = { rev, cost, profit: rev - cost, pax };
  S.yr.rev += rev; S.yr.cost += cost; S.yr.pax += pax;

  const avgAge = S.planes.length ? S.planes.reduce((s, p) => s + p.age, 0) / S.planes.length : 0;
  const lf = lfN ? lfSum / lfN : 0.7;
  const target = 25 + 55 * S.svc - Math.min(10, avgAge / 730) + 8 * (lf - 0.7);
  S.rep = Math.max(0, Math.min(100, S.rep + (target - S.rep) * 0.02));

  S.negDays = S.cash < 0 ? S.negDays + 1 : 0;
  if (S.negDays === 1) log(S, 'Cash is negative! Fix it within 30 days or the airline goes bankrupt', 'bad');
  if (S.negDays >= 30) { S.over = true; log(S, 'Bankruptcy', 'bad'); }
  if (!S.won && netWorth(S) >= WIN_NW) { S.won = true; log(S, 'You reached $1B net worth!', 'good'); }
  if (S.day % 7 === 0) { S.hist.push({ day: S.day, cash: S.cash, nw: netWorth(S) }); if (S.hist.length > 400) S.hist.shift(); }
  if (S.day % 365 === 0) {
    log(S, `Year ${S.day / 365} results: revenue ${fmt(S.yr.rev)}, profit ${fmt(S.yr.rev - S.yr.cost)}`, S.yr.rev > S.yr.cost ? 'good' : 'bad');
    S.yr = { rev: 0, cost: 0, pax: 0 };
  }
}

function fmt(v) {
  const a = Math.abs(v), s = v < 0 ? '-' : '';
  if (a >= 1e9) return s + '$' + (a / 1e9).toFixed(2) + 'B';
  if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(1) + 'M';
  if (a >= 1e3) return s + '$' + Math.round(a / 1e3) + 'K';
  return s + '$' + Math.round(a);
}

if (typeof module !== 'undefined') module.exports = { MAX_PRICE, MODELS, MODEL, CITIES, dist, refFare, makeRoute, routeEval, envOf, newState, buyPlane, openRoute, assign, tick, netWorth, routePlanes, legsPerDay, routeFee, fmt, takeLoan };
