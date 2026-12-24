import mongoose from 'mongoose';

const ChristmasRecipeSchema = new mongoose.Schema(
  {
    _id: String,
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    url: { type: String, required: true },
  },
  { collection: 'recipes' }
);

type ChristmasRecipeDocument = mongoose.InferSchemaType<typeof ChristmasRecipeSchema>;

export const ChristmasRecipe = mongoose.models.ChristmasRecipe
  ? mongoose.model<ChristmasRecipeDocument>('ChristmasRecipe')
  : mongoose.model<ChristmasRecipeDocument>('ChristmasRecipe', ChristmasRecipeSchema);
