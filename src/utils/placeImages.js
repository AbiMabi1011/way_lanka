/**
 * Resolves the most authentic local Sri Lankan photograph for every place in the Island Atlas.
 * Falls back cleanly to the district's cover image so every card has rich photography.
 */
export function resolvePlaceImage(place, districtCover, availableExtras = {}) {
  if (place.image) {
    return place.image;
  }

  const text = `${place.name} ${place.category}`.toLowerCase();

  if (
    text.includes('sigiriya') ||
    text.includes('pidurangala') ||
    text.includes('yapahuwa') ||
    text.includes('rock fortress') ||
    text.includes('utuwankanda') ||
    text.includes('dambadeniya')
  ) {
    return '/images/dest-sigiriya.jpg';
  }
  if (text.includes('nine arch') || text.includes('ella') || text.includes('train') || text.includes('rail')) {
    return '/images/dest-ella.jpg';
  }
  if (text.includes('galle') || text.includes('fort') || text.includes('lighthouse') || text.includes('colonial') || text.includes('mansion')) {
    return '/images/dest-galle.jpg';
  }
  if (text.includes('mirissa') || text.includes('unawatuna') || text.includes('tangalle') || text.includes('casuarina') || text.includes('negombo') || text.includes('bentota') || text.includes('beach') || text.includes('coast') || text.includes('bay') || text.includes('island') || text.includes('lagoon')) {
    if ((text.includes('nilaveli') || text.includes('pigeon') || text.includes('pasikudah') || text.includes('trincomalee')) && availableExtras.trincomalee) {
      return '/images/dest-trincomalee.jpg';
    }
    if ((text.includes('kalpitiya') || text.includes('mannar') || text.includes('delft')) && availableExtras.kalpitiya) {
      return '/images/dest-kalpitiya.jpg';
    }
    return '/images/dest-mirissa.jpg';
  }
  if (text.includes('surf') || text.includes('arugam') || text.includes('weligama') || text.includes('hiriketiya')) {
    return '/images/exp-surfing.jpg';
  }
  if (text.includes('tea') || text.includes('nuwara') || text.includes('horton') || text.includes('lipton') || text.includes('hakgala') || text.includes('gregory') || text.includes('botanic')) {
    return '/images/dest-nuwara-eliya.jpg';
  }
  if (text.includes('kovil') || text.includes('nallur') || text.includes('jaffna') || text.includes('koneswaram')) {
    return '/images/dest-jaffna.jpg';
  }
  if (text.includes('yala') || text.includes('udawalawe') || text.includes('wilpattu') || text.includes('minneriya') || text.includes('gal oya') || text.includes('kumana') || text.includes('bundala') || text.includes('elephant') || text.includes('safari') || text.includes('wildlife') || text.includes('bird') || text.includes('wetland')) {
    return '/images/exp-wildlife.jpg';
  }
  if (text.includes('anuradhapura') || text.includes('ruwanwelisaya') || text.includes('bodhi') || text.includes('mihintale') || text.includes('stupa')) {
    return availableExtras.anuradhapura ? '/images/dest-anuradhapura.jpg' : '/images/exp-culture.jpg';
  }
  if (text.includes('polonnaruwa') || text.includes('gal vihara') || text.includes('buduruwagala') || text.includes('maligawila')) {
    return availableExtras.polonnaruwa ? '/images/dest-polonnaruwa.jpg' : '/images/exp-culture.jpg';
  }
  if (text.includes('colombo') || text.includes('lotus tower') || text.includes('galle face')) {
    return availableExtras.colombo ? '/images/dest-colombo.jpg' : '/images/hero-sri-lanka.jpg';
  }
  if (text.includes('adam') || text.includes('sinharaja') || text.includes('rainforest') || text.includes('knuckles') || text.includes('riverston') || text.includes('waterfall') || text.includes('falls') || text.includes('hike') || text.includes('peak') || text.includes('kitulgala') || text.includes('mountain')) {
    return availableExtras.sinharaja ? '/images/dest-sinharaja.jpg' : '/images/exp-hiking.jpg';
  }
  if (text.includes('temple') || text.includes('vihara') || text.includes('tooth') || text.includes('dambulla') || text.includes('kataragama') || text.includes('sacred') || text.includes('museum')) {
    return '/images/exp-culture.jpg';
  }

  return districtCover || '/images/hero-sri-lanka.jpg';
}
