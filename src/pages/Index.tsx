import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Header } from '@/components/Header';
import { FeaturedBanner } from '@/components/FeaturedBanner';
import { CategoryCarousel } from '@/components/CategoryCarousel';
import { VideoPlayer } from '@/components/VideoPlayer';
import { SearchPage } from '@/components/SearchPage';
import { FavoritesPage } from '@/components/FavoritesPage';
import { ThemeProvider } from '@/hooks/useTheme';
import { ProfileManager } from '@/components/ProfileManager';
import { Profile } from '@/types/Profile';
import { Video } from '@/types/Video';
import { Category } from '@/types/Category';
import { updateImageContainerAspectRatio } from '@/lib/utils';

const TURMA_DA_MONICA_CATEGORY_ID = 'Turma da Mônica';
const TURMA_DA_MONICA_MOVIE_TITLE = 'Turma da Mônica: Uma Aventura no Tempo';
const CARTOON_NETWORK_COLLECTION_ID = 'Séries do Cartoon Network';
const NICKELODEON_COLLECTION_ID = 'Séries da Nickelodeon';
const NICKELODEON_COLLECTION_COVER = 'https://drive.google.com/thumbnail?id=1vXK48c339c4evfZjVvDhbP81rolomkv9&sz=w1600';
const GLITCH_COLLECTION_COVER = 'https://drive.google.com/thumbnail?id=1-BVWPI1vYTRXt_KnvtdsS56k08ZzwBvS&sz=w1600';
const CARTOON_NETWORK_SERIES = [
  { id: 'O Incrível Mundo de Gumball', name: 'O Incrível Mundo de Gumball' },
  { id: 'O Mundo Maravilhosamente Estranho de Gumball', name: 'O Mundo Maravilhosamente Estranho de Gumball' },
  { id: 'Oswaldo', name: 'Oswaldo' },
] as const;
const ZICA_CATEGORY_ID = 'Zica e os Camaleões';
const ZICA_SEASON_1_ID = `${ZICA_CATEGORY_ID} - Temporada 1`;
const ZICA_SEASON_2_ID = `${ZICA_CATEGORY_ID} - Temporada 2`;
const STRANGE_GUMBALL_CATEGORY_ID = 'O Mundo Maravilhosamente Estranho de Gumball';
const STRANGE_GUMBALL_SEASON_1_ID = `${STRANGE_GUMBALL_CATEGORY_ID} - Temporada 1`;
const ZICA_SEASON_2_EPISODES = [
  ['Fim de Férias', 'Episódio 14 - Fim de Férias.mp4'],
  ['Novas na Banda', 'Episódio 15 - Novas na Banda.mp4'],
  ['Aí tem Bomba', 'Episódio 16 - Aí tem Bomba.mp4'],
  ['Peguei Pesado', 'Episódio 17 - Peguei Pesado.mp4'],
  ['Alguma Independência', 'Episódio 18 - Alguma Independência.mp4'],
  ['Hora do Show', 'Episódio 19 - Hora do Show.mp4'],
  ['Um Dia é da Caça...', 'Episódio 20 - Um Dia é da Caça....mp4'],
  ['Qual é a Minha?', 'Episódio 21 - Qual é a Minha_.mp4'],
  ['Bob Bobalhão', 'Episódio 22 - Bob Bobalhão.mp4'],
  ['E a Culpa é de Quem?', 'Episódio 23 - E a Culpa é de Quem_.mp4'],
  ['Rugas da Vida', 'Episódio 24 - Rugas da Vida.mp4'],
  ['Chegou o Dia!', 'Episódio 25 - Chegou o Dia!.mp4'],
  ['Aqui se faz!', 'Episódio 26 - Aqui se faz!.mp4'],
] as const;
const ZICA_SEASON_1_EPISODES = [
  ['Namoro ou Amizade', 'EP 02 - Namoro ou Amizade.mp4'],
  ['Zica e os Camaleões', 'EP 03 - Zica e os Camaleões.mp4'],
  ['Razão x Emoção', 'EP 04 - Razão x Emoção.mp4'],
  ['Tal Mãe, Tal Filha', 'EP 05 - Tal Mãe, Tal Filha.mp4'],
  ['Uniformizadas', 'EP 06 - Uniformizadas.mp4'],
  ['Ela é Demais', 'EP 07 - Ela é Demais.ia.mp4'],
  ['Quase uma Tiete', 'EP 08 - Quase uma Tiete.mp4'],
  ['Coisas que Crescem', 'EP 09 - Coisas que Crescem.mp4'],
  ['Algum Dia, Faxina', 'EP 10 - Algum Dia, Faxina.mp4'],
  ['O Que eu não sou e Ainda vou ser', 'EP 11 - O Que eu não sou e Ainda vou ser.mp4'],
  ['Para Toda Ação uma Reação', 'EP 12 - Para Toda Ação uma Reação.mp4'],
  ['Contatos Imediatos', 'EP 13 - Contatos Imediatos.mp4'],
] as const;
const GUMBALL_SEASON_5_ID = 'O Incrível Mundo de Gumball - Temporada 5';
const GUMBALL_SEASON_3_EPISODES = [
  ['A Fã', 'S03e02 - A Fã [1080P].mp4'],
  ['A Treinadora', 'S03e03 - A Treinadora [1080P].mp4'],
  ['A Alegria', 'S03e04 - A Alegria [1080P].mp4'],
  ['O Filhote', 'S03e05 - O Filhote [720P].mp4'],
  ['A Receita', 'S03e06 A Receita [720P].mp4'],
  ['O Nome', 'S03e07 - O Nome [720P].mp4'],
  ['Os Extras', 'S03e08 - Os Extras [720P].mp4'],
  ['As Reclamações', 'S03e09 - As Reclamações [720P].mp4'],
  ['As Férias', 'S03e10 - As Férias [720P].mp4'],
] as const;
const GUMBALL_SEASON_3_PART_2_EPISODES = [
  ['O Farsante', 'S03e11 - O Farsante [720P].mp4'],
  ['O Vácuo', 'S03e12 - O Vácuo [720P].mp4'],
  ['O Chefe', 'S03e13 - O Chefe [720P].mp4'],
  ['O Golpe', 'S03e14 - O Golpe [1080P].mp4'],
  ['A Lei', 'S03e15 - A Lei [1080P].mp4'],
  ['A Alergia', 'S03e16 - A Alergia [1080P].mp4'],
  ['As Mães', 'S03e17 - As Mães [1080P].mp4'],
  ['A Senha', 'S03e18 - A Senha [1080P].mp4'],
  ['Os Procrastinadores', 'S03e19 - Os Procrastinadores [1080P].mp4'],
  ['A Casca', 'S03e20 - A Casca [1080P].mp4'],
] as const;
const GUMBALL_SEASON_3_PART_4_EPISODES = [
  ['A Pizza', 'S03e25 - A Pizza [720P].mp4'],
  ['A Mentira', 'S03e26 - A Mentira [720P].mp4'],
  ['A Borboleta', 'S03e27 - A Borboleta [720P].mp4'],
  ['A Questão', 'S03e28 - A Questao [720P].mp4'],
  ['O Santo', 'S03e29 - O Santo [720P].mp4'],
] as const;
const GUMBALL_SEASON_3_PART_5_EPISODES = [
  ['O Amigo', 'S03e30 - O Amigo [720P].mp4'],
  ['O Oráculo', 'S03e31 - O Oráculo [1080P].mp4'],
  ['A Segurança', 'S03e32 - A Segurança [720P].mp4'],
  ['A Sociedade', 'S03e33 - A Sociedade [720P].mp4'],
  ['O Spoiler', 'S03e34 - O Spoiler [420P].mp4'],
  ['O Cronômetro', 'S03e35 - O Cronômetro [720P].mp4'],
  ['O Ninguém', 'S03e36 - O Ninguém [720P].mp4'],
  ['A Depressão', 'S03e37 - A Depressão [720P].mp4'],
  ['O Ovo', 'S03e38 - O Ovo [720P].mp4'],
  ['O Triângulo', 'S03e39 - O Triangulo [720P].mp4'],
  ['O Dinheiro', 'S03e40 - O Dinheiro [720P].mp4'],
] as const;
const GUMBALL_SEASON_5_EPISODES = [
  ['A Reprise', 'tawog', 'S05e01 - A Reprise [480P].mp4'],
  ['As Histórias', 'tawog', 'S05e02 - As Histórias [480P].mp4'],
  ['O Cara', 'tawog', 'S05e03 - O Cara [520P].mp4'],
  ['O Menu', 'tawog', 'S05e04 - O Menu [480P].mp4'],
  ['As Escolhas', 'tawog', 'S05e05 - As Escolhas [480P].mp4'],
  ['O Código', 'tawog', 'S05e06 - O Código [480P].mp4'],
  ['O Tédio', 'tawog', 'S05e07 - O Tedio [720P].mp4'],
  ['O Teste', 'tawog', 'S05e08 - O Teste [480P].mp4'],
  ['A Caixa', 'tawog', 'S05e09 - A Caixa [720P].mp4'],
  ['A Brecha', 'tawog', 'S05e10 - A Brecha [480P].mp4'],
  ['A Batata', 'tawog', 'S05e11 - A Batata [480P].mp4'],
  ['Os Imitadores', 'tawog', 'S05e12 - Os Imitadores [480P].mp4'],
  ['O Aplicativo', 'tawog', 'S05e13 - O Aplicativo [480P].mp4'],
  ['A Liberdade', 'tawog', 'S05e14 - A Liberdade [480P].mp4'],
  ['O Vaso', 'tawog', 'S05e15 - O Vaso [480P].mp4'],
  ['O Cupido', 'tawog', 'S05e16 - O Cupido [720P].mp4'],
  ['A Confusão', 'tawog', 'S05e17 - A Confusão [480P].mp4'],
  ['O Console', 'tawog', 'S05e18 - O Console [480P].mp4'],
  ['A Manobra', 'tawog', 'S05e19 - A Manobra [480P].mp4'],
  ['Os Enganadores', 'tawog', 'S05e20 - Os Enganadores [480P].mp4'],
  ['Notas', 'tawog', 'S05e21 - Notas [720P].mp4'],
  ['O Ciclo', 'tawog', 'S05e22 - O Ciclo [480P].mp4'],
  ['As Estrelas', 'tawog', 'S05e23 - As Estrelas [480P].mp4'],
  ['A Dieta', 'tawog', 'S05e24 - A Dieta [720P].mp4'],
  ['O Ex', 'tawog', 'S05e25 - O Ex [480P].mp4'],
  ['O Feiticeiro', 'tawog', 'S05e26 - O Feiticeiro [480P].mp4'],
  ['A Visão', 'tawog', 'S05e27 - A Visao [1080P].mp4'],
  ['O Tio', 'tawog', 'S05e28 -  O Tio [480P].mp4'],
  ['A Estranha', 'tawog', 'S05e29 - A Estranha [720P].mp4'],
  ['O Assalto', 'tawog', 'S05e30 - O Assalto [480P].mp4'],
  ['A Cantoria', 'tawog', 'S05e31 - A Cantoria [720P].mp4'],
  ['A Melhor', 'tawog-pt2-5', 'S05e32 - A melhor [720P].mp4'],
  ['O Pior', 'tawog-pt2-5', 'S05e33 - O Pior [480P].mp4'],
  ['O Trato', 'tawog-pt2-5', 'S05e34 - O Trato [720P].mp4'],
  ['As Pétalas', 'tawog-pt2-5', 'S05e35 - As Pétalas [720P].mp4'],
  ['Os Fantoches', 'tawog-pt2-5', 'S05e36 - Os Fantoches [720P].mp4'],
  ['O Incômodo', 'tawog-pt2-5', 'S05e37 - O Incômodo [720P].mp4'],
  ['A Fila', 'tawog-pt2-5', 'S05e38 - A Fila [720P].mp4'],
  ['A Lista', 'tawog-pt2-5', 'S05e39 - A Lista [480P].mp4'],
  ['O Noticiário', 'tawog-pt2-5', 'S05e40 O Noticiário [1080P].mp4'],
] as const;

