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

// Replace this public image file to change the temporary label shown on every disc.
const temporaryDiscImage = '/record-center-placeholder.svg';

// Edit each palette in playlist order to match that song's cover artwork.
export const demoThemes: JournalTrack['theme'][] = [
  { gradientStart: '#e6dac5', gradientEnd: '#b7c4b4', accentColor: '#a45e48', textColor: '#263c33', surfaceColor: '#f3eee4' },
  { gradientStart: '#d0c9de', gradientEnd: '#b5bad0', accentColor: '#75548f', textColor: '#302b42', surfaceColor: '#f3eff8' },
  { gradientStart: '#e7cfb7', gradientEnd: '#d2a7a3', accentColor: '#a8433c', textColor: '#3e2928', surfaceColor: '#f8efe3' },
  { gradientStart: '#cadbda', gradientEnd: '#99bab4', accentColor: '#38766f', textColor: '#183d3c', surfaceColor: '#eff4ef' },
  { gradientStart: '#e2d3a8', gradientEnd: '#cca869', accentColor: '#9c6e25', textColor: '#3e3424', surfaceColor: '#f6f1df' },
  { gradientStart: '#d3c3b5', gradientEnd: '#978d9a', accentColor: '#754f67', textColor: '#302b31', surfaceColor: '#f2eee9' },
  { gradientStart: '#c1d4bb', gradientEnd: '#8eb19c', accentColor: '#34775a', textColor: '#1e392f', surfaceColor: '#edf3e9' },
  { gradientStart: '#d5c1a8', gradientEnd: '#c47b5b', accentColor: '#a04e36', textColor: '#3a2c24', surfaceColor: '#f4eadc' },
  { gradientStart: '#bfcedd', gradientEnd: '#8ba1bf', accentColor: '#425a89', textColor: '#283245', surfaceColor: '#f0f4f8' },
  { gradientStart: '#efd2d5', gradientEnd: '#d09fb6', accentColor: '#a34e70', textColor: '#3c2834', surfaceColor: '#f9edf0' },
  { gradientStart: '#d6ddce', gradientEnd: '#96a689', accentColor: '#637346', textColor: '#2e3526', surfaceColor: '#f3f2e7' },
  { gradientStart: '#e5c5a9', gradientEnd: '#b68a78', accentColor: '#95523a', textColor: '#372a27', surfaceColor: '#f6eee2' },
  { gradientStart: '#c3d0bb', gradientEnd: '#b7a6ce', accentColor: '#6f4f86', textColor: '#30293b', surfaceColor: '#f4eff8' },
  { gradientStart: '#c7d9df', gradientEnd: '#87b0bd', accentColor: '#357b8a', textColor: '#20353a', surfaceColor: '#eff7f8' },
  { gradientStart: '#e8d9c1', gradientEnd: '#d2c0a2', accentColor: '#987d48', textColor: '#3a3427', surfaceColor: '#f5f1e7' },
  { gradientStart: '#d6c6c4', gradientEnd: '#b78485', accentColor: '#873f52', textColor: '#39282b', surfaceColor: '#f7eded' },
  { gradientStart: '#c6d7c8', gradientEnd: '#85a99c', accentColor: '#386b62', textColor: '#243c35', surfaceColor: '#eff3eb' },
  { gradientStart: '#ebd3b5', gradientEnd: '#d29b61', accentColor: '#a35823', textColor: '#44301f', surfaceColor: '#f7ede0' },
  { gradientStart: '#cfc8e1', gradientEnd: '#9885bf', accentColor: '#694994', textColor: '#2d293c', surfaceColor: '#f2effa' },
  { gradientStart: '#d3d5be', gradientEnd: '#a4aa7f', accentColor: '#616b3c', textColor: '#303326', surfaceColor: '#f4f2e6' },
  { gradientStart: '#debfb3', gradientEnd: '#bb7f76', accentColor: '#9f4339', textColor: '#382526', surfaceColor: '#f7ede9' },
  { gradientStart: '#c7d3dc', gradientEnd: '#7f9db0', accentColor: '#35617d', textColor: '#263540', surfaceColor: '#f1f5f8' },
  { gradientStart: '#eddbc2', gradientEnd: '#d0a281', accentColor: '#996144', textColor: '#392a23', surfaceColor: '#f6eee3' },
  { gradientStart: '#c4d5cf', gradientEnd: '#94b5a8', accentColor: '#3d7e69', textColor: '#283b33', surfaceColor: '#eff4ef' },
  { gradientStart: '#d9c7df', gradientEnd: '#b989bb', accentColor: '#8a4d83', textColor: '#372a3c', surfaceColor: '#f7edf6' },
];

// Replace titles, paragraphs, audio URLs, cover art, and image slots with the 25 real entries.
export const tracks: JournalTrack[] = demoThemes.map((theme, index) => {
  const number = String(index + 1).padStart(2, '0');

  return {
    id: `demo-${number}`,
    title: `Add song title ${number}`,
    artist: 'Add artist name',
    paragraphs: [
      `Replace this demo paragraph with the first part of your note for song ${number}.`,
      'Add another paragraph here. Each song can have two to five paragraphs.',
    ],
    audioUrl: '',
    coverUrl: temporaryDiscImage,
    imageSlots: [{}, {}],
    theme,
  };
});
