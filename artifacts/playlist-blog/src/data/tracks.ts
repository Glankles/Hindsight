export type JournalTrack = {
  id: string;
  title: string;
  artist: string;
  paragraphs: string[];
  audioUrl: string;
  coverUrl?: string;
  imageSlots: Array<{ src?: string; alt?: string }>;
  theme: {
    gradientStart: string;
    gradientEnd: string;
    accentColor: string;
    textColor: string;
    surfaceColor: string;
  };
};

// These are replaceable demo notes, not submitted songs. Add direct audio file URLs only.
export const tracks: JournalTrack[] = [
  {
    id: 'demo-01',
    title: 'A Small Beginning',
    artist: 'Demonstration entry',
    paragraphs: [
      'This is where a note can begin: with a sound, a few unhurried lines, and enough room for the listener to bring their own meaning.',
      'Replace this demonstration copy with the detail you want to leave beside the song. A private letter can move at its own pace.',
    ],
    audioUrl: '',
    imageSlots: [{}, {}],
    // Adjust these named values to match this track’s cover artwork.
    theme: { gradientStart: '#e6dac5', gradientEnd: '#b7c4b4', accentColor: '#a45e48', textColor: '#263c33', surfaceColor: '#f3eee4' },
  },
  {
    id: 'demo-02',
    title: 'The Shape of an Afternoon',
    artist: 'Demonstration entry',
    paragraphs: [
      'Some songs make a little space around the day. This page is a place for the detail you want someone to notice in the music.',
      'Maybe it is the room where you first heard it, or a thought that feels better written than said aloud. Let the note stay yours.',
    ],
    audioUrl: '',
    imageSlots: [{}, {}],
    // Adjust these named values to match this track’s cover artwork.
    theme: { gradientStart: '#d9d4c7', gradientEnd: '#c1c7b4', accentColor: '#9d654c', textColor: '#343c32', surfaceColor: '#f2eee3' },
  },
  {
    id: 'demo-03',
    title: 'A Note to Keep',
    artist: 'Demonstration entry',
    paragraphs: [
      'A final page does not have to close anything. It can simply leave a song here, waiting whenever it is wanted.',
      'Replace this demonstration text with your own ending when the playlist is ready. The record will be here when you return.',
    ],
    audioUrl: '',
    imageSlots: [{}, {}],
    // Adjust these named values to match this track’s cover artwork.
    theme: { gradientStart: '#ddd0c2', gradientEnd: '#b7c6c2', accentColor: '#a45b4d', textColor: '#2b3b3b', surfaceColor: '#f3ece4' },
  },
];
