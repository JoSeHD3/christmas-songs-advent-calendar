import mongoose from 'mongoose';

const ChristmasMovieSchema = new mongoose.Schema(
  {
    id: Number,
    name: String,
    youtube: String,
  },
  {
    collection: 'movies',
  }
);

type ChristmasMovieDocument = mongoose.InferSchemaType<typeof ChristmasMovieSchema>;

export const ChristmasMovie = mongoose.models.ChristmasMovie
  ? mongoose.model<ChristmasMovieDocument>('ChristmasMovie')
  : mongoose.model<ChristmasMovieDocument>('ChristmasMovie', ChristmasMovieSchema);
