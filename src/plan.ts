/** Trip-planning facts. Each was read from the page in `site` (or `src`) on CHECKED. Recheck before changing CHECKED. */
export const CHECKED = '2026-12-29';
export type Phone = { label: string; num: string; note?: string; late?: boolean };
export type Spot = {
  id: string; area: string; name: string; at: [number, number]; park?: boolean; gem?: boolean;
  about: string; hours?: string; fee?: string; tip?: string; alert?: string;
  phones?: Phone[]; book?: { label: string; url: string }[]; camp?: string; map?: string; site: string; to: string; words: string;
};
const FSP = 'https://www.floridastateparks.org/', PT = FSP + 'parks-and-trails/', PDF = FSP + 'sites/default/files/media/file/', RES = 'https://reserve.floridastateparks.org/Web/#!park/', REC = 'https://www.recreation.gov/', NPS = 'https://www.nps.gov/';
const RESERVE: Phone = { label: 'State park reservations', num: '800-326-3521', note: '8 am to 5 pm Eastern' };
const FL_CAMP = 'Florida residents can book up to 11 months ahead, everyone else 10 months. Unsold sites go to walk-ins, first come, first served. There is a $6.70 booking fee.';
const ranger = (num: string): Phone => ({ label: 'Ranger station', num });

export const SPOTS: Spot[] = [
  // Florida Keys, north to south
  { id: 'dagny', area: 'florida-keys', name: 'Dagny Johnson Key Largo Hammock', at: [-80.36057, 25.18046], park: true, gem: true,
    about: 'Once planned as condominiums, now one of the largest West Indian hardwood forests in the country. Over six miles of trails, mostly paved, open to bikes and wheelchairs. It protects 84 rare species, including the American crocodile.',
    hours: 'Sunrise to sunset, every day', fee: '$2.50 a person, cash in the honor box', tip: 'Bring exact change. It is on County Road 905, half a mile north of US-1 at mile marker 106, so most drivers miss it.',
    phones: [ranger('305-676-3777')], map: PDF + 'Dagny-Johnson-PO00233_9-18.pdf', site: PT + 'dagny-johnson-key-largo-hammock-botanical-state-park', to: 'Dagny Johnson Key Largo Hammock Botanical State Park, Key Largo, FL', words: 'hammock forest shade birds birding crocodile butterfly bike wheelchair accessible trail hike walk nature quiet state park' },
  { id: 'pennekamp', area: 'florida-keys', name: 'John Pennekamp Coral Reef', at: [-80.38655, 25.12917], park: true,
    about: 'The first undersea park in the country. Take a glass-bottom boat, snorkel or dive the reef, or paddle the mangroves. The campground has 42 sites with power, water and sewer.',
    hours: '8 am to sunset, every day', fee: '$8 a vehicle, plus 50¢ a person', alert: 'Construction as of Dec 29, 2026: less parking, and one boat ramp, the pump-out station, the butterfly garden and some sidewalks are closed.',
    phones: [ranger('305-676-3777'), RESERVE], book: [{ label: 'Book a campsite', url: RES + '31' }], camp: FL_CAMP, map: PDF + 'John%20Pennekamp_0419.pdf', site: PT + 'john-pennekamp-coral-reef-state-park', to: 'John Pennekamp Coral Reef State Park, Key Largo, FL', words: 'snorkel snorkeling dive diving scuba reef coral glass bottom boat kayak beach swim camping campground campsite rv tent hookup key largo state park' },
  { id: 'windley', area: 'florida-keys', name: 'Windley Key Fossil Reef', at: [-80.59556, 24.9504], park: true, gem: true,
    about: 'Walk beside eight-foot quarry walls and see whole corals cut in cross section. The stone built Flagler’s railroad. Five short self-guided trails, old quarry machinery, picnic tables and a small visitor center.',
    hours: '8 am to 5 pm, Thursday to Monday', fee: '$2.50 a person', tip: 'Closed Tuesday and Wednesday. Mile marker 84.9.',
    phones: [ranger('305-664-2540')], map: PDF + 'Windley%20Key%20Fossil%20Reef%20Geological%20-%200918.pdf', site: FSP + 'WindleyKey', to: 'Windley Key Fossil Reef Geological State Park, 84900 Overseas Highway, Islamorada, FL', words: 'fossil coral quarry geology railroad history trail hike walk picnic islamorada quiet state park' },
  { id: 'lignum', area: 'florida-keys', name: 'Lignumvitae Key', at: [-80.69, 24.9012], park: true, gem: true,
    about: 'An island of untouched tropical forest, the kind that once covered the Upper Keys. A Miami chemist bought it in 1919, and his house, with its windmill and cistern, is now the visitor center. Pick up the self-guided brochure.',
    hours: '8 am to 4 pm, Thursday to Monday', fee: '$2.50 a person', tip: 'Boat or kayak only. The park lists a ferry from Robbie’s Marina on Friday, Saturday and Sunday, 1 to 4 pm. Call first. Directions go to the marina.', alert: 'Ranger-guided tours are not running at the moment.',
    phones: [ranger('305-664-2540'), { label: 'Ferry and boat rental', num: '305-664-5533', note: 'Robbie’s Marina' }], map: PDF + 'Lignumvitae%20Key%20BSP_INSET_PRESS.pdf', site: FSP + 'LignumvitaeKey', to: 'Robbie’s Marina, 77522 Overseas Highway, Islamorada, FL', words: 'island boat ferry kayak paddle forest botanical history house islamorada quiet secluded state park' },
  { id: 'indian', area: 'florida-keys', name: 'Indian Key', at: [-80.6789, 24.88055], park: true, gem: true,
    about: 'An 11-acre island with the ruins of an 1800s town that lived off shipwrecks. It became the first seat of Dade County in 1836. Paddle over, walk the old streets, swim and snorkel.',
    hours: '8 am to sunset, every day', fee: '$2.50 a person, cash at the kayak launch or online', tip: 'Boat or kayak only. The dock is open again as of November 2026. Directions go to Robbie’s Marina, which rents kayaks.',
    phones: [ranger('305-664-2540'), { label: 'Kayaks at Robbie’s', num: '305-664-4878' }, { label: 'Backcountry Cowboys kayaks', num: '305-517-4177' }], map: PDF + 'FINAL-IndianKey-HandheldMap-%286-17-26%29.pdf', site: FSP + 'IndianKey', to: 'Robbie’s Marina, 77522 Overseas Highway, Islamorada, FL', words: 'island kayak paddle boat ghost town ruins shipwreck history snorkel swim islamorada secluded state park' },
  { id: 'sanpedro', area: 'florida-keys', name: 'San Pedro shipwreck', at: [-80.67992, 24.86337], park: true, gem: true,
    about: 'Snorkel over a ship that sank in the hurricane of July 13, 1733. A mound of ballast stones 90 feet long lies in 18 feet of water, with seven replica cannons, an anchor and a plaque added for visitors.',
    hours: '8 am to sunset, every day', fee: 'Free', tip: 'You need a boat. It is about 1.25 nautical miles south of Indian Key, at 24° 51.802’ N, 80° 40.795’ W. Tie up to a mooring buoy, never anchor.',
    phones: [ranger('305-664-2540')], site: FSP + 'SanPedro', to: 'Robbie’s Marina, 77522 Overseas Highway, Islamorada, FL', words: 'shipwreck wreck treasure dive scuba snorkel boat spanish galleon cannon history islamorada free state park' },
  { id: 'longkey', area: 'florida-keys', name: 'Long Key', at: [-80.81554, 24.81592], park: true,
    about: 'A quiet shoreline for paddling, birding, swimming in shallow water and stargazing. Flagler’s famous fishing camp stood near here until the 1935 hurricane.',
    hours: '8 am to sunset, every day', fee: '$4.50 for one person, $6 for two, plus 50¢ for each extra', alert: 'All camping and the Golden Orb Trail have been closed for construction since July 12, 2026. Call before you plan a night here.',
    phones: [ranger('305-664-4815'), RESERVE], map: PDF + 'Long%20Key%20SP_INSET_PROOF_04.04.19.pdf', site: PT + 'long-key-state-park', to: 'Long Key State Park, 67400 Overseas Highway, Long Key, FL', words: 'kayak paddle birding stars stargazing dark sky swim beach fishing camping campground closed layton state park' },
  { id: 'layton', area: 'florida-keys', name: 'Layton Trail', at: [-80.8153, 24.8213], gem: true,
    about: 'The other half of Long Key State Park, across the highway on the bay side. Short linked paths lead through the trees to overlooks on Florida Bay.',
    tip: 'Ask the ranger station where to park and whether the trail is open before you go. The pin is approximate.', phones: [ranger('305-664-4815')], site: PT + 'long-key-state-park/experiences-amenities', to: 'Long Key State Park, 67400 Overseas Highway, Long Key, FL', words: 'trail hike walk bay sunset view quiet short long key' },
  { id: 'curry', area: 'florida-keys', name: 'Curry Hammock', at: [-80.9974, 24.74151], park: true, gem: true,
    about: 'The largest undeveloped piece of land between Key Largo and Big Pine Key. A 1,200-foot beach, calm paddling, kiteboarding on windy days, and record numbers of peregrine falcons each fall. The campground has 28 sites, some with an ocean view.',
    hours: '8 am to sunset, every day', fee: '$4.50 for one person, $6 for two, plus 50¢ for each extra', tip: 'Kayaks, paddleboards and bikes are rented at the ranger station. Ask about ranger-led kayak tours and night sky events.',
    phones: [ranger('305-289-2690'), RESERVE], book: [{ label: 'Book a campsite', url: RES + '15' }], camp: FL_CAMP, map: PDF + 'FINAL-CurryHammock_HandheldMap%20%288-27-25%29_0.pdf', site: PT + 'curry-hammock-state-park', to: 'Curry Hammock State Park, 56200 Overseas Highway, Marathon, FL', words: 'beach kayak paddle kiteboard falcon hawk birding stars camping campground campsite rv tent ocean marathon quiet state park' },
  { id: 'crane', area: 'florida-keys', name: 'Crane Point Hammock', at: [-81.07521, 24.71688], gem: true,
    about: 'A patch of old forest behind the shops of Marathon. Trails and boardwalks, four butterfly gardens, a museum, and the 1904 house built by George Adderley. Leashed dogs are welcome.',
    fee: 'Admission charged. Check the site for today’s price', phones: [{ label: 'Front desk', num: '305-743-9100' }], site: 'https://cranepoint.net/', to: 'Crane Point Museum and Nature Center, 5550 Overseas Highway, Marathon, FL', words: 'museum nature trail boardwalk butterfly kids family dog pet history marathon' },
  { id: 'pigeon', area: 'florida-keys', name: 'Pigeon Key', at: [-81.1553, 24.7039], gem: true,
    about: 'The little island under the Old Seven Mile Bridge, where railroad builders lived. Take a guided tram tour, or walk or bike out over the water along the old bridge. Bring a snorkel and a picnic.',
    hours: '9:30 am to 4 pm, every day except major holidays', tip: 'Tours can fill, so book ahead.', phones: [{ label: 'Pigeon Key', num: '305-743-5999' }], book: [{ label: 'Book a tour', url: 'https://pigeonkey.net/' }], site: 'https://pigeonkey.net/', to: 'Pigeon Key Visitor Center, Marathon, FL', words: 'island bridge railroad history snorkel bike walk train tram tour picnic seven mile marathon' },
  { id: 'bahia', area: 'florida-keys', name: 'Bahia Honda', at: [-81.26152, 24.66472], park: true,
    about: 'Sandy beaches, clear water and snorkeling, with kayaks and gear to rent and boat trips to the reef. Buttonwood campground takes the larger rigs. Bayside and Sandspur are smaller. Three duplex cabins stand over the bay.',
    hours: '8 am to sunset, every day', fee: '$8 a vehicle', tip: 'The park closes to new arrivals when it is full, so come early. The road to Bayside and the cabins passes under a bridge only 6 feet 8 inches high.',
    phones: [ranger('305-872-2353'), { label: 'Boats, kayaks and marina', num: '305-872-3210' }, RESERVE], book: [{ label: 'Book a campsite or cabin', url: RES + '4' }], camp: FL_CAMP + ' Cabins need at least two nights.', map: PDF + 'FINAL-BahiaHonda-HandheldMap-%289-22-26%29.pdf', site: FSP + 'BahiaHonda', to: 'Bahia Honda State Park, 36850 Overseas Highway, Big Pine Key, FL', words: 'beach sand snorkel swim kayak camping campground campsite cabin rv tent hookup stars bridge big pine state park' },
  { id: 'oldbahia', area: 'florida-keys', name: 'Old Bahia Honda Bridge walk', at: [-81.2818, 24.6562], gem: true,
    about: 'A short climb inside Bahia Honda State Park onto the old railroad bridge, where cars once drove along the top. You get a wide view down into the clear channel and over the beaches.',
    fee: 'Included with park entry', tip: 'Go near the end of the day for the light, but leave before the park closes at sunset. The pin is approximate.', phones: [ranger('305-872-2353')], site: FSP + 'BahiaHonda', to: 'Bahia Honda State Park, 36850 Overseas Highway, Big Pine Key, FL', words: 'view overlook sunset photo bridge railroad trail walk hike big pine' },
  { id: 'watson', area: 'florida-keys', name: 'Watson and Mannillo trails', at: [-81.38321, 24.70915], gem: true,
    about: 'Two quiet paths a quarter mile past Blue Hole. Watson is a two-thirds of a mile loop through pine woods and hardwood forest. Mannillo is 800 feet of firm crushed stone to a platform over a freshwater marsh.',
    hours: 'Half an hour before sunrise to half an hour after sunset', fee: 'Free', tip: 'Best chance of Key deer is early morning or near sunset. No bikes, little shade, and mosquitoes in the wet season. Never feed the deer.',
    site: 'https://www.fws.gov/refuge/national-key-deer', to: 'Jack Watson Nature Trail, Key Deer Boulevard, Big Pine Key, FL', words: 'key deer wildlife refuge blue hole alligator trail hike walk wheelchair accessible free big pine birding quiet' },
  { id: 'kwbotanical', area: 'florida-keys', name: 'Key West Tropical Forest & Botanical Garden', at: [-81.7481, 24.57511], gem: true,
    about: 'Fifteen green acres on Stock Island, open since 1936. It calls itself the only frost-free botanical garden in the continental United States. Good for birds, native trees and some quiet before Duval Street.',
    hours: '10 am to 4 pm, every day. Closed Christmas and New Year’s Day', phones: [{ label: 'Garden office', num: '305-296-1504' }], site: 'https://www.keywest.garden/', to: 'Key West Tropical Forest and Botanical Garden, 5210 College Road, Key West, FL', words: 'garden botanical birds birding trees butterfly quiet key west stock island' },
  { id: 'martello', area: 'florida-keys', name: 'Gardens at Fort West Martello', at: [-81.7865, 24.54716], gem: true,
    about: 'A volunteer-run garden inside the brick ruins of a Civil War fort, right on the beach. Orchids and tropical plants grow in the old gun rooms, with the sea behind them.',
    hours: '9:30 am to 5 pm, every day. Closed Christmas and New Year’s Day', fee: 'Free, donations welcome', phones: [{ label: 'Garden Club', num: '305-294-3210' }], site: 'https://keywestgardenclub.com/', to: 'Key West Garden Club at West Martello Tower, Key West, FL', words: 'garden fort civil war history beach free orchid quiet key west' },
  { id: 'forttaylor', area: 'florida-keys', name: 'Fort Zachary Taylor', at: [-81.81023, 24.5471], park: true,
    about: 'A brick Civil War fort holding a huge collection of cannon, with a well-loved swimming beach at the southern end. Reenactors visit on the third weekend of the month.',
    hours: '8 am to sunset, every day. The fort closes at 5 pm', fee: '$6 a vehicle', tip: 'No camping here. The nearest state park campground is Bahia Honda.',
    phones: [ranger('305-292-6713')], map: PDF + 'Ft%20Zachary%20Taylor_00227_Inset_Trifold_Bro.pdf', site: PT + 'fort-zachary-taylor-historic-state-park', to: 'Fort Zachary Taylor Historic State Park, 601 Howard England Way, Key West, FL', words: 'fort beach swim snorkel sunset civil war history cannon key west state park' },
  // Yellowstone
  { id: 'yell', area: 'yellowstone', name: 'Yellowstone National Park', at: [-110.70544, 44.97643], park: true,
    about: 'Eleven campgrounds and more than 2,000 sites. For summer 2027 every campground is booked on Recreation.gov, including those the park lodges used to handle. Fishing Bridge RV Park is the only one with hookups, and takes hard-sided vehicles only.',
    hours: 'Open all day, all year, but most roads close in winter', camp: 'Sites open six months before your date, and go fast. Mammoth is first come, first served from October 15 to April 1. Sleeping in your car outside a campground is not allowed.', alert: 'Pebble Creek Campground is listed as closed for 2027.',
    phones: [{ label: 'Park information', num: '307-344-7381', note: 'recorded', late: true }, { label: 'Road conditions', num: '307-344-2117', note: 'recorded', late: true }, { label: 'Geyser predictions', num: '307-344-2751', note: 'choose option 2' }, { label: 'Report a crime', num: '307-344-2132' }, { label: 'Backcountry office', num: '307-344-2160' }],
    book: [{ label: 'Book a campsite', url: REC + 'gateways/2988' }], map: NPS + 'yell/planyourvisit/upload/2025_Yellowstone-Unigrid_Web-508.pdf', site: NPS + 'yell/planyourvisit/campgrounds.htm', to: 'Albright Visitor Center, Yellowstone National Park, WY', words: 'camping campground campsite rv tent hookup national park geyser roads madison canyon grant bridge bay mammoth slough creek' },
  { id: 'lonestar', area: 'yellowstone', name: 'Lone Star Geyser', at: [-110.80691, 44.41853], gem: true,
    about: 'A geyser with a 12-foot cone that erupts up to 45 feet high about every three hours, away from the Old Faithful benches. The 4.8-mile round trip follows an old service road beside the Firehole River.',
    tip: 'Allow two to three hours, more if you wait for an eruption. You can bike most of the way. Park just past the Kepler Cascades lot. Carry bear spray.', site: NPS + 'thingstodo/yell-trail-lone-star-geyser.htm', to: 'Lone Star Geyser Trailhead, Yellowstone National Park, WY', words: 'geyser hike trail bike river old faithful easy wheelchair quiet' },
  { id: 'trout', area: 'yellowstone', name: 'Trout Lake', at: [-110.12813, 44.89962], gem: true,
    about: 'A small lake reached by a short climb through Douglas-fir forest. The whole walk is 1.2 miles with about 150 feet of climbing.',
    tip: 'Look for a small pullout 1.5 miles south of Pebble Creek Campground on the Northeast Entrance Road. Watch for bears.', site: NPS + 'thingstodo/yell-trail-trout-lake.htm', to: 'Trout Lake Trailhead, Yellowstone National Park, WY', words: 'lake hike trail short lamar valley forest quiet' },
  // Yosemite
  { id: 'yose', area: 'yosemite', name: 'Yosemite National Park', at: [-119.58445, 37.74651], park: true,
    about: 'Campgrounds in the Valley, Wawona, Tuolumne Meadows and along the Big Oak Flat and Glacier Point roads. None has electric, water or sewer hookups.',
    camp: 'You need a reservation at every campground from about April to October, and they sell out quickly. Some hold back sites until two weeks ahead, from July to mid-October. Three campgrounds are first come, first served in the colder months.', tip: 'Navigation apps can be wrong inside the park, so follow the road signs.',
    phones: [{ label: 'Park information', num: '209-372-0200', note: 'press 3, then 5, from 9 am to 4 pm Pacific' }, { label: 'Yosemite Medical Clinic', num: '209-372-4637' }, { label: 'Wilderness rangers', num: '209-372-0826', note: 'May to September, weekdays' }],
    book: [{ label: 'Book a campsite', url: REC + 'gateways/2991' }], map: NPS + 'yose/planyourvisit/maps.htm', site: NPS + 'yose/planyourvisit/campgrounds.htm', to: 'Yosemite Valley Welcome Center, Yosemite National Park, CA', words: 'camping campground campsite rv tent national park upper pines lower pines north pines wawona tuolumne camp 4' },
  { id: 'wapama', area: 'yosemite', name: 'Wapama Falls, Hetch Hetchy', at: [-119.76596, 37.96346], gem: true,
    about: 'Cross the dam, walk through a tunnel, and follow the reservoir to a waterfall that lands beside the footbridges. It is 5 miles round trip with 507 feet of climbing, in a valley many visitors skip. Best in spring.',
    tip: 'No swimming, boats or pets. Bring water, and watch for rattlesnakes and poison oak.', site: NPS + 'yose/planyourvisit/hetchhetchy.htm', to: 'O’Shaughnessy Dam, Hetch Hetchy, Yosemite National Park, CA', words: 'waterfall hike trail reservoir spring wildflowers dam quiet' },
  { id: 'swinging', area: 'yosemite', name: 'Wawona Swinging Bridge', at: [-119.63042, 37.54643], gem: true,
    about: 'A suspended footbridge over a swimming hole on the South Fork of the Merced River. It is an easy 0.6-mile round trip from the end of Forest Drive.',
    tip: 'Stay out of the river when it is high and fast in spring.', site: NPS + 'yose/planyourvisit/wawonahikes.htm', to: 'Swinging Bridge Trailhead, Forest Drive, Wawona, CA', words: 'swim swimming hole river bridge easy short family kids walk' },
  { id: 'chilnualna', area: 'yosemite', name: 'Chilnualna Creek cascades', at: [-119.63161, 37.55086], gem: true,
    about: 'Waterfall views only a quarter mile from the trailhead. Strong hikers can carry on to the main falls, 8.2 miles round trip with 2,400 feet of climbing and wide views over Wawona.',
    tip: 'Fullest in spring and early summer. Allow five to seven hours for the full hike.', site: NPS + 'yose/planyourvisit/wawonahikes.htm', to: 'Chilnualna Falls Trailhead, Wawona, CA', words: 'waterfall hike trail creek wawona spring' },
  // Zion
  { id: 'zion', area: 'zion', name: 'Zion National Park', at: [-112.98699, 37.20014], park: true,
    about: 'Three campgrounds. Watchman is open all year by the South Entrance. South Campground, next door, and Lava Point, about an hour away up Kolob Terrace Road, are seasonal.',
    hours: 'Open all day, all year. Visitor center 8 am to 5 pm in winter', camp: 'Reservations are required. Watchman opens six months ahead. South and Lava Point open 14 days ahead. From mid-March to late November they fill almost every night.', tip: 'For most of the year Zion Canyon Scenic Drive is shuttle only. The shuttle is free.',
    phones: [{ label: 'Park information', num: '435-772-3256', note: 'recorded all day, rangers 10 am to 5 pm', late: true }],
    book: [{ label: 'Book Watchman', url: REC + 'camping/campgrounds/232445' }, { label: 'Book South', url: REC + 'camping/campgrounds/272266' }, { label: 'Book Lava Point', url: REC + 'camping/campgrounds/10138237' }], map: NPS + 'zion/planyourvisit/upload/ZionUnigrid.pdf', site: NPS + 'zion/planyourvisit/campgrounds-in-zion.htm', to: 'Zion Canyon Visitor Center, Springdale, UT', words: 'camping campground campsite rv tent national park shuttle watchman south lava point' },
  { id: 'kolob', area: 'zion', name: 'Kolob Canyons', at: [-113.22535, 37.45344], gem: true,
    about: 'The other Zion, 40 miles north at Exit 40 on Interstate 15. A five-mile drive climbs past narrow red canyons and 2,000-foot cliffs to viewpoints and trails, including the short path to Timber Creek Overlook.',
    hours: 'Visitor center 8 am to noon and 1 to 5 pm', tip: 'Stop at the visitor center to pay or show your pass. Snow can close the road.', phones: [{ label: 'Park information', num: '435-772-3256' }], site: NPS + 'zion/planyourvisit/kolob-canyons.htm', to: 'Kolob Canyons Visitor Center, New Harmony, UT', words: 'scenic drive viewpoint overlook red cliffs hike trail timber creek taylor creek quiet' },
];

