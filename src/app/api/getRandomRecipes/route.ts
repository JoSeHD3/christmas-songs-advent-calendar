import { ChristmasRecipe } from '@/models/ChristmasRecipe';
import { parseRecipes, RECIPE_COUNT } from '@/utils/recipeData';

export async function GET() {
  try {
    const { default: dbConnect } = await import('@/utils/dbConnect');
    await dbConnect();
    const recipes = await ChristmasRecipe.aggregate<unknown>([
      { $sample: { size: RECIPE_COUNT } },
      { $project: { _id: 0, id: 1, name: 1, description: 1, url: 1 } },
    ]);

    if (recipes.length < RECIPE_COUNT) {
      return Response.json(
        { error: 'At least 12 recipes are needed before a selection can be made.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return Response.json(parseRecipes(recipes), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Error fetching recipes:', error);
    return Response.json(
      { error: 'Failed to fetch recipes.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
