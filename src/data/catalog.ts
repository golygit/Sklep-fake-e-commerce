import type { Product } from '../types/shop';
import ceramicCoasterImg from '../assets/images/product_ceramic_coaster_1796921443759.jpg';
import linenTowelImg from '../assets/images/product_linen_towel_1796921446409.jpg';
import amberCandleImg from '../assets/images/product_amber_candle_1796921446215.jpg';
import oakTrayImg from '../assets/images/product_oak_tray_1796921444148.jpg';
import stonewarePitcherImg from '../assets/images/product_stoneware_pitcher_1796921444511.jpg';
import brassLampImg from '../assets/images/product_brass_lamp_1796921445718.jpg';

/**
 * Sześć przykładowych produktów zapisanych lokalnie w kodzie.
 * Docelowo dane te mogą pochodzić z tabeli `products` w Supabase.
 */
export const LOCAL_PRODUCTS: Product[] = [
  {
    id: 'podstawka-kamyk',
    sku: 'PR-CER-01',
    name: 'Podstawka ceramiczna „Kamyk”',
    category: 'Ceramika',
    pricePln: 10,
    shortDescription: 'Ręcznie toczona podstawka z nakrapianej kamionki pod kubek lub drobiazgi.',
    description:
      'Minimalistyczna podstawka wypalana w wysokiej temperaturze z jasnej gliny szamotowej. Surowy brzeg i półmatowe szkliwo sprawiają, że dobrze sprawdza się pod filiżankę, świecę lub biżuterię.',
    imageUrl: ceramicCoasterImg,
    imageAlt: 'Ręcznie wykonana nakrapiana ceramiczna podstawka na jasnym trawertynie',
    inStock: true,
    stockNote: 'Dostępna od ręki',
    specs: [
      { label: 'Średnica', value: '11,5 cm' },
      { label: 'Materiał', value: 'Kamionka szkliwiona' },
      { label: 'Pielęgnacja', value: 'Można myć w zmywarce' },
    ],
  },
  {
    id: 'recznik-lenno',
    sku: 'PR-TEK-02',
    name: 'Lniany ręcznik kuchenny „Lenno”',
    category: 'Tekstylia',
    pricePln: 64,
    shortDescription: 'Miękki, zmiękczany len o wyraźnym splocie w kolorze naturalnego owsa.',
    description:
      'Tkany w Polsce z certyfikowanego włókna lnianego o wysokiej gramaturze. Wstępne pranie enzymatyczne nadaje tkaninie przyjemną miękkość i wysoką chłonność już od pierwszego użycia.',
    imageUrl: linenTowelImg,
    imageAlt: 'Złożony naturalny lniany ręcznik kuchenny na kamiennym blacie',
    inStock: true,
    stockNote: 'Dostępny od ręki',
    specs: [
      { label: 'Wymiary', value: '50 × 70 cm' },
      { label: 'Skład', value: '100% polski len (210 g/m²)' },
      { label: 'Wykończenie', value: 'Wszyta pętelka do zawieszenia' },
    ],
  },
  {
    id: 'swieca-bursztyn',
    sku: 'PR-ZAP-03',
    name: 'Świeca sojowa „Bursztyn i Bergamotka”',
    category: 'Zapachy',
    pricePln: 89,
    shortDescription: 'Ręcznie zalewana świeca w bursztynowym szkle z nutą bergamotki i żywicy.',
    description:
      'Kompozycja czystego wosku sojowego oraz naturalnych olejków eterycznych z bergamotki, ciepłego bursztynu i drzewa cedrowego. Bawełniany knot zapewnia równomierne, spokojne spalanie bez sadzy.',
    imageUrl: amberCandleImg,
    imageAlt: 'Świeca sojowa w słoiku z bursztynowego szkła z papierową etykietą',
    inStock: true,
    stockNote: 'Mała partia',
    specs: [
      { label: 'Pojemność', value: '180 ml (ok. 38 h palenia)' },
      { label: 'Wosk', value: '100% niemodyfikowany wosk sojowy' },
      { label: 'Nuty zapachowe', value: 'Bergamotka, bursztyn, cedr' },
    ],
  },
  {
    id: 'taca-sloj',
    sku: 'PR-DRE-04',
    name: 'Dębowa taca śniadaniowa „Słój”',
    category: 'Drewno',
    pricePln: 145,
    shortDescription: 'Taca z litego drewna dębowego z frezowanymi uchwytami i fazowaną krawędzią.',
    description:
      'Wykonana z sezonowanego dębu europejskiego i zabezpieczona naturalnym olejem twardym bezpiecznym w kontakcie z żywnością. Wyprofilowane boki ułatwiają przenoszenie kawy i naczyń.',
    imageUrl: oakTrayImg,
    imageAlt: 'Prostokątna taca z litego drewna dębowego z uchwytami na kamiennym stole',
    inStock: true,
    stockNote: 'Dostępna od ręki',
    specs: [
      { label: 'Wymiary', value: '42 × 28 × 4 cm' },
      { label: 'Materiał', value: 'Lity dąb europejski' },
      { label: 'Wykończenie', value: 'Olej woskowy matowy' },
    ],
  },
  {
    id: 'dzbanek-poranek',
    sku: 'PR-CER-05',
    name: 'Dzbanek kamionkowy „Poranek”',
    category: 'Ceramika',
    pricePln: 190,
    shortDescription: 'Kremowy dzbanek z delikatnie nakrapianej gliny o pojemności jednego litra.',
    description:
      'Klasyczna forma z precyzyjnie ukształtowanym dzióbkiem, który nie kapie podczas nalewania. Idealny do wody stołowej, lemoniady lub jako prosty wazon na polne gałązki.',
    imageUrl: stonewarePitcherImg,
    imageAlt: 'Kremowy nakrapiany dzbanek kamionkowy na travertynowym blacie',
    inStock: true,
    stockNote: 'Dostępny od ręki',
    specs: [
      { label: 'Pojemność', value: '1050 ml' },
      { label: 'Wysokość', value: '20 cm' },
      { label: 'Materiał', value: 'Kamionka wysokotemperaturowa' },
    ],
  },
  {
    id: 'lampa-promien',
    sku: 'PR-OSW-06',
    name: 'Lampa stołowa „Promień”',
    category: 'Oświetlenie',
    pricePln: 320,
    shortDescription: 'Architektoniczna lampa ze szczotkowanego mosiądzu i mlecznego szkła opalowego.',
    description:
      'Cylindryczna podstawa z pełnego mosiądzu pięknie odbija ciepłe światło rozproszone przez matowy klosz ze szkła dmuchanego. Wyposażona w tekstylny przewód z włącznikiem przelotowym.',
    imageUrl: brassLampImg,
    imageAlt: 'Nowoczesna lampa stołowa ze szczotkowanego mosiądzu z kulistym kloszem',
    inStock: true,
    stockNote: 'Edycja studyjna',
    specs: [
      { label: 'Wysokość', value: '29 cm (klosz Ø 16 cm)' },
      { label: 'Źródło światła', value: 'G9 LED 2700K (w zestawie)' },
      { label: 'Przewód', value: '180 cm w oplocie lnianym' },
    ],
  },
];
