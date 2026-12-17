import type maplibregl from "maplibre-gl";
import type { BasemapId } from "../app/store";

export const BASEMAP_OPTIONS: Array<{
  id: BasemapId;
  label: string;
  description: string;
  attribution: string;
}> = [
  {
    id: "sentinel2",
    label: "Sentinel-2 cloudless",
    description: "Satellite sans nuages (EOX 2021)",
    attribution: "Sentinel-2 cloudless © EOX, CC BY-NC-SA · Image : 2021",
  },
  {
    id: "esri_hybrid",
    label: "ESRI Imagerie + repères",
    description: "Satellite + limites admin., villes, fleuves et océans",
    attribution: "© Esri, Maxar, Earthstar Geographics, GEBCO, NOAA",
  },
  {
    id: "esri_street",
    label: "ESRI World Street Map",
    description: "Carte routière et topographique ESRI",
    attribution: "© Esri, HERE, Garmin, OpenStreetMap contributors",
  },
  {
    id: "osm",
    label: "OpenStreetMap (OSM)",
    description: "Carte libre collaborative OpenStreetMap",
    attribution: "© OpenStreetMap contributors (ODbL 1.0)",
  },
];

export function buildBasemapStyle(
  basemap: BasemapId,
  externalUrl = ""
): maplibregl.StyleSpecification {
  if (externalUrl.trim()) {
    return {
      version: 8,
      sources: {
        "custom-raster": {
          type: "raster",
          tiles: [externalUrl.trim()],
          tileSize: 256,
          attribution: "Imagerie externe fournie par l'utilisateur",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
        { id: "custom-layer", type: "raster", source: "custom-raster", minzoom: 0, maxzoom: 18 },
      ],
    };
  }

  if (basemap === "esri_hybrid") {
    return {
      version: 8,
      sources: {
        "esri-imagery": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "© Esri, Maxar, Earthstar Geographics",
        },
        "esri-ocean-ref": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "© Esri, GEBCO, NOAA",
        },
        "esri-boundaries": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "© Esri",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
        { id: "esri-imagery-layer", type: "raster", source: "esri-imagery", minzoom: 0, maxzoom: 18 },
        { id: "esri-ocean-ref-layer", type: "raster", source: "esri-ocean-ref", minzoom: 0, maxzoom: 13 },
        { id: "esri-boundaries-layer", type: "raster", source: "esri-boundaries", minzoom: 0, maxzoom: 18 },
      ],
    };
  }

  if (basemap === "esri_street") {
    return {
      version: 8,
      sources: {
        "esri-street": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "© Esri, HERE, Garmin, OpenStreetMap contributors",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
        { id: "esri-street-layer", type: "raster", source: "esri-street", minzoom: 0, maxzoom: 18 },
      ],
    };
  }

  if (basemap === "osm") {
    return {
      version: 8,
      sources: {
        "osm-standard": {
          type: "raster",
          tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
          tileSize: 256,
          attribution: "© OpenStreetMap contributors (ODbL 1.0)",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
        { id: "osm-layer", type: "raster", source: "osm-standard", minzoom: 0, maxzoom: 19 },
      ],
    };
  }

  return {
    version: 8,
    sources: {
      "s2-cloudless": {
        type: "raster",
        tiles: [
          "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2021_3857/default/GoogleMapsCompatible/{z}/{y}/{x}.jpg",
        ],
        tileSize: 256,
        attribution: "Sentinel-2 cloudless © EOX, CC BY-NC-SA (2021)",
      },
    },
    layers: [
      { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
      { id: "s2-layer", type: "raster", source: "s2-cloudless", minzoom: 0, maxzoom: 15 },
    ],
  };
}
