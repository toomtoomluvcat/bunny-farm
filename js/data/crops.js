// What can be planted. A new crop is one line here and its pictures in tools/build_farm.py, in the same order.
const CROPS = {
  carrot: {label: 'Carrot', minutes: 5, row: 0, worth: 2, feed: '#f4a56a'},
  daikon: {label: 'Daikon', minutes: 10, row: 1, worth: 3, feed: '#ffffff'},
  pumpkin: {label: 'Pumpkin', minutes: 15, row: 2, worth: 5, feed: '#f0a04f'},
  strawberry: {label: 'Strawberry', minutes: 7, row: 3, worth: 3, feed: '#e8616f'},
  corn: {label: 'Corn', minutes: 12, row: 4, worth: 4, feed: '#f2dc74'},
  rice: {label: 'Rice', minutes: 8, row: 5, worth: 3, feed: '#fbeec0'},
  wheat: {label: 'Wheat', minutes: 6, row: 6, worth: 3, feed: '#ffc97a'},
  tomato: {label: 'Tomato', minutes: 9, row: 7, worth: 4, feed: '#e8616f'},
};
const KINDS = Object.keys(CROPS);
const SEED_DROP = [0.8, 2.0];        // seeds given back when you harvest
const RABBIT_SEED_DROP = [0.6, 1.4]; // and when a rabbit does