const initialMockVideos: Video[] = [
    {
      id: 'yt-QieuZpptjPA',
      title: 'Ação & Games',
      externalThumbnail: 'https://img.youtube.com/vi/QieuZpptjPA/hqdefault.jpg',
      duration: '11.0:44.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=QieuZpptjPA',
      youtubeId: 'QieuZpptjPA',
  },

  {
      id: 'yt-vs1hRYg5zoo',
      title: 'Morte de Principiante',
      externalThumbnail: 'https://img.youtube.com/vi/vs1hRYg5zoo/hqdefault.jpg',
      duration: '11.0:44.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=vs1hRYg5zoo',
      youtubeId: 'vs1hRYg5zoo',
  },

  {
      id: 'yt-rRcxA_1LYPw',
      title: 'Oswiral',
      externalThumbnail: 'https://img.youtube.com/vi/rRcxA_1LYPw/hqdefault.jpg',
      duration: '11.0:44.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=rRcxA_1LYPw',
      youtubeId: 'rRcxA_1LYPw',
  },

  {
      id: 'yt-mgxMVqSx3Z0',
      title: 'A Última figurinha',
      externalThumbnail: 'https://img.youtube.com/vi/mgxMVqSx3Z0/hqdefault.jpg',
      duration: '11.0:44.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=mgxMVqSx3Z0',
      youtubeId: 'mgxMVqSx3Z0',
  },

  {
      id: 'yt-05tFBF2WrXM',
      title: 'O Melhor Amigo',
      externalThumbnail: 'https://img.youtube.com/vi/05tFBF2WrXM/hqdefault.jpg',
      duration: '11.0:44.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=05tFBF2WrXM',
      youtubeId: '05tFBF2WrXM',
  },

  {
      id: 'yt-3gto14hMKAw',
      title: 'O Método Oswaldo',
      externalThumbnail: 'https://img.youtube.com/vi/3gto14hMKAw/hqdefault.jpg',
      duration: '11.0:44.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=3gto14hMKAw',
      youtubeId: '3gto14hMKAw',
  },

  {
      id: 'yt-N6PtADC05wk',
      title: 'O Picolé de PF',
      externalThumbnail: 'https://img.youtube.com/vi/N6PtADC05wk/hqdefault.jpg',
      duration: '11.0:44.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=N6PtADC05wk',
      youtubeId: 'N6PtADC05wk',
  },

  {
      id: 'yt-EywkYFSBbJo',
      title: 'Sobre Meninos e Bobos',
      externalThumbnail: 'https://img.youtube.com/vi/EywkYFSBbJo/hqdefault.jpg',
      duration: '11.0:42.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=EywkYFSBbJo',
      youtubeId: 'EywkYFSBbJo',
  },

  {
      id: 'yt-gEXLAbRjWps',
      title: 'Amigo Oculto',
      externalThumbnail: 'https://img.youtube.com/vi/gEXLAbRjWps/hqdefault.jpg',
      duration: '11.0:42.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=gEXLAbRjWps',
      youtubeId: 'gEXLAbRjWps',
  },

  {
      id: 'yt-a-XUkjkFbOA',
      title: 'A Feira Sci Fi',
      externalThumbnail: 'https://img.youtube.com/vi/a-XUkjkFbOA/hqdefault.jpg',
      duration: '11.0:42.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=a-XUkjkFbOA',
      youtubeId: 'a-XUkjkFbOA',
  },

  {
      id: 'yt-st0GvBN9R6k',
      title: 'Oswaldobias',
      externalThumbnail: 'https://img.youtube.com/vi/st0GvBN9R6k/hqdefault.jpg',
      duration: '11.0:42.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=st0GvBN9R6k',
      youtubeId: 'st0GvBN9R6k',
  },

  {
      id: 'yt-rbL2reC8ATQ',
      title: 'O livro jogo',
      externalThumbnail: 'https://img.youtube.com/vi/rbL2reC8ATQ/hqdefault.jpg',
      duration: '11.0:42.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=rbL2reC8ATQ',
      youtubeId: 'rbL2reC8ATQ',
  },

  {
      id: 'yt-svvaHOpYhEg',
      title: 'Me pego lá fora',
      externalThumbnail: 'https://img.youtube.com/vi/svvaHOpYhEg/hqdefault.jpg',
      duration: '11.0:42.0',
      ageRating: 'L',
      categoryId: 'Oswaldo',
      subcategoryId: 'Oswaldo - Temporada 1',
      category: 'Oswaldo',
      description: '',
      videoUrl: 'https://www.youtube.com/watch?v=svvaHOpYhEg',
      youtubeId: 'svvaHOpYhEg',
  },

  {
    id: 'yt-ESBrCCqP-nE',
    title: 'O Incrível Circo Digital S01E01 WEB DL 1080p x264 DUAL 2 0',
    externalThumbnail: 'https://img.youtube.com/vi/ESBrCCqP-nE/hqdefault.jpg',
    duration: '27.0:4.0',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=ESBrCCqP-nE',
    youtubeId: 'ESBrCCqP-nE',
},

{
    id: 'yt-dgStYZcW7Ec',
    title: 'O Incrível Circo Digital S01E02 WEB DL 1080p x264 DUAL 2 0',
    externalThumbnail: 'https://img.youtube.com/vi/dgStYZcW7Ec/hqdefault.jpg',
    duration: '26.0:59.0',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=dgStYZcW7Ec',
    youtubeId: 'dgStYZcW7Ec',
},

{
    id: 'yt-k6mrpEXRwgM',
    title: 'O Incrível Circo Digital S01E03 WEB DL 1080p x264 DUAL 2 0',
    externalThumbnail: 'https://img.youtube.com/vi/k6mrpEXRwgM/hqdefault.jpg',
    duration: '26.0:4.0',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=k6mrpEXRwgM',
    youtubeId: 'k6mrpEXRwgM',
},

{
    id: 'yt-WUTnc__K-Fc',
    title: 'O Incrível Circo Digital S01E04 WEB DL 1080p x264 DUAL 2 0',
    externalThumbnail: 'https://img.youtube.com/vi/WUTnc__K-Fc/hqdefault.jpg',
    duration: '25.0:14.0',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=WUTnc__K-Fc',
    youtubeId: 'WUTnc__K-Fc',
},

{
    id: 'yt-KKaWVnEoFTs',
    title: 'O Incrível Circo Digital S01E05 WEB DL 1080p x264 DUAL 2 0',
    externalThumbnail: 'https://img.youtube.com/vi/KKaWVnEoFTs/hqdefault.jpg',
    duration: '27.0:11.0',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=KKaWVnEoFTs',
    youtubeId: 'KKaWVnEoFTs',
},

{
    id: 'yt-hiWg5iIrAuQ',
    title: 'O Incrível Circo Digital S01E06 WEB DL 1080p x264 DUAL 2 0',
    externalThumbnail: 'https://img.youtube.com/vi/hiWg5iIrAuQ/hqdefault.jpg',
    duration: '35.0:36.0',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=hiWg5iIrAuQ',
    youtubeId: 'hiWg5iIrAuQ',
},

{
    id: 'yt-9wnVGj15oGU',
    title: 'O Incrível Circo Digital S01E07 WEB DL 1080p x264 DUAL 2 0',
    externalThumbnail: 'https://img.youtube.com/vi/9wnVGj15oGU/hqdefault.jpg',
    duration: '34.0:44.0',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=9wnVGj15oGU',
    youtubeId: '9wnVGj15oGU',
},

{
    id: 'yt-KJDv-nMIs3Y',
    title: '',
    externalThumbnail: 'https://img.youtube.com/vi/KJDv-nMIs3Y/hqdefault.jpg',
    duration: '0:00',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=KJDv-nMIs3Y',
    youtubeId: 'KJDv-nMIs3Y',
},

{
    id: 'yt-wcXToDtLYNk',
    title: '',
    externalThumbnail: 'https://img.youtube.com/vi/wcXToDtLYNk/hqdefault.jpg',
    duration: '0:00',
    ageRating: '12',
    categoryId: 'O Incrível Circo Digital',
    subcategoryId: 'O Incrível Circo Digital - Temporada 1',
    category: 'O Incrível Circo Digital',
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=wcXToDtLYNk',
    youtubeId: 'wcXToDtLYNk',
},

{
    id: 'catbox-gumball-s02e01',
    title: 'O Controle Remoto',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1R1LhHLCGDBQTcXyHuJ_zDZPJf5begSZH&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/oc1e42.mp4',
},

{
    id: 'catbox-gumball-s02e02',
    title: 'O Colosso',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1Gazm9Ddy5-29GKnXWao72dQmHtvewBx1&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/40ajo2.mkv',
},

{
    id: 'catbox-gumball-s02e03',
    title: 'O Cavalheiro',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1dgRa-tiB_jTnofCa2pTS_hUq4EqbSvaB&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/3xheqr.mkv',
},

{
    id: 'catbox-gumball-s02e04',
    title: 'A Geladeira',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1wW5mHw2afWMiSPirqi_ob3jgOYGL74Ro&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/jl30vk.mkv',
},

{
    id: 'catbox-gumball-s02e05',
    title: 'A Flor',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1v6srUPREN3WWQgMePl3dqcdBbv-lk98T&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/69tjwk.mp4',
},

{
    id: 'catbox-gumball-s02e06',
    title: 'A Banana',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1-8BrTMFSH4qY0r9pfQ_4jxRs9kmDGrgO&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/l3dvke.mp4',
},

{
    id: 'catbox-gumball-s02e07',
    title: 'O Telefone',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=17OVe4lSkNe1X5I5jlQLNyBD5XfpBYXBZ&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/ondeeubaixo.com-s-02-e-07-o-telefone-pt_202611/ondeeubaixo.com%20-%20S02E07%20-%20O%20Telefone_PT.mp4',
},

{
    id: 'catbox-gumball-s02e08',
    title: 'O Trabalho',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1DYqSnaIDq6V7TgOLFRctBPXnE-wLOEA_&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/jy1xhb.mp4',
},

{
    id: 'catbox-gumball-s02e09',
    title: 'Dia das Bruxas',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1Q3zzcEaCAjcdZSG9bkOBo1sVX6-VwKrk&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/bh90sg.mkv',
},

{
    id: 'catbox-gumball-s02e10',
    title: 'O Tesouro',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1cz0BOnK2BFvtpTDDM6NHDvtf36IaDlj5&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/1hqqhd.mp4',
},

{
    id: 'catbox-gumball-s02e11',
    title: 'O Pedido de Desculpas',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1LjkmszpcxlI7Cjmxo6XQ7EWNjvJ4l8hT&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/g1xjz1.mkv',
},

{
    id: 'catbox-gumball-s02e12',
    title: 'As Palavras',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=19yURWY7j_HThtObMagWOl607-7771h7x&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/wv9pm9.mkv',
},

{
    id: 'catbox-gumball-s02e13',
    title: 'O Caveirão',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1VoyjTCOR4iPo1bkZUJTOfJ5t8TSTzOq6&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/cbbhl5.mp4',
},

{
    id: 'catbox-gumball-s02e14',
    title: 'A Aposta',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1fONfzT8MuoVBzW-nLqV2p4Zu-uc7-AWZ&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/k0pcl7.mp4',
},

{
    id: 'catbox-gumball-s02e15',
    title: 'O Natal',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1-0cNolx03HdmCDtxpYIPGNoVmZqVx-tK&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/psqrbu.mp4',
},

{
    id: 'catbox-gumball-s02e16',
    title: 'O Relógio',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1tvVaR5St5urye6s5pbKSEkB-aJU3gl_Y&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/cbko9z.mkv',
},

{
    id: 'catbox-gumball-s02e17',
    title: 'O Caipira',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1FEPFdB6UB3gSUBHmYe2msHtbeSnyL60U&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/zg2omk.mp4',
},

{
    id: 'catbox-gumball-s02e18',
    title: 'O Vacilão',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1jT8Yyfkfx2-dPMR9nYhRdjJgXfmHZobt&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/doc59i.mkv',
},

{
    id: 'catbox-gumball-s02e19',
    title: 'A Autoridade',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1Mb6pJzJkK_e5bWod6qNtsyF6od-rvS5E&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/z6z4cz.mkv',
},

{
    id: 'catbox-gumball-s02e20',
    title: 'O Vírus',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1tEoJXAjUg1yYqb1iQ7GAa_kL97BtEP35&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/qi6w56.mp4',
},

{
    id: 'catbox-gumball-s02e21',
    title: 'O Pônei',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1RTswXT9ONKCp5vz0PeVDydNXsYhkGhpZ&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/3k0tbd.mkv',
},

{
    id: 'catbox-gumball-s02e22',
    title: 'O Herói',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1064AJz417b44u1c1GgeX_4mbEZSVh9MB&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/p4z29p.mp4',
},

{
    id: 'catbox-gumball-s02e23',
    title: 'O Sonho',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1uVuJIgdQC0sXeOmlCkeKoa9iSh_6Umym&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/spm9xl.mp4',
},

{
    id: 'catbox-gumball-s02e24',
    title: 'O Ajudante',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1960UoLklv22R-8QpyB9K_t6f9veQncxR&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/lnw73r.mp4',
},

{
    id: 'catbox-gumball-s02e25',
    title: 'A Foto',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1R3wvr0_Dmuzmn0j6hvrJchKYoZRI6_tZ&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/5xt1rc.mkv',
},

{
    id: 'catbox-gumball-s02e26',
    title: 'A Tornozeleira',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1CNgCCnC9APqeKf0Qp0DFaGwx65boR8qb&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/y91ij8.mp4',
},

{
    id: 'catbox-gumball-s02e27',
    title: 'A Tempestade',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1RUH4mOWkXPSXLhSRyjukrDmydb7POrCh&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/hmfa22.mkv',
},

{
    id: 'catbox-gumball-s02e28',
    title: 'A Lição',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1mL-jxj_W9jEWIrKaxZr7ds4rq9VGxUYj&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/sf3jlt.mkv',
},

{
    id: 'catbox-gumball-s02e29',
    title: 'O Jogo',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1NIwTt8rDma1cX57pqXGLqGwRZy6KiKm5&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/en2lwi.mkv',
},

{
    id: 'catbox-gumball-s02e30',
    title: 'O Limite',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1-DjHxdKMp01F36zzSSXRA6h9aHRnAbja&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/dbab59.mkv',
},

{
    id: 'catbox-gumball-s02e31',
    title: 'A Voz',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1Vj_TzJhQF0n26ToM3YULZJTV9PxtjZsm&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/nol61m.mkv',
},

{
    id: 'catbox-gumball-s02e32',
    title: 'A Promessa',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=10YYMZUVYP20YGhIGt4K3MMpadM6AsCVT&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/qkvnwj.mp4',
},

{
    id: 'catbox-gumball-s02e33',
    title: 'A Caixa',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1GglobbedB2uXdawAMtgKSLK7YLQHr6ZE&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/oddwm7.mkv',
},

{
    id: 'catbox-gumball-s02e34',
    title: 'O Som',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1OawKe1kweWXOLflMOr7sB4UZWWQTWQ8V&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/iybf4k.mkv',
},

{
    id: 'catbox-gumball-s02e35',
    title: 'A Fita',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1TGjetAYtOT1DnnRlKxnxogp1GffOldVI&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/6lr850.mp4',
},

{
    id: 'catbox-gumball-s02e36',
    title: 'Os Casacos',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1dt4jzmZkgW-6jMsa7nSXHRJFOkyZNShT&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/89bksb.mkv',
},

{
    id: 'catbox-gumball-s02e37',
    title: 'A Internet',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1luJ4ihqYVu-aRNmuuuVwqR2z2OzVcC7o&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/f7tve3.mp4',
},

{
    id: 'catbox-gumball-s02e38',
    title: 'O Plano',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1akUXBbXHJBj1n_n_dv8i8h8MNxPYKhVL&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/6msvso.mkv',
},

{
    id: 'catbox-gumball-s02e39',
    title: 'O Mundo',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1BfWmKFinyVd8lxkcuyVa72juVikgydz9&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/pj1l1s.mkv',
},

{
    id: 'catbox-gumball-s02e40',
    title: 'O Final',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1BDwe2d0vGc8fwSJsZG6HiBIUPnkbd_qo&sz=w800',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/2bxzm6.mp4',
},

{
    id: 'archive-gumball-s03e01',
    title: 'As Crianças',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e01.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-3/S03e01%20-%20As%20Crian%C3%A7as%20%5B1080P%5D.mp4',
},

...GUMBALL_SEASON_3_EPISODES.map(([title, fileName], index) => {
  const episodeNumber = String(index + 2).padStart(2, '0');
  return {
    id: `archive-gumball-s03e${episodeNumber}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e${episodeNumber}.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: `https://archive.org/download/tawog-3/${encodeURIComponent(fileName)}`,
  };
}),

...GUMBALL_SEASON_3_PART_2_EPISODES.map(([title, fileName], index) => {
  const episodeNumber = String(index + 11).padStart(2, '0');
  return {
    id: `archive-gumball-s03e${episodeNumber}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e${episodeNumber}.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: `https://archive.org/download/tawog3pt2/${encodeURIComponent(fileName)}`,
  };
}),

{
    id: 'archive-gumball-s03e21',
    title: 'A Obrigação',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e21.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/s-03e-21-a-obrigacao-1080-p-comprimido/S03e21%20-%20A%20Obriga%C3%A7%C3%A3o%20%5B1080P%5D-comprimido.mp4',
},

{
    id: 'archive-gumball-s03e22',
    title: 'Os Manos',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e22.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/s-03e-22-os-manos-1080-p-comprimido/S03e22%20-%20Os%20Manos%20%5B1080P%5D-comprimido.mp4',
},

{
    id: 'archive-gumball-s03e23',
    title: 'O Espelho',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e23.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog3pt3/S03e23%20-%20O%20Espelho%20%5B1080P%5D.mp4',
},

{
    id: 'archive-gumball-s03e24',
    title: 'Homem',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e24.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog3pt3/S03e24%20-%20Homem%20%5B720P%5D.mp4',
},

...GUMBALL_SEASON_3_PART_4_EPISODES.map(([title, fileName], index) => {
  const episodeNumber = String(index + 25).padStart(2, '0');
  return {
    id: `archive-gumball-s03e${episodeNumber}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e${episodeNumber}.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: `https://archive.org/download/tawog3pt4/${encodeURIComponent(fileName)}`,
  };
}),

...GUMBALL_SEASON_3_PART_5_EPISODES.map(([title, fileName], index) => {
  const episodeNumber = String(index + 30).padStart(2, '0');
  return {
    id: `archive-gumball-s03e${episodeNumber}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s03e${episodeNumber}.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 3',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: `https://archive.org/download/tawog3pt5/${encodeURIComponent(fileName)}`,
  };
}),

{
    id: 'catbox-gumball-s04e01',
    title: 'A Volta',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e01.jpg`,
    duration: '10:40',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/rolwn0.mp4',
},

{
    id: 'catbox-gumball-s04e02',
    title: 'O Inimigo',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e02.jpg`,
    duration: '11:20',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/x2xhhy.mp4',
},

{
    id: 'catbox-gumball-s04e03',
    title: 'O Grupo',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e03.jpg`,
    duration: '11:11',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/ci6eko.mp4',
},

{
    id: 'catbox-gumball-s04e04',
    title: 'Os Outros',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e04.jpg`,
    duration: '10:41',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/dpxg58.mp4',
},

{
    id: 'catbox-gumball-s04e05',
    title: 'A Assinatura',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e05.jpg`,
    duration: '10:42',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/xarbuk.mp4',
},

{
    id: 'catbox-gumball-s04e06',
    title: 'O Presente',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e06.jpg`,
    duration: '10:50',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/5rqkrn.mp4',
},

{
    id: 'catbox-gumball-s04e07',
    title: 'A Vaga',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e07.jpg`,
    duration: '10:50',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/991ae1.mp4',
},

{
    id: 'catbox-gumball-s04e08',
    title: 'A Venda',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e08.jpg`,
    duration: '10:50',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/ea5x0e.mp4',
},

{
    id: 'catbox-gumball-s04e09',
    title: 'O Pestinha',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e09.jpg`,
    duration: '10:50',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/18w67v.mp4',
},

{
    id: 'catbox-gumball-s04e10',
    title: 'O Cheque',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e10.jpg`,
    duration: '10:50',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/1evuhw.mp4',
},

{
    id: 'catbox-gumball-s04e11',
    title: 'A Rotina',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e11.jpg`,
    duration: '10:50',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/088jh4.mp4',
},

{
    id: 'catbox-gumball-s04e12',
    title: 'A Atualização',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e12.jpg`,
    duration: '10:50',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/42z683.mp4',
},

{
    id: 'catbox-gumball-s04e13',
    title: 'Os Quadrinhos',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e13.jpg`,
    duration: '11:31',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://files.catbox.moe/i5kptz.mp4',
},

{
    id: 'archive-gumball-s04e14',
    title: 'O Romântico',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e14.jpg`,
    duration: '11:17',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e14%20-%20O%20Rom%C3%A2ntico%20%5B720P%5D.mp4',
},

{
    id: 'archive-gumball-s04e15',
    title: 'Os Vídeos',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e15.jpg`,
    duration: '10:40',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e15%20-%20Os%20V%C3%ADdeos%20%5B720P%5D.mp4',
},

{
    id: 'archive-gumball-s04e16',
    title: 'O Aprendiz',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e16.jpg`,
    duration: '10:50',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e16%20-%20O%20Aprendiz%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e17',
    title: 'O Abraço',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e17.jpg`,
    duration: '10:40',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e17%20-%20O%20Abra%C3%A7o%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e18',
    title: 'A Malvada',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e18.jpg`,
    duration: '11:18',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e18%20-%20A%20Malvada%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e19',
    title: 'O Traidor',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e19.jpg`,
    duration: '11:21',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e19%20-%20O%20Traidor%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e20',
    title: 'As Origens',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e20.jpg`,
    duration: '11:13',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e20%20-%20As%20Origens%20%5B1080P%5D.mp4',
},

{
    id: 'archive-gumball-s04e21',
    title: 'As Origens Parte 2',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e21.jpg`,
    duration: '11:34',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e21%20-%20As%20Origens%20Parte%202%20%5B720P%5D.mp4',
},

{
    id: 'archive-gumball-s04e22',
    title: 'A Namorada',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e22.jpg`,
    duration: '10:44',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e22%20-%20A%20Namorada%20%5B1080P%5D.mp4',
},

{
    id: 'archive-gumball-s04e23',
    title: 'Os Conselhos',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e23.jpg`,
    duration: '11:39',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e23%20-%20Os%20Conselhos%20%5B720P%5D.mp4',
},

{
    id: 'archive-gumball-s04e24',
    title: 'O Sinal',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e24.jpg`,
    duration: '11:34',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e24%20-%20O%20Sinal%20%5B1080P%5D.mp4',
},

{
    id: 'archive-gumball-s04e25',
    title: 'A Parasita',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e25.jpg`,
    duration: '11:34',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e25%20-%20A%20Parasita%5B720P%5D.mp4',
},

{
    id: 'archive-gumball-s04e26',
    title: 'O Amor',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e26.jpg`,
    duration: '11:18',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e26%20-%20O%20Amor%20%5B1080P%5D.mp4',
},

{
    id: 'archive-gumball-s04e27',
    title: 'A Estranheza',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e27.jpg`,
    duration: '11:34',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e27%20-%20A%20Estranheza%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e28',
    title: 'Os Pontos',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e28.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e28%20-%20Os%20Pontos%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e29',
    title: 'O Ninho',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e29.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e29%20-%20O%20Ninho%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e30',
    title: 'O Ônibus',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e30.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e30%20-%20O%20Onibus%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e31',
    title: 'A Noite',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e31.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e31%20-%20A%20Noite%20%5B720P%5D.mp4',
},

{
    id: 'archive-gumball-s04e32',
    title: 'Os Mal-Entendidos',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e32.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e32%20-%20Os%20Mal%20intendidos%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e33',
    title: 'As Raízes',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e33.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e33%20-%20As%20Raizes%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e34',
    title: 'A Culpa',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e34.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e34%20A%20Culpa%20%5B720P%5D.mp4',
},

{
    id: 'archive-gumball-s04e35',
    title: 'O Tapa',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e35.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e35%20-%20O%20Tapa%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e36',
    title: 'A Detetive',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e36.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e36%20-%20A%20Detetive%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e37',
    title: 'O Conjunto',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e37.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e37%20-%20O%20Conjunto%20%5B720P%5D.mp4',
},

{
    id: 'archive-gumball-s04e38',
    title: 'A Fúria',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e38.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e38%20-%20A%20F%C3%BAria%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e39',
    title: 'O Golpe',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e39.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e39%20-%20O%20Golpe%20%5B480P%5D.mp4',
},

{
    id: 'archive-gumball-s04e40',
    title: 'O Desastre',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s04e40.jpg`,
    duration: '11:36',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 4',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://archive.org/download/tawog-4/S04e40%20-%20O%20Desastre%20%5B480P%5D.mp4',
},

...GUMBALL_SEASON_5_EPISODES.map(([title, archiveItemId, fileName], index) => {
  const episodeNumber = String(index + 1).padStart(2, '0');
  return {
    id: `archive-gumball-s05e${episodeNumber}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s05e${episodeNumber}.jpg`,
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: GUMBALL_SEASON_5_ID,
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: `https://archive.org/download/${archiveItemId}/${encodeURIComponent(fileName)}`,
  };
}),

{
    id: 'archive-strange-gumball-s01e01',
    title: 'O Hambúrguer',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/strange-gumball-s01e01.jpg`,
    duration: '11:00',
    ageRating: 'L',
    categoryId: STRANGE_GUMBALL_CATEGORY_ID,
    subcategoryId: STRANGE_GUMBALL_SEASON_1_ID,
    category: STRANGE_GUMBALL_CATEGORY_ID,
    description: '',
    videoUrl: 'https://archive.org/download/episodio-1_20261127/epis%C3%B3dio%201.mp4',
},

{
    id: 'archive-strange-gumball-s01e02',
    title: 'Episódio 2',
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/strange-gumball-s01e02.jpg`,
    duration: '11:00',
    ageRating: 'L',
    categoryId: STRANGE_GUMBALL_CATEGORY_ID,
    subcategoryId: STRANGE_GUMBALL_SEASON_1_ID,
    category: STRANGE_GUMBALL_CATEGORY_ID,
    description: '',
    videoUrl: 'https://archive.org/download/episodio-2_20261127/epis%C3%B3dio%202.mp4',
},

...Array.from({ length: 5 }, (_, index) => {
    const episodeNumber = index + 3;
    const paddedEpisodeNumber = String(episodeNumber).padStart(2, '0');
    return {
      id: `archive-strange-gumball-s01e${paddedEpisodeNumber}`,
      title: `Episódio ${episodeNumber}`,
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/strange-gumball-s01e${paddedEpisodeNumber}.jpg`,
      duration: '11:00',
      ageRating: 'L',
      categoryId: STRANGE_GUMBALL_CATEGORY_ID,
      subcategoryId: STRANGE_GUMBALL_SEASON_1_ID,
      category: STRANGE_GUMBALL_CATEGORY_ID,
      description: '',
      videoUrl: `https://archive.org/download/episodio-3_20261127/epis%C3%B3dio%20${episodeNumber}.mp4`,
    };
}),

{
    id: 'yt-vUNWuC18KsM',
    title: TURMA_DA_MONICA_MOVIE_TITLE,
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1ZdacilAHAS7O5_lz4uywoKkhIPyQzDY6&sz=w800',
    duration: '1:20:12',
    ageRating: 'L',
    categoryId: TURMA_DA_MONICA_CATEGORY_ID,
    category: TURMA_DA_MONICA_CATEGORY_ID,
    description: 'Quando uma invenção maluca do Franjinha sai do controle, a Turma da Mônica é lançada numa viagem por diferentes épocas da história. Mônica, Cebolinha, Cascão e Magali precisam se virar em cada nova era: enfrentar dinossauros na Pré-História, encontrar cavaleiros e castelos na Idade Média e esbarrar em personagens históricos famosos, sempre com muita confusão pelo caminho.',
    videoUrl: 'https://youtu.be/vUNWuC18KsM',
    youtubeId: 'vUNWuC18KsM',
    contentType: 'movie',
},

{
    id: 'archive-zica-s01e01',
    title: 'Sempre às Segundas',
    externalThumbnail: 'https://archive.org/services/img/ep-07-ela-e-demais',
    duration: '11:00',
    ageRating: '10',
    categoryId: ZICA_CATEGORY_ID,
    subcategoryId: ZICA_SEASON_1_ID,
    category: ZICA_CATEGORY_ID,
    description: '',
    videoUrl: 'https://archive.org/download/ep-07-ela-e-demais/Ep%2001%20-%20Sempre%20%C3%80s%20Segundas.mp4',
},

...ZICA_SEASON_1_EPISODES.map(([title, fileName], index) => {
  const episodeNumber = String(index + 2).padStart(2, '0');
  return {
    id: `archive-zica-s01e${episodeNumber}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/zica-s01e${episodeNumber}.jpg`,
    duration: '11:00',
    ageRating: '10',
    categoryId: ZICA_CATEGORY_ID,
    subcategoryId: ZICA_SEASON_1_ID,
    category: ZICA_CATEGORY_ID,
    description: '',
    videoUrl: `https://archive.org/download/ep-07-ela-e-demais/${encodeURIComponent(fileName)}`,
  };
}),

...ZICA_SEASON_2_EPISODES.map(([title, fileName], index) => {
  const episodeNumber = String(index + 14).padStart(2, '0');
  return {
    id: `archive-zica-s02e${episodeNumber}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/zica-s02e${episodeNumber}.jpg`,
    duration: '11:00',
    ageRating: '10',
    categoryId: ZICA_CATEGORY_ID,
    subcategoryId: ZICA_SEASON_2_ID,
    category: ZICA_CATEGORY_ID,
    description: '',
    videoUrl: `https://archive.org/download/ep-07-ela-e-demais/${encodeURIComponent(fileName)}`,
  };
}),

];

