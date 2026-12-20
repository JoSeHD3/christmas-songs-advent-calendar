import mongoose from 'mongoose';

const ChristmasSongSchema = new mongoose.Schema(
  {
    id: Number,
    name: String,
    youtube: String,
  },
  {
    collection: 'songs',
  }
);

type ChristmasSongDocument = mongoose.InferSchemaType<typeof ChristmasSongSchema>;

export const ChristmasSong = mongoose.models.ChristmasSong
  ? mongoose.model<ChristmasSongDocument>('ChristmasSong')
  : mongoose.model<ChristmasSongDocument>('ChristmasSong', ChristmasSongSchema);
