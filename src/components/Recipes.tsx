'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, CookingPot, Sparkles } from 'lucide-react';
import {
  parseRecipes,
  parseRecipeSelection,
  RECIPE_COUNT,
  type RecipeSelection,
} from '@/utils/recipeData';
import { RECIPE_STORAGE_KEY } from '@/utils/storageKeys';
import styles from './Recipes.module.css';

function readSelection(): RecipeSelection | null {
  const stored = localStorage.getItem(RECIPE_STORAGE_KEY);
  return stored === null ? null : parseRecipeSelection(JSON.parse(stored));
}

async function loadSelection(signal: AbortSignal): Promise<RecipeSelection> {
  const saved = readSelection();
  if (saved) return saved;

  const response = await fetch('/api/getRandomRecipes', { cache: 'no-store', signal });
  if (!response.ok) {
    throw new Error(
      response.status === 503
        ? 'There are not enough recipes available yet. Please try again later.'
        : 'Could not load recipes. Please try again later.'
    );
  }

  const data: unknown = await response.json();
  const recipes = parseRecipes(data);
  if (signal.aborted) throw new DOMException('Request aborted', 'AbortError');

  // Another tab may have saved a selection while this request was in flight.
  const existing = readSelection();
  if (existing) return existing;
  const selection = { recipes, revealedCount: 0 };
  localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(selection));
  return selection;
}

const Recipes = () => {
  const [selection, setSelection] = useState<RecipeSelection | null>(null);
  const [revealedRecipeId, setRevealedRecipeId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function initialize() {
      try {
        const saved = navigator.locks
          ? await navigator.locks.request(
              RECIPE_STORAGE_KEY,
              { signal: controller.signal },
              () => loadSelection(controller.signal)
            )
          : await loadSelection(controller.signal);
        if (!controller.signal.aborted) setSelection(saved);
      } catch (cause) {
        if (!controller.signal.aborted) {
          console.error('Error loading recipe selection:', cause);
          setError(
            cause instanceof Error && cause.message.startsWith('There are not enough')
              ? cause.message
              : 'Unable to load or save your recipes. Check your connection and browser storage, then reload the page.'
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    function syncSelection(event: StorageEvent) {
      if (event.key !== RECIPE_STORAGE_KEY && event.key !== null) return;
      try {
        if (event.newValue === null) throw new Error('Recipe selection was removed.');
        setSelection(parseRecipeSelection(JSON.parse(event.newValue)));
        setError(null);
      } catch (cause) {
        console.error('Error reading updated recipe selection:', cause);
        setSelection(null);
        setError('Your saved recipe selection is unavailable or invalid. Reload the page to try again.');
      }
    }

    window.addEventListener('storage', syncSelection);
    void initialize();
    return () => {
      controller.abort();
      window.removeEventListener('storage', syncSelection);
    };
  }, []);

  async function revealNext() {
    try {
      const reveal = () => {
        const saved = readSelection();
        if (!saved) throw new Error('Recipe selection was removed.');
        if (saved.revealedCount >= RECIPE_COUNT) {
          return { selection: saved, revealedId: null };
        }
        const updated = { ...saved, revealedCount: saved.revealedCount + 1 };
        localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(updated));
        return { selection: updated, revealedId: saved.recipes[saved.revealedCount].id };
      };
      const result = navigator.locks
        ? await navigator.locks.request(RECIPE_STORAGE_KEY, reveal)
        : reveal();
      setRevealedRecipeId(result.revealedId);
      setSelection(result.selection);
      setError(null);
    } catch (cause) {
      console.error('Error saving recipe progress:', cause);
      setError('Unable to save your progress. Check your browser storage and try again.');
    }
  }

  return (
    <section className='min-h-screen bg-cover bg-center px-6 py-16 text-white sm:px-8' style={{ backgroundImage: "url('/background.jpg')", backgroundAttachment: 'fixed' }}>
      <div className='mx-auto max-w-5xl'>
        <div className='rounded-2xl border border-white/20 bg-black/60 p-6 text-center sm:p-8'>
          <CookingPot className='mx-auto text-amber-200' size={36} aria-hidden='true' />
          <h1 className='mt-4 text-4xl font-bold'>12 Christmas recipes</h1>
          <p className='mx-auto mt-3 max-w-2xl text-white/90'>
            Inspired by the Polish tradition of twelve Christmas Eve dishes. Reveal your festive recipes one at a time.
          </p>
          {loading && <p className='mt-6' role='status'>Preparing your recipes...</p>}
          {error && <p className='mt-6 text-amber-200' role='alert'>{error}</p>}
          {selection && (
            <div className='mt-6'>
              <p aria-live='polite'>
                <span key={selection.revealedCount} className={revealedRecipeId ? styles.progress : undefined}>
                  {selection.revealedCount} of {RECIPE_COUNT} recipes revealed
                </span>
              </p>
              {selection.revealedCount < RECIPE_COUNT && (
                <button
                  type='button'
                  onClick={() => void revealNext()}
                  className='mt-4 inline-flex items-center gap-2 rounded-full bg-amber-100 px-5 py-3 font-semibold text-red-950 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200'
                >
                  <Sparkles size={18} aria-hidden='true' />
                  Reveal next recipe
                </button>
              )}
            </div>
          )}
        </div>

        {selection && selection.revealedCount > 0 && (
          <ol className='mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {selection.recipes.slice(0, selection.revealedCount).map((recipe, index) => (
              <li
                key={recipe.id}
                className={`flex flex-col rounded-xl border border-amber-100/25 bg-red-950/95 p-5 ${recipe.id === revealedRecipeId ? styles.revealing : ''}`}
              >
                <span className='text-sm font-bold text-amber-200'>Recipe {index + 1}</span>
                <h2 className='mt-2 text-xl font-bold'>{recipe.name}</h2>
                <p className='mt-2 flex-1 text-white/85'>{recipe.description}</p>
                <a
                  href={recipe.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='mt-5 inline-flex items-center gap-1 self-start font-semibold text-amber-200 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200'
                >
                  View recipe on {new URL(recipe.url).hostname} <ArrowUpRight size={16} aria-hidden='true' />
                  <span className='sr-only'> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};

export default Recipes;
