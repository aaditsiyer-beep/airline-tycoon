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
