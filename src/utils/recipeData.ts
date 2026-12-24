import type { Recipe } from './interfaces';

export const RECIPE_COUNT = 12;
export interface RecipeSelection {
  recipes: Recipe[];
  revealedCount: number;
}

function isRecipe(value: unknown): value is Recipe {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !value.id.trim() ||
    !('name' in value) ||
    typeof value.name !== 'string' ||
    !value.name.trim() ||
    !('description' in value) ||
    typeof value.description !== 'string' ||
    !value.description.trim() ||
    !('url' in value) ||
    typeof value.url !== 'string'
  ) {
    return false;
  }

  try {
    const url = new URL(value.url);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function parseRecipes(value: unknown): Recipe[] {
  if (
    !Array.isArray(value) ||
    value.length !== RECIPE_COUNT ||
    !value.every(isRecipe) ||
    new Set(value.map((recipe) => recipe.id)).size !== RECIPE_COUNT ||
    new Set(value.map((recipe) => recipe.url)).size !== RECIPE_COUNT
  ) {
    throw new Error('Invalid recipe selection.');
  }
  return value;
}

export function parseRecipeSelection(value: unknown): RecipeSelection {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('recipes' in value) ||
    !('revealedCount' in value) ||
    typeof value.revealedCount !== 'number' ||
    !Number.isInteger(value.revealedCount) ||
    value.revealedCount < 0 ||
    value.revealedCount > RECIPE_COUNT
  ) {
    throw new Error('Invalid saved recipe selection.');
  }

  return {
    recipes: parseRecipes(value.recipes),
    revealedCount: value.revealedCount,
  };
}