const CATEGORIES: Category[] = [
  { id: 'Oswaldo', name: 'Oswaldo' },
  { id: 'Oswaldo - Temporada 1', name: 'Oswaldo - Temporada 1', parentId: 'Oswaldo' },
  { id: 'O Incrível Circo Digital', name: 'O Incrível Circo Digital' },
  {
    id: 'O Incrível Circo Digital - Temporada 1',
    name: 'O Incrível Circo Digital - Temporada 1',
    parentId: 'O Incrível Circo Digital',
  },
  { id: TURMA_DA_MONICA_CATEGORY_ID, name: TURMA_DA_MONICA_MOVIE_TITLE },
  { id: ZICA_CATEGORY_ID, name: ZICA_CATEGORY_ID },
  { id: ZICA_SEASON_1_ID, name: ZICA_SEASON_1_ID, parentId: ZICA_CATEGORY_ID },
  { id: ZICA_SEASON_2_ID, name: ZICA_SEASON_2_ID, parentId: ZICA_CATEGORY_ID },
  { id: 'O Incrível Mundo de Gumball', name: 'O Incrível Mundo de Gumball' },
  { id: STRANGE_GUMBALL_CATEGORY_ID, name: STRANGE_GUMBALL_CATEGORY_ID },
  {
    id: STRANGE_GUMBALL_SEASON_1_ID,
    name: STRANGE_GUMBALL_SEASON_1_ID,
    parentId: STRANGE_GUMBALL_CATEGORY_ID,
  },
  {
    id: 'O Incrível Mundo de Gumball - Temporada 2',
    name: 'O Incrível Mundo de Gumball - Temporada 2',
    parentId: 'O Incrível Mundo de Gumball',
  },
  {
    id: 'O Incrível Mundo de Gumball - Temporada 3',
    name: 'O Incrível Mundo de Gumball - Temporada 3',
    parentId: 'O Incrível Mundo de Gumball',
  },
  {
    id: 'O Incrível Mundo de Gumball - Temporada 4',
    name: 'O Incrível Mundo de Gumball - Temporada 4',
    parentId: 'O Incrível Mundo de Gumball',
  },
  {
    id: GUMBALL_SEASON_5_ID,
    name: GUMBALL_SEASON_5_ID,
    parentId: 'O Incrível Mundo de Gumball',
  },
];

