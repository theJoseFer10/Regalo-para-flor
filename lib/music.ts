/**
 * Metadatos de las canciones que viven en `public/music`.
 * Si agregas una canción nueva, aparecerá automáticamente en la playlist;
 * puedes personalizar su título y artista añadiéndola aquí.
 */

export type MusicTrack = {
  id: string;
  file: string;
  title: string;
  artist: string;
  src: string;
};

const AUDIO_EXTENSION = /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i;

const TRACK_DETAILS: Record<
  string,
  { title?: string; artist?: string }
> = {
  "Ariana_Grande_-_bad_thing_bunny_hop_official_visualizer.mp3": {
    title: "bad thing (bunny hop)",
    artist: "Ariana Grande",
  },
  "hate_that_i_made_you_love_me.mp3": {
    title: "Hate That I Made You Love Me",
  },
  "Headache.mp3": {
    title: "Headache",
  },
  "LATIN_MAFIA_-_Siento_que_merezco_mas_Video_Oficial.mp3": {
    title: "Siento Que Merezco Más",
    artist: "LATIN MAFIA",
  },
  "Quiereme.mp3": {
    title: "Quiéreme",
  },
  "Sailor_Song.mp3": {
    title: "Sailor Song",
    artist: "Gigi Perez",
  },
  "Silvana_Estrada_Sabre_Olvidar_Lyric_Video.mp3": {
    title: "Sabré Olvidar",
    artist: "Silvana Estrada",
  },
  "Te_Guardo.mp3": {
    title: "Te Guardo",
  },
  "the_cure.mp3": {
    title: "The Cure",
    artist: "Olivia Rodrigo",
  },
};

export function isAudioFile(fileName: string) {
  return AUDIO_EXTENSION.test(fileName);
}

function prettifyFileName(fileName: string) {
  return fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\(\s*\)/g, "")
    .trim();
}

export function buildMusicTrack(fileName: string): MusicTrack {
  const details = TRACK_DETAILS[fileName] ?? {};
  return {
    id: fileName,
    file: fileName,
    title: details.title ?? prettifyFileName(fileName),
    artist: details.artist ?? "Para ti",
    src: `/music/${fileName
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/")}`,
  };
}

export function sortMusicTracks(a: MusicTrack, b: MusicTrack) {
  return a.title.localeCompare(b.title, "es", { sensitivity: "base" });
}
