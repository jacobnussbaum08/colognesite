import { bestListDefinitions, fragrances, getFragranceById, getListBySlug } from "../data/fragrances.js";

export function listFragrances() {
  return fragrances;
}

export function findFragranceById(id) {
  return getFragranceById(id);
}

export function listBestLists() {
  return bestListDefinitions;
}

export function findBestListBySlug(slug) {
  return getListBySlug(slug);
}
