import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useNavigate } from 'react-router';
import { Box, Button, Grid, Flex, Input, Stack, Text } from '@chakra-ui/react';
import { ShopButton } from '../../Components/common/ShopButton';
import { TextField } from '../../Components/common/TextField';
import { ShopLayout } from '../../Components/layout/ShopLayout';
import {
  COORD_DECIMAL_PLACES,
  DEFAULT_LOCATION,
  DEFAULT_ZOOM,
  TILE_ATTRIBUTION,
  TILE_URL,
  WEEKDAYS,
} from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { useShop } from '../../hooks/useShop';
import type { BusinessHour, LatLng, Shop } from '../../types';
import { buildGoogleMapUrl, isShortGoogleMapUrl, parseGoogleMapUrl } from '../../utils/googleMap';
import { createEditPin } from '../../utils/mapPin';
import 'leaflet/dist/leaflet.css';

const editPin = createEditPin();

/** 座標を小数点以下 COORD_DECIMAL_PLACES 桁に丸める */
const roundLatLng = (lat: number, lng: number): LatLng => ({
  lat: Number(lat.toFixed(COORD_DECIMAL_PLACES)),
  lng: Number(lng.toFixed(COORD_DECIMAL_PLACES)),
});

/** 店舗営業日・営業時間、マップでの所在地登録画面 */
export const MapPage = () => {
  const { logoutShop } = useAuth();
  const navigate = useNavigate();
  const { shop, save } = useShop();

  if (!shop)
    return (
      <Text p="40px" textAlign="center" color="#6b7380">
        店舗が見つかりません
      </Text>
    );

  return (
    <MapForm
      key={shop.id}
      shop={shop}
      onSave={save}
      onLogout={() => {
        logoutShop();
        navigate('/shop/login');
      }}
    />
  );
};

type FormProps = {
  shop: Shop;
  onSave: (patch: Partial<Shop>) => void;
  onLogout: () => void;
};

