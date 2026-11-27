/// <reference types="google.maps" />
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  AdvancedMarkerProps,
  InfoWindow,
  Map,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, Layers, Loader2, MapPin, Navigation } from 'lucide-react';
import { HeadOfficeInfo } from '../types/travel';
import { DEFAULT_HEAD_OFFICE_INFO } from '../utils/travelContentStore';

export type OfficeId = 'office1' | 'office2';

export interface ResolvedOfficeLocation {
  id: OfficeId;
  badge: string;
  titleBn: string;
  addressBn: string;
  searchQueries: string[];
  position: { lat: number; lng: number } | null;
  formattedAddress: string | null;
  placeId: string | null;
}

interface OfficeApiResponse {
  apiKey?: string;
  quotaExceeded?: boolean;
  offices?: Array<{
    id: OfficeId;
    position: { lat: number; lng: number } | null;
    formattedAddress: string | null;
    placeId: string | null;
  }>;
}

const toEnglishDigits = (value: string) =>
  value.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));

const stripOfficePrefix = (address: string) =>
  address.replace(/^অফিস[–-]?[১১২12]\s*[:ঃ-]?\s*/i, '').trim();

const OfficeMarkerWithRef: React.FC<
  AdvancedMarkerProps & {
    onMarkerClick: (marker: google.maps.marker.AdvancedMarkerElement) => void;
    onMarkerReady?: (marker: google.maps.marker.AdvancedMarkerElement) => void;
  }
> = ({ children, onMarkerClick, onMarkerReady, ...advancedMarkerProps }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  useEffect(() => {
    if (marker && onMarkerReady) {
      onMarkerReady(marker);
    }
  }, [marker, onMarkerReady]);

  return (
    <AdvancedMarker
      ref={markerRef}
      onClick={() => {
        if (marker) {
          onMarkerClick(marker);
        }
      }}
      {...advancedMarkerProps}
    >
      {children}
    </AdvancedMarker>
  );
};

interface PlacesSdkResolverProps {
  offices: ResolvedOfficeLocation[];
  serverLoaded: boolean;
  onResolveFromPlaces: (
    id: OfficeId,
    resolved: {
      position: { lat: number; lng: number };
      formattedAddress: string | null;
      placeId: string | null;
    }
  ) => void;
  onResolutionSettled: () => void;
}

const PlacesSdkResolver: React.FC<PlacesSdkResolverProps> = ({
  offices,
  serverLoaded,
  onResolveFromPlaces,
  onResolutionSettled,
}) => {
  const placesLib = useMapsLibrary('places');

  useEffect(() => {
    if (!serverLoaded || !placesLib?.Place) return;
    let cancelled = false;

    const resolveMissing = async () => {
      for (const office of offices) {
        if (cancelled || office.position) continue;
        for (const textQuery of office.searchQueries) {
          if (cancelled) break;
          try {
            const { places } = await placesLib.Place.searchByText({
              textQuery,
              fields: ['id', 'displayName', 'formattedAddress', 'location'],
              region: 'bd',
              maxResultCount: 1,
            });
            const first = places?.[0];
            if (first?.location && !cancelled) {
              onResolveFromPlaces(office.id, {
                position: {
                  lat: first.location.lat(),
                  lng: first.location.lng(),
                },
                formattedAddress: first.formattedAddress || null,
                placeId: first.id || null,
              });
              break;
            }
          } catch (err) {
            const msg = String(err || '');
            if (
              msg.includes('RESOURCE_EXHAUSTED') ||
              msg.includes('OVER_QUERY_LIMIT') ||
              msg.includes('429')
            ) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
              if (!cancelled) onResolutionSettled();
              return;
            }
          }
        }
      }
      if (!cancelled) onResolutionSettled();
    };

    void resolveMissing();
    return () => {
      cancelled = true;
    };
  }, [serverLoaded, placesLib, offices, onResolveFromPlaces, onResolutionSettled]);

  return null;
};

interface MapViewportControllerProps {
  offices: ResolvedOfficeLocation[];
  selectedOfficeId: OfficeId;
  viewMode: 'single' | 'all';
}

const MapViewportController: React.FC<MapViewportControllerProps> = ({
  offices,
  selectedOfficeId,
  viewMode,
}) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const validOffices = offices.filter((o) => o.position !== null);
    if (validOffices.length === 0) return;

    const selected = offices.find((o) => o.id === selectedOfficeId && o.position);

    if (viewMode === 'all' && validOffices.length > 1 && typeof google !== 'undefined' && google.maps?.LatLngBounds) {
      const bounds = new google.maps.LatLngBounds();
      for (const item of validOffices) {
        if (item.position) bounds.extend(item.position);
      }
      map.fitBounds(bounds, { top: 44, right: 32, bottom: 28, left: 32 });
      return;
    }

    if (selected?.position) {
      map.panTo(selected.position);
      map.setZoom(18);
    }
  }, [map, offices, selectedOfficeId, viewMode]);

  return null;
};

