export interface Season {
  id: string;
  name: string;
  theme: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  progress: number;
  totalSongs: number;
  completedSongs: number;
  rewards: string[];
}

export interface WeeklyMusic {
  id: string;
  name: string;
  artist: string;
  difficulty: number;
  bonus: number;
  expiresAt: string;
  plays: number;
  artwork: string;
}

export interface Story {
  id: string;
  title: string;
  description: string;
  chapters: number;
  completed: number;
  rewards: string[];
  isUnlocked: boolean;
}

export const SEASONS: Season[] = [
  {
    id: "season-1",
    name: "Temporada 1: Início da Jornada",
    theme: "Rock Clássico",
    startDate: "2024-01-01",
    endDate: "2024-03-31",
    isActive: true,
    progress: 75,
    totalSongs: 12,
    completedSongs: 9,
    rewards: ["Tema Dourado", "Avatar Exclusivo", "1000 Pontos"]
  },
  {
    id: "season-2",
    name: "Temporada 2: Era Digital",
    theme: "Synthwave",
    startDate: "2024-04-01",
    endDate: "2024-06-30",
    isActive: false,
    progress: 0,
    totalSongs: 15,
    completedSongs: 0,
    rewards: ["Efeitos Neon", "Título 'Digital Master'", "2000 Pontos"]
  }
];

export const WEEKLY_MUSIC: WeeklyMusic[] = [
  {
    id: "weekly-1",
    name: "Are You Ready for Me Baby",
    artist: "Funky Giraffe",
    difficulty: 4,
    bonus: 50,
    expiresAt: "2024-12-31",
    plays: 1247,
    artwork: "/musics/Funky Giraffe - Are You Ready for Me Baby.jpeg"
  },
  {
    id: "weekly-2",
    name: "Break It Down",
    artist: "Ikoliks",
    difficulty: 5,
    bonus: 75,
    expiresAt: "2024-12-31",
    plays: 892,
    artwork: "/musics/Ikoliks - Break It Down.jpeg"
  }
];

export const STORIES: Story[] = [
  {
    id: "story-1",
    title: "A Ascensão do Guitar Hero",
    description: "Prove que você tem o que é preciso para se tornar um verdadeiro mestre da guitarra.",
    chapters: 5,
    completed: 3,
    rewards: ["Guitarra Dourada", "Título 'Guitar Master'"],
    isUnlocked: true
  },
  {
    id: "story-2",
    title: "O Desafio do Ritmo",
    description: "Supere desafios cada vez mais difíceis e descubra novos ritmos.",
    chapters: 8,
    completed: 0,
    rewards: ["Bateria Elétrica", "Título 'Rhythm King'"],
    isUnlocked: false
  }
];