const MapForm = ({ shop, onSave, onLogout }: FormProps) => {
  const [hours, setHours] = useState<BusinessHour[]>(shop.businessHours);
  const [mapUrl, setMapUrl] = useState(shop.mapUrl);
  const [location, setLocation] = useState<LatLng | null>(shop.location);
  const [urlError, setUrlError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  const updateHour = (day: BusinessHour['day'], patch: Partial<BusinessHour>) => {
    setHours((list) => list.map((h) => (h.day === day ? { ...h, ...patch } : h)));
    setSaved(false);
  };

  /** GoogleマップURL → 緯度経度 → ピンを置く */
  const applyUrl = () => {
    const result = parseGoogleMapUrl(mapUrl);
    if (result) {
      setLocation(result);
      setUrlError('');
      setSaved(false);
    } else if (isShortGoogleMapUrl(mapUrl)) {
      setUrlError(
        '短縮URL（maps.app.goo.gl）は読み取れません。ブラウザで開いた後のアドレスバーのURLを貼り付けてください',
      );
    } else {
      setUrlError(
        'URLから位置を取得できませんでした。Googleマップで店舗を表示した時のURLを貼り付けてください',
      );
    }
  };

  const movePin = (latLng: LatLng) => {
    setLocation(latLng);
    setSaved(false);
  };

  const handleSave = () => {
    if (hours.some((h) => !h.isHoliday && !h.hours.trim())) {
      setSaveError('営業日の営業時間を入力してください');
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      onSave({
        businessHours: hours,
        location,
        // URLが空のときは、ピンの座標からURLを作って保存する
        mapUrl: mapUrl || (location ? buildGoogleMapUrl(location) : ''),
      });
      setSaved(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ShopLayout
      shopName={shop.name}
      onLogout={onLogout}
      footer={
        <>
          <Flex w="100%" justify="flex-end" align="center" gap="16px" pr="40px" pb="24px">
              <Box minH="20px">
            {saveError && (
              <Text color="#b22222" fontSize="12px">
                {saveError}
              </Text>
            )}
            {saved && (
              <Text color="#157a3f" fontSize="13px">
                ✔ 保存しました
              </Text>
            )}
              </Box>
              <Box w="180px" css={{ '& button': { width: '100%' } }}>
                <ShopButton label={saving ? '保存中…' : '保存'} onClick={handleSave} disabled={saving} />
              </Box>
          </Flex>
        </>
      }
      content={
        <Stack gap="32px">
          <Box as="section">
            <SectionTitle title="営業情報" />
            <Grid templateColumns={{ base: 'repeat(4, 1fr)', md: 'repeat(7, 1fr)' }} gap="12px">
              {WEEKDAYS.map(({ key, label }) => {
                const hour = hours.find((h) => h.day === key);
                if (!hour) return null;
                return (
                  <DayCard
                    key={key}
                    label={label}
                    hour={hour}
                    onChangeHours={(v) => updateHour(key, { hours: v })}
                    onToggleHoliday={() => updateHour(key, { isHoliday: !hour.isHoliday })}
                  />
                );
              })}
            </Grid>
            <Text mt="8px" fontSize="12px" color="#6b7380">
              定休日にした曜日は、一般顧客のマップに「本日定休」と表示されます
            </Text>
          </Box>

          <Box as="section">
            <SectionTitle title="マップ情報" />
            <Grid templateColumns="1fr auto" gap="12px" alignItems="start">
              <TextField
                label="GoogleマップのURL"
                type="url"
                value={mapUrl}
                onChange={(v) => {
                  setMapUrl(v);
                  setUrlError('');
                }}
                placeholder="https://www.google.com/maps/place/..."
                error={urlError}
              />
              <Box mt="22px">
                <ShopButton label="URLから位置を取得" variant="secondary" onClick={applyUrl} />
              </Box>
            </Grid>

            <Grid templateColumns={{ base: '1fr', md: '2fr 1fr' }} gap="24px">
              <Box h="380px" borderRadius="8px" overflow="hidden">
                <MapContainer
                  center={
                    location ? [location.lat, location.lng] : [DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lng]
                  }
                  zoom={DEFAULT_ZOOM}
                  style={{ height: '100%' }}
                >
                  <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
                  <FlyTo location={location} />
                  <ClickToMove onClick={movePin} />
                  {location && (
                    <Marker
                      position={[location.lat, location.lng]}
                      icon={editPin}
                      draggable
                      eventHandlers={{
                        dragend: (e) => {
                          const { lat, lng } = e.target.getLatLng();
                          movePin(roundLatLng(lat, lng));
                        },
                      }}
                    />
                  )}
                </MapContainer>
              </Box>
              <Stack gap="8px" align="flex-start">
                <Box as="span" px="16px" py="8px" borderRadius="6px" bg="#3f4653" color="white" fontSize="12px">
                  ドラッグして位置調整
                </Box>
                <Text fontSize="12px" color="#6b7380">
                  ※ 店舗の入口の位置にピンを合わせてください（地図をタップしても移動できます）
                </Text>
                <Text fontSize="12px" color="#6b7380">
                  {location ? `緯度 ${location.lat} ／ 経度 ${location.lng}` : '位置が未登録です'}
                </Text>
              </Stack>
            </Grid>
          </Box>
        </Stack>
      }
    />
  );
};

/** 「営業情報」「マップ情報」の見出し */
const SectionTitle = ({ title }: { title: string }) => (
  <Text as="h2" fontSize="15px" fontWeight="bold" mt="8px" mb="16px">
    {title}
  </Text>
);

type DayCardProps = {
  label: string;
  hour: BusinessHour;
  onChangeHours: (hours: string) => void;
  onToggleHoliday: () => void;
};

/** 1曜日分の営業時間カード */
const DayCard = ({ label, hour, onChangeHours, onToggleHoliday }: DayCardProps) => (
  <Box bg="white" borderWidth="1px" borderColor="#555" borderRadius="8px" overflow="hidden">
    <Text p="4px" bg="#bdbdbd" textAlign="center" fontSize="13px" borderBottomWidth="1px" borderColor="#555">
      {label}
    </Text>
    <Text px="6px" pt="6px" fontSize="10px">
      営業時間
    </Text>
    <Input
      aria-label={`${label}の営業時間`}
      value={hour.hours}
      disabled={hour.isHoliday}
      placeholder="17:00~23:00"
      onChange={(e) => onChangeHours(e.target.value)}
      w="100%"
      h="auto"
      p="6px"
      border="none"
      borderRadius="0"
      focusRing="none"
      fontSize="14px"
      textAlign="center"
      bg="transparent"
      _disabled={{ color: '#bbb', textDecoration: 'line-through', opacity: 1 }}
    />
    <Button
      type="button"
      variant="plain"
      onClick={onToggleHoliday}
      w="100%"
      h="auto"
      p="6px"
      borderRadius="0"
      borderTopWidth="1px"
      borderColor={hour.isHoliday ? '#555' : '#ddd'}
      bg={hour.isHoliday ? 'white' : '#fafafa'}
      color={hour.isHoliday ? '#e00' : '#6b7380'}
      fontSize={hour.isHoliday ? '15px' : '11px'}
      fontWeight="normal"
    >
      {hour.isHoliday ? '定休日' : '定休日にする'}
    </Button>
  </Box>
);

/** URLから位置を取得した時に地図を移動 */
const FlyTo = ({ location }: { location: LatLng | null }) => {
  const map = useMap();
  useEffect(() => {
    if (location) map.panTo([location.lat, location.lng]);
  }, [map, location]);
  return null;
};

/** 地図をクリックした場所にピンを移動 */
const ClickToMove = ({ onClick }: { onClick: (latLng: LatLng) => void }) => {
  useMapEvents({
    click: (e) => onClick(roundLatLng(e.latlng.lat, e.latlng.lng)),
  });
  return null;
};