// Farm animals and what they give.
const ANIMALS = {                    // walk in pixels a second; make, eats, drinks in seconds of play; bite = what one vegetable fills
  chicken: {label: 'Chicken', price: 40, walk: 16, make: 120, gives: 'good:henegg', eats: 420, drinks: 420, bite: 40, r: 3, row: 0, tall: 16},
  cow: {label: 'Cow', price: 120, walk: 11, make: 240, gives: 'good:milk', eats: 300, drinks: 300, bite: 30, r: 5, row: 2, tall: 20},
};
const PRODUCE = {henegg: 'chicken', milk: 'cow'};      // who gives what
const ANIMAL_MAX = 16, LURE = 60, TROUGH_NEAR = 170, SIP = 50;