const CATEGORY_COVER_IMAGES: Record<string, string> = {
  [CARTOON_NETWORK_COLLECTION_ID]: 'https://drive.google.com/thumbnail?id=1sJJiBwPBQDLSaujOizxdAR3NaSoaFIg_&sz=w1600',
  Oswaldo: 'https://drive.google.com/thumbnail?id=1CW_gy5bu7c_ISjByRK-fDTeDvdzRUuHV&sz=w1600',
  [STRANGE_GUMBALL_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1iEvm1sMgYHO20bylR0nrnO-eyzT8LIwF&sz=w1600',
  [ZICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1KGnWb9H5SRj2OwGGi4l_8PFsFkwpBMGP&sz=w1600',
  'O Incrível Circo Digital': 'https://drive.google.com/thumbnail?id=1p09aGoHWJTfkenqP4DtXyagPQPDAVuqV&sz=w1600',
  'O Incrível Mundo de Gumball': 'https://drive.google.com/thumbnail?id=1KuvDUK4I1-C6JA2ZrvOBHJ7OYTh6Z2Em&sz=w1600',
  [TURMA_DA_MONICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1kmPlolUISYaP0ap2voRt1cIrdOGQLYdH&sz=w1600',
};

const SERIES_HERO_IMAGES: Record<string, string> = {
  Oswaldo: 'https://drive.google.com/thumbnail?id=1GGr5aBkqasMKH5h1JDHuSANzTC27Ps7Z&sz=w1600',
  [STRANGE_GUMBALL_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1pAjgScj7ayJ1zW6yXIO5RoagXxtyCb_S&sz=w1600',
  [ZICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=18hawppxwf7kBU49FfBlTrrjqTDTOcwYk&sz=w1600',
  'O Incrível Circo Digital': 'https://drive.google.com/thumbnail?id=1A7bYFqgncJtL83BnsPZ8VnRNG6nLBC1i&sz=w1600',
  'O Incrível Mundo de Gumball': 'https://drive.google.com/thumbnail?id=1Pgy2ZlGu6S8AMCPpOkXaI8u5Rswre4Hm&sz=w1600',
  [TURMA_DA_MONICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1ZdacilAHAS7O5_lz4uywoKkhIPyQzDY6&sz=w1600',
};

const CATEGORY_LOGOS: Record<string, string> = {
  Oswaldo: 'https://drive.google.com/thumbnail?id=159TFW1Lub9nqMFDU_ZQR_Q9iu6FQCVdO&sz=w800',
  [STRANGE_GUMBALL_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1pnXDOMqtG4ZVYrY6plWztDa5DDFJ1jQe&sz=w800',
  [ZICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=14Jg1jjDTMDuYS6m5T7Gt1RRtCt9nUlPg&sz=w800',
  'O Incrível Circo Digital': 'https://drive.google.com/thumbnail?id=1cM73JzJYpw7-hVBEqW--A5NpQpSbm-uD&sz=w800',
  'O Incrível Mundo de Gumball': 'https://drive.google.com/thumbnail?id=1DNYvdJoX-o2cVg-YpmCyWZJbS0WIGFZ3&sz=w800',
  [TURMA_DA_MONICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1unQbqtLRoS4UzhfTsPjEECvz69MgPkf6&sz=w800',
};

const SERIES_DESCRIPTIONS: Record<string, string> = {
  Oswaldo: 'Oswaldo é um pinguim em idade escolar, adotado e criado por pais humanos, que enfrenta seu maior desafio: sobreviver à escola. Viciado em cultura pop, ele conta com os melhores amigos Tobias e Leia para encarar professores rígidos, jogos de RPG que dão errado e projetos de ciências fora de controle.',
  'O Incrível Circo Digital': 'Pomni coloca um headset de realidade virtual e acorda presa em um circo digital, junto de outros jogadores que também não conseguem sair. Comandados por Caine, o apresentador, eles vivem aventuras malucas e coloridas enquanto tentam descobrir uma saída. Quanto mais o tempo passa, mais difícil fica manter a sanidade.',
  'O Incrível Mundo de Gumball': 'Gumball, um gato azul de 12 anos, e Darwin, seu irmão peixe-dourado com pernas, enfrentam as confusões da vida em Elmore, uma cidade onde animação 2D, 3D, stop-motion e live-action convivem em um humor completamente maluco.',
  [TURMA_DA_MONICA_CATEGORY_ID]: 'Quando uma invenção maluca do Franjinha sai do controle, a Turma da Mônica é lançada numa viagem por diferentes épocas da história. Mônica, Cebolinha, Cascão e Magali precisam se virar em cada nova era: enfrentar dinossauros na Pré-História, encontrar cavaleiros e castelos na Idade Média e esbarrar em personagens históricos famosos, sempre com muita confusão pelo caminho.',
};

const OSWALDO_CATEGORY_ID = 'Oswaldo';
const GUMBALL_CATEGORY_ID = 'O Incrível Mundo de Gumball';
const GUMBALL_SEASON_2_ID = 'O Incrível Mundo de Gumball - Temporada 2';
const GUMBALL_SEASON_4_ID = 'O Incrível Mundo de Gumball - Temporada 4';
const DIGITAL_CIRCUS_CATEGORY_ID = 'O Incrível Circo Digital';
const OSWALDO_TRAILER: Video = {
  id: 'catbox-oswaldo-trailer',
  title: 'Trailer - Oswaldo',
  externalThumbnail: 'https://drive.google.com/thumbnail?id=1-5_QOaTvVnE2-WBroFaYdBNV04di5VSt&sz=w800',
  duration: '0:29',
  ageRating: 'L',
  category: OSWALDO_CATEGORY_ID,
  description: '',
  videoUrl: 'https://files.catbox.moe/hxi8nc.mp4',
};
const GUMBALL_TRAILER: Video = {
  id: 'yt-gumball-trailer',
  title: 'Trailer - O Incrível Mundo de Gumball',
  externalThumbnail: 'https://img.youtube.com/vi/hl8sXQmjMkg/hqdefault.jpg',
  duration: '--:--',
  ageRating: 'L',
  category: GUMBALL_CATEGORY_ID,
  description: '',
  videoUrl: 'https://youtu.be/hl8sXQmjMkg',
  youtubeId: 'hl8sXQmjMkg',
};
const DIGITAL_CIRCUS_TRAILER: Video = {
  id: 'yt-digital-circus-trailer',
  title: 'Trailer - O Incrível Circo Digital',
  externalThumbnail: 'https://img.youtube.com/vi/iuaRQ5NQFq8/hqdefault.jpg',
  duration: '--:--',
  ageRating: '12',
  category: DIGITAL_CIRCUS_CATEGORY_ID,
  description: '',
  videoUrl: 'https://youtu.be/iuaRQ5NQFq8',
  youtubeId: 'iuaRQ5NQFq8',
};
const ZICA_TRAILER: Video = {
  id: 'yt-zica-trailer',
  title: 'Trailer - Zica e os Camaleões',
  externalThumbnail: 'https://img.youtube.com/vi/Ihn2lkAU8b0/hqdefault.jpg',
  duration: '--:--',
  ageRating: '10',
  category: ZICA_CATEGORY_ID,
  description: '',
  videoUrl: 'https://youtu.be/Ihn2lkAU8b0',
  youtubeId: 'Ihn2lkAU8b0',
};
const SERIES_TRAILERS: Record<string, Video> = {
  [OSWALDO_CATEGORY_ID]: OSWALDO_TRAILER,
  [ZICA_CATEGORY_ID]: ZICA_TRAILER,
  [GUMBALL_CATEGORY_ID]: GUMBALL_TRAILER,
  [DIGITAL_CIRCUS_CATEGORY_ID]: DIGITAL_CIRCUS_TRAILER,
};

const extractPlaylistId = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]+$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed, 'https://www.youtube.com');
    const listParam = url.searchParams.get('list');
    if (listParam) return listParam;
  } catch {
    // ignore invalid URL until regex fallback
  }

  const playlistIdMatch = trimmed.match(/(?:list=|playlist_id=)([a-zA-Z0-9_-]+)/);
  return playlistIdMatch?.[1] ?? null;
};

const parseYouTubePlaylistXml = (xml: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'application/xml');
  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    throw new Error('Não foi possível ler a resposta do YouTube.');
  }

  const playlistTitle = doc.querySelector('feed > title')?.textContent?.trim() || '';
  const entries = Array.from(doc.querySelectorAll('entry')).map((entry, index) => {
    const getText = (tagName: string) => {
      const element = entry.getElementsByTagName(tagName)[0] ?? entry.getElementsByTagNameNS('*', tagName.replace(/.*:/, ''))[0];
      return element?.textContent?.trim() ?? '';
    };

    const videoId = getText('yt:videoId') || getText('videoId');
    const title = getText('title') || `YouTube vídeo ${index + 1}`;
    const description = getText('media:description') || getText('description');
    const thumb = entry.getElementsByTagName('media:thumbnail')[0]?.getAttribute('url')
      || `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

    return {
      id: videoId ? `yt-${videoId}` : `yt-${index}`,
      title,
      externalThumbnail: thumb,
      duration: '--:--',
      ageRating: '3+',
      category: 'YouTube',
      description,
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      youtubeId: videoId || undefined,
    };
  }).filter(video => Boolean(video.youtubeId));

  return { playlistTitle, videos: entries };
};

const Index = () => {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [currentPage, setCurrentPage] = useState<'home' | 'search' | 'favorites' | 'profiles'>('profiles');
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [mockVideos, setMockVideos] = useState<Video[]>(initialMockVideos);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | null>(null);
  const [isSeasonMenuOpen, setIsSeasonMenuOpen] = useState(false);
  const [isCartoonNetworkCollectionOpen, setIsCartoonNetworkCollectionOpen] = useState(false);
  const [isNickelodeonCollectionOpen, setIsNickelodeonCollectionOpen] = useState(false);
  const [isGlitchCollectionOpen, setIsGlitchCollectionOpen] = useState(false);
  const [isGumballDownloadDialogOpen, setIsGumballDownloadDialogOpen] = useState(false);
  const [areGumballDownloadOptionsOpen, setAreGumballDownloadOptionsOpen] = useState(false);
  const [isZicaDownloadDialogOpen, setIsZicaDownloadDialogOpen] = useState(false);
  const [areZicaDownloadOptionsOpen, setAreZicaDownloadOptionsOpen] = useState(false);
  const [currentPlaylist, setCurrentPlaylist] = useState<Video[]>([]);

  const topCategories = CATEGORIES.filter(c => !c.parentId);
  const featuredVideo = mockVideos.find(v => v.categoryId === 'O Incrível Circo Digital') ?? mockVideos[0];
  const subcategories = selectedCategoryId
    ? CATEGORIES.filter(c => c.parentId === selectedCategoryId)
    : [];
  const selectedSubcategory = selectedSubcategoryId
    ? CATEGORIES.find(c => c.id === selectedSubcategoryId) ?? null
    : null;
  const isMovieCategory = selectedCategoryId === TURMA_DA_MONICA_CATEGORY_ID;
  const episodeVideos = selectedSubcategoryId
    ? mockVideos.filter(v => v.subcategoryId === selectedSubcategoryId)
    : selectedCategoryId
      ? mockVideos.filter(v => v.categoryId === selectedCategoryId)
    : [];
  const activePlaylist = currentPlaylist.length
    ? currentPlaylist
    : episodeVideos;
  const selectedVideoIndex = selectedVideo
    ? activePlaylist.findIndex(v => v.id === selectedVideo.id)
    : -1;
  const hasNextEpisode = selectedVideoIndex >= 0 && selectedVideoIndex < activePlaylist.length - 1;
  const seriesVideos = selectedVideo?.categoryId
    ? mockVideos.filter(video => video.categoryId === selectedVideo.categoryId)
    : [];
  const isFinalEpisodeOfSeries = Boolean(
    selectedVideo?.subcategoryId &&
      seriesVideos[seriesVideos.length - 1]?.id === selectedVideo.id,
  );
  const availableOtherSeries = isFinalEpisodeOfSeries
    ? topCategories.filter(category =>
        category.id !== selectedVideo?.categoryId &&
        mockVideos.some(video => video.categoryId === category.id && video.subcategoryId),
      )
    : [];
  const recommendedSeriesCategory =
    availableOtherSeries.find(category => category.id === GUMBALL_CATEGORY_ID) ??
    availableOtherSeries[0];
  const recommendedSeriesVideo = recommendedSeriesCategory
    ? mockVideos.find(
        video => video.categoryId === recommendedSeriesCategory.id && video.subcategoryId,
      )
    : undefined;
  const recommendedSeries =
    recommendedSeriesCategory && recommendedSeriesVideo
      ? {
          name: recommendedSeriesCategory.name,
          video: recommendedSeriesVideo,
          trailerVideo: SERIES_TRAILERS[recommendedSeriesCategory.id],
        }
      : undefined;

  const getCoverForCategoryOrSubcategory = (id: string) => {
    if (CATEGORY_COVER_IMAGES[id]) return CATEGORY_COVER_IMAGES[id];
    const video = mockVideos.find(v => v.categoryId === id || v.subcategoryId === id);
    return video?.externalThumbnail ?? '';
  };

  const handleVideoSelect = (video: Video) => {
    if (video.subcategoryId) {
      setSelectedSubcategoryId(video.subcategoryId);
      setCurrentPlaylist(
        mockVideos.filter(candidate =>
          candidate.categoryId === video.categoryId && Boolean(candidate.subcategoryId),
        ),
      );
    } else {
      setCurrentPlaylist([]);
    }
    setSelectedVideo(video);
  };

  const handleCategorySelect = (categoryId: string) => {
    const firstSubcategory = CATEGORIES.find(c => c.parentId === categoryId);
    const videos = firstSubcategory
      ? mockVideos.filter(v => v.subcategoryId === firstSubcategory.id)
      : mockVideos.filter(v => v.categoryId === categoryId);

    setSelectedCategoryId(categoryId);
    setIsCartoonNetworkCollectionOpen(false);
    setIsNickelodeonCollectionOpen(false);
    setIsGlitchCollectionOpen(false);
    setSelectedSubcategoryId(firstSubcategory?.id ?? null);
    setIsSeasonMenuOpen(false);
    setIsGumballDownloadDialogOpen(false);
    setAreGumballDownloadOptionsOpen(false);
    setIsZicaDownloadDialogOpen(false);
    setAreZicaDownloadOptionsOpen(false);
    setCurrentPlaylist(videos);
    setSelectedVideo(null);
  };

  const handleSearchSeriesSelect = (categoryId: string) => {
    setSearchQuery('');
    setCurrentPage('home');
    handleCategorySelect(categoryId);
  };

  const handleSubcategorySelect = (subcategoryId: string) => {
    const videos = mockVideos.filter(v => v.subcategoryId === subcategoryId);
    setSelectedSubcategoryId(subcategoryId);
    setCurrentPlaylist(videos);
    setSelectedVideo(null);
  };

  const handleVideoEnded = () => {
    if (!hasNextEpisode) return;

    const nextVideo = activePlaylist[selectedVideoIndex + 1];
    if (!nextVideo) return;

    setSelectedVideo(nextVideo);
    if (nextVideo.subcategoryId) {
      setSelectedSubcategoryId(nextVideo.subcategoryId);
      setIsSeasonMenuOpen(false);
    }
  };

  const toggleFavorite = (videoId: string) => {
    setFavorites(prev => 
      prev.includes(videoId) 
        ? prev.filter(id => id !== videoId)
        : [...prev, videoId]
    );
  };

  const handleProfileSelect = (profile: Profile) => {
    setCurrentProfile(profile);
    setCurrentPage('home');
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background transition-colors">
        {!currentProfile ? (
          <ProfileManager onProfileSelect={handleProfileSelect} />
        ) : selectedVideo ? (
          <div className="min-h-screen bg-gray-900">
            <VideoPlayer 
              video={selectedVideo}
              onClose={() => setSelectedVideo(null)}
              relatedVideos={mockVideos.filter(v => v.id !== selectedVideo.id).slice(0, 4)}
              onVideoSelect={handleVideoSelect}
              isFavorite={favorites.includes(selectedVideo.id)}
              onToggleFavorite={() => toggleFavorite(selectedVideo.id)}
              hasNextEpisode={hasNextEpisode}
              recommendedSeries={recommendedSeries}
              onEnded={handleVideoEnded}
            />
          </div>
        ) : (
          <>
            <Header 
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              profileName={currentProfile?.name}
              onProfileChange={() => setCurrentProfile(null)}
            />
            
            <main className="pb-20 md:pb-8">
              

              {currentPage === 'home' && (
                <>
                  {isCartoonNetworkCollectionOpen ? (
                    <div className="px-4 py-8 md:px-8">
                      <button
                        onClick={() => setIsCartoonNetworkCollectionOpen(false)}
                        className="mb-6 text-sm text-blue-600 hover:underline dark:text-blue-400"
                      >
                        ← Voltar para o catálogo
                      </button>
                      <h2 className="mb-6 text-2xl font-bold">Séries do Cartoon Network</h2>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {CARTOON_NETWORK_SERIES.map(series => {
                          const cover = CATEGORY_COVER_IMAGES[series.id] ?? getCoverForCategoryOrSubcategory(series.id);
                          const videosCount = mockVideos.filter(video => video.categoryId === series.id).length;
                          return (
                            <button
                              key={series.id}
                              onClick={() => handleCategorySelect(series.id)}
                              className="group text-left"
                            >
                              <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                                <img
                                  src={cover}
                                  alt={series.name}
                                  onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                                  className="absolute inset-0 h-full w-full object-contain"
                                />
                              </div>
                              <div className="mt-4">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                  {CATEGORY_LOGOS[series.id] ? (
                                    <img
                                      src={CATEGORY_LOGOS[series.id]}
                                      alt={series.name}
                                      className="h-auto max-h-10 max-w-48 object-contain object-left"
                                    />
                                  ) : series.name}
                                </h3>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                                  {videosCount} episódios
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : isNickelodeonCollectionOpen ? (
                    <div className="px-4 py-8 md:px-8">
                      <button
                        onClick={() => setIsNickelodeonCollectionOpen(false)}
                        className="mb-6 text-sm text-blue-600 hover:underline dark:text-blue-400"
                      >
                        ← Voltar para o catálogo
                      </button>
                      <h2 className="mb-6 text-2xl font-bold">Séries da Nickelodeon</h2>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <button
                          onClick={() => handleCategorySelect(ZICA_CATEGORY_ID)}
                          className="group text-left"
                        >
                          <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                            <img
                              src={CATEGORY_COVER_IMAGES[ZICA_CATEGORY_ID]}
                              alt={ZICA_CATEGORY_ID}
                              onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                            />
                          </div>
                          <div className="mt-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              {CATEGORY_LOGOS[ZICA_CATEGORY_ID] ? (
                                <img
                                  src={CATEGORY_LOGOS[ZICA_CATEGORY_ID]}
                                  alt={ZICA_CATEGORY_ID}
                                  className="h-auto max-h-10 max-w-48 object-contain object-left"
                                />
                              ) : ZICA_CATEGORY_ID}
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">26 episódios</p>
                          </div>
                        </button>
                      </div>
                    </div>
                  ) : isGlitchCollectionOpen ? (
                    <div className="px-4 py-8 md:px-8">
                      <button
                        onClick={() => setIsGlitchCollectionOpen(false)}
                        className="mb-6 text-sm text-blue-600 hover:underline dark:text-blue-400"
                      >
                        ← Voltar para o catálogo
                      </button>
                      <h2 className="mb-6 text-2xl font-bold">Séries da Glitch</h2>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <button
                          onClick={() => handleCategorySelect(DIGITAL_CIRCUS_CATEGORY_ID)}
                          className="group text-left"
                        >
                          <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                            <img
                              src={CATEGORY_COVER_IMAGES[DIGITAL_CIRCUS_CATEGORY_ID]}
                              alt={DIGITAL_CIRCUS_CATEGORY_ID}
                              onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                            />
                          </div>
                          <div className="mt-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              {CATEGORY_LOGOS[DIGITAL_CIRCUS_CATEGORY_ID] ? (
                                <img
                                  src={CATEGORY_LOGOS[DIGITAL_CIRCUS_CATEGORY_ID]}
                                  alt={DIGITAL_CIRCUS_CATEGORY_ID}
                                  className="h-auto max-h-10 max-w-48 object-contain object-left"
                                />
                              ) : DIGITAL_CIRCUS_CATEGORY_ID}
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                              {mockVideos.filter(video => video.categoryId === DIGITAL_CIRCUS_CATEGORY_ID).length} episódios
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>
                  ) : !selectedCategoryId ? (
                    <>
                      {featuredVideo && (
                        <FeaturedBanner
                          video={featuredVideo}
                          onPlay={() => handleVideoSelect(featuredVideo)}
                          isFavorite={favorites.includes(featuredVideo.id)}
                          onToggleFavorite={() => toggleFavorite(featuredVideo.id)}
                          image={CATEGORY_COVER_IMAGES['O Incrível Circo Digital']}
                          logo={CATEGORY_LOGOS['O Incrível Circo Digital']}
                        />
                      )}
                      <div className="px-4 pt-4 md:px-8">
                        <h2 className="mb-3 text-lg font-semibold">Séries de canais</h2>
                        <div className="flex flex-wrap gap-3">
                          <button
                          type="button"
                          aria-label="Abrir séries do Cartoon Network"
                          onClick={() => {
                            setIsCartoonNetworkCollectionOpen(true);
                            setSelectedCategoryId(null);
                            setSelectedSubcategoryId(null);
                            setCurrentPlaylist([]);
                          }}
                          className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-sm font-medium text-foreground shadow-sm transition hover:border-blue-400 hover:shadow-md"
                        >
                          <img
                            src={CATEGORY_COVER_IMAGES[CARTOON_NETWORK_COLLECTION_ID]}
                            alt=""
                            className="h-9 w-9 rounded-full object-cover"
                          />
                          <span>Cartoon Network</span>
                          </button>
                          <button
                            type="button"
                            aria-label="Abrir séries da Nickelodeon"
                            onClick={() => {
                              setIsNickelodeonCollectionOpen(true);
                              setSelectedCategoryId(null);
                              setSelectedSubcategoryId(null);
                              setCurrentPlaylist([]);
                            }}
                            className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-sm font-medium text-foreground shadow-sm transition hover:border-blue-400 hover:shadow-md"
                          >
                            <img
                              src={NICKELODEON_COLLECTION_COVER}
                              alt=""
                              className="h-9 w-9 rounded-full object-cover"
                            />
                            <span>Nickelodeon</span>
                          </button>
                          <button
                            type="button"
                            aria-label="Abrir séries da Glitch"
                            onClick={() => {
                              setIsGlitchCollectionOpen(true);
                              setSelectedCategoryId(null);
                              setSelectedSubcategoryId(null);
                              setCurrentPlaylist([]);
                            }}
                            className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-sm font-medium text-foreground shadow-sm transition hover:border-blue-400 hover:shadow-md"
                          >
                            <img
                              src={GLITCH_COLLECTION_COVER}
                              alt=""
                              className="h-9 w-9 rounded-full object-cover"
                            />
                            <span>Glitch</span>
                          </button>
                        </div>
                      </div>
                      {topCategories.length > 0 ? (
                        <div className="px-4 md:px-8">
                          <h2 className="text-2xl font-bold mb-4">Séries e filmes disponíveis</h2>
                          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {topCategories.map(cat => {
                              const cover = getCoverForCategoryOrSubcategory(cat.id);
                              return (
                                <button
                                  key={cat.id}
                                  onClick={() => handleCategorySelect(cat.id)}
                                  className="group text-left"
                                >
                                  <div className="relative aspect-video rounded-3xl border border-gray-200 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-slate-700 shadow-sm transition hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md">
                                    {cover ? (
                                      <img
                                        src={cover}
                                        alt={cat.name}
                                        onLoad={(event) => updateImageContainerAspectRatio(event.currentTarget)}
                                        className="absolute inset-0 h-full w-full object-contain"
                                      />
                                    ) : (
                                      <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
                                        Sem capa
                                      </div>
                                    )}
                                    {cat.id === TURMA_DA_MONICA_CATEGORY_ID && (
                                      <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-sm font-medium text-white">
                                        Filme
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-4">
                                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                      {CATEGORY_LOGOS[cat.id] ? (
                                        <img
                                          src={CATEGORY_LOGOS[cat.id]}
                                          alt={cat.name}
                                          className="h-auto max-h-10 max-w-48 object-contain object-left"
                                        />
                                      ) : (
                                        cat.name
                                      )}
                                    </h3>
                                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                                      {cat.id === TURMA_DA_MONICA_CATEGORY_ID
                                        ? 'Filme • Selecione para assistir.'
                                        : 'Selecione essa série para ver as temporadas disponíveis.'}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="px-4 md:px-8 py-16 text-center">
                          <h2 className="text-2xl font-bold">Seu catálogo está pronto para novos vídeos</h2>
                          <p className="mt-2 text-muted-foreground">Adicione vídeos e categorias para começar a assistir.</p>
                        </div>
                      )}
                    </>
                  ) : !selectedSubcategoryId && subcategories.length > 0 ? (
                    <div className="px-4 md:px-8">
                      <button
                        onClick={() => setSelectedCategoryId(null)}
                        className="mb-6 text-sm text-blue-600 hover:underline dark:text-blue-400"
                      >
                        ← Voltar para categorias
                      </button>
                      <h2 className="mb-4">
                        {CATEGORY_LOGOS[selectedCategoryId] ? (
                          <img
                            src={CATEGORY_LOGOS[selectedCategoryId]}
                            alt={CATEGORIES.find(c => c.id === selectedCategoryId)?.name ?? selectedCategoryId}
                            className="h-auto max-h-20 max-w-64 object-contain object-left"
                          />
                        ) : (
                          <span className="text-2xl font-bold text-foreground">
                            {CATEGORIES.find(c => c.id === selectedCategoryId)?.name}
                          </span>
                        )}
                      </h2>
                      {subcategories.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {subcategories.map(sub => {
                            const cover = getCoverForCategoryOrSubcategory(sub.id);
                            const videosCount = mockVideos.filter(v => v.subcategoryId === sub.id).length;
                            return (
                              <button
                                key={sub.id}
                                onClick={() => handleSubcategorySelect(sub.id)}
                                className="group rounded-3xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 text-left shadow-sm hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition"
                              >
                                <div className="relative aspect-video rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-700">
                                  {cover ? (
                                    <img
                                      src={cover}
                                      alt={sub.name}
                                      onLoad={(event) => updateImageContainerAspectRatio(event.currentTarget)}
                                      className="absolute inset-0 h-full w-full object-contain"
                                    />
                                  ) : (
                                    <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
                                      Sem capa
                                    </div>
                                  )}
                                </div>
                                <div className="mt-4">
                                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{sub.name}</h3>
                                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                                    {videosCount} vídeos
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">Nenhuma subcategoria encontrada.</p>
                      )}
                    </div>
                  ) : (
                    <>
                      <section className="mx-4 mb-8 overflow-hidden rounded-3xl border border-border bg-card shadow-sm md:mx-8">
                        <div className="grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                          <div className="relative aspect-video bg-slate-950">
                            <img
                              src={SERIES_HERO_IMAGES[selectedCategoryId] ?? getCoverForCategoryOrSubcategory(selectedCategoryId)}
                              alt={CATEGORIES.find(c => c.id === selectedCategoryId)?.name ?? selectedCategoryId}
                              onLoad={(event) => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                            />
                          </div>
                          <div className="flex flex-col justify-center p-6 md:p-8">
                            {CATEGORY_LOGOS[selectedCategoryId] && (
                              <img
                                src={CATEGORY_LOGOS[selectedCategoryId]}
                                alt={CATEGORIES.find(c => c.id === selectedCategoryId)?.name ?? selectedCategoryId}
                                className="mb-4 h-auto max-h-20 max-w-72 object-contain object-left"
                              />
                            )}
                            {SERIES_DESCRIPTIONS[selectedCategoryId] && (
                              <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                                {SERIES_DESCRIPTIONS[selectedCategoryId]}
                              </p>
                            )}
                          </div>
                        </div>
                      </section>
                      <div className="px-4 md:px-8 mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                          <button
                            onClick={() => {
                              setSelectedCategoryId(null);
                              setSelectedSubcategoryId(null);
                              setIsGumballDownloadDialogOpen(false);
                              setAreGumballDownloadOptionsOpen(false);
                              setCurrentPlaylist([]);
                            }}
                            className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                          >
                            ← Voltar para categorias
                          </button>
                          <h2 className="text-2xl font-bold mt-3">
                            {selectedSubcategory
                              ? selectedSubcategory.name.split(' - ').slice(-1)[0]
                              : CATEGORIES.find(c => c.id === selectedCategoryId)?.name}
                          </h2>
                          <p className="text-sm text-muted-foreground">
                            {isMovieCategory
                              ? 'Filme'
                              : `${episodeVideos.length} episódio${episodeVideos.length !== 1 ? 's' : ''}`}
                          </p>
                        </div>
                        {episodeVideos[0] && (
                          <button
                            onClick={() => handleVideoSelect(episodeVideos[0])}
                            className="rounded-full bg-blue-600 px-5 py-3 text-white shadow hover:bg-blue-700 transition"
                          >
                            {isMovieCategory ? 'Assistir filme' : 'Assistir primeiro episódio'}
                          </button>
                        )}
                        {(selectedCategoryId === GUMBALL_CATEGORY_ID || selectedCategoryId === ZICA_CATEGORY_ID) && selectedSubcategoryId && (
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setIsSeasonMenuOpen(open => !open)}
                              aria-expanded={isSeasonMenuOpen}
                              aria-controls="series-season-options"
                              className="inline-flex items-center gap-2 rounded-full bg-slate-700 px-5 py-3 text-white shadow hover:bg-slate-600 transition"
                            >
                              {selectedSubcategory?.name.split(' - ').slice(-1)[0] ?? 'Temporadas'}
                              <ChevronDown
                                size={18}
                                className={`transition-transform ${isSeasonMenuOpen ? 'rotate-180' : ''}`}
                              />
                            </button>
                            {isSeasonMenuOpen && (
                              <div
                                id="series-season-options"
                                role="group"
                                aria-label="Temporadas disponíveis"
                                className="absolute left-0 top-full z-50 mt-2 min-w-full overflow-hidden rounded-xl border border-slate-600 bg-slate-800 p-1 shadow-xl"
                              >
                                {subcategories.map(season => (
                                  <button
                                    key={season.id}
                                    type="button"
                                    aria-pressed={selectedSubcategoryId === season.id}
                                    onClick={() => {
                                      handleSubcategorySelect(season.id);
                                      setIsSeasonMenuOpen(false);
                                    }}
                                    className="block w-full whitespace-nowrap rounded-lg px-4 py-2 text-left text-white hover:bg-slate-700"
                                  >
                                    {season.name.split(' - ').slice(-1)[0]}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                        {selectedCategoryId === GUMBALL_CATEGORY_ID && (
                          <button
                            onClick={() => handleVideoSelect(GUMBALL_TRAILER)}
                            className="rounded-full bg-slate-700 px-5 py-3 text-white shadow hover:bg-slate-600 transition"
                          >
                            Ver trailer
                          </button>
                        )}
                        {selectedCategoryId === ZICA_CATEGORY_ID && (
                          <button
                            onClick={() => handleVideoSelect(ZICA_TRAILER)}
                            className="rounded-full bg-slate-700 px-5 py-3 text-white shadow hover:bg-slate-600 transition"
                          >
                            Ver trailer
                          </button>
                        )}
                        {selectedCategoryId === ZICA_CATEGORY_ID && (
                          <Dialog
                            open={isZicaDownloadDialogOpen}
                            onOpenChange={open => {
                              setIsZicaDownloadDialogOpen(open);
                              if (!open) setAreZicaDownloadOptionsOpen(false);
                            }}
                          >
                            <Button
                              type="button"
                              onClick={() => setIsZicaDownloadDialogOpen(true)}
                              className="rounded-full bg-slate-700 px-5 py-3 text-white shadow transition hover:bg-slate-600"
                            >
                              Baixar série
                            </Button>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Baixar Zica e os Camaleões</DialogTitle>
                                <DialogDescription>
                                  Escolha uma forma para baixar a série.
                                </DialogDescription>
                              </DialogHeader>
                              {areZicaDownloadOptionsOpen ? (
                                <div className="space-y-3">
                                  <h3 className="text-sm font-medium">Opções de download</h3>
                                  <Button asChild className="w-full">
                                    <a
                                      href="https://archive.org/download/ep-07-ela-e-demais/ep-07-ela-e-demais_archive.torrent"
                                      download="ep-07-ela-e-demais_archive.torrent"
                                    >
                                      Torrent — Zica e os Camaleões
                                    </a>
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="w-full"
                                  onClick={() => setAreZicaDownloadOptionsOpen(true)}
                                >
                                  Formas de download
                                </Button>
                              )}
                            </DialogContent>
                          </Dialog>
                        )}
                        {selectedCategoryId === GUMBALL_CATEGORY_ID && (
                          <Dialog
                            open={isGumballDownloadDialogOpen}
                            onOpenChange={open => {
                              setIsGumballDownloadDialogOpen(open);
                              if (!open) setAreGumballDownloadOptionsOpen(false);
                            }}
                          >
                            <Button
                              type="button"
                              onClick={() => setIsGumballDownloadDialogOpen(true)}
                              className="rounded-full bg-slate-700 px-5 py-3 text-white shadow transition hover:bg-slate-600"
                            >
                              Baixar série
                            </Button>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Baixar série</DialogTitle>
                                <DialogDescription>
                                  Escolha uma temporada para baixar.
                                </DialogDescription>
                              </DialogHeader>
                              {areGumballDownloadOptionsOpen ? (
                                <div className="space-y-3">
                                  <h3 className="text-sm font-medium">Opções de download</h3>
                                  <Button asChild className="w-full">
                                    <a
                                      href={`${import.meta.env.BASE_URL}downloads/tawog-4_archive.torrent`}
                                      download="tawog-4_archive.torrent"
                                    >
                                      Torrent — Temporada 4
                                    </a>
                                  </Button>
                                  <Button asChild className="w-full">
                                    <a href={'magnet:?xt=urn:btih:E2D2407CF31FD8BEFB8F72F134B20BCA3893328E&dn=ondeeubaixo.com%20-%20Gumball%202%C2%AA%20Temporada&tr=udp%3a%2f%2ftracker.openbittorrent.com%3a80%2fannounce&tr=udp%3a%2f%2ftracker.publicbt.com%3a80%2fannounce&tr=udp%3a%2f%2ftracker.ccc.de%3a80%2fannounce'}>
                                      Torrent — Temporada 2
                                    </a>
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="w-full"
                                  onClick={() => setAreGumballDownloadOptionsOpen(true)}
                                >
                                  Formas de download
                                </Button>
                              )}
                            </DialogContent>
                          </Dialog>
                        )}
                        {selectedCategoryId === DIGITAL_CIRCUS_CATEGORY_ID && (
                          <button
                            onClick={() => handleVideoSelect(DIGITAL_CIRCUS_TRAILER)}
                            className="rounded-full bg-slate-700 px-5 py-3 text-white shadow hover:bg-slate-600 transition"
                          >
                            Ver trailer
                          </button>
                        )}
                        {selectedCategoryId === OSWALDO_CATEGORY_ID && (
                          <button
                            onClick={() => handleVideoSelect(OSWALDO_TRAILER)}
                            className="rounded-full bg-slate-700 px-5 py-3 text-white shadow hover:bg-slate-600 transition"
                          >
                            Ver trailer
                          </button>
                        )}
                      </div>

                      {!isMovieCategory && (
                        <div className="px-4 md:px-8 space-y-12">
                          <CategoryCarousel
                            title="Episódios"
                            videos={episodeVideos}
                            onVideoSelect={handleVideoSelect}
                            favorites={favorites}
                            onToggleFavorite={toggleFavorite}
                          />
                        </div>
                      )}
                    </>
                  )}
                </>
              )}

              {currentPage === 'search' && (
                <SearchPage
                  videos={mockVideos}
                  series={topCategories.map(category => ({
                    id: category.id,
                    name: category.name,
                    externalThumbnail: CATEGORY_COVER_IMAGES[category.id] ?? '',
                    contentType: category.id === TURMA_DA_MONICA_CATEGORY_ID ? 'movie' : 'series',
                  }))}
                  searchQuery={searchQuery}
                  onVideoSelect={handleVideoSelect}
                  onSeriesSelect={handleSearchSeriesSelect}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                />
              )}

              {currentPage === 'favorites' && (
                <FavoritesPage
                  videos={mockVideos.filter(v => favorites.includes(v.id))}
                  onVideoSelect={handleVideoSelect}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                />
              )}

              {currentPage === 'profiles' && (
                <ProfileManager onProfileSelect={handleProfileSelect} />
              )}
            </main>
          </>
        )}
      </div>
    </ThemeProvider>
  );
};

export default Index;
