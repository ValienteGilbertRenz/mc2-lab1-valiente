export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  createdAt: Date | null;
}

// What the form sends when creating a song.
export type NewSong = Pick<Song, 'title' | 'artist' | 'album' | 'genre'>;