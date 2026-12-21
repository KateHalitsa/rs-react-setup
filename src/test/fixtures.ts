import type { Character } from '../types/types';

export const charactersPage1Fixture = {
  info: {
    count: 2,
    totalPages: 2,
    previousPage: null,
    nextPage: 'https://api.disneyapi.dev/character?page=2',
  },
  data: [
    {
      _id: 1,
      name: 'Mickey Mouse',
      imageUrl: 'https://example.com/mickey.jpg',
      films: ['Fantasia'],
      shortFilms: [],
      tvShows: [],
      videoGames: [],
      parkAttractions: [],
      allies: [],
      enemies: [],
      url: 'https://api.disneyapi.dev/character/1',
    },
    {
      _id: 2,
      name: 'Tinker Bell',
      imageUrl: undefined,
      films: ['Fantasia'],
      shortFilms: [],
      tvShows: [],
      videoGames: [],
      parkAttractions: [],
      allies: [],
      enemies: [],
      url: 'https://api.disneyapi.dev/character/2',
    },
  ],
};
export const charactersPage2Fixture = {
  info: {
    count: 2,
    totalPages: 2,
    previousPage: 'https://api.disneyapi.dev/character?page=1',
    nextPage: null,
  },
  data: [
    {
      _id: 3,
      name: 'Rapunzel',
      imageUrl: 'https://example.com/rapunzel.jpg',
      films: ['Tangled'],
      shortFilms: [],
      tvShows: [],
      videoGames: [],
      parkAttractions: [],
      allies: [],
      enemies: [],
      url: 'https://api.disneyapi.dev/character/3',
    },
    {
      _id: 4,
      name: 'Anna',
      imageUrl: undefined,
      films: ['Frozen'],
      shortFilms: [],
      tvShows: [],
      videoGames: [],
      parkAttractions: [],
      allies: [],
      enemies: [],
      url: 'https://api.disneyapi.dev/character/4',
    },
  ],
};

export const charactersFixture: Character[] = [
  {
    id: 1,
    name: 'Mickey Mouse',
    imageUrl: 'https://example.com/mickey.jpg',
    films: ['Fantasia'],
    shortFilms: [],
    tvShows: [],
    videoGames: [],
    parkAttractions: [],
    allies: [],
    enemies: [],
    url: 'https://api.disneyapi.dev/character/1',
  },
  {
    id: 2,
    name: 'Tinker Bell',
    imageUrl: undefined,
    films: ['Fantasia'],
    shortFilms: [],
    tvShows: [],
    videoGames: [],
    parkAttractions: [],
    allies: [],
    enemies: [],
    url: 'https://api.disneyapi.dev/character/2',
  },
];

export const characterDetailFixture = {
  info: {
    count: 1,
    totalPages: 1,
    previousPage: null,
    nextPage: 'https://api.disneyapi.dev/character?page=1',
  },
  data: {
    _id: 1,
    name: 'Mickey Mouse',
    imageUrl: 'https://example.com/mickey.jpg',
    films: ['Fantasia'],
    shortFilms: [],
    tvShows: [],
    videoGames: [],
    parkAttractions: [],
    allies: [],
    enemies: [],
    url: 'https://api.disneyapi.dev/character/1',
  },
};
export const characterNotFoundFixture = {
  info: {
    count: 0,
    totalPages: 0,
  },
  data: [],
};
