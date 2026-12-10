ADMIN = {
 'argentina-provinces': ['Argentina'], 'australia-states': ['Australia'], 'bangladesh-map': ['gb:BGD-ADM2'], 'brazil-states': ['Brazil'],
 'canada-provinces': ['Canada'], 'china-provinces': ['China', 'Hong Kong S.A.R.', 'Macau S.A.R'], 'egypt-governorates': ['Egypt'],
 'france-regions': ['France'], 'germany-states': ['Germany'], 'india-states': ['India'], 'indonesia-provinces': ['gb:IDN-ADM1'],
 'iran-provinces': ['Iran'], 'italy-regions': ['Italy'], 'japan-prefectures': ['Japan'], 'malaysia-states': ['Malaysia'],
 'mexico-states': ['Mexico'], 'nepal-provinces': ['gb:NPL-ADM1'], 'nigeria-states': ['Nigeria'], 'pakistan-map': ['Pakistan'],
 'philippines-regions': ['Philippines'], 'russia-districts': ['Russia'], 'saudi-provinces': ['Saudi Arabia'],
 'south-africa-provinces': ['South Africa'], 'south-korea-provinces': ['South Korea'], 'spain-regions': ['Spain'],
 'thailand-provinces': ['Thailand'], 'turkey-regions': ['Turkey'], 'uae-emirates': ['United Arab Emirates'],
 'uk-nations': ['United Kingdom'], 'usa-states': ['United States of America'], 'vietnam-provinces': ['Vietnam'],
}
SKIP = {'australia-states': ['Macquarie Island', 'Lord Howe Island'], 'uae-emirates': ['Neutral Zone'], 'china-provinces': ['Paracel Islands'], 'russia-districts': ['Crimea', 'Sevastopol']}

def _ph(it, p):
    r = str(p.get('region') or ''); n = p.get('name')
    negros = n in ('Negros Occidental', 'Bacolod', 'Negros Oriental', 'Siquijor')
    key = {'Ilocos Region': 'Ilocos', 'Cordillera': 'Cordillera', 'Cagayan Valley': 'Cagayan Valley', 'Central Luzon': 'Central Luzon', 'Metro Manila': 'National Capital',
           'Calabarzon': 'CALABARZON', 'Mimaropa': 'MIMAROPA', 'Bicol Region': 'Bicol', 'Western Visayas': 'Western Visayas', 'Central Visayas': 'Central Visayas',
           'Eastern Visayas': 'Eastern Visayas', 'Zamboanga Peninsula': 'Zamboanga', 'Northern Mindanao': 'Northern Mindanao', 'Caraga': 'Region XIII',
           'Bangsamoro': 'ARMM', 'Soccsksargen': 'SOCCSKSARGEN', 'Davao Region': 'Davao ('}
    if it == 'Negros Island Region': return negros
    return (not negros) and key[it] in r

_S = ('Krasnodar', 'Adygey', 'Rostov', "Astrakhan'", 'Volgograd', 'Kalmyk')
_NC = ('Karachay-Cherkess', 'Kabardin-Balkar', 'North Ossetia', 'Ingush', 'Chechnya', 'Dagestan', "Stavropol'")
_FE = ('Buryat', 'Chita')
def _ru(it, p):
    r = p.get('region'); n = p.get('name')
    if n in _S: d = 'Southern'
    elif n in _NC: d = 'North Caucasian'
    elif n in _FE: d = 'Far Eastern'
    else: d = {'Urals': 'Ural'}.get(r, r)
    return d == it

