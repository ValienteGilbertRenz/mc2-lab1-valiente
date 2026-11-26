import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';

import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader,
  IonItem, IonLabel, IonInput, IonButton, IonText,
} from '@ionic/angular';

import { SongsService } from '../../services/songs';
import { Song } from '../../models/songs.model';

@Component({
  selector: 'app-songs',
  templateUrl: './songs.page.html',
  styleUrls: ['./songs.page.scss'],
  standalone: true,
  imports: [
    FormsModule, DatePipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader,
    IonItem, IonLabel, IonInput, IonButton, IonText,
  ],
})
export class SongsPage {
  private songsService = inject(SongsService);

  title = '';
  artist = '';
  album = '';
  genre = '';
  errorMsg = signal('');

  // Live list from Firestore, exposed as a signal for the template.
  songs = toSignal(
    this.songsService.listSongs().pipe(
      catchError((err: Error) => {
        this.errorMsg.set(err.message);
        return of([] as Song[]);
      }),
    ),
    { initialValue: [] as Song[] },
  );

  add() {
    const title = this.title.trim();
    const artist = this.artist.trim();
    const album = this.album.trim();
    const genre = this.genre.trim();

    if (!title || !artist) return;

    // Not awaited on purpose: the list updates instantly
    // and the write still goes through later if offline.
    this.songsService
      .addSong({ title, artist, album, genre })
      .catch((err: Error) => this.errorMsg.set(err.message));

    this.title = '';
    this.artist = '';
    this.album = '';
    this.genre = '';
  }

  remove(song: Song) {
    this.songsService
      .deleteSong(song.id)
      .catch((err: Error) => this.errorMsg.set(err.message));
  }
}