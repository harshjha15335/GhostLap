"""Map areas for the OpenStreetMap-built circuits (fetch_osm.py, prepare.py, build-baku.mjs).

bbox      west, south, east, north (degrees) of the area downloaded and built
origin    lon, lat of the local metre frame
relation  OSM relation of the circuit (None: every highway=raceway way in the bbox)
landmarks / site_way   Baku only: positions of the separate landmark models
"""
import sys

SITES = {
    'baku': {
        'bbox': (49.815, 40.352, 49.865, 40.382),
        'origin': (49.84, 40.367),
        'relation': 11266687,
        'landmarks': {'flame-towers': (49.8263, 40.3596), 'maiden-tower': (49.83722, 40.36611)},
        'site_way': 340060268,
    },
    # Autódromo Hermanos Rodríguez (Magdalena Mixhuca sports city)
    # stadium_ways: stadium outlines drawn as open stands (not tagged as buildings in OSM; the track runs through)
    'mexico-city': {'bbox': (-99.106, 19.390, -99.072, 19.416), 'origin': (-99.089, 19.403), 'relation': None,
                    'stadium_ways': [1315412542]},
    # Miami International Autodrome (Hard Rock Stadium grounds)
    'miami': {'bbox': (-80.256, 25.946, -80.220, 25.970), 'origin': (-80.238, 25.958), 'relation': None},
    # Madring (IFEMA / Valdebebas, Madrid)
    'madring': {'bbox': (-3.640, 40.452, -3.598, 40.482), 'origin': (-3.619, 40.467), 'relation': None},
}


def site_from_argv():
    slug = sys.argv[1] if len(sys.argv) > 1 else 'baku'
    if slug not in SITES:
        sys.exit(f'unknown site {slug}; one of {", ".join(SITES)}')
    return slug, SITES[slug]