RULES = {
 ('philippines-regions', 'Regions'): _ph,
 ('russia-districts', 'Districts'): _ru,
 ('uk-nations', 'Nations'): ('prop', 'geonunit', {}),
 ('thailand-provinces', 'Regions'): ('list', 'Provinces'),
 ('turkey-regions', 'Regions'): ('list', 'Provinces'),
 ('france-regions', 'Regions'): ('prop', 'region', {'Normandy': 'Normandie', 'Brittany': 'Bretagne', 'Corsica': 'Corse', 'French Guiana': 'Guyane française', "Provence-Alpes-Côte d'Azur": "Provence-Alpes-Côte-d'Azur"}),
 ('italy-regions', 'Regions'): ('prop', 'region', {'Aosta Valley': "Valle d'Aosta", 'Lombardy': 'Lombardia', 'Piedmont': 'Piemonte', 'Tuscany': 'Toscana', 'Sardinia': 'Sardegna'}),
 ('spain-regions', 'Regions'): ('prop', 'region', {'Navarre': 'Foral de Navarra', 'Basque Country': 'País Vasco', 'Catalonia': 'Cataluña', 'Castile and León': 'Castilla y León', 'Community of Madrid': 'Madrid',
    'Valencian Community': 'Valenciana', 'Balearic Islands': 'Islas Baleares', 'Andalusia': 'Andalucía', 'Region of Murcia': 'Murcia', 'Canary Islands': 'Canary Is.'}),
}
ALIAS = {
 ('argentina-provinces', 'Buenos Aires'): ['=Buenos Aires'], ('argentina-provinces', 'Buenos Aires City'): ['=Ciudad de Buenos Aires'],
 ('australia-states', 'New South Wales'): ['=New South Wales'], ('australia-states', 'Australian Capital Territory'): ['=Australian Capital Territory', '=Jervis Bay Territory'],
 ('china-provinces', 'Tibet'): ['=Xizang'], ('china-provinces', 'Inner Mongolia'): ['=Inner Mongol'], ('china-provinces', 'Hong Kong'): ['@Hong Kong S.A.R.'], ('china-provinces', 'Macau'): ['@Macau S.A.R'],
 ('china-provinces', 'Shanxi'): ['=Shanxi'], ('china-provinces', 'Shaanxi'): ['=Shaanxi'],
 ('mexico-states', 'State of Mexico'): ['=México'], ('mexico-states', 'Mexico City'): ['=Distrito Federal'],
 ('pakistan-map', 'Azad Jammu and Kashmir'): ['=Azad Kashmir'], ('pakistan-map', 'Khyber Pakhtunkhwa'): ['Khyber Pakhtunkhwa', '=F.A.T.A.'],
 ('usa-states', 'Washington, D.C.'): ['=District of Columbia'], ('usa-states', 'Washington'): ['=Washington'],
 ('uae-emirates', 'Fujairah'): ['=Fujayrah'],
 ('nepal-provinces', 'Koshi'): ['=Biratnagar'], ('nepal-provinces', 'Madhesh'): ['=Janakpur'], ('nepal-provinces', 'Sudurpashchim'): ['=Sudurpaschim'],
 ('indonesia-provinces', 'Jakarta'): ['=Jakarta Special Capital Region'], ('indonesia-provinces', 'Yogyakarta'): ['=Special Region of Yogyakarta'],
 # Vietnam: the 34 units since 2025, each made of the earlier provinces
 ('vietnam-provinces', 'Tuyen Quang'): ['iso:VN-07', 'iso:VN-03'], ('vietnam-provinces', 'Lao Cai'): ['iso:VN-02', 'iso:VN-06'],
 ('vietnam-provinces', 'Thai Nguyen'): ['iso:VN-69', 'iso:VN-53'], ('vietnam-provinces', 'Phu Tho'): ['iso:VN-68', 'iso:VN-70', 'iso:VN-14'],
 ('vietnam-provinces', 'Bac Ninh'): ['iso:VN-56', 'iso:VN-54'], ('vietnam-provinces', 'Hung Yen'): ['iso:VN-66', 'iso:VN-20'],
 ('vietnam-provinces', 'Hai Phong'): ['iso:VN-HP', 'iso:VN-61'], ('vietnam-provinces', 'Ninh Binh'): ['iso:VN-18', 'iso:VN-63', 'iso:VN-67'],
 ('vietnam-provinces', 'Quang Tri'): ['iso:VN-25', 'iso:VN-24'], ('vietnam-provinces', 'Hue'): ['iso:VN-26'],
 ('vietnam-provinces', 'Da Nang'): ['iso:VN-DN', 'iso:VN-27'], ('vietnam-provinces', 'Quang Ngai'): ['iso:VN-29', 'iso:VN-28'],
 ('vietnam-provinces', 'Gia Lai'): ['iso:VN-30', 'iso:VN-31'], ('vietnam-provinces', 'Dak Lak'): ['iso:VN-33', 'iso:VN-32'],
 ('vietnam-provinces', 'Khanh Hoa'): ['iso:VN-34', 'iso:VN-36'], ('vietnam-provinces', 'Lam Dong'): ['iso:VN-35', 'iso:VN-72', 'iso:VN-40'],
 ('vietnam-provinces', 'Dong Nai'): ['iso:VN-39', 'iso:VN-58'], ('vietnam-provinces', 'Ho Chi Minh City'): ['iso:VN-SG', 'iso:VN-57', 'iso:VN-43'],
 ('vietnam-provinces', 'Tay Ninh'): ['iso:VN-37', 'iso:VN-41'], ('vietnam-provinces', 'Dong Thap'): ['iso:VN-45', 'iso:VN-46'],
 ('vietnam-provinces', 'Vinh Long'): ['iso:VN-49', 'iso:VN-50', 'iso:VN-51'], ('vietnam-provinces', 'Can Tho'): ['iso:VN-CT', 'iso:VN-52', 'iso:VN-73'],
 ('vietnam-provinces', 'Ca Mau'): ['iso:VN-59', 'iso:VN-55'], ('vietnam-provinces', 'An Giang'): ['iso:VN-44', 'iso:VN-47'],
 # Bangladesh: new spellings
 ('bangladesh-map', 'Bogura'): ['=Bogra'], ('bangladesh-map', 'Chapainawabganj'): ['=Nawabganj'], ('bangladesh-map', 'Netrokona'): ['=Netrakona'],
 ('bangladesh-map', 'Moulvibazar'): ['=Maulvibazar'], ('bangladesh-map', 'Jashore'): ['=Jessore'], ('bangladesh-map', 'Jhalokathi'): ['=Jhalokati'],
 ('bangladesh-map', 'Barishal'): ['=Barisal'], ('bangladesh-map', 'Brahmanbaria'): ['=Brahamanbaria'], ('bangladesh-map', 'Cumilla'): ['=Comilla'],
 ('bangladesh-map', 'Chattogram'): ['=Chittagong'],
}
# places with no outline of their own in the data: shown as a pin at (longitude, latitude)
PINS = {
 ('indonesia-provinces', 'Southwest Papua'): (131.6, -1.2), ('indonesia-provinces', 'Central Papua'): (136.3, -3.7),
 ('indonesia-provinces', 'Highland Papua'): (139.3, -4.2), ('indonesia-provinces', 'South Papua'): (139.6, -7.3),
}
RULES[('bangladesh-map', '8 divisions')] = ('list', '64 districts')
