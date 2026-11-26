import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

import { db } from '../firebase';
import { Song, NewSong } from '../models/songs.model';

@Injectable({ providedIn: 'root' })
export class SongsService {
  private songsRef = collection(db, 'songs');

  // READ: a live list that re-emits every time the collection changes.
  listSongs(): Observable<Song[]> {
    const q = query(this.songsRef, orderBy('createdAt', 'desc'));

    return new Observable<Song[]>((subscriber) => {
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const songs = snapshot.docs.map((d) => {
            const data = d.data({ serverTimestamps: 'estimate' });
            const created = data['createdAt'];

            return {
              id: d.id,
              title: data['title'] ?? '',
              artist: data['artist'] ?? '',
              album: data['album'] ?? '',
              genre: data['genre'] ?? '',
              createdAt: created instanceof Timestamp ? created.toDate() : null,
            } as Song;
          });

          subscriber.next(songs);
        },
        (error) => subscriber.error(error),
      );

      return unsubscribe;
    });
  }

  // CREATE
  addSong(song: NewSong) {
    return addDoc(this.songsRef, {
      title: song.title.trim(),
      artist: song.artist.trim(),
      album: song.album.trim(),
      genre: song.genre.trim(),
      createdAt: serverTimestamp(),
    });
  }

  // DELETE
  deleteSong(id: string) {
    return deleteDoc(doc(db, 'songs', id));
  }
}