# Venues 0.81 (research for CI 'Relief')

Written: 5 rows in venues.jsonl (4 venues + 1 variant): Masaryk 1930 and 1949, Isle of Man Highroads 1905 and Short 1906-07, Savannah 1911.
Not written (no usable route geometry from allowed tools): 18 venues, see not-found.tsv (each line lists the verified anchor coordinates).

Confidence: none is 'high'.
- medium: v81_masaryk_1930 (order of villages from encyklopedie.brna.cz, 7 verified wiki coordinates; Veselka proxy, Lískovec approx),
          v81_iom_highroads_1905 and _short_1906 (road list from en.wiki 'Highroads Course'; Sandygate Loop missing in 1905).
- low: v81_masaryk_1949, v81_savannah_1911 (3 points only; direction unresolved).

Tool limits: Wikipedia gives only one coordinate per circuit article (centre), corner coordinates are absent; Wikidata/Overpass closed.
All pts have ll and src. Points were NOT checked against OSM routing; verify routed length vs lap_km.
