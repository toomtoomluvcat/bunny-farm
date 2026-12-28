// What swims in the ponds.
const FISH = {       // weight: how common it is
  minnow: {label: 'Minnow', weight: 26, worth: 3},
  bluegill: {label: 'Bluegill', weight: 20, worth: 3},
  carp: {label: 'Carp', weight: 17, worth: 4},
  trout: {label: 'Trout', weight: 13, worth: 5},
  catfish: {label: 'Catfish', weight: 10, worth: 6},
  goldfish: {label: 'Goldfish', weight: 7, worth: 8},
  puffer: {label: 'Pufferfish', weight: 5, worth: 9},
  koi: {label: 'Koi', weight: 2, worth: 12},
};
const CATCH = 0.2;                                        // chance that a try lands a fish; a rabbit's own luck replaces it
const BITE = [4000, 10000], HOOK = 1100, LAND = 550;       // ms: wait for a bite, time to press E, pulling it out
const FISH_REST = 20;                                     // seconds a rabbit takes off after each delivery