interface OfficeLocationMapCardProps {
  headOffice?: HeadOfficeInfo;
  selectedOfficeId?: OfficeId;
  onSelectOfficeChange?: (id: OfficeId) => void;
}

export const OfficeLocationMapCard: React.FC<OfficeLocationMapCardProps> = ({
  headOffice = DEFAULT_HEAD_OFFICE_INFO,
  selectedOfficeId: controlledOfficeId,
  onSelectOfficeChange,
}) => {
  const [internalSelectedOfficeId, setInternalSelectedOfficeId] = useState<OfficeId>('office1');
  const selectedOfficeId = controlledOfficeId ?? internalSelectedOfficeId;

  const [viewMode, setViewMode] = useState<'single' | 'all'>('single');
  const [mapType, setMapType] = useState<'hybrid' | 'roadmap'>('hybrid');
  const [infoWindowOpen, setInfoWindowOpen] = useState(false);
  const [selectedMarker, setSelectedMarker] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [serverApiKey, setServerApiKey] = useState('');
  const [serverLoaded, setServerLoaded] = useState(false);
  const [placesSettled, setPlacesSettled] = useState(false);
  const [serverCoords, setServerCoords] = useState<
    Record<
      string,
      {
        position: { lat: number; lng: number } | null;
        formattedAddress: string | null;
        placeId: string | null;
      }
    >
  >({});
  const [markerElements, setMarkerElements] = useState<
    Record<string, google.maps.marker.AdvancedMarkerElement | null>
  >({});

  const envMapsKey =
    ((import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const effectiveApiKey = envMapsKey || serverApiKey;

  const office1Display =
    toEnglishDigits(stripOfficePrefix(headOffice.addressBn || '')) ||
    'বাড়ইপাড়া, গার্ডিয়ান অফিসের সাথে, পলমল গেট সংলগ্ন, জালশুকা রোড, মনির মার্কেট, আশুলিয়া, সাভার, ঢাকা ।';

  const office2Display =
    toEnglishDigits(
      stripOfficePrefix(headOffice.office2AddressBn || headOffice.branchNoteBn || '')
    ) ||
    'চন্দ্রা ওয়ালটন মাইক্রোটেক সংলগ্ন, গ্রাম বাংলা,কালিয়াকৈ, গাজীপুর–1750।';

  const baseOffices: ResolvedOfficeLocation[] = useMemo(() => {
    const o1 = serverCoords['office1'];
    const o2 = serverCoords['office2'];
    return [
      {
        id: 'office1',
        badge: 'অফিস–1',
        titleBn: 'টোটো কোম্পানি — অফিস–1 (ফাতেমা ষ্টুডিও এন্ড ফটোকপি, আশুলিয়া)',
        addressBn: office1Display,
        searchQueries: [
          'ফাতেমা ষ্টুডিও এন্ড ফটোকপি, আশুলিয়া, Bangladesh',
          'ফাতেমা স্টুডিও এন্ড ফটোকপি, জালসুকা রোড, বাড়ইপাড়া, আশুলিয়া, Bangladesh',
          'Fatema Studio & Photocopy, Baroipara, Ashulia, Savar, Bangladesh',
          'বাড়ইপাড়া চশমা ঘর, জালসুকা রোড, আশুলিয়া, Bangladesh',
        ],
        position: o1?.position || null,
        formattedAddress: o1?.formattedAddress || null,
        placeId: o1?.placeId || null,
      },
      {
        id: 'office2',
        badge: 'অফিস–2',
        titleBn: 'টোটো কোম্পানি — অফিস–2 (চন্দ্রা, কালিয়াকৈর, গাজীপুর)',
        addressBn: office2Display,
        searchQueries: [
          'Walton Microtech, Chandra, Kaliakoir, Gazipur 1750, Bangladesh',
          `${office2Display}, Bangladesh`,
          'Chandra, Kaliakoir, Gazipur 1750, Bangladesh',
        ],
        position: o2?.position || null,
        formattedAddress: o2?.formattedAddress || null,
        placeId: o2?.placeId || null,
      },
    ];
  }, [office1Display, office2Display, serverCoords]);

  useEffect(() => {
    if (controlledOfficeId) {
      setViewMode('single');
      const m = markerElements[controlledOfficeId];
      if (m) {
        setSelectedMarker(m);
      }
    }
  }, [controlledOfficeId, markerElements]);

  useEffect(() => {
    let active = true;
    const loadOffices = async () => {
      try {
        const res = await fetch('/api/maps/offices');
        const payload = (await res.json()) as OfficeApiResponse;
        if (!active) return;

        if (res.status === 429 || payload?.quotaExceeded) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (payload?.apiKey) {
          setServerApiKey(payload.apiKey);
        }
        if (Array.isArray(payload?.offices)) {
          const nextCoords: Record<
            string,
            {
              position: { lat: number; lng: number } | null;
              formattedAddress: string | null;
              placeId: string | null;
            }
          > = {};
          for (const item of payload.offices) {
            if (item?.id) {
              nextCoords[item.id] = {
                position: item.position || null,
                formattedAddress: item.formattedAddress || null,
                placeId: item.placeId || null,
              };
            }
          }
          setServerCoords((prev) => ({ ...nextCoords, ...prev }));
        }
      } catch {
        // Places JS SDK resolver can still resolve if API key is present
      } finally {
        if (active) setServerLoaded(true);
      }
    };
    void loadOffices();
    return () => {
      active = false;
    };
  }, [office1Display, office2Display]);

  const handleResolveFromPlaces = useCallback(
    (
      id: OfficeId,
      resolved: {
        position: { lat: number; lng: number };
        formattedAddress: string | null;
        placeId: string | null;
      }
    ) => {
      setServerCoords((prev) => ({
        ...prev,
        [id]: resolved,
      }));
    },
    []
  );

  const handleResolutionSettled = useCallback(() => {
    setPlacesSettled(true);
  }, []);

  const handleSelectOffice = useCallback(
    (id: OfficeId, marker?: google.maps.marker.AdvancedMarkerElement | null) => {
      if (onSelectOfficeChange) {
        onSelectOfficeChange(id);
      } else {
        setInternalSelectedOfficeId(id);
      }
      setViewMode('single');
      setInfoWindowOpen(true);
      const resolvedMarker = marker ?? markerElements[id] ?? null;
      if (resolvedMarker) {
        setSelectedMarker(resolvedMarker);
      }
    },
    [markerElements, onSelectOfficeChange]
  );

  const activeOffice =
    baseOffices.find((o) => o.id === selectedOfficeId) || baseOffices[0];

  const firstValidCenter =
    activeOffice.position || baseOffices.find((o) => o.position)?.position || null;

  const registerMarkerInstance = useCallback(
    (id: OfficeId, marker: google.maps.marker.AdvancedMarkerElement) => {
      setMarkerElements((prev) => {
        if (prev[id] === marker) return prev;
        return { ...prev, [id]: marker };
      });
      if (id === selectedOfficeId && !selectedMarker) {
        setSelectedMarker(marker);
      }
    },
    [selectedOfficeId, selectedMarker]
  );

  const buildGoogleMapsHref = (office: ResolvedOfficeLocation) => {
    const query = office.position
      ? `${office.position.lat},${office.position.lng}`
      : office.searchQueries[0] || office.addressBn;
    const base = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    return office.placeId ? `${base}&query_place_id=${encodeURIComponent(office.placeId)}` : base;
  };

  return (
    <div id="office-map-box" className="w-full rounded-xl overflow-hidden border border-slate-700/90 bg-slate-950/90 shadow-2xl">
      {/* Compact Header & Clickable Both Offices Tabs */}
      <div className="px-3 py-2 bg-white text-slate-800 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#188038]" />
          <span className="text-[#188038] font-semibold text-xs">Open now</span>
          <span className="text-slate-300">•</span>
          <span className="text-[11px] text-slate-700 font-medium">Open 24 hours</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {baseOffices.map((office) => {
            const isSelected = selectedOfficeId === office.id && viewMode === 'single';
            return (
              <button
                key={office.id}
                type="button"
                onClick={() => handleSelectOffice(office.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-[#EA4335] text-white border-[#B31412] shadow-xs'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-red-50 hover:text-[#B31412] hover:border-red-300'
                }`}
                title={office.addressBn}
              >
                <MapPin className="w-3 h-3 shrink-0" />
                <span>{office.badge}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setViewMode('all');
              setInfoWindowOpen(false);
            }}
            className={`px-2 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
              viewMode === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            ২টি একসাথে
          </button>
        </div>
      </div>

      {/* Selected Office Full Address Bar */}
      <div className="px-3 py-1.5 bg-slate-50 text-slate-800 border-b border-slate-200 flex items-center justify-between gap-2 text-[11px]">
        <p className="font-medium leading-snug text-slate-800 line-clamp-1">
          <span className="font-bold text-[#B31412] mr-1">{activeOffice.badge}:</span>
          {activeOffice.addressBn}
        </p>
        <a
          href={buildGoogleMapsHref(activeOffice)}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-1 text-[#1a73e8] hover:underline font-semibold"
        >
          <span>Google Maps</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Google Map Satellite/Hybrid Viewport matching red box space */}
      <div className="relative w-full h-[225px] sm:h-[250px] bg-slate-900">
        {effectiveApiKey ? (
          <APIProvider
            apiKey={effectiveApiKey}
            libraries={['marker', 'places']}
            language="bn"
            region="BD"
          >
            <PlacesSdkResolver
              offices={baseOffices}
              serverLoaded={serverLoaded}
              onResolveFromPlaces={handleResolveFromPlaces}
              onResolutionSettled={handleResolutionSettled}
            />

            {firstValidCenter ? (
              <Map
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                defaultCenter={firstValidCenter}
                defaultZoom={18}
                mapTypeId={mapType}
                gestureHandling="cooperative"
                clickableIcons={false}
                mapTypeControl={false}
                streetViewControl={false}
                fullscreenControl={true}
                style={{ width: '100%', height: '100%' }}
              >
                <MapViewportController
                  offices={baseOffices}
                  selectedOfficeId={selectedOfficeId}
                  viewMode={viewMode}
                />

                {baseOffices.map((office) => {
                  if (!office.position) return null;
                  const isSelected = selectedOfficeId === office.id;
                  return (
                    <OfficeMarkerWithRef
                      key={office.id}
                      position={office.position}
                      title={office.titleBn}
                      zIndex={isSelected ? 100 : 10}
                      onMarkerReady={(marker) => registerMarkerInstance(office.id, marker)}
                      onMarkerClick={(marker) => {
                        registerMarkerInstance(office.id, marker);
                        handleSelectOffice(office.id, marker);
                      }}
                    >
                      <Pin
                        background={isSelected ? '#EA4335' : '#64748B'}
                        borderColor={isSelected ? '#B31412' : '#334155'}
                        glyphColor="#FFFFFF"
                        scale={isSelected ? 1.2 : 0.95}
                      />
                    </OfficeMarkerWithRef>
                  );
                })}

                {infoWindowOpen && selectedMarker && activeOffice.position && (
                  <InfoWindow
                    anchor={selectedMarker}
                    pixelOffset={[0, -4]}
                    onCloseClick={() => setInfoWindowOpen(false)}
                  >
                    <div className="max-w-[220px] text-slate-900 space-y-1 p-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block w-2 h-2 rounded-full bg-[#EA4335]" />
                        <p className="font-bold text-xs text-slate-900">
                          {activeOffice.titleBn}
                        </p>
                      </div>
                      <p className="text-[11px] leading-snug text-slate-700">
                        {activeOffice.addressBn}
                      </p>
                      {activeOffice.formattedAddress && (
                        <p className="text-[10px] text-slate-500">
                          {activeOffice.formattedAddress}
                        </p>
                      )}
                      <a
                        href={buildGoogleMapsHref(activeOffice)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 pt-0.5"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Google Maps-এ দেখুন</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </InfoWindow>
                )}
              </Map>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 text-slate-300 text-xs">
                {!serverLoaded || !placesSettled ? (
                  <>
                    <Loader2 className="w-5 h-5 text-[#EA4335] animate-spin mb-1.5" />
                    <p className="font-medium text-slate-200">
                      Google Maps লোকেশন প্রস্তুত হচ্ছে...
                    </p>
                  </>
                ) : (
                  <>
                    <MapPin className="w-6 h-6 text-[#EA4335] mb-1.5" />
                    <p className="font-semibold text-white">
                      অফিস লোকেশন Google Maps-এ দেখুন
                    </p>
                    <a
                      href={buildGoogleMapsHref(activeOffice)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-sky-400 hover:underline font-medium"
                    >
                      <span>{activeOffice.badge} ম্যাপে খুলুন</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
              </div>
            )}
          </APIProvider>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 text-slate-300 text-xs">
            <MapPin className="w-6 h-6 text-[#EA4335] mb-1.5" />
            <p className="font-semibold text-white">
              Google Maps লোড হচ্ছে...
            </p>
          </div>
        )}

        {/* Bottom-Left Satellite/Map Layers Switcher matching screenshot */}
        <button
          type="button"
          onClick={() => setMapType((prev) => (prev === 'hybrid' ? 'roadmap' : 'hybrid'))}
          className="absolute bottom-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-white text-slate-800 border border-slate-300 shadow-md text-[11px] font-semibold cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-[#1a73e8]" />
          <span>{mapType === 'hybrid' ? 'Layers: স্যাটেলাইট' : 'Layers: ম্যাপ'}</span>
        </button>
      </div>
    </div>
  );
};