/** Help that is not tied to one park. `late` marks lines answered at any hour. */
export const HELP: Record<string, { note: string; phones: (Phone & { site: string; to?: string })[] }> = {
  'florida-keys': { note: 'We found no published after-hours number for the state parks. After closing, use the 24-hour lines here. On the water, call for help on VHF channel 16.', phones: [
    { label: 'Monroe County Sheriff', num: '305-289-2351', note: 'non-emergency', late: true, site: 'https://www.keysso.net/' },
    { label: 'Wildlife Alert (FWC)', num: '888-404-3922', note: 'injured sea turtles and manatees, or wildlife crime', late: true, site: 'https://myfwc.com/contact/wildlife-alert/' },
    { label: 'Mariners Hospital, Tavernier', num: '305-434-3000', note: 'emergency room, mile marker 91.5', late: true, site: 'https://baptisthealth.net/locations/emergency-care/mariners-hospital-emergency-room', to: 'Mariners Hospital, 91500 Overseas Highway, Tavernier, FL' },
    { label: 'Fishermen’s Hospital, Marathon', num: '305-434-1000', note: 'emergency room, mile marker 48.7', late: true, site: 'https://baptisthealth.net/locations/emergency-care/fishermens-community-hospital-emergency-room', to: 'Fishermen’s Community Hospital, 3301 Overseas Highway, Marathon, FL' },
    { label: 'Lower Keys Medical Center, Key West', num: '305-294-5531', note: 'main hospital line', site: 'https://www.lkmc.com/', to: 'Lower Keys Medical Center, 5900 College Road, Key West, FL' },
    { label: 'State park reservations', num: '800-326-3521', note: '8 am to 5 pm Eastern', site: FSP + 'reservation-information' },
    { label: 'Dry Tortugas and Everglades', num: '305-242-7700', note: 'weekday business hours', site: NPS + 'drto/contacts.htm' },
    { label: 'Dry Tortugas ferry', num: '800-634-0939', note: 'campers should book months ahead', site: NPS + 'drto/planyourvisit/camping.htm' } ] },
  yellowstone: { note: 'Many places have no phone signal. Save the park map before you drive in.', phones: [] },
  yosemite: { note: 'You can call or text 911. An ambulance is available at any hour. Many places have no phone signal.', phones: [] },
  zion: { note: 'Many places have no phone signal. Save the park map before you drive in.', phones: [] },
};
export const tel = (n: string) => 'tel:' + (n.length > 3 ? '+1' + n.replace(/\D/g, '') : n);
export const directions = (to: string) => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(to);
/** Every word typed must appear somewhere in the text. */
export const matches = (text: string, q: string) => { const t = text.toLowerCase(); return q.toLowerCase().split(/\s+/).filter(Boolean).every(w => t.includes(w)); };
export const spotText = (s: Spot) => [s.name, s.about, s.words, s.tip, s.alert, s.camp, s.fee, s.park ? 'park' : '', s.gem ? 'hidden gem' : '', ...(s.phones ?? []).map(p => p.label)].join(' ');
