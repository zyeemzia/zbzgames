# Map shapes for the map games

`play/maps/<game>.js` holds the drawn outline of every place in a map game. They are built
from open boundary data, which is not kept in this repository:

- `admin1.geojson`: Natural Earth `ne_10m_admin_1_states_provinces` (public domain)
- `admin0_10m.geojson`: Natural Earth `ne_10m_admin_0_countries` (public domain)
- `gb/NPL-ADM1.geojson`, `gb/BGD-ADM2.geojson`, `gb/IDN-ADM1.geojson`: geoBoundaries, simplified files

Put those next to the scripts, then:

    node dump.js            # reads the games, writes games.json
    python match.py         # report: every place must match an outline
    python build_maps.py    # writes play/maps/<game>.js
    node world_dump.js && python world_maps.py   # World Atlas continents

`rules.py` says how a game's places map to the data (new names, merged provinces, pins).
After that run `tools/build_arcade.py`.
