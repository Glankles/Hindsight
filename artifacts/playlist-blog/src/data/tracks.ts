export type JournalTrack = {
  id: string;
  title: string;
  artist: string;
  paragraph: string;
  embedUrl: string;
  coverUrl?: string;
};

// Demonstration entries only. Replace this list with the recipient's songs and notes.
export const tracks: JournalTrack[] = [
  {
    id: 'demo-01',
    title: 'A Small Beginning',
    artist: 'Demonstration entry',
    paragraph:
      'This is where a note can begin: with a sound, a few unhurried lines, and enough room for the listener to bring their own meaning. Replace this demonstration paragraph with the words you want to leave beside the song.',
    embedUrl: '',
  },
  {
    id: 'demo-02',
    title: 'The Shape of an Afternoon',
    artist: 'Demonstration entry',
    paragraph:
      'Some songs make a little space around the day. Use this chapter for the detail you want someone to notice in the music, or for a thought that feels better written than said aloud.',
    embedUrl: '',
  },
  {
    id: 'demo-03',
    title: 'A Note to Keep',
    artist: 'Demonstration entry',
    paragraph:
      'A final page does not have to close anything. It can simply leave a song here, waiting whenever it is wanted. Replace this text with your own ending when the playlist is ready.',
    embedUrl: '',
  },
];
