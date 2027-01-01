import { useCallback, useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { ChevronDown, Gamepad2 } from 'lucide-react';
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
import { SeriesGenreCarousel } from '@/components/SeriesGenreCarousel';
import { UpcomingCatalogSection, type UpcomingCatalogItem } from '@/components/UpcomingCatalogSection';
import { VideoPlayer, preloadYouTubeIframeApi } from '@/components/VideoPlayer';
import { SearchPage } from '@/components/SearchPage';
import { FavoritesPage } from '@/components/FavoritesPage';
import { ThemeProvider } from '@/hooks/useTheme';
import { ProfileManager } from '@/components/ProfileManager';
import { Profile } from '@/types/Profile';
import { Video } from '@/types/Video';
import { Category } from '@/types/Category';
import { updateImageContainerAspectRatio } from '@/lib/utils';
import { RufflePlayer } from '@/components/RufflePlayer';
import { ImdbRating } from '@/components/ImdbRating';

const TURMA_DA_MONICA_CATEGORY_ID = 'Turma da Mônica';
const TURMA_DA_MONICA_MOVIE_TITLE = 'Turma da Mônica: Uma Aventura no Tempo';
const CARTOON_NETWORK_COLLECTION_ID = 'Séries do Cartoon Network';
const NICKELODEON_COLLECTION_ID = 'Séries da Nickelodeon';
const NICKELODEON_COLLECTION_COVER = 'https://drive.google.com/thumbnail?id=1vXK48c339c4evfZjVvDhbP81rolomkv9&sz=w640';
const GLITCH_COLLECTION_COVER = 'https://drive.google.com/thumbnail?id=1-BVWPI1vYTRXt_KnvtdsS56k08ZzwBvS&sz=w640';
const GUMBALL_CHRONICLES_CATEGORY_ID = 'As Crônicas de Gumball';
const GUMBALL_CHRONICLES_SEASON_1_ID = `${GUMBALL_CHRONICLES_CATEGORY_ID} - Temporada 1`;
const GUMBALL_CHRONICLES_CATALOG_COVER = 'https://drive.google.com/thumbnail?id=1jDBiAJ-QMOy1jToqmZLYkQmWWrtn9uhc&sz=w640';
const GUMBALL_CHRONICLES_HERO_COVER = 'https://drive.google.com/thumbnail?id=1zGyX-fPtZenYS3hdOcQmuMl3sRIYWlIX&sz=w640';
const GUMBALL_CHRONICLES_LOGO = 'https://drive.google.com/thumbnail?id=1aBRNB3GI5X4d7fF2iFnXKxiYQe0K14PJ&sz=w480';
const DC_SUPER_HERO_GIRLS_CATEGORY_ID = 'DC Super Hero Girls';
const DC_SUPER_HERO_GIRLS_SEASON_1_ID = `${DC_SUPER_HERO_GIRLS_CATEGORY_ID} - Temporada 1`;
const DC_SUPER_HERO_GIRLS_SEASON_2_ID = `${DC_SUPER_HERO_GIRLS_CATEGORY_ID} - Temporada 2`;
const DC_SUPER_HERO_GIRLS_SEASON_1_EPISODE_TITLES = [
  '#Doce Justiça (Parte 1)', '#Doce Justiça (Parte 2)', '#Doce Justiça (Parte 3)', '#Doce Justiça (Parte 4)',
  '#Aventuras de Babá de Coelho', '#Triângulo Odioso', '#Balde de Burrito', '#Conhecendo a Cheetah', '#Linha Abelha', '#Super Quem?',
  '#Eletricidade Máxima', '#Ela Quer Ser Gigante', '#Uma Briga no Museu', '#Semana Decisiva', '#Ajudando o Morcego', '#Amizade Verde',
  '#Passe de Mágica', '#Pets em Ação', '#GothamCon', '#DC Super Hero Boys (Parte 1)', '#DC Super Hero Boys (Parte 2)',
  '#Amigas Só Que Não (Parte 1)', '#Amigas Só Que Não (Parte 2)', '#Almas Gêmeas (Parte 1)', '#Almas Gêmeas (Parte 2)',
  '#Abracadabrapalooza', '#Gato Furioso', '#O Bom, o Mau e o Bizarro', '#De Volta num Flash', '#Surto de Poder',
  '#Ovos Mexidos', '#Rainha do Drama', '#AllyCat (Parte 1)', '#AllyCat (Parte 2)', '#Retiro', '#Jantar para Cinco',
  '#Vivendo o Pesadelo', '#Tudo sobre Zee', '#Titãs Adolescentes', '#Pinguim Imperador', '#Notícias de Última Hora', '#Curso Intensivo',
  '#Liga das Sombras (Parte 1)', '#Liga das Sombras (Parte 2)', '#Invasora Doméstica', '#É Complicado', '#O Pássaro e a Abelha',
  '#Animais Fantásticos e Como Cuidar Deles', '#Fantasma da Escola', '#Incrível Tia Antíope',
  '#A Princesa Fresca da Feira Renascentista (Parte 1)', '#A Princesa Fresca da Feira Renascentista (Parte 2)',
] as const;
const DC_SUPER_HERO_GIRLS_SEASON_1_EPISODE_URLS: ReadonlyArray<readonly [number, string]> = [
  [1, 'https://pomf2.lain.la/f/kw4hb0zx.mp4'], [2, 'https://pomf2.lain.la/f/ez663wnu.mp4'],
  [3, 'https://pomf2.lain.la/f/yzirodmn.mp4'], [4, 'https://pomf2.lain.la/f/a6jtcoqr.mp4'],
  [5, 'https://pomf2.lain.la/f/q67to79d.mp4'], [6, 'https://pomf2.lain.la/f/xuc1kr9h.mp4'],
  [7, 'https://pomf2.lain.la/f/ve3cqlvr.mp4'], [8, 'https://pomf2.lain.la/f/y5mf8zih.mp4'],
  [9, 'https://pomf2.lain.la/f/ak752cfx.mp4'], [10, 'https://pomf2.lain.la/f/i6jm9zgq.mp4'],
  [11, 'https://pomf2.lain.la/f/7snwvcih.mp4'], [12, 'https://pomf2.lain.la/f/tsrml39u.mp4'],
  [13, 'https://pomf2.lain.la/f/5aefuynm.mp4'], [14, 'https://pomf2.lain.la/f/6e9pdvsr.mp4'],
  [15, 'https://pomf2.lain.la/f/g7gsl5q5.mp4'], [16, 'https://pomf2.lain.la/f/enz13njq.mp4'],
  [17, 'https://pomf2.lain.la/f/fgyuv1rp.mp4'], [18, 'https://pomf2.lain.la/f/c5pkiso3.mp4'],
  [19, 'https://pomf2.lain.la/f/2gvpuuw0.mp4'], [20, 'https://pomf2.lain.la/f/r9yxd8kb.mp4'],
  [21, 'https://pomf2.lain.la/f/px98va3d.mp4'], [22, 'https://pomf2.lain.la/f/iqddd2iw.mp4'],
  [23, 'https://pomf2.lain.la/f/373ni2vd.mp4'], [24, 'https://pomf2.lain.la/f/megudd9k.mp4'],
  [25, 'https://pomf2.lain.la/f/1p2yxe2s.mp4'], [26, 'https://pomf2.lain.la/f/u1mzta6o.mp4'],
  [27, 'https://pomf2.lain.la/f/4iv79soh.mp4'], [28, 'https://pomf2.lain.la/f/rob73z1e.mp4'],
  [29, 'https://pomf2.lain.la/f/q4f4cy0m.mp4'], [30, 'https://pomf2.lain.la/f/otln05ru.mp4'],
  [31, 'https://pomf2.lain.la/f/da7fgwad.mp4'], [32, 'https://pomf2.lain.la/f/7tuwebfj.mp4'],
  [33, 'https://pomf2.lain.la/f/ojqigsho.mp4'], [34, 'https://pomf2.lain.la/f/zv19fj4a.mp4'],
  [35, 'https://pomf2.lain.la/f/kav8z5ku.mp4'], [36, 'https://pomf2.lain.la/f/ew7huexr.mp4'],
  [37, 'https://pomf2.lain.la/f/y8530r2u.mp4'], [38, 'https://pomf2.lain.la/f/wi1ur8nu.mp4'],
  [39, 'https://pomf2.lain.la/f/76sn67l3.mp4'], [40, 'https://pomf2.lain.la/f/9j2yvs7o.mp4'],
  [41, 'https://pomf2.lain.la/f/zn5zdgd2.mp4'], [42, 'https://pomf2.lain.la/f/co3xfubm.mp4'],
  [43, 'https://pomf2.lain.la/f/pgqmcb9k.mp4'], [44, 'https://pomf2.lain.la/f/x66kkth4.mp4'],
  [45, 'https://pomf2.lain.la/f/k80sqzoe.mp4'], [46, 'https://pomf2.lain.la/f/3mb58b9e.mp4'],
  [47, 'https://pomf2.lain.la/f/pgbzhqpq.mp4'], [48, 'https://pomf2.lain.la/f/ht9dsccg.mp4'],
  [49, 'https://pomf2.lain.la/f/h4c8kjh7.mp4'], [50, 'https://pomf2.lain.la/f/4qdwtz4b.mp4'],
  [51, 'https://pomf2.lain.la/f/z85s35th.mp4'], [52, 'https://pomf2.lain.la/f/36jmqxuc.mp4'],
];
const APENAS_UM_SHOW_CATEGORY_ID = 'Apenas um Show';
const APENAS_UM_SHOW_SEASON_1_ID = `${APENAS_UM_SHOW_CATEGORY_ID} - Temporada 1`;
const APENAS_UM_SHOW_SEASON_2_ID = `${APENAS_UM_SHOW_CATEGORY_ID} - Temporada 2`;
const APENAS_UM_SHOW_SEASON_2_EPISODE_TITLES = [
  'Olá Senhor', 'Tá na Hora', 'Dia de Reconhecimento', 'Espiada', 'Tonto', 'Minha Mãe', 'Pontuação Máxima',
  'Ódio Contra a Televisão', 'Pete Festeiro', 'Lavagem Cerebral', 'Benson se Foi', 'Mas eu Tenho um Recibo',
  'Essa é a Minha Música', 'Musculosa', 'Trabalhador Temporário', 'Sorte Minha', 'A Gente Se Vê Lá',
  'Me Faça um Favor', 'No Cemitério', 'Luta de Verdade Mesmo', 'Lá no Topo', 'A Coruja Noturna',
  'Um Monte de Patinhos', 'Maior Esperto', 'Primeiro Dia (Piloto)', 'Olha o Vírus', 'Fedorento', 'Vídeo de Karaokê',
] as const;
const APENAS_UM_SHOW_CATALOG_COVER = 'https://drive.google.com/thumbnail?id=1MDKJvxTV_gIfgZhpb6GPTHkgUkSX1Owj&sz=w640';
const APENAS_UM_SHOW_HERO_COVER = 'https://drive.google.com/thumbnail?id=1NlW_bOw5qFVUWRjDgCKs1qainxgH0YE1&sz=w640';
const APENAS_UM_SHOW_LOGO = 'https://drive.google.com/thumbnail?id=1Q6OUmMPGGX-jKcTyORLdzJHfo52spb93&sz=w480';
const HORA_DE_AVENTURA_CATEGORY_ID = 'Hora de Aventura';
const ATTACK_ON_TITAN_CATEGORY_ID = 'Attack on Titan';
const ATTACK_ON_TITAN_SEASON_1_ID = `${ATTACK_ON_TITAN_CATEGORY_ID} - Temporada 1`;
const ATTACK_ON_TITAN_SEASON_1_EPISODES = [
  'https://visiontv.shop/series/340569/452831/55630.mp4',
  'https://visiontv.shop/series/340569/452831/55631.mp4',
  'https://visiontv.shop/series/340569/452831/55632.mp4',
  'https://visiontv.shop/series/340569/452831/55633.mp4',
  'https://visiontv.shop/series/340569/452831/55634.mp4',
  'https://visiontv.shop/series/340569/452831/55635.mp4',
  'https://visiontv.shop/series/340569/452831/55636.mp4',
  'https://visiontv.shop/series/340569/452831/55637.mp4',
  'https://visiontv.shop/series/340569/452831/55638.mp4',
  'https://visiontv.shop/series/340569/452831/55639.mp4',
  'https://visiontv.shop/series/340569/452831/55640.mp4',
  'https://visiontv.shop/series/340569/452831/55641.mp4',
  'https://visiontv.shop/series/340569/452831/55642.mp4',
  'https://visiontv.shop/series/340569/452831/55643.mp4',
  'https://visiontv.shop/series/340569/452831/55644.mp4',
  'https://visiontv.shop/series/340569/452831/55645.mp4',
  'https://visiontv.shop/series/340569/452831/55646.mp4',
  'https://visiontv.shop/series/340569/452831/55647.mp4',
  'https://visiontv.shop/series/340569/452831/55648.mp4',
  'https://visiontv.shop/series/340569/452831/55649.mp4',
  'https://visiontv.shop/series/340569/452831/55650.mp4',
  'https://visiontv.shop/series/340569/452831/55651.mp4',
  'https://visiontv.shop/series/340569/452831/55652.mp4',
  'https://visiontv.shop/series/340569/452831/55653.mp4',
  'https://visiontv.shop/series/340569/452831/55654.mp4',
] as const;
const HORA_DE_AVENTURA_SEASON_1_ID = `${HORA_DE_AVENTURA_CATEGORY_ID} - Temporada 1`;
const HORA_DE_AVENTURA_SEASON_1_THUMBNAIL = 'https://drive.google.com/thumbnail?id=14XejfYuvQdDACtjqQoBqTtysOVHqdhO8&sz=w640';
const HORA_DE_AVENTURA_SEASON_1_EPISODES = [
  [1, 'Pânico na Festa do Pijama', 'https://pomf2.lain.la/f/3wg3kf6a.mp4'],
  [2, 'Problemas na Terra do Caroço', 'https://pomf2.lain.la/f/ctxtp5c4.mp4'],
  [3, 'Prisioneiras do Amor', 'https://pomf2.lain.la/f/apajkxwx.mp4'],
  [4, 'Dona Tromba', 'https://pomf2.lain.la/f/ozrxunxn.mp4'],
  [5, 'O Enquirídio!', 'https://pomf2.lain.la/f/7uodzosh.mp4'],
  [6, 'Zigue-Zague', 'https://pomf2.lain.la/f/txggxop8.mp4'],
  [7, 'Ricardio, o Coração', 'https://pomf2.lain.la/f/4t7nend9.mp4'],
  [8, 'Hora de Negócios', 'https://pomf2.lain.la/f/7gds0zgm.mp4'],
  [9, 'Minhas Duas Pessoas Prediletas', 'https://pomf2.lain.la/f/1yfac3vl.mp4'],
  [10, 'Memórias da Montanha Boom Boom', 'https://pomf2.lain.la/f/obct4l1z.mp4'],
  [11, 'Bruxo', 'https://pomf2.lain.la/f/jla4rbys.mp4'],
  [12, 'Despejados!', 'https://pomf2.lain.la/f/x1rhz9js.mp4'],
  [13, 'Cidade dos Ladrões', 'https://pomf2.lain.la/f/gxi87xrh.mp4'],
  [14, 'O Jardim da Bruxa', 'https://pomf2.lain.la/f/ri1t5td4.mp4'],
  [15, 'O Que É a Vida?', 'https://pomf2.lain.la/f/kn3b8z2m.mp4'],
  [16, 'Oceanos de Medo', 'https://pomf2.lain.la/f/8ztdl9b9.mp4'],
  [17, 'Quando os Sinos do Casamento Derretem', 'https://pomf2.lain.la/f/s2lwbftz.mp4'],
  [18, 'Masmorra', 'https://pomf2.lain.la/f/q5huvsos.mp4'],
  [19, 'O Duque', 'https://pomf2.lain.la/f/5bnbwqno.mp4'],
  [20, 'Cidade das Aberrações', 'https://pomf2.lain.la/f/i8vkeyc2.mp4'],
  [21, 'Donny', 'https://pomf2.lain.la/f/279zo1qn.mp4'],
  [22, 'Criado', 'https://pomf2.lain.la/f/3kc67mao.mp4'],
  [23, 'Sonho de Dia Chuvoso', 'https://pomf2.lain.la/f/hswtealk.mp4'],
  [24, 'O Que Vocês Fizeram?', 'https://pomf2.lain.la/f/mmp32tvi.mp4'],
  [25, 'O Herói Dele', 'https://pomf2.lain.la/f/nbxbz369.mp4'],
  [26, 'Mói Tripa', 'https://pomf2.lain.la/f/w3cnjjbb.mp4'],
] as const;
const GUMBALL_CHRONICLES_EPISODES = [
  [1, 'Dia das Mães', 'https://pomf2.lain.la/f/22nxyips.mp4'],
  [2, 'O Mais Procurado de Elmore', 'https://pomf2.lain.la/f/uru8v6es.mp4'],
  [3, 'A Maldição de Elmore', 'https://pomf2.lain.la/f/x0xprmvy.mp4'],
  [4, 'Vote Gumball... e Penny?', 'https://pomf2.lain.la/f/7unfrtck.mp4'],
  [5, 'Vote Gumball... e Leslie?', 'https://pomf2.lain.la/f/236o7g4n.mp4'],
  [6, 'Vote Gumball... e Boberto?', 'https://pomf2.lain.la/f/8a6p33d5.mp4'],
  [7, 'Vote Gumball... e Alguém?', 'https://pomf2.lain.la/f/h862a162.mp4'],
  [8, 'Herança Ancestral', 'https://pomf2.lain.la/f/33yuunw9.mp4'],
] as const;
const HIDDEN_CATALOG_CATEGORY_IDS = new Set<string>();
const TEMPORARILY_UNAVAILABLE_SEASON_IDS = new Set([
  'O Incrível Mundo de Gumball - Temporada 3',
  'O Incrível Mundo de Gumball - Temporada 5',
]);
const isTemporarilyUnavailableEpisode = (video: Pick<Video, 'subcategoryId'>) =>
  TEMPORARILY_UNAVAILABLE_SEASON_IDS.has(video.subcategoryId ?? '');
const isCatalogVideoVisible = (video: Video) =>
  !HIDDEN_CATALOG_CATEGORY_IDS.has(video.categoryId ?? '') &&
  !TEMPORARILY_UNAVAILABLE_CATEGORY_IDS.has(video.categoryId ?? '') &&
  !isTemporarilyUnavailableEpisode(video);
const formatEpisodeAvailability = (count: number) =>
  count === 0 ? 'Em breve' : `${count} episódio${count === 1 ? '' : 's'}`;
const CARTOON_NETWORK_SERIES = [
  { id: 'O Incrível Mundo de Gumball', name: 'O Incrível Mundo de Gumball' },
  { id: 'O Mundo Maravilhosamente Estranho de Gumball', name: 'O Mundo Maravilhosamente Estranho de Gumball' },
  { id: GUMBALL_CHRONICLES_CATEGORY_ID, name: GUMBALL_CHRONICLES_CATEGORY_ID },
  { id: 'O Anuário de Darwin', name: 'O Anuário de Darwin' },
  { id: 'Oswaldo', name: 'Oswaldo' },
  { id: HORA_DE_AVENTURA_CATEGORY_ID, name: HORA_DE_AVENTURA_CATEGORY_ID },
  { id: DC_SUPER_HERO_GIRLS_CATEGORY_ID, name: DC_SUPER_HERO_GIRLS_CATEGORY_ID },
  { id: APENAS_UM_SHOW_CATEGORY_ID, name: APENAS_UM_SHOW_CATEGORY_ID },
] as const;
const DARWIN_YEARBOOK_CATEGORY_ID = 'O Anuário de Darwin';
const DARWIN_YEARBOOK_SEASON_1_ID = `${DARWIN_YEARBOOK_CATEGORY_ID} - Temporada 1`;
const DARWIN_YEARBOOK_EPISODES = [
  ['DNQneToyXWg', 'Anuário de Darwin: João Banana', '11:36'],
  ['hYIiksIUASQ', 'Anuário de Darwin: Clayton', '11:42'],
  ['OVogJUTXCsc', 'Anuário de Darwin: Carrie', '11:41'],
  ['Dd8KniA524s', 'Anuário de Darwin: Alan', '11:41'],
  ['mkRRmVSGHSA', 'Anuário de Darwin: Sarah', '11:39'],
  ['FC7kjoY0DF0', 'Anuário de Darwin: Professores', '11:39'],
] as const;
const ZICA_CATEGORY_ID = 'Zica e os Camaleões';
const ZICA_SEASON_1_ID = `${ZICA_CATEGORY_ID} - Temporada 1`;
const ZICA_SEASON_2_ID = `${ZICA_CATEGORY_ID} - Temporada 2`;
const STRANGE_GUMBALL_CATEGORY_ID = 'O Mundo Maravilhosamente Estranho de Gumball';
const STRANGE_GUMBALL_SEASON_1_ID = `${STRANGE_GUMBALL_CATEGORY_ID} - Temporada 1`;
const STRANGE_GUMBALL_SEASON_2_ID = `${STRANGE_GUMBALL_CATEGORY_ID} - Temporada 2`;
const STRANGE_GUMBALL_SEASON_1_EPISODES = [
  [1, 'O Hambúrguer', 'https://pomf2.lain.la/f/bpf70072.mp4'],
  [2, 'A Assistente', 'https://pomf2.lain.la/f/9km2clp4.mp4'],
  [3, 'A Distância', 'https://pomf2.lain.la/f/kd2vm9wr.mp4'],
  [4, 'A Coisa', 'https://pomf2.lain.la/f/sochfpx8.mp4'],
  [5, 'As Bundas', 'https://pomf2.lain.la/f/e478ym5l.mp4'],
  [6, 'O Tráfego', 'https://pomf2.lain.la/f/06i9ry5h.mp4'],
  [7, 'O Astrológico', 'https://pomf2.lain.la/f/jobriemo.mp4'],
  [8, 'A Líder de Torcida', 'https://pomf2.lain.la/f/iuclpzpi.mp4'],
  [9, 'A Chata', 'https://pomf2.lain.la/f/7cqan3fi.mp4'],
  [10, 'A Professora', 'https://pomf2.lain.la/f/5yxaeewp.mp4'],
  [11, 'O Aplicativo', 'https://pomf2.lain.la/f/xbtrt728.mp4'],
  [12, 'O Convite', 'https://pomf2.lain.la/f/3ssnhkf3.mp4'],
  [13, 'A Carta', 'https://pomf2.lain.la/f/vq33fal4.mp4'],
  [14, 'A Tripa', 'https://pomf2.lain.la/f/1iekg54z.mp4'],
  [15, 'A Ruga', 'https://pomf2.lain.la/f/cdwovnz3.mp4'],
  [16, 'O Gourmet', 'https://pomf2.lain.la/f/0a2q4lmr.mp4'],
  [17, 'A Piscina', 'https://pomf2.lain.la/f/8yaa5aq9.mp4'],
  [18, 'O Retrato', 'https://pomf2.lain.la/f/s2iiggd3.mp4'],
  [19, 'A Escalada', 'https://pomf2.lain.la/f/453421i7.mp4'],
  [20, 'O Amadain', 'https://pomf2.lain.la/f/q74rhxqx.mp4'],
] as const;
const STRANGE_GUMBALL_SEASON_2_EPISODES = [
  ['01', 'A Reescrita', 'https://pomf2.lain.la/f/pap29dd3.mp4'],
  ['02', 'A Desinscrita', 'https://pomf2.lain.la/f/45iq5x0f.mp4'],
  ['03', 'O Convite Pra Festa Da Escola', 'https://pomf2.lain.la/f/k22r95lj.mp4'],
  ['04', 'O Trompete', 'https://pomf2.lain.la/f/ee4p3io6.mp4'],
  ['05', 'A Síntese', 'https://pomf2.lain.la/f/lxvhw8xv.mp4'],
  ['06', 'O Placar', 'https://pomf2.lain.la/f/odu1xry0.mp4'],
  ['07', 'O Diário', 'https://pomf2.lain.la/f/7rx9um2n.mp4'],
  ['08', 'A Punição', 'https://pomf2.lain.la/f/ej98q827.mp4'],
  ['09', 'O Esculacho', 'https://pomf2.lain.la/f/i9bmfkne.mp4'],
  ['10', 'A Invocação', 'https://pomf2.lain.la/f/9htr0tev.mp4'],
  ['11', 'O Natal Baratinho', 'https://pomf2.lain.la/f/rlw1s85g.mp4'],
] as const;
const DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID = 'Digital Circus: Sideshow';
const DIGITAL_CIRCUS_SIDESHOW_SEASON_1_ID = `${DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID} - Temporada 1`;
const MUNDO_TORAJO_CATEGORY_ID = 'Mundo Torajo';
const MUNDO_TORAJO_SEASON_3_ID = `${MUNDO_TORAJO_CATEGORY_ID} - Temporada 3`;
const MUNDO_TORAJO_SEASON_4_ID = `${MUNDO_TORAJO_CATEGORY_ID} - Temporada 4`;
const OSWALDO_SEASON_2_ID = 'Oswaldo - Temporada 2';
const OSWALDO_SEASON_2_EPISODES = [
  ['rboOXlabR84', 'Contatos Imediatos de Checheiro Grau', 'youtube'],
  ['XTDScECeiYc', 'Diários de Bicicleta', 'youtube'],
  ['qmgZlSG93_8', 'Clube do Café da Manhã', 'youtube'],
  ['kzWY2g2U6rM', 'Sinédoque Oswaldo', 'youtube'],
  ['Lpn06sO1AR4', 'Stego & Sauro - Dois Tiras de Quinta', 'youtube'],
  ['DygCnbOcZu0', 'No Hay Banda', 'youtube'],
  ['CD6QSAhKJfo', 'Oswaldinho da Publiça', 'youtube'],
  ['415622001', 'Oswaldo is the New Black', 'vimeo'],
  ['1pUKIZB0F6U', 'Oswaldonet', 'youtube'],
  ['diHVthlvWr8', 'Largados e Parados', 'youtube'],
  ['ZJ950dbFpbM', 'Por um Fio', 'youtube'],
  ['Wc1ujvyMCxo', 'Trabalhópolis', 'youtube'],
  ['M8lZhQmQ0lg', 'Georigins: Geovan Begins', 'youtube'],
] as const;
const OSWALDO_SEASON_3_ID = 'Oswaldo - Temporada 3';
const OSWALDO_SEASON_3_EPISODES = [
  ['ut2n8q3Vci4', 'Rocamboles Vorazes', '11:33'],
  ['j6pyJGgJWcM', 'Ele Não Está Tão Au-Fim de Você', '11:32'],
  ['Anu0h2kvzzY', 'O Mágico de Ozwaldo', '11:34'],
  ['42XeXOYDgjE', 'Minas Para Sempre', '11:35'],
  ['SwJ5sjhWkHQ', 'Chez Joubert', '11:40'],
  ['G1_LyqzfiAA', 'A Forma da Lagoa', '11:51'],
  ['cQf4sDIg84Y', 'Eleições', '10:33'],
  ['2iy0nQXJeS0', 'Meu Amigo Janjão', '11:51'],
  ['EEgvH7ddWYo', 'Essa Parada É Muito Louca', '11:51'],
  ['bQhJe5roJD4', 'Oswaldo de 5 às 5:15', '11:51'],
  ['6hSFWInGvfs', 'O Segredo do Seu Ramiro', '11:03'],
  ['q2JqEarol3U', 'Final Fila', '11:51'],
  ['BBpVgLv9vCg', 'Usuário SM_1942', '11:51'],
] as const;
const OSWALDO_SEASON_4_ID = 'Oswaldo - Temporada 4';
const OSWALDO_SEASON_4_EPISODES = [
  ['Ln0UHPlcSuI', 'O Sussuro', '11:42'],
  ['HY9Fk9XSRsg', 'VanGeo O Obscuro', '11:41'],
  ['xyG2z0s9RNc', 'Meta-Metamorfose', '11:42'],
  ['aB8zq6vJM3I', 'Morte e Vida de Carlos Peixoto', '11:41'],
  ['YBYpkojgOSk', 'Meu Querido Oswaldo', '11:41'],
  ['pnUTDgc4lKU', 'O Divórcio', '11:41'],
  ['6muvEnBDslo', 'Aceite De Milano', '11:51'],
  ['nsozfyG9kvE', 'A Guerra Dos Coquinhos', '11:51'],
  ['wokOexW_7WI', 'Gangue Dos Véio', '11:51'],
  ['ToSb9r4uC1U', 'A Navinha do Vanderson', '11:51'],
  ['bFnsCuEWa9o', 'Anti-Leia', '11:51'],
  ['jpY5nda7zeo', 'Vovoswa', '11:50'],
  ['ZX_59HBT_ls', 'Pais e Filhos', '11:51'],
] as const;
const MURDER_DRONES_CATEGORY_ID = 'Murder Drones';
const MURDER_DRONES_SEASON_1_ID = `${MURDER_DRONES_CATEGORY_ID} - Temporada 1`;
const MURDER_DRONES_SEASON_1_EPISODES = [
  ['bzf0d9bl5ek', 'Episódio 1: Completo dublado', '26:48'],
  ['riWCjshIo_A', 'Episódio 2: Completo dublado', '17:16'],
  ['oNWcwSzSJzE', 'Episódio 3: Completo dublado', '18:50'],
  ['yhSkd0Vz58Y', 'Episódio 4: Febre da Cabana', '21:02'],
  ['WOCa2wM6GdI', 'Episódio 5: Lar', '19:41'],
  ['G33a4HpRGs4', 'Episódio 6: Fim da Linha', '20:59'],
  ['J_wd1nZlKbw', 'Episódio 7: Destruição em Massa', '25:27'],
  ['YBRP46-eeQs', 'Episódio 8: Fim Absoluto', '20:22'],
] as const;
const UNDER_CHIBI_CATEGORY_ID = 'Under Chibi';
const UNDER_CHIBI_SEASON_1_ID = `${UNDER_CHIBI_CATEGORY_ID} - Temporada 1`;
const THE_LOUD_HOUSE_CATEGORY_ID = 'The Loud House';
const TEMPORARILY_UNAVAILABLE_CATEGORY_IDS = new Set([THE_LOUD_HOUSE_CATEGORY_ID]);
const THE_LOUD_HOUSE_SEASON_1_ID = `${THE_LOUD_HOUSE_CATEGORY_ID} - Temporada 1`;
const THE_LOUD_HOUSE_SEASON_1_EPISODES = [
  [1, 2, 'https://visiontv.shop/series/340569/452831/111357.mp4'],
  [3, 4, 'https://visiontv.shop/series/340569/452831/111358.mp4'],
  [5, 6, 'https://visiontv.shop/series/340569/452831/111359.mp4'],
  [7, 8, 'https://visiontv.shop/series/340569/452831/111360.mp4'],
  [9, 10, 'https://visiontv.shop/series/340569/452831/111361.mp4'],
  [11, 12, 'https://visiontv.shop/series/340569/452831/111362.mp4'],
  [13, 14, 'https://visiontv.shop/series/340569/452831/111363.mp4'],
  [15, 16, 'https://visiontv.shop/series/340569/452831/111364.mp4'],
  [17, 18, 'https://visiontv.shop/series/340569/452831/111365.mp4'],
  [19, 20, 'https://visiontv.shop/series/340569/452831/111366.mp4'],
  [21, 22, 'https://visiontv.shop/series/340569/452831/111367.mp4'],
  [23, 24, 'https://visiontv.shop/series/340569/452831/111368.mp4'],
  [25, 26, 'https://visiontv.shop/series/340569/452831/111369.mp4'],
  [27, 28, 'https://visiontv.shop/series/340569/452831/111370.mp4'],
  [29, 30, 'https://visiontv.shop/series/340569/452831/111371.mp4'],
  [31, 32, 'https://visiontv.shop/series/340569/452831/111372.mp4'],
  [33, 34, 'https://visiontv.shop/series/340569/452831/111373.mp4'],
  [35, 36, 'https://visiontv.shop/series/340569/452831/111374.mp4'],
  [37, 38, 'https://visiontv.shop/series/340569/452831/111375.mp4'],
  [39, 40, 'https://visiontv.shop/series/340569/452831/111376.mp4'],
  [41, 42, 'https://visiontv.shop/series/340569/452831/111377.mp4'],
  [43, 44, 'https://visiontv.shop/series/340569/452831/111378.mp4'],
  [45, 46, 'https://visiontv.shop/series/340569/452831/111379.mp4'],
  [47, 48, 'https://visiontv.shop/series/340569/452831/111380.mp4'],
  [49, 50, 'https://visiontv.shop/series/340569/452831/111381.mp4'],
  [51, 52, 'https://visiontv.shop/series/340569/452831/111382.mp4'],
] as const;
const THE_LOUD_HOUSE_SEASON_1_EPISODE_TITLES = [
  'Deixado no escuro / Receber a mensagem',
  'Interferência pesada / Na estante',
  'Senhorita confusão dirigindo / Sem coragem, sem glória',
  'O lugar irado / A história de duas mesas',
  'Projeto Loud House / Debate intenso',
  'Som do silêncio / Invasor do espaço',
  'Foto perfeita / Pressão da cueca',
  'Linc ou nadar / Trocando o bebê',
  'Family, Sisters, House, Friends, Mess / Sucesso noturno',
  'Segunda mão / Detetive ou consequências',
  'Efeito borboleta / A casa verde',
  'E aí veio uma irmã / Tarefa e paz',
  'Os irmãos do rock / Casa dos Loud muito barulhenta',
  'Sapos e tiaras / Dois garotos e um bebê',
  'Salvo pelas irmãs / Lembre a data',
  'Déficit de atenção / Saindo de limusine',
  'Música da casa / Uma ideia de livro',
  'Regras do dia da mentira / Ofensor do cereal',
  'Lincoln Loud: o guru das meninas / Venha vender',
  'Bancando o durão / O jogo da espera',
  'O jogo mais barulhento / Injusto',
  'Resolução de dança / Uma feira inesquecível',
  'Um dos meninos / A história de um dedo duro',
  'Negócio de risos / Tédio de neve',
  'O preço da permissão / Uma gripe na casa dos Loud',
  'O colírio do estudo / Feito em casa',
] as const;
const UNDER_CHIBI_SEASON_1_EPISODES = [
  ['JUZkwpeyGhw', 'Under Chibi - Episódio 1', '1:10'],
  ['xlGu-drrHZU', 'Under Chibi - Episódio 2', '1:18'],
] as const;
const UNDER_UNDERGROUNDS_CATEGORY_ID = 'Os Under Undergrounds';
const UNDER_UNDERGROUNDS_SEASON_1_ID = `${UNDER_UNDERGROUNDS_CATEGORY_ID} - Temporada 1`;
const UNDER_UNDERGROUNDS_SEASON_1_EPISODES = [
  ['iU5yToBZvjU', 'Os Under Undergrounds - Episódio 1'],
  ['rnKTgaxkOOM', 'Diferentes, mas Parecidos'],
  ['SSmvE3C2XnQ', 'O Besouro Rolante'],
  ['I1AGiewpg7c', 'Rock na Escola'],
  ['AH7epsfpCk0', 'No Limite do Mundo'],
  ['n_aa4xcTrvU', 'Trauma de Bob'],
  ['s82i6KlWcRQ', 'O Casal Mais Freak da Escola'],
  ['LnYRovZfo9s', 'A Agência'],
  ['XvZ0-2gwBx8', 'James'],
  ['UNrpJTa-LHU', 'Meninas e Meninos'],
  ['L6pyfYwcmDo', 'Nem Tudo é o que Parece'],
  ['XmP67hy5dwM', 'Heitor Sozinho'],
  ['vqtrwUYbC4s', 'Reverberação'],
  ['Xht27iG2pE4', 'O Perigo Mora ao Lado'],
  ['FjAM1pD5G5w', 'Todos por Um'],
  ['PDFOg-Rt-mQ', 'Tal Pai, Tal Lud'],
  ['OYsRgUzbJ_g', 'Ele é o Escolhido'],
  ['jB-9Nx0_x7c', 'Trapaça'],
  ['T4DSsm8eLzQ', 'A Vida é uma Peça'],
  ['dMecHRPvgWQ', 'Uma Única Chance'],
  ['8a6Jd9El6y0', 'O Cavaleiro James'],
  ['Ct4MVa2igcY', 'Câmera... Ação!'],
  ['Kk0Ope2o0W4', 'A Grande Final'],
  ['7XA8RK006Ok', 'O Retorno de Ozzy'],
  ['9pEUnT5ier4', 'A Grande Noite'],
  ['x_g10loD92c', 'Hora de Ir'],
] as const;
const TURMA_BATATINHA_CATEGORY_ID = 'Turma da Batatinha';
const TURMA_BATATINHA_SEASON_1_ID = `${TURMA_BATATINHA_CATEGORY_ID} - Temporada 1`;
const TURMA_BATATINHA_SEASON_2_ID = `${TURMA_BATATINHA_CATEGORY_ID} - Temporada 2`;
const TURMA_BATATINHA_SEASON_3_ID = `${TURMA_BATATINHA_CATEGORY_ID} - Temporada 3`;
const TURMA_BATATINHA_CONFLICTS_CATEGORY_ID = 'Turma da Batatinha: Tempos de Conflitos';
const TURMA_BATATINHA_CONFLICTS_SEASON_1_ID = `${TURMA_BATATINHA_CONFLICTS_CATEGORY_ID} - Temporada 1`;
const TURMA_BATATINHA_CONFLICTS_SEASON_2_ID = `${TURMA_BATATINHA_CONFLICTS_CATEGORY_ID} - Temporada 2`;

const TURMA_BATATINHA_CONFLICTS_LOGO = 'https://drive.google.com/thumbnail?id=1svOH8T9dbr_gLlNuUGfxR5NCn6hkyzC3&sz=w480';
const TURMA_BATATINHA_CONFLICTS_CATALOG_COVER = 'https://drive.google.com/thumbnail?id=1yn9uMbg2DScLXHxV1HLebajXlF_9ni4Q&sz=w640';
const TURMA_BATATINHA_CONFLICTS_HERO_COVER = 'https://drive.google.com/thumbnail?id=1zpwdLk1Qzx6JEJs0zI7VhHx6sfJ50fJW&sz=w640';
const TURMA_BATATINHA_SEASONS = [
  {
    id: TURMA_BATATINHA_SEASON_1_ID,
    episodes: [
      ['YnYPjdqqnsc', 'Sequestrei 3 YouTubers para dominar o mundo.'],
      ['gMHiGkqAab4', 'Meu primeiro dia tentando dominar o mundo'],
      ['kTl7NnAnI8w', 'Revelando o passado da Turma da Batatinha'],
      ['T3UKdijcaMk', 'Meus amigos estão namorando?'],
      ['wC6O9TfNZVg', 'Amigo secreto da Turma da Batatinha no Natal de 2024!'],
      ['-7k5cDuiPpk', 'Entramos no mundo de Round 6!'],
      ['4MCzas4ZHkg', 'Lendo comentários estranhos da Turma da Batatinha'],
      ['RCvVpNtWGAo', 'Nossos fãs são fanáticos por nós!'],
      ['Aloj35XblWw', 'Prendi meus amigos numa ilha deserta por 24 horas!'],
      ['YrNVXZxA7to', 'Nosso primeiro dia de aula!'],
      ['ZO9dtK5hgX4', 'Ficamos presos na solitária por 24 horas!'],
      ['ERR_eCdZalY', 'Trocamos de personalidade!'],
      ['iX8afRXz2Cw', 'Batatinha e Yuyu viraram rivais!'],
      ['IZRmLdOaZm8', 'A Turma da Batatinha trocou de corpos!'],
      ['5zm6PA5rmZg', 'A Batatinha pequena expulsou alguém da turma?!'],
      ['JoFJl0gE1XA', 'Essas são as FANARTS da TURMA da BATATINHA?'],
      ['Mi6WdIS2KoI', 'Quem é o mais inteligente do grupo da Batatinha?'],
      ['Ss6cyw2s5WM', 'Há um traidor na Turma da Batatinha!'],
      ['V75apEfTWP0', 'Batatinha não é mais líder da turma!'],
      ['LUvJK-A-c8Y', 'Tentando deixar Yuyu feliz! | Turma da Batatinha!'],
      ['xplvROaKQuA', 'Kode virou líder da Turma da Batatinha por 1 dia!'],
      ['Kc9FFKDahZg', 'Este YouTuber foi levado pela Turma da Batatinha! ft. Torajo'],
      ['L8Iwe67GsVM', 'A Batatinha tentou quebrar os RECORDES MUNDIAIS!'],
      ['aSFnMO5Yp0A', 'A Turma da Batatinha cometeu um crime!'],
      ['Uvw_fdrDE8o', 'O episódio mais assustador da Turma da Batatinha!'],
      ['eAS8qXp4mbM', 'Batatinha está namorando alguém do grupo?'],
      ['Vxvb7_xbrBA', 'Kode é o vilão da Turma da Batatinha?'],
      ['roDNErzIkAs', 'A Turma da Batatinha invadiu o mundo da Yuyu?!'],
      ['Z2_Ln0f17QU', 'Sunny está escondendo um segredo da turma?'],
      ['w4IDf0VUJHA', 'Fiquei preso com um menino que me odeia por 24 horas!'],
    ] as const,
  },
  {
    id: TURMA_BATATINHA_SEASON_2_ID,
    episodes: [
      ['slWyVEXk1Fc', 'O novo visual da Turma da Batatinha!'],
      ['sYpx1kEnFCs', 'Odiaram nosso novo visual?'],
      ['ysqRFjmRQNE', 'Fiz uma aposta com meus amigos e me arrependi'],
      ['mOFTldFDsOE', 'Eles se aproximaram depois de...'],
      ['MrR10AJ49Jc', 'Expondo os segredos da Turma da Batatinha!'],
      ['eWLpCHFupcw', 'O acampamento da Turma da Batatinha!'],
      ['tq0n8e2gwbE', 'A Turma da Batatinha quase acabou por causa deste botão...'],
      ['LIZv7_ugySE', 'Verdade ou desafio da Turma da Batatinha'],
      ['5fqWtb4sD5c', 'Quem é mais provável de se assumir primeiro?!'],
      ['neDDcn9tZec', 'Batatinha gosta de alguém do grupo?'],
      ['4uGziN-9_bU', 'Como nossos inscritos nos veem?'],
      ['QIkSRyqDNBA', 'A Batatinha sumiu!'],
      ['U7Wi4Ft_zMQ', 'Eles ficaram sozinhos e...'],
      ['vrUHSquCyXk', 'Nosso aniversário… mas ela chegou'],
    ] as const,
  },
  {
    id: TURMA_BATATINHA_SEASON_3_ID,
    episodes: [
      ['O0IBu2XotyU', 'O que aconteceu com a Doci?'],
      ['v16omXoYVyQ', 'A maior decisão do canal!'],
      ['QpqlSlJX4so', 'Rimas como as minhas - Turma da Batatinha ft. Mussa'],
      ['kVUK2COFvxI', 'Você fez isso com a turma?'],
      ['AMwhVs41qcM', 'Reunião de emergência!!!'],
      ['pnd4pJfXp74', 'Como isso aconteceu?'],
      ['hShmY83vpzs', 'O pior dia da vida do meu amigo.'],
      ['MCIS2jsuD0g', 'Tem alguém no grupo…'],
      ['bf3dHhmQdHg', 'O fantasma chegou!'],
      ['0T2QfDGjzk8', 'A Névoa CONHECE a Doci?'],
      ['F6G6P0Do0PY', 'Revelamos O SEGREDO da NÉVOA'],
      ['jwXglS-dgF0', 'O LUGAR SECRETO da SUNNY'],
      ['yF20Gn_1GoI', 'Enviaram uma CAIXA MISTERIOSA pra Turma'],
      ['rur9_8qhajI', 'A Sunny ERROU'],
      ['N8hj5jquSbM', 'O Yuyu NÃO SABIA...'],
      ['li1BTGnwbPc', 'ENCONTRAMOS OUTRA BATATINHA'],
      ['W1WqJz0-eOI', 'A TURMA DA BATATINHA BATEU 1 MILHÃO DE INSCRITOS'],
      ['rmBogfOUPcE', 'A DOCI VAI VOLTAR?'],
    ] as const,
  },
] as const;
const MUNDO_TORAJO_SEASON_3_EPISODES = [
  ['E_lNkb0DwiU', 'Torajo + Morajo + Azedo + Pessy + Linn + Zulmi = a..........'],
  ['2zt1aWs2cZc', 'JULGANDO TODOS OS MEUS AMIGOS EM SEGREDO...'],
  ['e8AMOGG397g', 'Nós...... TROCAMOS DE CORPO ???'],
  ['stXK-eyNtV4', 'JULGANDO DESENHOS DA MINHA INFÂNCIA...'],
  ['6viYaVpFYtY', 'O Abel...... SE TORNOU VILÃO !!!'],
  ['GQol2NVJIVQ', 'MENINAS VESTINDO OS MENINOS POR 24 HORAS...'],
  ['teD5sKxdCSY', 'Porque o Jay é... BRANCO ???'],
  ['HXQI_JRm4YI', 'OS SECUNDÁRIOS INVADIRAM O CANAL ...'],
  ['WDUy9AHCXJU', 'E se Desenhos Animados se Tornassem... FRUTAS ???'],
  ['Q5ztiL3dcb4', 'NÓS ENTRAMOS NO MUNDO DA TURMA DA MÔNICAAAAAA !!!'],
  ['SD4fbGIJHFQ', 'Será que Meus Amigos Estão............ ?'],
  ['A62aOZmTyqs', 'Viajamos no Tempo e VOLTAMOS ao Passado...'],
  ['McUApxAtHEs', 'Jay + Pessy = a ......................'],
  ['S71bnKN4gFE', 'Meninas Vestindo os Meninos com Roupas.......... RIDÍCULAS'],
  ['CokNg6MtnNM', 'Alguém Roubou o Meu Amigo... Eu vou Descobrir'],
  ['EG9oXNy1QN8', 'FINALMENTE REVELAMOS AS.........'],
  ['jlUjaFi6eSY', 'Verdade ou Desafio destruiu a nossa amizade…'],
  ['FMaybPf-O3Q', 'O MELHOR HALLOWEEN DAS NOSSAS VIDAS 👻'],
  ['oCg4NijnYJI', 'Provando as FAMOSAS comidas de Verade!'],
  ['crto7j4C6Ts', '🟪 JAY vs TORAJO 🟩 - Quem é o melhor...?'],
  ['tqwJAwJtco8', 'O Jay não gosta do Natal porque.........'],
] as const;
const MUNDO_TORAJO_SEASON_4_EPISODES = [
  ['0Mts-P4yuyA', 'Sim, finalmente tivemos nosso primeiro vídeo de... PRAIA 🏝️'],
  ['-Z9ewLhb5CA', 'No último dia de férias descobrimos que......... 💫'],
  ['0-au_Thp7TQ', 'Quem é mais provável de... SE CASAR ?'],
  ['fWNWIMF4vEg', 'A Margo é Filha da.........?'],
  ['jIrmvPWLBXk', '3 Bilionárias Lutam pra Envergonhar os Meninos 😎'],
  ['2v1DFxbBLGc', 'Seja Bem Vindo: o Terceiro Irmão Maçã...'],
  ['bgPi_BHOvhg', '🍉Conhecendo melhor o grande MUNDO DE FRUTAS!!!! 🍏'],
  ['MJ3BjUo10tM', 'Investigando Meus Amigos com DETECTOR DE MENTIRAS 🚨'],
  ['wDe4g28vog8', '💥 FIZEMOS TODAS AS IDEIAS QUE O TORAJO NUNCA DEIXOU 💥'],
  ['LF1U8TZUSx4', '💀 VOLTAMOS AO PRIME DO MUNDO TORAJO 💀'],
  ['wOGOAjjC31g', '💥ACABOU, O VENCEDOR DA BRIGA FOI OS...'],
  ['QdtX5nIbkDw', 'SIM, VISITAMOS MEMÓRIAS DO PASSADO DE NOVO 🚨'],
  ['HHLf8uJ8mjs', 'Seja Bem Vindo: o Torajo do Futuro...'],
  ['tHimmTQcbYA', 'A MARGO NA VERDADE É……'],
  ['l_FK0ewYMf8', 'A FESTA DO PIJAMA das GAROTAS (e o Morajo)'],
  ['2QVTdOuZOjU', 'O Torajo tá estranho na festa do Pijama...'],
  ['fXLCK9kCfqc', 'Eu roubei o corpo do Torajo e ninguém pode saber...'],
  ['2l_eS_nGQUk', 'A gente passou dos limites no Verdade ou Desafio...'],
  ['hYQ2WsSaNGs', 'A Zulmi chamou o Abel pra.... OXI???'],
  ['affsGgXmgbI', 'O Linn está m0rto......................'],
  ['WOWUQIPTTV4', 'Eles estão presos..........'],
  ['AVqyHXWL2xU', 'Sim, nós cozinhamos de novo 🤪🔥'],
  ['pbeN0SIAhQE', '💥 CRIAMOS O RPG DO MUNDO TORAJO 💥'],
  ['wMr3NCBokCc', 'O Mundo Torajo vai… ACABAR??????'],
] as const;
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
const GUMBALL_SEASON_6_ID = 'O Incrível Mundo de Gumball - Temporada 6';
const GUMBALL_SEASON_6_EPISODES = [
  ['01', 'https://pomf2.lain.la/f/kol5wo9u.mp4', 'A Rival'],
  ['02', 'https://pomf2.lain.la/f/fwdtmjzh.mp4', 'A Moça'],
  ['03', 'https://pomf2.lain.la/f/0fcc1b5z.mp4', 'O Trouxa'],
  ['04', 'https://files.catbox.moe/xbkoma.mp4', 'Os Vegetais'],
  ['05', 'https://files.catbox.moe/4z0xje.mp4', 'O Único'],
  ['06', 'https://pomf2.lain.la/f/a14xckyz.mp4', 'O Pai'],
  ['07', 'https://pomf2.lain.la/f/ru4klk8a.mp4', 'A Esquisitice'],
  ['08', 'https://pomf2.lain.la/f/7h2x8e2b.mp4', 'A Jaula'],
  ['09', 'https://pomf2.lain.la/f/mjfymqvj.mp4', 'A Fé'],
  ['10', 'https://pomf2.lain.la/f/55xeoy8n.mp4', 'O Candidato'],
  ['11', 'https://pomf2.lain.la/f/x28eocf7.mp4', 'O Alguém'],
  ['12', 'https://pomf2.lain.la/f/6wkqpcll.mp4', 'O Pacto'],
  ['13', 'https://pomf2.lain.la/f/o7o51jp8.mp4', 'O Vizinho'],
  ['14', 'https://pomf2.lain.la/f/kg7u23i4.mp4', 'Os Casais'],
  ['15', 'https://files.catbox.moe/mgukl8.mp4', 'O Cérebro'],
  ['16', 'https://files.catbox.moe/cquwrc.mp4', 'Os Pais'],
  ['17', 'https://files.catbox.moe/iwxolx.mp4', 'O Fundador'],
  ['18', 'https://files.catbox.moe/9qmbgo.mp4', 'A Educação'],
  ['19', 'https://files.catbox.moe/a0q1do.mp4', 'A Inteligência'],
  ['20', 'https://files.catbox.moe/nevnjt.mp4', 'A Poção'],
  ['21', 'https://pomf2.lain.la/f/74cs0fac.mp4', 'Os Spinoffs'],
  ['22', 'https://pomf2.lain.la/f/u6uo91mp.mp4', 'A Transformação'],
  ['23', 'https://pomf2.lain.la/f/n2n36fdp.mp4', 'A Compreensão'],
  ['24', 'https://pomf2.lain.la/f/hcr9w0x5.mp4', 'O Anúncio'],
  ['25', 'https://pomf2.lain.la/f/935ex8ua.mp4', 'Os Zumbis'],
  ['26', 'https://pomf2.lain.la/f/p35j0iqr.mp4', 'O Fedor'],
  ['27', 'https://pomf2.lain.la/f/njj6tt4f.mp4', 'O Reconhecimento'],
  ['28', 'https://pomf2.lain.la/f/4mfi4jec.mp4', 'O Formulário'],
  ['29', 'https://pomf2.lain.la/f/bcqo2jry.mp4', 'O Drama'],
  ['30', 'https://pomf2.lain.la/f/fl9pc3e2.mp4', 'A Parceira'],
  ['31', 'https://pomf2.lain.la/f/ogloy45x.mp4', 'O Bem'],
  ['32', 'https://pomf2.lain.la/f/mghc5ymg.mp4', 'O Mestre'],
  ['33', 'https://pomf2.lain.la/f/smoqfte2.mp4', 'O Silêncio'],
  ['34', 'https://pomf2.lain.la/f/dnik4ozm.mp4', 'O Futuro'],
  ['35', 'https://pomf2.lain.la/f/i20oia84.mp4', 'O Desejo'],
  ['36', 'https://pomf2.lain.la/f/5sgx6qyo.mp4', 'A Fábrica'],
  ['37', 'https://pomf2.lain.la/f/r9i3rpz5.mp4', 'O Agente'],
  ['38', 'https://pomf2.lain.la/f/q2p6l4av.mp4', 'A Rede'],
  ['39', 'https://pomf2.lain.la/f/ypn9mjhv.mp4', 'A Furada'],
  ['40', 'https://pomf2.lain.la/f/4pqrictc.mp4', 'O Coração'],
  ['41', 'https://pomf2.lain.la/f/awbexhas.mp4', 'A Revolta'],
  ['42', 'https://pomf2.lain.la/f/14bpf9b5.mp4', 'As Decisões'],
  ['43', 'https://pomf2.lain.la/f/ul3q321q.mp4', 'O Melhor Amigo'],
  ['44', 'https://pomf2.lain.la/f/vab6177s.mp4', 'A Inquisição'],
] as const;
const GUMBALL_SEASON_1_ID = 'O Incrível Mundo de Gumball - Temporada 1';
const GUMBALL_SEASON_1_ROOT = 'https://file.garden/ax8WzQ1AyQYjYj_1/Teste%201';
const GUMBALL_SEASON_1_ALT_ROOT = 'https://file.garden/ax60vmw8OaeNjbJ5/test%201';
const GUMBALL_SEASON_1_REPLACEMENT_URLS: Record<string, string> = {
  '01': 'https://pomf2.lain.la/f/us1503sa.mp4',
  '02': 'https://pomf2.lain.la/f/8ntqb71i.mp4',
  '03': 'https://pomf2.lain.la/f/plajcz6i.mp4',
  '04': 'https://files.catbox.moe/brvfcz.mp4',
  '05': 'https://files.catbox.moe/xy7njx.mp4',
  '06': 'https://files.catbox.moe/3nwjx7.mp4',
  '11': 'https://pomf2.lain.la/f/dnssaewh.mp4',
  '14': 'https://pomf2.lain.la/f/kdaslxdq.mp4',
  '18': 'https://pomf2.lain.la/f/j6bh385c.mp4',
};
const GUMBALL_SEASON_1_EPISODES = [
  ['O DVD', 'Gumball 01 - Lokendo RMZ.mp4'],
  ['O Responsável', 'Gumball 02 - Lokendo RMZ.mp4'],
  ['O Terceiro', 'Gumball 03 - Lokendo RMZ.mp4'],
  ['A Dívida', 'Gumball 04 - Lokendo RMZ.mp4'],
  ['O Fim', 'Gumball 05 - Lokendo RMZ.mp4', 'alt'],
  ['O Vestido', 'Gumball 06.mp4', 'alt'],
  ['A Busca', 'Gumball 07 - Lokendo RMZ.mp4', 'alt'],
  ['A Colher', 'Gumball 08 - Lokendo RMZ.mp4'],
  ['A Pressão', 'Gumball 09 - Lokendo RMZ.mp4'],
  ['O Desenho', 'Gumball 10 - Lokendo RMZ.mp4'],
  ['O Preguiçoso', 'Gumball 11 - Lokendo RMZ.mp4', 'alt'],
  ['O Fantasma', 'Gumball 12 - Lokendo RMZ.mp4'],
  ['O Mistério', 'Gumball 13 - Lokendo RMZ.mp4'],
  ['A Partida', 'Gumball 14 - Lokendo RMZ.mp4'],
  ['O Karateca', 'Gumball 15 - Lokendo RMZ.mp4'],
  ['O Beijo', 'Gumball 16 - Lokendo RMZ.mp4'],
  ['A Festa', 'Gumball 17 - Lokendo RMZ.mp4'],
  ['O Reembolso', 'Gumball 18 - Lokendo RMZ.mp4'],
  ['O Robô', 'Gumball 19 O Robô - Ripado por Nilmax.mp4'],
  ['O Piquenique', 'Gumball 20 O Piquinique - Ripado por Nilmax.mp4'],
  ['Os Bobos', 'Gumball 21 Os Bobos - Ripado por Nilmax.mp4'],
  ['O Segredo', 'Gumball 22 O Segredo - Ripado por Nilmax.mp4'],
  ['A Meia', 'Gumball 23 A Meia - Ripado por Nilmax.mp4'],
  ['O Gênio', 'Gumball 24 O Gênio - Ripado por Nilmax.mp4'],
  ['O Fantasma 2', 'Gumball 25 O Fantasma 2 - Ripado por Nilmax.mp4'],
  ['O Bigode', 'Gumball 26 O Bigode - Ripado por Nilmax.mp4'],
  ['O Encontro', 'Gumball 27 O Encontro - Ripado por Nilmax.mp4'],
  ['O Clube', 'Gumball 28 O Clube - Ripado por Nilmax.mp4'],
  ['A Varinha Mágica', 'Gumball 29 A Varinha Mágica - Ripado por Nilmax.mp4'],
  ['O Primata', 'Gumball 30 O Primata - Ripado por Nilmax.mp4'],
  ['O Carro', 'Gumball 31 O Carro - Ripado por Nilmax.mp4'],
  ['A Maldição', 'Gumball 32 A Maldição - Ripado por Nilmax.mp4'],
  ['O Microondas', 'Gumball 33 O Microondas - Ripado por Nilmax.mp4'],
  ['A Intrometida', 'Gumball 34 A Intrometida - Ripado por Nilmax.mp4'],
  ['O Capacete', 'Gumball 35 O Capacete - Ripado por Nilmax.mp4'],
  ['A Luta', 'Gumball 36 A Luta - Ripado por Nilmax.mp4'],
] as const;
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

const GUMBALL_SEASON_3_REPLACEMENT_URLS: Record<string, string> = {
  '01': 'https://visiontv.shop/series/340569/452831/72357.mp4',
  '02': 'https://visiontv.shop/series/340569/452831/72358.mp4',
  '03': 'https://visiontv.shop/series/340569/452831/72359.mp4',
  '04': 'https://visiontv.shop/series/340569/452831/72360.mp4',
  '05': 'https://visiontv.shop/series/340569/452831/72361.mp4',
  '06': 'https://visiontv.shop/series/340569/452831/72362.mp4',
  '07': 'https://visiontv.shop/series/340569/452831/72363.mp4',
  '08': 'https://visiontv.shop/series/340569/452831/72364.mp4',
  '09': 'https://visiontv.shop/series/340569/452831/72365.mp4',
  '10': 'https://visiontv.shop/series/340569/452831/72366.mp4',
  '11': 'https://visiontv.shop/series/340569/452831/72367.mp4',
  '12': 'https://visiontv.shop/series/340569/452831/72368.mp4',
  '13': 'https://visiontv.shop/series/340569/452831/72369.mp4',
  '14': 'https://visiontv.shop/series/340569/452831/72370.mp4',
  '15': 'https://visiontv.shop/series/340569/452831/72371.mp4',
  '16': 'https://visiontv.shop/series/340569/452831/72372.mp4',
  '17': 'https://visiontv.shop/series/340569/452831/72373.mp4',
  '18': 'https://visiontv.shop/series/340569/452831/72374.mp4',
  '19': 'https://visiontv.shop/series/340569/452831/72375.mp4',
  '20': 'https://visiontv.shop/series/340569/452831/72376.mp4',
  '21': 'https://visiontv.shop/series/340569/452831/72377.mp4',
  '22': 'https://visiontv.shop/series/340569/452831/72378.mp4',
  '23': 'https://visiontv.shop/series/340569/452831/72379.mp4',
  '24': 'https://visiontv.shop/series/340569/452831/72380.mp4',
  '25': 'https://visiontv.shop/series/340569/452831/72381.mp4',
  '26': 'https://pomf2.lain.la/f/3yu5eq05.mp4',
  '27': 'https://visiontv.shop/series/340569/452831/72383.mp4',
  '28': 'https://visiontv.shop/series/340569/452831/72384.mp4',
  '29': 'https://visiontv.shop/series/340569/452831/72385.mp4',
  '30': 'https://visiontv.shop/series/340569/452831/72386.mp4',
  '31': 'https://visiontv.shop/series/340569/452831/72387.mp4',
  '32': 'https://visiontv.shop/series/340569/452831/72388.mp4',
  '33': 'https://visiontv.shop/series/340569/452831/72389.mp4',
  '34': 'https://files.catbox.moe/z6odni.mp4',
  '35': 'https://visiontv.shop/series/340569/452831/72391.mp4',
  '36': 'https://file.garden/awNL5H4FWkXiokdI/S03e36%20-%20O%20Ningu%C3%A9m%20%5B720P%5D%20%281%29%20%281%29%20%281%29%20%281%29.mp4',
  '37': 'https://files.catbox.moe/9fnnv2.mp4',
  '38': 'https://files.catbox.moe/zdcofo.mp4',
  '39': 'https://files.catbox.moe/pk0h3d.mp4',
  '40': 'https://files.catbox.moe/4lhofz.mp4',
};

const GUMBALL_SEASON_4_REPLACEMENT_URLS: Record<string, string> = {
  '14': 'https://visiontv.shop/series/340569/452831/72410.mp4',
  '15': 'https://visiontv.shop/series/340569/452831/72411.mp4',
  '16': 'https://file.garden/ax60vmw8OaeNjbJ5/S04e16%20-%20O%20Aprendiz%20%5B480P%5D.mp4',
  '17': 'https://file.garden/ax60vmw8OaeNjbJ5/S04e17%20-%20O%20Abra%C3%A7o%20%5B480P%5D.mp4',
  '18': 'https://file.garden/ax60vmw8OaeNjbJ5/S04e18%20-%20A%20Malvada%20%5B480P%5D.mp4',
  '19': 'https://file.garden/ax60vmw8OaeNjbJ5/S04e19%20-%20O%20Traidor%20%5B480P%5D.mp4',
  '20': 'https://visiontv.shop/series/340569/452831/72416.mp4',
  '21': 'https://visiontv.shop/series/340569/452831/72417.mp4',
  '22': 'https://visiontv.shop/series/340569/452831/72418.mp4',
  '23': 'https://visiontv.shop/series/340569/452831/72419.mp4',
  '24': 'https://visiontv.shop/series/340569/452831/72420.mp4',
  '25': 'https://files.catbox.moe/zu3xf3.mp4',
  '26': 'https://file.garden/ax60vmw8OaeNjbJ5/S04e26%20-%20O%20Amor%20%5B1080P%5D.mp4',
  '27': 'https://files.catbox.moe/lueb05.mp4',
  '28': 'https://visiontv.shop/series/340569/452831/72424.mp4',
  '29': 'https://visiontv.shop/series/340569/452831/72423.mp4',
  '30': 'https://files.catbox.moe/giaa4w.mp4',
  '31': 'https://files.catbox.moe/xlck3f.mp4',
  '32': 'https://files.catbox.moe/x29x9o.mp4',
  '33': 'https://files.catbox.moe/pmyrkw.mp4',
  '34': 'https://files.catbox.moe/wzsplo.mp4',
  '35': 'https://files.catbox.moe/uis3ic.mp4',
  '36': 'https://pomf2.lain.la/f/7rff8mqj.mp4',
  '38': 'https://visiontv.shop/series/340569/452831/72432.mp4',
  '39': 'https://visiontv.shop/series/340569/452831/72434.mp4',
  '40': 'https://pomf2.lain.la/f/mkf53on1.mp4',
  '37': 'https://pomf2.lain.la/f/n2bsf92c.mp4',
};

const GUMBALL_SEASON_5_REPLACEMENT_URLS: Record<string, string> = {
  '01': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e01%20-%20A%20Reprise%20%5B480P%5D.mp4',
  '02': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e02%20-%20As%20Hist%C3%B3rias%20%5B480P%5D.mp4',
  '03': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e03%20-%20O%20Cara%20%5B520P%5D.mp4',
  '04': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e04%20-%20O%20Menu%20%5B480P%5D.mp4',
  '05': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e05%20-%20As%20Escolhas%20%5B480P%5D.mp4',
  '06': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e06%20-%20O%20C%C3%B3digo%20%5B480P%5D.mp4',
  '07': 'https://pomf2.lain.la/f/od2135rn.mp4',
  '08': 'https://pomf2.lain.la/f/4g1ra6lu.mp4',
  '09': 'https://files.catbox.moe/1eiptr.mp4',
  '10': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e10%20-%20A%20Brecha%20%5B480P%5D.mp4',
  '11': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e11%20-%20A%20Batata%20%5B480P%5D.mp4',
  '12': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e12%20-%20Os%20Imitadores%20%5B480P%5D.mp4',
  '13': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e13%20-%20O%20Aplicativo%20%5B480P%5D.mp4',
  '14': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e14%20-%20A%20Liberdade%20%5B480P%5D.mp4',
  '15': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e15%20-%20O%20Vaso%20%5B480P%5D.mp4',
  '16': 'https://visiontv.shop/series/340569/452831/72451.mp4',
  '17': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e17%20-%20A%20Confus%C3%A3o%20%5B480P%5D.mp4',
  '18': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e18%20-%20O%20Console%20%5B480P%5D.mp4',
  '19': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e19%20-%20A%20Manobra%20%5B480P%5D.mp4',
  '20': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e20%20-%20Os%20Enganadores%20%5B480P%5D.mp4',
  '21': 'https://visiontv.shop/series/340569/452831/72458.mp4',
  '22': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e22%20-%20O%20Ciclo%20%5B480P%5D.mp4',
  '23': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e23%20-%20As%20Estrelas%20%5B480P%5D.mp4',
  '24': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e24%20-%20A%20Dieta%20%5B720P%5D.mp4',
  '25': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e25%20-%20O%20Ex%20%5B480P%5D.mp4',
  '26': 'https://pomf2.lain.la/f/qrn7g0lr.mp4',
  '27': 'https://files.catbox.moe/frz2bx.mp4',
  '28': 'https://pomf2.lain.la/f/302dedri.mp4',
  '29': 'https://files.catbox.moe/7b8i7e.mp4',
  '30': 'https://pomf2.lain.la/f/22xg57cg.mp4',
  '31': 'https://visiontv.shop/series/340569/452831/72466.mp4',
  '32': 'https://visiontv.shop/series/340569/452831/72467.mp4',
  '33': 'https://files.catbox.moe/kt1qj9.mp4',
  '34': 'https://visiontv.shop/series/340569/452831/72469.mp4',
  '35': 'https://visiontv.shop/series/340569/452831/72470.mp4',
  '36': 'https://visiontv.shop/series/340569/452831/72475.mp4',
  '37': 'https://pomf2.lain.la/f/dmsrfihp.mp4',
  '38': 'https://visiontv.shop/series/340569/452831/72472.mp4',
  '39': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e39%20-%20A%20Lista%20%5B480P%5D.mp4',
  '40': 'https://file.garden/ax8WzQ1AyQYjYj_1/test%205/S05e40%20O%20Notici%C3%A1rio%20%5B1080P%5D.mp4',
};

const initialMockVideos: Video[] = [
  ...THE_LOUD_HOUSE_SEASON_1_EPISODES.map(([firstEpisode, lastEpisode, videoUrl], episodeIndex) => ({
    id: `vision-loud-house-s01e${String(firstEpisode).padStart(2, '0')}-e${String(lastEpisode).padStart(2, '0')}`,
    title: THE_LOUD_HOUSE_SEASON_1_EPISODE_TITLES[episodeIndex],
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/the-loud-house-s01e${String(firstEpisode).padStart(2, '0')}-${String(lastEpisode).padStart(2, '0')}.jpg`,
    duration: '22:00',
    ageRating: 'L',
    categoryId: THE_LOUD_HOUSE_CATEGORY_ID,
    subcategoryId: THE_LOUD_HOUSE_SEASON_1_ID,
    category: THE_LOUD_HOUSE_CATEGORY_ID,
    description: '',
    videoUrl,
  })),
    {
      id: 'apenas-um-show-s01e01',
      title: 'A Força',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e01-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://visiontv.shop/series/340569/452831/71889.mp4',
  },
    {
      id: 'apenas-um-show-s01e02',
      title: 'Apenas Arrumem as Cadeiras',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e02-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://visiontv.shop/series/340569/452831/71890.mp4',
  },
    {
      id: 'apenas-um-show-s01e03',
      title: 'Ingressos Para Um Show Cafeinado',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e03-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://visiontv.shop/series/340569/452831/71891.mp4',
  },
    {
      id: 'apenas-um-show-s01e04',
      title: 'Socos Mortais',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e04-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://visiontv.shop/series/340569/452831/71892.mp4',
  },
    {
      id: 'apenas-um-show-s01e05',
      title: 'Bolo de Graça',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e05-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://visiontv.shop/series/340569/452831/71893.mp4',
  },
    {
      id: 'apenas-um-show-s01e06',
      title: 'O Churrasco',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e06-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://visiontv.shop/series/340569/452831/71894.mp4',
  },
    {
      id: 'apenas-um-show-s01e07',
      title: 'Queijo Quente De Luxo',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e07-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://visiontv.shop/series/340569/452831/71895.mp4',
  },
    {
      id: 'apenas-um-show-s01e08',
      title: 'Vão Embora Unicórnios',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e08-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://visiontv.shop/series/340569/452831/71896.mp4',
  },
    {
      id: 'apenas-um-show-s01e09',
      title: 'Passando Um Trote',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e09-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://pomf2.lain.la/f/pee79wq0.mp4',
  },
    {
      id: 'apenas-um-show-s01e10',
      title: 'Don',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e10-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://pomf2.lain.la/f/zu7bf4dt.mp4',
  },
    {
      id: 'apenas-um-show-s01e11',
      title: 'O Corpo De Rigby',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e11-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://files.catbox.moe/pcjro4.mp4',
  },
    {
      id: 'apenas-um-show-s01e12',
      title: 'Mordecai e os Rigbys',
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s01e12-frame.jpg`,
      duration: '',
      ageRating: 'L',
      categoryId: APENAS_UM_SHOW_CATEGORY_ID,
      subcategoryId: APENAS_UM_SHOW_SEASON_1_ID,
      category: APENAS_UM_SHOW_CATEGORY_ID,
      description: '',
      videoUrl: 'https://files.catbox.moe/ihvijb.mp4',
  },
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
    id: 'yt-digital-circus-sideshow-e01',
    title: 'Digital Circus: Sideshow - Episódio 1: The Train One',
    externalThumbnail: 'https://img.youtube.com/vi/56ghlIIeeIM/hqdefault.jpg',
    duration: '10:18',
    ageRating: '12',
    categoryId: DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID,
    subcategoryId: DIGITAL_CIRCUS_SIDESHOW_SEASON_1_ID,
    category: DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID,
    description: '',
    videoUrl: 'https://www.youtube.com/watch?v=56ghlIIeeIM',
    youtubeId: '56ghlIIeeIM',
    youtubePlayerLanguage: 'pt-BR',
},

...OSWALDO_SEASON_2_EPISODES.map(([videoId, title, provider], index) => {
  const episodeNumber = String(index + 1).padStart(2, '0');
  const isVimeoEpisode = provider === 'vimeo';
  return {
    id: isVimeoEpisode ? `vimeo-oswaldo-s02e${episodeNumber}-${videoId}` : `yt-oswaldo-s02e${episodeNumber}-${videoId}`,
    title,
    externalThumbnail: isVimeoEpisode
      ? 'https://i.vimeocdn.com/video/889174790-de4e2a208d6c5235456b2eaeb04d8b49b7e295f4fb68b8d93d28d877c832f31f-d_295x166?region=us'
      : `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    duration: episodeNumber === '01' ? '11:34' : episodeNumber === '08' ? '11:50' : '11:47',
    ageRating: 'L',
    categoryId: 'Oswaldo',
    subcategoryId: OSWALDO_SEASON_2_ID,
    category: 'Oswaldo',
    description: '',
    videoUrl: isVimeoEpisode
      ? 'https://vimeo.com/415622001?fl=pl&fe=cm'
      : `https://www.youtube.com/watch?v=${videoId}`,
    youtubeId: isVimeoEpisode ? undefined : videoId,
  };
}),

...OSWALDO_SEASON_3_EPISODES.map(([videoId, title, duration], index) => {
  const episodeNumber = String(index + 1).padStart(2, '0');
  return {
    id: `yt-oswaldo-s03e${episodeNumber}-${videoId}`,
    title,
    externalThumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    duration,
    ageRating: 'L',
    categoryId: 'Oswaldo',
    subcategoryId: OSWALDO_SEASON_3_ID,
    category: 'Oswaldo',
    description: '',
    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
    youtubeId: videoId,
  };
}),

...OSWALDO_SEASON_4_EPISODES.map(([videoId, title, duration], index) => {
  const episodeNumber = String(index + 1).padStart(2, '0');
  return {
    id: `yt-oswaldo-s04e${episodeNumber}-${videoId}`,
    title,
    externalThumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    duration,
    ageRating: 'L',
    categoryId: 'Oswaldo',
    subcategoryId: OSWALDO_SEASON_4_ID,
    category: 'Oswaldo',
    description: '',
    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
    youtubeId: videoId,
  };
}),

...MURDER_DRONES_SEASON_1_EPISODES.map(([videoId, title, duration], index) => {
  const episodeNumber = String(index + 1).padStart(2, '0');
  return {
    id: `yt-murder-drones-s01e${episodeNumber}-${videoId}`,
    title,
    externalThumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    duration,
    ageRating: '14',
    categoryId: MURDER_DRONES_CATEGORY_ID,
    subcategoryId: MURDER_DRONES_SEASON_1_ID,
    category: MURDER_DRONES_CATEGORY_ID,
    description: '',
    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
    youtubeId: videoId,
  };
}),

...UNDER_CHIBI_SEASON_1_EPISODES.map(([videoId, title, duration], index) => {
  const episodeNumber = String(index + 1).padStart(2, '0');
  return {
    id: `yt-under-chibi-s01e${episodeNumber}-${videoId}`,
    title,
    externalThumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    duration,
    ageRating: 'L',
    categoryId: UNDER_CHIBI_CATEGORY_ID,
    subcategoryId: UNDER_CHIBI_SEASON_1_ID,
    category: UNDER_CHIBI_CATEGORY_ID,
    description: '',
    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
    youtubeId: videoId,
  };
}),

...GUMBALL_SEASON_1_EPISODES.map(([title, fileName, source], index) => {
  const episodeNumber = index + 1;
  const paddedEpisodeNumber = String(episodeNumber).padStart(2, '0');
  const root = source === 'alt' ? GUMBALL_SEASON_1_ALT_ROOT : GUMBALL_SEASON_1_ROOT;
  return {
    id: `filegarden-gumball-s01e${paddedEpisodeNumber}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s01e${paddedEpisodeNumber}.jpg`,
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: GUMBALL_SEASON_1_ID,
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: `${root}/${encodeURIComponent(fileName)}`,
  };
}),

{
    id: 'catbox-gumball-s02e01',
    title: 'O Controle Remoto',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1R1LhHLCGDBQTcXyHuJ_zDZPJf5begSZH&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1Gazm9Ddy5-29GKnXWao72dQmHtvewBx1&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1dgRa-tiB_jTnofCa2pTS_hUq4EqbSvaB&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1wW5mHw2afWMiSPirqi_ob3jgOYGL74Ro&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1v6srUPREN3WWQgMePl3dqcdBbv-lk98T&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1-8BrTMFSH4qY0r9pfQ_4jxRs9kmDGrgO&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=17OVe4lSkNe1X5I5jlQLNyBD5XfpBYXBZ&sz=w480',
    duration: '11:00',
    ageRating: 'L',
    categoryId: 'O Incrível Mundo de Gumball',
    subcategoryId: 'O Incrível Mundo de Gumball - Temporada 2',
    category: 'O Incrível Mundo de Gumball',
    description: '',
    videoUrl: 'https://pomf2.lain.la/f/ay4thtl3.mp4',
},

{
    id: 'catbox-gumball-s02e08',
    title: 'O Trabalho',
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1DYqSnaIDq6V7TgOLFRctBPXnE-wLOEA_&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1Q3zzcEaCAjcdZSG9bkOBo1sVX6-VwKrk&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1cz0BOnK2BFvtpTDDM6NHDvtf36IaDlj5&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1LjkmszpcxlI7Cjmxo6XQ7EWNjvJ4l8hT&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=19yURWY7j_HThtObMagWOl607-7771h7x&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1VoyjTCOR4iPo1bkZUJTOfJ5t8TSTzOq6&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1fONfzT8MuoVBzW-nLqV2p4Zu-uc7-AWZ&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1-0cNolx03HdmCDtxpYIPGNoVmZqVx-tK&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1tvVaR5St5urye6s5pbKSEkB-aJU3gl_Y&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1FEPFdB6UB3gSUBHmYe2msHtbeSnyL60U&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1jT8Yyfkfx2-dPMR9nYhRdjJgXfmHZobt&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1Mb6pJzJkK_e5bWod6qNtsyF6od-rvS5E&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1tEoJXAjUg1yYqb1iQ7GAa_kL97BtEP35&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1RTswXT9ONKCp5vz0PeVDydNXsYhkGhpZ&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1064AJz417b44u1c1GgeX_4mbEZSVh9MB&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1uVuJIgdQC0sXeOmlCkeKoa9iSh_6Umym&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1960UoLklv22R-8QpyB9K_t6f9veQncxR&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1R3wvr0_Dmuzmn0j6hvrJchKYoZRI6_tZ&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1CNgCCnC9APqeKf0Qp0DFaGwx65boR8qb&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1RUH4mOWkXPSXLhSRyjukrDmydb7POrCh&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1mL-jxj_W9jEWIrKaxZr7ds4rq9VGxUYj&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1NIwTt8rDma1cX57pqXGLqGwRZy6KiKm5&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1-DjHxdKMp01F36zzSSXRA6h9aHRnAbja&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1Vj_TzJhQF0n26ToM3YULZJTV9PxtjZsm&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=10YYMZUVYP20YGhIGt4K3MMpadM6AsCVT&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1GglobbedB2uXdawAMtgKSLK7YLQHr6ZE&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1OawKe1kweWXOLflMOr7sB4UZWWQTWQ8V&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1TGjetAYtOT1DnnRlKxnxogp1GffOldVI&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1dt4jzmZkgW-6jMsa7nSXHRJFOkyZNShT&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1luJ4ihqYVu-aRNmuuuVwqR2z2OzVcC7o&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1akUXBbXHJBj1n_n_dv8i8h8MNxPYKhVL&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1BfWmKFinyVd8lxkcuyVa72juVikgydz9&sz=w480',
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
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1BDwe2d0vGc8fwSJsZG6HiBIUPnkbd_qo&sz=w480',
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
    videoUrl: episodeNumber === '02'
      ? 'https://visiontv.shop/series/340569/452831/72358.mp4'
      : `https://archive.org/download/tawog-3/${encodeURIComponent(fileName)}`,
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
    videoUrl: 'https://visiontv.shop/series/340569/452831/72410.mp4',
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
    videoUrl: 'https://file.garden/ax60vmw8OaeNjbJ5/S04e17%20-%20O%20Abra%C3%A7o%20%5B480P%5D.mp4',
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
    videoUrl: 'https://visiontv.shop/series/340569/452831/72418.mp4',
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

...GUMBALL_SEASON_6_EPISODES.map(([episodeNumber, videoUrl, title]) => ({
  id: `archive-gumball-s06e${episodeNumber}`,
  title,
  externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-s06e${episodeNumber}.jpg`,
  duration: '11:00',
  ageRating: 'L',
  categoryId: 'O Incrível Mundo de Gumball',
  subcategoryId: GUMBALL_SEASON_6_ID,
  category: 'O Incrível Mundo de Gumball',
  description: '',
  videoUrl,
})),

...STRANGE_GUMBALL_SEASON_1_EPISODES.map(([episodeNumber, title, videoUrl]) => {
    const paddedEpisodeNumber = String(episodeNumber).padStart(2, '0');
    return {
      id: `strange-gumball-s01e${paddedEpisodeNumber}`,
      title,
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/strange-gumball-s01e${paddedEpisodeNumber}.jpg`,
      duration: '11:00',
      ageRating: 'L',
      categoryId: STRANGE_GUMBALL_CATEGORY_ID,
      subcategoryId: STRANGE_GUMBALL_SEASON_1_ID,
      category: STRANGE_GUMBALL_CATEGORY_ID,
      description: '',
      videoUrl,
    };
}),

...STRANGE_GUMBALL_SEASON_2_EPISODES.map(([episodeNumber, title, videoUrl]) => {
    const paddedEpisodeNumber = episodeNumber.padStart(2, '0');
    return {
      id: `strange-gumball-s02e${paddedEpisodeNumber}`,
      title,
      externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/strange-gumball-s02e${paddedEpisodeNumber}.jpg`,
      duration: '11:00',
      ageRating: 'L',
      categoryId: STRANGE_GUMBALL_CATEGORY_ID,
      subcategoryId: STRANGE_GUMBALL_SEASON_2_ID,
      category: STRANGE_GUMBALL_CATEGORY_ID,
      description: '',
      videoUrl,
    };
}),

{
    id: 'yt-vUNWuC18KsM',
    title: TURMA_DA_MONICA_MOVIE_TITLE,
    externalThumbnail: 'https://drive.google.com/thumbnail?id=1ZdacilAHAS7O5_lz4uywoKkhIPyQzDY6&sz=w480',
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
    externalThumbnail: 'https://archive.org/services/img/zica-e-os-camaleoes',
    duration: '11:00',
    ageRating: '10',
    categoryId: ZICA_CATEGORY_ID,
    subcategoryId: ZICA_SEASON_1_ID,
    category: ZICA_CATEGORY_ID,
    description: '',
    videoUrl: 'https://archive.org/download/zica-e-os-camaleoes/Epis%C3%B3dio%2001%20-%20Sempre%20%C3%80s%20Segundas.mp4',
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
    videoUrl: `https://archive.org/download/zicaeoscamaleoestemporada1_202509/${encodeURIComponent(fileName)}`,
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
    videoUrl: index === 0
      ? 'https://pomf2.lain.la/f/rndvwoa8.mp4'
      : `https://archive.org/download/zica-e-os-camaleoes/${encodeURIComponent(fileName)}`,
  };
}),

...MUNDO_TORAJO_SEASON_3_EPISODES.map(([youtubeId, title]) => ({
  id: `yt-mundo-torajo-s03-${youtubeId}`,
  title,
  externalThumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
  duration: '--:--',
  ageRating: '10',
  categoryId: MUNDO_TORAJO_CATEGORY_ID,
  subcategoryId: MUNDO_TORAJO_SEASON_3_ID,
  category: MUNDO_TORAJO_CATEGORY_ID,
  description: '',
  videoUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
  youtubeId,
})),

...MUNDO_TORAJO_SEASON_4_EPISODES.map(([youtubeId, title]) => ({
  id: `yt-mundo-torajo-s04-${youtubeId}`,
  title,
  externalThumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
  duration: '--:--',
  ageRating: '10',
  categoryId: MUNDO_TORAJO_CATEGORY_ID,
  subcategoryId: MUNDO_TORAJO_SEASON_4_ID,
  category: MUNDO_TORAJO_CATEGORY_ID,
  description: '',
  videoUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
  youtubeId,
})),

...TURMA_BATATINHA_SEASONS.flatMap((season, seasonIndex) =>
  season.episodes.map(([youtubeId, title], episodeIndex) => ({
    id: `yt-turma-batatinha-s${seasonIndex + 1}e${String(episodeIndex + 1).padStart(2, '0')}`,
    title,
    externalThumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
    duration: '--:--',
    ageRating: '10',
    categoryId: TURMA_BATATINHA_CATEGORY_ID,
    subcategoryId: season.id,
    category: TURMA_BATATINHA_CATEGORY_ID,
    description: '',
    videoUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
    youtubeId,
  })),
),

...([
  ['yCavVUsSg3I', 'A DOCE VERDADE', TURMA_BATATINHA_CONFLICTS_SEASON_1_ID],
  ['vNeWxj1rLUg', 'A DOCE VERDADE! - Parte 2', TURMA_BATATINHA_CONFLICTS_SEASON_1_ID],
] as const).map(([youtubeId, title, subcategoryId], index) => ({
  id: `yt-turma-batatinha-conflitos-s01e${String(index + 1).padStart(2, '0')}`,
  title,
  externalThumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
  duration: '--:--',
  ageRating: '10',
  categoryId: TURMA_BATATINHA_CONFLICTS_CATEGORY_ID,
  subcategoryId,
  category: TURMA_BATATINHA_CONFLICTS_CATEGORY_ID,
  description: '',
  videoUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
  youtubeId,
})),

...([
  ['pu49usWjg28', 'O RETORNO', TURMA_BATATINHA_CONFLICTS_SEASON_2_ID],
  ['m78aL-CCYSo', 'CONSEQUÊNCIAS', TURMA_BATATINHA_CONFLICTS_SEASON_2_ID],
  ['Zi3OY5n6u8Y', 'Episódio 3', TURMA_BATATINHA_CONFLICTS_SEASON_2_ID],
] as const).map(([youtubeId, title, subcategoryId], index) => ({
  id: `yt-turma-batatinha-conflitos-s02e${String(index + 1).padStart(2, '0')}`,
  title,
  externalThumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
  duration: '--:--',
  ageRating: '10',
  categoryId: TURMA_BATATINHA_CONFLICTS_CATEGORY_ID,
  subcategoryId,
  category: TURMA_BATATINHA_CONFLICTS_CATEGORY_ID,
  description: '',
  videoUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
  youtubeId,
})),

...UNDER_UNDERGROUNDS_SEASON_1_EPISODES.map(([youtubeId, title], index) => {
  const episodeNumber = String(index + 1).padStart(2, '0');
  return {
    id: `yt-under-undergrounds-s01e${episodeNumber}-${youtubeId}`,
    title,
    externalThumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
    duration: '--:--',
    ageRating: 'L',
    categoryId: UNDER_UNDERGROUNDS_CATEGORY_ID,
    subcategoryId: UNDER_UNDERGROUNDS_SEASON_1_ID,
    category: UNDER_UNDERGROUNDS_CATEGORY_ID,
    description: '',
    videoUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
    youtubeId,
  };
}),

...DARWIN_YEARBOOK_EPISODES.map(([youtubeId, title, duration], index) => ({
  id: `yt-darwin-yearbook-s01e${String(index + 1).padStart(2, '0')}`,
  title,
  externalThumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
  duration,
  ageRating: 'L',
  categoryId: DARWIN_YEARBOOK_CATEGORY_ID,
  subcategoryId: DARWIN_YEARBOOK_SEASON_1_ID,
  category: DARWIN_YEARBOOK_CATEGORY_ID,
  description: 'Darwin recebe a missão de criar o anuário da Escola de Elmore! Em busca das melhores fotos de seus colegas, ele relembra momentos hilários, situações constrangedoras e as aventuras mais absurdas que já aconteceram em Elmore.',
  videoUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
  youtubeId,
})),

...GUMBALL_CHRONICLES_EPISODES.map(([episodeNumber, title, videoUrl]) => ({
  id: `lain-gumball-chronicles-s01e${String(episodeNumber).padStart(2, '0')}`,
  title,
  externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/gumball-chronicles-s01e${String(episodeNumber).padStart(2, '0')}.jpg`,
  duration: '--:--',
  ageRating: 'L',
  categoryId: GUMBALL_CHRONICLES_CATEGORY_ID,
  subcategoryId: GUMBALL_CHRONICLES_SEASON_1_ID,
  category: GUMBALL_CHRONICLES_CATEGORY_ID,
  description: '',
  videoUrl,
})),

...APENAS_UM_SHOW_SEASON_2_EPISODE_TITLES.map((title, index) => {
  const episodeNumber = index + 1;
  return {
    id: `apenas-um-show-s02e${String(episodeNumber).padStart(2, '0')}`,
    title,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/apenas-um-show-s02e${String(episodeNumber).padStart(2, '0')}.jpg`,
    duration: '--:--',
    ageRating: '10',
    categoryId: APENAS_UM_SHOW_CATEGORY_ID,
    subcategoryId: APENAS_UM_SHOW_SEASON_2_ID,
    category: APENAS_UM_SHOW_CATEGORY_ID,
    description: '',
    videoUrl: `https://visiontv.shop/series/340569/452831/${71900 + episodeNumber}.mp4`,
  };
}),

...HORA_DE_AVENTURA_SEASON_1_EPISODES.map(([episodeNumber, title, videoUrl]) => ({
  id: `pomf-hora-de-aventura-s01e${String(episodeNumber).padStart(2, '0')}`,
  title,
  externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/hora-de-aventura-s01e${String(episodeNumber).padStart(2, '0')}.jpg`,
  duration: '--:--',
  ageRating: '10',
  categoryId: HORA_DE_AVENTURA_CATEGORY_ID,
  subcategoryId: HORA_DE_AVENTURA_SEASON_1_ID,
  category: HORA_DE_AVENTURA_CATEGORY_ID,
  description: '',
  videoUrl,
})),

...ATTACK_ON_TITAN_SEASON_1_EPISODES.map((videoUrl, index) => {
  const episodeNumber = index + 1;
  return {
    id: `attack-on-titan-s01e${String(episodeNumber).padStart(2, '0')}`,
    title: `Episódio ${episodeNumber}`,
    externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/attack-on-titan-s01e${String(episodeNumber).padStart(2, '0')}-frame.jpg`,
    duration: '--:--',
    ageRating: '16',
    categoryId: ATTACK_ON_TITAN_CATEGORY_ID,
    subcategoryId: ATTACK_ON_TITAN_SEASON_1_ID,
    category: ATTACK_ON_TITAN_CATEGORY_ID,
    description: '',
    videoUrl,
  };
}),

...DC_SUPER_HERO_GIRLS_SEASON_1_EPISODE_URLS.map(([episodeNumber, videoUrl]) => ({
  id: `pomf-dc-super-hero-girls-s01e${String(episodeNumber).padStart(2, '0')}`,
  title: DC_SUPER_HERO_GIRLS_SEASON_1_EPISODE_TITLES[episodeNumber - 1],
  externalThumbnail: `${import.meta.env.BASE_URL}thumbnails/dc-super-hero-girls-s01e${String(episodeNumber).padStart(2, '0')}.jpg`,
  duration: '--:--',
  ageRating: 'L',
  categoryId: DC_SUPER_HERO_GIRLS_CATEGORY_ID,
  subcategoryId: DC_SUPER_HERO_GIRLS_SEASON_1_ID,
  category: DC_SUPER_HERO_GIRLS_CATEGORY_ID,
  description: '',
  videoUrl,
})),

].map(video => {
  const season1Episode = video.id.match(/^filegarden-gumball-s01e(\d{2})$/)?.[1];
  const season3Episode = video.id.match(/^archive-gumball-s03e(\d{2})$/)?.[1];
  const season4Episode = video.id.match(/^archive-gumball-s04e(\d{2})$/)?.[1];
  const season5Episode = video.id.match(/^archive-gumball-s05e(\d{2})$/)?.[1];
  const replacementUrl = season1Episode
    ? GUMBALL_SEASON_1_REPLACEMENT_URLS[season1Episode]
    : season3Episode
      ? GUMBALL_SEASON_3_REPLACEMENT_URLS[season3Episode]
      : season4Episode
        ? GUMBALL_SEASON_4_REPLACEMENT_URLS[season4Episode]
        : season5Episode
          ? GUMBALL_SEASON_5_REPLACEMENT_URLS[season5Episode]
          : undefined;
  return replacementUrl ? { ...video, videoUrl: replacementUrl } : video;
});

const CARTOON_NETWORK_BR_URL = 'https://cdn-1.netplaygo.com.br/CARTOON_NETWORK/tracks-v1a1/mono.m3u8';
const CARTOON_NETWORK_PK_URL = 'https://vodzong.mjunoon.tv:8087/streamtest/cartoon-network-87/live/87H/chunks.m3u8';
const CARTOON_NETWORK_ASIA_URL = 'https://cdn4.skygo.mn/live/disk1/Cartoon_Network/HLSv3-FTA/Cartoon_Network.m3u8';
const REAL_TV_CHANNELS: Video[] = [
  {
    id: 'real-channel-boing-hd-italy',
    title: 'Boing HD',
    duration: 'Ao vivo',
    ageRating: 'Livre',
    category: 'Canais reais',
    description: 'Transmissão ao vivo do canal Boing HD, da Itália.',
    videoUrl: 'https://boing.akamaized.net/6380392800112/eu-central-1/6284318116001/eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJob3N0Ijoib3dwbnN1LmVncmVzcy5haGc3NmwiLCJhY2NvdW50X2lkIjoiNjI4NDMxODExNjAwMSIsImVobiI6ImJvaW5nLmFrYW1haXplZC5uZXQiLCJpc3MiOiJibGl2ZS1wbGF5YmFjay1zb3VyY2UtYXBpIiwic3ViIjoicGF0aG1hcHRva2VuIiwiYXVkIjpbIjYyODQzMTgxMTYwMDEiXSwianRpIjoiNjM4MDM5MjgwMDExMiJ9.0RWQ0yZrauU0cHSnbpBYhgyRPeq1Lyw6nOn_fo7_cg0/playlist-hls.m3u8',
    externalThumbnail: 'https://www.boingtv.it/favicon.ico',
    realChannelCountry: 'Itália',
  },
  {
    id: 'real-channel-cartoon-network-brasil',
    title: 'Cartoon Network',
    duration: 'Ao vivo',
    ageRating: 'Livre',
    category: 'Canais reais',
    description: 'Cartoon Network em diferentes feeds internacionais.',
    videoUrl: CARTOON_NETWORK_BR_URL,
    externalThumbnail: `${import.meta.env.BASE_URL}cover-fallback.svg`,
    realChannelCountry: 'Brasil',
    realChannelVariants: [
      { country: 'Brasil', videoUrl: CARTOON_NETWORK_BR_URL },
      { country: 'Paquistão', videoUrl: CARTOON_NETWORK_PK_URL },
      { country: 'Ásia', videoUrl: CARTOON_NETWORK_ASIA_URL },
      { country: 'Turquia', videoUrl: 'https://yayin2.canlitv.fun/live/cartoon-network.stream/playlist.m3u8?hash=52bd4730234d141e051826eede7104fa' },
      { country: 'Rússia', videoUrl: 'https://uk-01.smotret-televizor.sbs/live/t9avDuis3Woo16zm.m3u8' },
    ],
  },
  {
    id: 'real-channel-discovery-kids-brasil',
    title: 'Discovery Kids',
    duration: 'Ao vivo',
    ageRating: 'Livre',
    category: 'Canais reais',
    description: 'Transmissão ao vivo do Discovery Kids Brasil.',
    videoUrl: 'https://cdn-1.netplaygo.com.br/DISCOVERY_KIDS/tracks-v1a1/mono.ts.m3u8',
    externalThumbnail: `${import.meta.env.BASE_URL}cover-fallback.svg`,
    realChannelCountry: 'Brasil',
  },
  {
    id: 'real-channel-tooncast-brasil',
    title: 'Tooncast',
    duration: 'Ao vivo',
    ageRating: 'Livre',
    category: 'Canais reais',
    description: 'Transmissão ao vivo do Tooncast.',
    videoUrl: 'https://cdn-1.netplaygo.com.br/TOONCAST/tracks-v2a1/mono.ts.m3u8',
    externalThumbnail: `${import.meta.env.BASE_URL}cover-fallback.svg`,
    realChannelCountry: 'Brasil',
  },
  {
    id: 'real-channel-cartoonito-brasil',
    title: 'Cartoonito',
    duration: 'Ao vivo',
    ageRating: 'Livre',
    category: 'Canais reais',
    description: 'Transmissão ao vivo do Cartoonito Brasil.',
    videoUrl: 'https://cdn-1.netplaygo.com.br/CARTOONITO/tracks-v2a1/mono.ts.m3u8',
    externalThumbnail: `${import.meta.env.BASE_URL}cover-fallback.svg`,
    realChannelCountry: 'Brasil',
    realChannelVariants: [
      { country: 'Brasil', videoUrl: 'https://cdn-1.netplaygo.com.br/CARTOONITO/tracks-v2a1/mono.ts.m3u8' },
      { country: 'Itália', videoUrl: 'https://boing.akamaized.net/6380673432112/eu-central-1/6284318116001/eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJob3N0Ijoib3dwbnN1LmVncmVzcy5haGc3NmwiLCJhY2NvdW50X2lkIjoiNjI4NDMxODExNjAwMSIsImVobiI6ImJvaW5nLmFrYW1haXplZC5uZXQiLCJpc3MiOiJibGl2ZS1wbGF5YmFjay1zb3VyY2UtYXBpIiwic3ViIjoicGF0aG1hcHRva2VuIiwiYXVkIjpbIjYyODQzMTgxMTYwMDEiXSwianRpIjoiNjM4MDY3MzQzMjExMiJ9.WACYETOZxZYmZHRpxwRrATxVZQBdSoeaWdfhtLKx1kI/playlist-hls.m3u8' },
      { country: 'CEE - Europa Central e Oriental', videoUrl: 'https://rundle.tv/proxy5.php?src=https://flash1.bogulus1.cfd/bomer/usergenrx2c86jey.m3u8' },
    ],
  },
  {
    id: 'real-channel-nickelodeon-brasil',
    title: 'Nickelodeon Brasil',
    duration: 'Ao vivo',
    ageRating: 'Livre',
    category: 'Canais reais',
    description: 'Transmissão ao vivo do Nickelodeon Brasil.',
    videoUrl: 'https://stmv2.srvif.com/nicktoons/nicktoons/playlist.m3u8',
    externalThumbnail: `${import.meta.env.BASE_URL}cover-fallback.svg`,
    realChannelCountry: 'Brasil',
  },
  {
    id: 'real-channel-nick-jr-latino-espanol',
    title: 'Nick Jr. Latino',
    duration: 'Ao vivo',
    ageRating: 'Livre',
    category: 'Canais reais',
    description: 'Transmissão do Nick Jr. em espanhol latino.',
    videoUrl: 'https://streaming.onnethn.com/NICK_JR/tracks-v1a1/mono.ts.m3u8',
    externalThumbnail: `${import.meta.env.BASE_URL}cover-fallback.svg`,
    realChannelCountry: 'América Latina · espanhol',
  },
];

const CATEGORIES: Category[] = [
  { id: ATTACK_ON_TITAN_CATEGORY_ID, name: ATTACK_ON_TITAN_CATEGORY_ID },
  { id: ATTACK_ON_TITAN_SEASON_1_ID, name: 'Temporada 1', parentId: ATTACK_ON_TITAN_CATEGORY_ID },
  { id: HORA_DE_AVENTURA_CATEGORY_ID, name: HORA_DE_AVENTURA_CATEGORY_ID },
  { id: HORA_DE_AVENTURA_SEASON_1_ID, name: 'Temporada 1', parentId: HORA_DE_AVENTURA_CATEGORY_ID },
  { id: APENAS_UM_SHOW_CATEGORY_ID, name: APENAS_UM_SHOW_CATEGORY_ID },
  { id: APENAS_UM_SHOW_SEASON_1_ID, name: 'Temporada 1', parentId: APENAS_UM_SHOW_CATEGORY_ID },
  { id: APENAS_UM_SHOW_SEASON_2_ID, name: 'Temporada 2', parentId: APENAS_UM_SHOW_CATEGORY_ID },
  { id: THE_LOUD_HOUSE_CATEGORY_ID, name: THE_LOUD_HOUSE_CATEGORY_ID },
  { id: THE_LOUD_HOUSE_SEASON_1_ID, name: 'Temporada 1', parentId: THE_LOUD_HOUSE_CATEGORY_ID },
  { id: UNDER_CHIBI_CATEGORY_ID, name: UNDER_CHIBI_CATEGORY_ID },
  { id: UNDER_CHIBI_SEASON_1_ID, name: 'Temporada 1', parentId: UNDER_CHIBI_CATEGORY_ID },
  { id: MURDER_DRONES_CATEGORY_ID, name: MURDER_DRONES_CATEGORY_ID },
  { id: MURDER_DRONES_SEASON_1_ID, name: 'Temporada 1', parentId: MURDER_DRONES_CATEGORY_ID },
  { id: DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID, name: DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID },
  { id: DIGITAL_CIRCUS_SIDESHOW_SEASON_1_ID, name: 'Temporada 1', parentId: DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID },
  { id: DARWIN_YEARBOOK_CATEGORY_ID, name: DARWIN_YEARBOOK_CATEGORY_ID },
  { id: DARWIN_YEARBOOK_SEASON_1_ID, name: 'Temporada 1', parentId: DARWIN_YEARBOOK_CATEGORY_ID },
  { id: UNDER_UNDERGROUNDS_CATEGORY_ID, name: UNDER_UNDERGROUNDS_CATEGORY_ID },
  { id: UNDER_UNDERGROUNDS_SEASON_1_ID, name: UNDER_UNDERGROUNDS_SEASON_1_ID, parentId: UNDER_UNDERGROUNDS_CATEGORY_ID },
  { id: TURMA_BATATINHA_CATEGORY_ID, name: TURMA_BATATINHA_CATEGORY_ID },
  { id: TURMA_BATATINHA_SEASON_1_ID, name: TURMA_BATATINHA_SEASON_1_ID, parentId: TURMA_BATATINHA_CATEGORY_ID },
  { id: TURMA_BATATINHA_SEASON_2_ID, name: TURMA_BATATINHA_SEASON_2_ID, parentId: TURMA_BATATINHA_CATEGORY_ID },
  { id: TURMA_BATATINHA_SEASON_3_ID, name: TURMA_BATATINHA_SEASON_3_ID, parentId: TURMA_BATATINHA_CATEGORY_ID },
  { id: TURMA_BATATINHA_CONFLICTS_CATEGORY_ID, name: TURMA_BATATINHA_CONFLICTS_CATEGORY_ID },
  { id: TURMA_BATATINHA_CONFLICTS_SEASON_1_ID, name: 'Temporada 1', parentId: TURMA_BATATINHA_CONFLICTS_CATEGORY_ID },
  { id: TURMA_BATATINHA_CONFLICTS_SEASON_2_ID, name: 'Temporada 2', parentId: TURMA_BATATINHA_CONFLICTS_CATEGORY_ID },
  { id: MUNDO_TORAJO_CATEGORY_ID, name: MUNDO_TORAJO_CATEGORY_ID },
  { id: MUNDO_TORAJO_SEASON_3_ID, name: MUNDO_TORAJO_SEASON_3_ID, parentId: MUNDO_TORAJO_CATEGORY_ID },
  { id: MUNDO_TORAJO_SEASON_4_ID, name: MUNDO_TORAJO_SEASON_4_ID, parentId: MUNDO_TORAJO_CATEGORY_ID },
  { id: 'Oswaldo', name: 'Oswaldo' },
  { id: DC_SUPER_HERO_GIRLS_CATEGORY_ID, name: DC_SUPER_HERO_GIRLS_CATEGORY_ID },
  { id: DC_SUPER_HERO_GIRLS_SEASON_1_ID, name: 'Temporada 1', parentId: DC_SUPER_HERO_GIRLS_CATEGORY_ID },
  { id: DC_SUPER_HERO_GIRLS_SEASON_2_ID, name: 'Temporada 2', parentId: DC_SUPER_HERO_GIRLS_CATEGORY_ID },
  { id: 'Oswaldo - Temporada 1', name: 'Oswaldo - Temporada 1', parentId: 'Oswaldo' },
  { id: OSWALDO_SEASON_2_ID, name: OSWALDO_SEASON_2_ID, parentId: 'Oswaldo' },
  { id: OSWALDO_SEASON_3_ID, name: OSWALDO_SEASON_3_ID, parentId: 'Oswaldo' },
  { id: OSWALDO_SEASON_4_ID, name: OSWALDO_SEASON_4_ID, parentId: 'Oswaldo' },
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
  { id: GUMBALL_CHRONICLES_CATEGORY_ID, name: GUMBALL_CHRONICLES_CATEGORY_ID },
  { id: GUMBALL_CHRONICLES_SEASON_1_ID, name: 'Temporada 1', parentId: GUMBALL_CHRONICLES_CATEGORY_ID },
  { id: STRANGE_GUMBALL_CATEGORY_ID, name: STRANGE_GUMBALL_CATEGORY_ID },
  {
    id: STRANGE_GUMBALL_SEASON_1_ID,
    name: STRANGE_GUMBALL_SEASON_1_ID,
    parentId: STRANGE_GUMBALL_CATEGORY_ID,
  },
  {
    id: STRANGE_GUMBALL_SEASON_2_ID,
    name: STRANGE_GUMBALL_SEASON_2_ID,
    parentId: STRANGE_GUMBALL_CATEGORY_ID,
  },
  {
    id: GUMBALL_SEASON_1_ID,
    name: GUMBALL_SEASON_1_ID,
    parentId: 'O Incrível Mundo de Gumball',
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
  {
    id: GUMBALL_SEASON_6_ID,
    name: GUMBALL_SEASON_6_ID,
    parentId: 'O Incrível Mundo de Gumball',
  },
];

const CATEGORY_COVER_IMAGES: Record<string, string> = {
  [ATTACK_ON_TITAN_CATEGORY_ID]: 'https://m.media-amazon.com/images/S/pv-target-images/c7f94605a557d4585dc3db8bb8941c05a0e6c67a316fe9b5da91728c13ebaadb.jpg',
  [DC_SUPER_HERO_GIRLS_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1zz8PVi76lCI0_PhIZBBKP3ctVelSaWiT&sz=w640',
  [HORA_DE_AVENTURA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1KPrkVXTU_vEVyVvzl0awC7a_toV0neGw&sz=w640',
  [APENAS_UM_SHOW_CATEGORY_ID]: APENAS_UM_SHOW_CATALOG_COVER,
  [THE_LOUD_HOUSE_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1LlStXUl0cffPigeOMIqqORUQ25o3CmDH&sz=w640',
  [UNDER_CHIBI_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1ZP_3FiFCXrsWzsE2n1HLulssW2mDudMp&sz=w640',
  [MURDER_DRONES_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1b6EUnWgur6cJyI6fJSm8jpXs8lB05f-1&sz=w640',
  [DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1GdnBirHpK1PJyz26lPhqOEYwyCXuLFhq&sz=w640',
  [DARWIN_YEARBOOK_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=10MQtdBZv7nNHxFHADJEO0GP4xSbKAhXn&sz=w640',
  [UNDER_UNDERGROUNDS_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=14OBt-aOgdbC3FLb1WOJhtZpkJuLrewTX&sz=w640',
  [TURMA_BATATINHA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1ZZwhUqaUDeX_y7ZqgAC1WzmbMPadSMlQ&sz=w640',
  [TURMA_BATATINHA_CONFLICTS_CATEGORY_ID]: TURMA_BATATINHA_CONFLICTS_CATALOG_COVER,
  [MUNDO_TORAJO_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1HpMaWA5avxOIKlOHwWWTciBM0_zwkLa2&sz=w640',
  [CARTOON_NETWORK_COLLECTION_ID]: 'https://drive.google.com/thumbnail?id=1sJJiBwPBQDLSaujOizxdAR3NaSoaFIg_&sz=w640',
  Oswaldo: 'https://drive.google.com/thumbnail?id=1CW_gy5bu7c_ISjByRK-fDTeDvdzRUuHV&sz=w640',
  [STRANGE_GUMBALL_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1iEvm1sMgYHO20bylR0nrnO-eyzT8LIwF&sz=w640',
  [ZICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1KGnWb9H5SRj2OwGGi4l_8PFsFkwpBMGP&sz=w640',
  'O Incrível Circo Digital': 'https://drive.google.com/thumbnail?id=1p09aGoHWJTfkenqP4DtXyagPQPDAVuqV&sz=w640',
  'O Incrível Mundo de Gumball': 'https://drive.google.com/thumbnail?id=1KuvDUK4I1-C6JA2ZrvOBHJ7OYTh6Z2Em&sz=w640',
  [GUMBALL_CHRONICLES_CATEGORY_ID]: GUMBALL_CHRONICLES_CATALOG_COVER,
  [TURMA_DA_MONICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1kmPlolUISYaP0ap2voRt1cIrdOGQLYdH&sz=w640',
};

const SERIES_HERO_IMAGES: Record<string, string> = {
  [ATTACK_ON_TITAN_CATEGORY_ID]: 'https://occ-0-2218-2219.1.nflxso.net/dnm/api/v6/6AYY37jfdO6hpXcMjf9Yu5cnmO0/AAAABaJlp9bRylRXLngIVYI6MnGDJF3Fg0V9jtgdHj80KMSXaPf-K-oieINZK6-oii5s97rClaLcm-L5Uupo7jVEBdLGFczMC5vanALX.jpg?r=54e',
  [DC_SUPER_HERO_GIRLS_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1s9asHSQbKzg8qiKPVNiYNkdDvsE0PzdT&sz=w640',
  [HORA_DE_AVENTURA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=14XejfYuvQdDACtjqQoBqTtysOVHqdhO8&sz=w640',
  [APENAS_UM_SHOW_CATEGORY_ID]: APENAS_UM_SHOW_HERO_COVER,
  [THE_LOUD_HOUSE_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=158ZY_IhNNfsuHDSxluxRwYt1Eem6oPZN&sz=w640',
  [UNDER_CHIBI_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1NtCek-yYdhyVketC8GGepgI5LdwoyxDD&sz=w640',
  [MURDER_DRONES_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1t4stKlqK3b69cwk4mGz-5b3Fo8UfU-J9&sz=w640',
  [DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1hLzzgs39hb7-I1KdrbiNIMhbjpGUvSGV&sz=w640',
  [DARWIN_YEARBOOK_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1OHisSUUPA6EtEJIyGJR6gExLBq4v2NIf&sz=w640',
  [UNDER_UNDERGROUNDS_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1o57G1kbD6TzOXmwqZaK1s9nn-sJm639n&sz=w640',
  [TURMA_BATATINHA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1bFTpilINM0c6tsUUyMHs-z8wl2TvJZZ7&sz=w640',
  [TURMA_BATATINHA_CONFLICTS_CATEGORY_ID]: TURMA_BATATINHA_CONFLICTS_HERO_COVER,
  [MUNDO_TORAJO_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=120qZBGmwhEjDYYKz4eKBOa6VGlCeNizm&sz=w640',
  Oswaldo: 'https://drive.google.com/thumbnail?id=1GGr5aBkqasMKH5h1JDHuSANzTC27Ps7Z&sz=w640',
  [STRANGE_GUMBALL_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1pAjgScj7ayJ1zW6yXIO5RoagXxtyCb_S&sz=w640',
  [ZICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=18hawppxwf7kBU49FfBlTrrjqTDTOcwYk&sz=w640',
  'O Incrível Circo Digital': 'https://drive.google.com/thumbnail?id=1A7bYFqgncJtL83BnsPZ8VnRNG6nLBC1i&sz=w640',
  'O Incrível Mundo de Gumball': 'https://drive.google.com/thumbnail?id=1Pgy2ZlGu6S8AMCPpOkXaI8u5Rswre4Hm&sz=w640',
  [GUMBALL_CHRONICLES_CATEGORY_ID]: GUMBALL_CHRONICLES_HERO_COVER,
  [TURMA_DA_MONICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1ZdacilAHAS7O5_lz4uywoKkhIPyQzDY6&sz=w640',
};

const CATEGORY_LOGOS: Record<string, string> = {
  [ATTACK_ON_TITAN_CATEGORY_ID]: 'https://static.wikia.nocookie.net/animeverso/images/e/e9/AOTRender.png/revision/latest/scale-to-width-down/600?cb=20240407005522&path-prefix=pt-br',
  [DC_SUPER_HERO_GIRLS_CATEGORY_ID]: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Dc_superhero_girls_logo.png/330px-Dc_superhero_girls_logo.png?utm_source=zgh.wikipedia.org&utm_campaign=index&utm_content=thumbnail',
  [HORA_DE_AVENTURA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1gI4MxCC9NYm7MVwp4PJ9Q_HpC-5kaITh&sz=w480',
  [APENAS_UM_SHOW_CATEGORY_ID]: APENAS_UM_SHOW_LOGO,
  [THE_LOUD_HOUSE_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1Ul6m_ypJeKNha9jcH1WpT91AcJ-n4435&sz=w480',
  [UNDER_CHIBI_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1h51RPyn7OakPOu5JZMps5I6lK4Ie2vH_&sz=w480',
  [MURDER_DRONES_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=15_EG5rBkbGKrK_RSfRjcL5unqIQaLMOt&sz=w480',
  [DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1DExtHNzLdFs7IaHi-Ox6BwMdy6qImSIS&sz=w480',
  [DARWIN_YEARBOOK_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1BXTG55tKrNwdzTJDe8LqV_TK9x0ooboT&sz=w480',
  [UNDER_UNDERGROUNDS_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1RCcb_O-q2ghDthVkpJAJBk-odVjRWBMS&sz=w480',
  [TURMA_BATATINHA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1EtrztwcBvRkz3Sk71CMNcutELLGWKh57&sz=w480',
  [TURMA_BATATINHA_CONFLICTS_CATEGORY_ID]: TURMA_BATATINHA_CONFLICTS_LOGO,
  [MUNDO_TORAJO_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1G0duZ66TduGunJbxcN7R15Mc2FnN3eIT&sz=w480',
  Oswaldo: 'https://drive.google.com/thumbnail?id=159TFW1Lub9nqMFDU_ZQR_Q9iu6FQCVdO&sz=w480',
  [STRANGE_GUMBALL_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1pnXDOMqtG4ZVYrY6plWztDa5DDFJ1jQe&sz=w480',
  [ZICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=14Jg1jjDTMDuYS6m5T7Gt1RRtCt9nUlPg&sz=w480',
  'O Incrível Circo Digital': 'https://drive.google.com/thumbnail?id=1cM73JzJYpw7-hVBEqW--A5NpQpSbm-uD&sz=w480',
  'O Incrível Mundo de Gumball': 'https://drive.google.com/thumbnail?id=1DNYvdJoX-o2cVg-YpmCyWZJbS0WIGFZ3&sz=w480',
  [GUMBALL_CHRONICLES_CATEGORY_ID]: GUMBALL_CHRONICLES_LOGO,
  [TURMA_DA_MONICA_CATEGORY_ID]: 'https://drive.google.com/thumbnail?id=1unQbqtLRoS4UzhfTsPjEECvz69MgPkf6&sz=w480',
};

const getLogoImageUrl = (url?: string) => {
  return url;
};

const SERIES_DESCRIPTIONS: Record<string, string> = {
  [ATTACK_ON_TITAN_CATEGORY_ID]: 'Em um mundo cercado por muralhas, Eren Yeager e seus amigos entram para a Tropa de Exploração após a humanidade sofrer um ataque devastador dos Titãs. A luta pela sobrevivência revela segredos sobre as criaturas e sobre a própria história da humanidade.',
  [ZICA_CATEGORY_ID]: 'Zica é uma garota de 14 anos criativa, alternativa e cheia de atitude que se sente em preto e branco em um mundo colorido. Entre os dramas da escola, conflitos familiares e a busca por sua própria identidade, ela encontra na música e no grafite sua principal forma de expressão — contando com os amigos de banda Gui e Batata e com os conselhos inusitados de seus três camaleões de estimação.',
  [HORA_DE_AVENTURA_CATEGORY_ID]: 'Finn, um garoto humano aventureiro, e Jake, seu melhor amigo e cão mágico capaz de esticar e mudar de forma, percorrem a mística Terra de Ooo em busca de missões heroicas. Entre salvar a Princesa Jujuba dos planos do Rei Gelado e explorar masmorras perigosas ao lado de figuras como a vampira Marceline e o videogame vivo BMO, a dupla transforma cada dia em uma aventura imprevisível.',
  [DC_SUPER_HERO_GIRLS_CATEGORY_ID]: 'Na Escola Secundária de Metrópolis, seis adolescentes extraordinárias tentam lidar com provas, amizades e crushes enquanto escondem um grande segredo: elas são as maiores defensoras da cidade. Juntas, Mulher-Maravilha, Supergirl, Batgirl, Bumblebee, Zatanna e Lanterna Verde unem suas forças e personalidades opostas para enfrentar supervilões e salvar o dia antes que o sinal da escola toque.',
  [GUMBALL_CHRONICLES_CATEGORY_ID]: 'Em As Crônicas de Gumball, a família Watterson e os moradores de Elmore se reúnem em oito episódios especiais que misturam cenas inéditas com os momentos mais hilários e absurdos das seis primeiras temporadas de O Incrível Mundo de Gumball. De mistérios assombrados e campanhas para presidente da escola até a árvore genealógica maluca dos Watterson, cada capítulo transforma lembranças clássicas em uma nova confusão.',
  [STRANGE_GUMBALL_CATEGORY_ID]: 'A família Watterson está de volta em O Mundo Maravilhosamente Estranho de Gumball! Na bizarra cidade de Elmore, onde a lógica nunca faz sentido, o gato azul Gumball e seu irmão peixe-dourado Darwin arrastam a irmã Anais, os pais Nicole e Richard e toda a vizinhança para confusões inéditas — desde enfrentar um império maligno de fast-food e uma inteligência artificial apaixonada até tentar impedir João Banana de usar calças.',
  [UNDER_UNDERGROUNDS_CATEGORY_ID]: 'Depois de ser expulso de sua banda por não ser considerado "descolado" o bastante, o guitarrista Heitor Villa-Lobos acaba caindo acidentalmente em um bueiro em obras e vai parar no Mundo Underground. Nesse universo subterrâneo habitado por criaturas mutantes peculiares, ele é acolhido por Layla, Bob e Lud, tornando-se o novo guitarrista da banda Os Under-Undergrounds enquanto busca um jeito de voltar para casa.',
  [DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID]: 'Derivada do fenômeno O Incrível Circo Digital, Digital Circus: Sideshow reúne Pomni, Jax, Ragatha, Gangle, Kinger, Zooble e o mestre de cerimônias Caine em sete episódios curtos e canônicos. A minissérie explora missões paralelas, bastidores e momentos inéditos da vida dos personagens antes, durante e depois da trama principal — sempre com o mesmo humor surreal e imprevisível.',
  [UNDER_CHIBI_CATEGORY_ID]: 'Derivada da animação brasileira Os Under-Undergrounds, Under Chibi transforma Heitor, Layla e o restante da banda em adoráveis versões chibi. Em episódios curtinhos e dinâmicos, o grupo encara situações do dia a dia — como ensaios caóticos e receitas improvisadas — sempre com muito humor, música e energia.',
  [MURDER_DRONES_CATEGORY_ID]: 'No exoplaneta congelado Copper 9, os humanos foram extintos e os robôs operários (Worker Drones) vivem escondidos atrás de portas blindadas para escapar dos Drones de Desmontagem — máquinas assassinas enviadas pela megacorporação JCJenson. Cansada de se esconder, a jovem e rebelde Uzi decide contra-atacar, mas acaba formando uma aliança improvável com N, um drone assassino atrapalhado e surpreendentemente amigável.',
  [THE_LOUD_HOUSE_CATEGORY_ID]: 'Lincoln Loud é um garoto de 11 anos que enfrenta um desafio diário nada fácil: ser o único menino em uma família com dez irmãs. Ao lado de seu melhor amigo, Clyde, ele bola planos mirabolantes para sobreviver à bagunça, disputar o único banheiro da casa e lidar com as personalidades explosivas de cada irmã — tudo com muito humor e confusão em família.',
  [APENAS_UM_SHOW_CATEGORY_ID]: 'Mordecai, um gaio-azul, e Rigby, um guaxinim, são dois melhores amigos de vinte e poucos anos que trabalham como zeladores em um parque local. O problema é que, toda vez que tentam matar serviço ou resolver um problema simples — como montar cadeiras ou comprar um sanduíche —, eles acabam desencadeando eventos bizarros, sobrenaturais e completamente fora de controle, para o desespero de seu chefe esquentadinho, Benson.',
  [DARWIN_YEARBOOK_CATEGORY_ID]: 'Darwin recebe a missão de criar o anuário da Escola de Elmore! Em busca das melhores fotos de seus colegas, ele relembra momentos hilários, situações constrangedoras e as aventuras mais absurdas que já aconteceram em Elmore.',
  [TURMA_BATATINHA_CATEGORY_ID]: 'Batatinha tem um grande objetivo: dominar o mundo! Ao lado de Kode, Sunny, Yuyu e Névoa, ela se envolve em aventuras malucas, enquanto segredos do passado e mistérios inesperados ameaçam mudar o destino de toda a turma.',
  [TURMA_BATATINHA_CONFLICTS_CATEGORY_ID]: 'A paz da Turma da Batatinha chega ao fim quando Doci invade o mundo da turma em busca de sua irmã, Batatinha, e de um poderoso cajado mágico. O reencontro logo se transforma em um confronto intenso, marcado por mágoas antigas, manipulação e feitiços fora de controle que colocam toda a turma em perigo.',
  [MUNDO_TORAJO_CATEGORY_ID]: 'Em um universo onde as frutas ganham vida, Torajo, Morajo, Zulmi, Linn e seus amigos se envolvem nas mais malucas confusões! Entre desafios, brincadeiras, rivalidades e mistérios, essa turma transforma qualquer situação em uma aventura completamente caótica e divertida',
  Oswaldo: 'Oswaldo é um pinguim em idade escolar, adotado e criado por pais humanos, que enfrenta seu maior desafio: sobreviver à escola. Viciado em cultura pop, ele conta com os melhores amigos Tobias e Leia para encarar professores rígidos, jogos de RPG que dão errado e projetos de ciências fora de controle.',
  'O Incrível Circo Digital': 'Pomni coloca um headset de realidade virtual e acorda presa em um circo digital, junto de outros jogadores que também não conseguem sair. Comandados por Caine, o apresentador, eles vivem aventuras malucas e coloridas enquanto tentam descobrir uma saída. Quanto mais o tempo passa, mais difícil fica manter a sanidade.',
  'O Incrível Mundo de Gumball': 'Gumball, um gato azul de 12 anos, e Darwin, seu irmão peixe-dourado com pernas, enfrentam as confusões da vida em Elmore, uma cidade onde animação 2D, 3D, stop-motion e live-action convivem em um humor completamente maluco.',
  [TURMA_DA_MONICA_CATEGORY_ID]: 'Quando uma invenção maluca do Franjinha sai do controle, a Turma da Mônica é lançada numa viagem por diferentes épocas da história. Mônica, Cebolinha, Cascão e Magali precisam se virar em cada nova era: enfrentar dinossauros na Pré-História, encontrar cavaleiros e castelos na Idade Média e esbarrar em personagens históricos famosos, sempre com muita confusão pelo caminho.',
};
const SERIES_RELEASE_YEARS: Record<string, number> = {
  [MUNDO_TORAJO_CATEGORY_ID]: 2023,
  [TURMA_BATATINHA_CATEGORY_ID]: 2024,
  [TURMA_BATATINHA_CONFLICTS_CATEGORY_ID]: 2025,
};

const OSWALDO_CATEGORY_ID = 'Oswaldo';
const GUMBALL_CATEGORY_ID = 'O Incrível Mundo de Gumball';
const GUMBALL_SEASON_2_ID = 'O Incrível Mundo de Gumball - Temporada 2';
const DIGITAL_CIRCUS_CATEGORY_ID = 'O Incrível Circo Digital';
const UPCOMING_CATALOG_ITEMS: UpcomingCatalogItem[] = [];
const SERIES_GENRES: Record<string, string[]> = {
  [ATTACK_ON_TITAN_CATEGORY_ID]: ['Anime', 'Ação', 'Aventura', 'Drama', 'Fantasia', 'Violência', 'Animação'],
  [HORA_DE_AVENTURA_CATEGORY_ID]: ['Aventura', 'Comédia', 'Fantasia', 'Infantil', 'Para família', 'Animação'],
  [APENAS_UM_SHOW_CATEGORY_ID]: ['Aventura', 'Comédia', 'Fantasia', 'Infantil', 'Para família', 'Animação'],
  [THE_LOUD_HOUSE_CATEGORY_ID]: ['Comédia', 'Infantil', 'Para família', 'Animação'],
  [UNDER_CHIBI_CATEGORY_ID]: ['Aventura', 'Comédia', 'Infantil', 'Para família', 'Animação'],
  [MURDER_DRONES_CATEGORY_ID]: ['Animação', 'Comédia', 'Ficção científica', 'Terror', 'Violência'],
  [DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID]: ['Aventura', 'Comédia', 'Fantasia', 'Ficção científica', 'Animação'],
  [DARWIN_YEARBOOK_CATEGORY_ID]: ['Animação', 'Comédia', 'Infantil'],
  [UNDER_UNDERGROUNDS_CATEGORY_ID]: ['Aventura', 'Comédia', 'Fantasia', 'Animação'],
  [TURMA_BATATINHA_CATEGORY_ID]: ['Comédia', 'Infantil', 'Para família', 'Animação'],
  [TURMA_BATATINHA_CONFLICTS_CATEGORY_ID]: ['Comédia', 'Drama', 'Para família', 'Animação'],
  [MUNDO_TORAJO_CATEGORY_ID]: ['Aventura', 'Comédia', 'Infantil', 'Para família', 'Animação'],
  [OSWALDO_CATEGORY_ID]: ['Aventura', 'Comédia', 'Infantil', 'Para família', 'Animação'],
  [DC_SUPER_HERO_GIRLS_CATEGORY_ID]: ['Ação', 'Aventura', 'Comédia', 'Infantil', 'Para família', 'Super-heróis', 'Animação'],
  [DIGITAL_CIRCUS_CATEGORY_ID]: ['Aventura', 'Comédia', 'Fantasia', 'Ficção científica', 'Animação'],
  [TURMA_DA_MONICA_CATEGORY_ID]: ['Aventura', 'Comédia', 'Infantil', 'Para família', 'Animação'],
  [ZICA_CATEGORY_ID]: ['Adolescente', 'Drama', 'Música', 'Animação'],
  [GUMBALL_CATEGORY_ID]: ['Aventura', 'Comédia', 'Fantasia', 'Infantil', 'Para família', 'Animação'],
  [GUMBALL_CHRONICLES_CATEGORY_ID]: ['Aventura', 'Comédia', 'Infantil', 'Para família', 'Animação'],
  [STRANGE_GUMBALL_CATEGORY_ID]: ['Aventura', 'Comédia', 'Fantasia', 'Infantil', 'Para família', 'Animação'],
};
const CATALOG_GENRE_ORDER = [
  'Para família', 'Infantil', 'Aventura', 'Comédia', 'Drama', 'Violência', 'Ação', 'Anime',
  'Fantasia', 'Ficção científica', 'Mistério', 'Música', 'Super-heróis', 'Terror', 'Adolescente', 'Animação',
];
const SERIES_IMDB_INFO: Record<string, string> = {
  [ATTACK_ON_TITAN_CATEGORY_ID]: '9.1',
  [HORA_DE_AVENTURA_CATEGORY_ID]: '8.7',
  [DC_SUPER_HERO_GIRLS_CATEGORY_ID]: '7.3',
  [MUNDO_TORAJO_CATEGORY_ID]: '8.6',
  [TURMA_BATATINHA_CATEGORY_ID]: '8.1',
  [TURMA_BATATINHA_CONFLICTS_CATEGORY_ID]: '8.1',
  [APENAS_UM_SHOW_CATEGORY_ID]: '8.6',
  [TURMA_DA_MONICA_CATEGORY_ID]: '7.3',
  [THE_LOUD_HOUSE_CATEGORY_ID]: '6.9',
  [MURDER_DRONES_CATEGORY_ID]: '7.4',
  [DIGITAL_CIRCUS_CATEGORY_ID]: '8.1',
  [DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID]: '8.0',
  [DARWIN_YEARBOOK_CATEGORY_ID]: '6.4',
  [UNDER_UNDERGROUNDS_CATEGORY_ID]: '7.8',
  [UNDER_CHIBI_CATEGORY_ID]: '7.8',
  [OSWALDO_CATEGORY_ID]: '7.9',
  [ZICA_CATEGORY_ID]: '8.6',
  [GUMBALL_CATEGORY_ID]: '8.4',
  [GUMBALL_CHRONICLES_CATEGORY_ID]: '6.9',
  [STRANGE_GUMBALL_CATEGORY_ID]: '8.5',
};
const OSWALDO_TRAILER: Video = {
  id: 'catbox-oswaldo-trailer',
  title: 'Trailer - Oswaldo',
  externalThumbnail: 'https://drive.google.com/thumbnail?id=1-5_QOaTvVnE2-WBroFaYdBNV04di5VSt&sz=w480',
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
const UNDER_UNDERGROUNDS_TRAILER: Video = {
  id: 'yt-under-undergrounds-trailer',
  title: 'Trailer - Os Under-Undergrounds',
  externalThumbnail: 'https://img.youtube.com/vi/DdUu_7RYtMM/hqdefault.jpg',
  duration: '--:--',
  ageRating: 'L',
  category: UNDER_UNDERGROUNDS_CATEGORY_ID,
  description: '',
  videoUrl: 'https://youtu.be/DdUu_7RYtMM',
  youtubeId: 'DdUu_7RYtMM',
};
const APENAS_UM_SHOW_TRAILER: Video = {
  id: 'yt-apenas-um-show-trailer',
  title: 'Trailer - Apenas um Show',
  externalThumbnail: 'https://img.youtube.com/vi/pnkeM5C-l-Q/hqdefault.jpg',
  duration: '--:--',
  ageRating: 'L',
  category: APENAS_UM_SHOW_CATEGORY_ID,
  description: '',
  videoUrl: 'https://youtu.be/pnkeM5C-l-Q',
  youtubeId: 'pnkeM5C-l-Q',
};
const HORA_DE_AVENTURA_TRAILER: Video = {
  id: 'yt-hora-de-aventura-trailer',
  title: 'Trailer - Hora de Aventura',
  externalThumbnail: 'https://img.youtube.com/vi/mng8cgO10vA/hqdefault.jpg',
  duration: '--:--',
  ageRating: 'L',
  category: HORA_DE_AVENTURA_CATEGORY_ID,
  description: '',
  videoUrl: 'https://youtu.be/mng8cgO10vA',
  youtubeId: 'mng8cgO10vA',
};
const SERIES_TRAILERS: Record<string, Video> = {
  [OSWALDO_CATEGORY_ID]: OSWALDO_TRAILER,
  [ZICA_CATEGORY_ID]: ZICA_TRAILER,
  [GUMBALL_CATEGORY_ID]: GUMBALL_TRAILER,
  [DIGITAL_CIRCUS_CATEGORY_ID]: DIGITAL_CIRCUS_TRAILER,
  [UNDER_UNDERGROUNDS_CATEGORY_ID]: UNDER_UNDERGROUNDS_TRAILER,
  [APENAS_UM_SHOW_CATEGORY_ID]: APENAS_UM_SHOW_TRAILER,
  [HORA_DE_AVENTURA_CATEGORY_ID]: HORA_DE_AVENTURA_TRAILER,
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

const isTvEpisodeAllowed = (video: Video) => {
  const excludedSeriesIds = [
    TURMA_DA_MONICA_CATEGORY_ID,
    THE_LOUD_HOUSE_CATEGORY_ID,
  ];
  if (!video.subcategoryId || !video.videoUrl || /^trailer\b/i.test(video.title.trim())) return false;
  if (isTemporarilyUnavailableEpisode(video)) return false;
  if (excludedSeriesIds.includes(video.categoryId)) return false;

  return true;
};

const LiveChannelPreview = ({ channel, onOpen }: { channel: Video; onOpen: (video: Video) => void }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [previewReady, setPreviewReady] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;

    let hls: Hls | null = null;
    const startPlayback = () => {
      element.play().then(() => setPreviewReady(true)).catch(() => setPreviewFailed(true));
    };

    if (/\.m3u8(?:[?#]|$)/i.test(channel.videoUrl) && Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, liveDurationInfinity: true, maxBufferLength: 8 });
      hls.loadSource(channel.videoUrl);
      hls.attachMedia(element);
      hls.on(Hls.Events.MANIFEST_PARSED, startPlayback);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) setPreviewFailed(true);
      });
    } else {
      element.src = channel.videoUrl;
      element.load();
      startPlayback();
    }

    return () => {
      hls?.destroy();
      element.pause();
      element.removeAttribute('src');
      element.load();
    };
  }, [channel.videoUrl]);

  return (
    <section className="mb-8 overflow-hidden rounded-3xl border border-border bg-card shadow-lg">
      <div className="relative aspect-video overflow-hidden bg-black">
        <video
          ref={videoRef}
          muted
          autoPlay
          playsInline
          preload="none"
          aria-label={`Prévia ao vivo de ${channel.title}`}
          className="h-full w-full object-contain"
          onLoadedData={() => setPreviewReady(true)}
          onError={() => setPreviewFailed(true)}
        />
        {!previewReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 text-sm text-white/80">
            {previewFailed ? 'Prévia indisponível' : 'Conectando à transmissão ao vivo…'}
          </div>
        )}
        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold tracking-wide text-white shadow-lg">
          <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> AO VIVO
        </span>
      </div>
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
        <div>
          <h3 className="text-xl font-bold text-foreground md:text-2xl">{channel.title} ao vivo</h3>
          <p className="mt-1 text-sm text-muted-foreground">{channel.realChannelCountry}</p>
        </div>
        <button
          type="button"
          onClick={() => onOpen(channel)}
          className="shrink-0 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary"
        >
          Ver canal
        </button>
      </div>
    </section>
  );
};

const Index = () => {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [selectedFlashGame, setSelectedFlashGame] = useState<{
    title: string;
    url: string;
    missingFiles?: string[];
  } | null>(null);
  const [selectedEmbeddedGame, setSelectedEmbeddedGame] = useState<{ title: string; url: string } | null>(null);
  const [currentPage, setCurrentPage] = useState<'home' | 'search' | 'favorites' | 'profiles' | 'tv' | 'games'>('profiles');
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
  const [tvPausedVideo, setTvPausedVideo] = useState<Video | null>(null);
  const [tvChannelId, setTvChannelId] = useState<string | null>(null);
  const [isTvPlayerVisible, setIsTvPlayerVisible] = useState(false);
  const [isTvBackgroundActive, setIsTvBackgroundActive] = useState(false);
  const [tvStartedPlayerIds, setTvStartedPlayerIds] = useState<string[]>([]);
  const scheduledTvPlayerIdsRef = useRef(new Set<string>());
  const [tvChannelStates, setTvChannelStates] = useState<Record<string, {
    playlist: Video[];
    videoId: string | null;
  }>>({});
  const [tvChannelPositions, setTvChannelPositions] = useState<Record<string, {
    videoId: string;
    position: number;
    duration: number;
  }>>({});

  const topCategories = CATEGORIES.filter(c => !c.parentId && !HIDDEN_CATALOG_CATEGORY_IDS.has(c.id));
  const upcomingCategoryItems: UpcomingCatalogItem[] = CATEGORIES
    .filter(category => !HIDDEN_CATALOG_CATEGORY_IDS.has(category.id))
    .filter(category => !mockVideos.some(video => category.parentId
      ? video.subcategoryId === category.id
      : video.categoryId === category.id))
    .map(category => {
      const parentName = category.parentId
        ? CATEGORIES.find(parent => parent.id === category.parentId)?.name ?? category.parentId
        : null;
      const seasonName = category.name.split(' - ').slice(-1)[0];
      return {
        id: `category-${category.id}`,
        title: parentName ? `${parentName} — ${seasonName}` : category.name,
        type: parentName ? 'Temporada' : 'Série',
        cover: CATEGORY_COVER_IMAGES[category.id]
          ?? (category.parentId ? CATEGORY_COVER_IMAGES[category.parentId] : undefined)
          ?? `${import.meta.env.BASE_URL}cover-fallback.svg`,
      };
    });
  const manualUpcomingItems = UPCOMING_CATALOG_ITEMS.filter(item => {
    if (!item.releaseDate) return true;
    const releaseTime = Date.parse(item.releaseDate);
    return Number.isNaN(releaseTime) || releaseTime > Date.now();
  });
  const upcomingCatalogItems = [...upcomingCategoryItems, ...manualUpcomingItems];
  const justReleasedItems = UPCOMING_CATALOG_ITEMS
    .filter(item => item.releaseDate && Number.isFinite(Date.parse(item.releaseDate)) && Date.parse(item.releaseDate) <= Date.now())
    .sort((a, b) => Date.parse(b.releaseDate!) - Date.parse(a.releaseDate!))
    .map(item => {
      const targetCategory = CATEGORIES.find(category => category.id === item.targetId);
      const targetVideo = mockVideos.find(video => video.id === item.targetId);
      const seriesId = targetCategory?.parentId ?? targetVideo?.categoryId ?? targetCategory?.id;
      const seriesCategory = seriesId ? CATEGORIES.find(category => category.id === seriesId) : undefined;
      return {
        id: seriesCategory?.id ?? item.targetId ?? item.id,
        name: seriesCategory?.name ?? item.title,
        cover: (seriesCategory && CATEGORY_COVER_IMAGES[seriesCategory.id]) ?? item.cover,
      };
    });
  const existingNoveltyItems = CATEGORIES
    .filter(category => !HIDDEN_CATALOG_CATEGORY_IDS.has(category.id))
    .filter(category => mockVideos.some(video => category.parentId
      ? video.subcategoryId === category.id
      : video.categoryId === category.id))
    .map(category => {
      const seriesCategory = category.parentId
        ? CATEGORIES.find(parent => parent.id === category.parentId) ?? category
        : category;
      return {
        id: seriesCategory.id,
        name: seriesCategory.name,
        cover: CATEGORY_COVER_IMAGES[seriesCategory.id]
          ?? `${import.meta.env.BASE_URL}cover-fallback.svg`,
      };
    });
  const noveltyItemIds = new Set<string>();
  const noveltyItems = [...justReleasedItems, ...existingNoveltyItems]
    .filter(item => {
      if (noveltyItemIds.has(item.id)) return false;
      noveltyItemIds.add(item.id);
      return true;
    })
    .slice(0, 8);
  const catalogGenreSections = CATALOG_GENRE_ORDER
    .map(genre => ({
      title: genre,
      categories: topCategories.filter(category => SERIES_GENRES[category.id]?.includes(genre)),
    }))
    .filter(section => section.categories.length > 0);
  const searchableCategories = [
    ...topCategories.filter(category => category.id !== ZICA_CATEGORY_ID && !TEMPORARILY_UNAVAILABLE_CATEGORY_IDS.has(category.id)),
    ...(CATEGORIES.find(category => category.id === ZICA_CATEGORY_ID) ? [CATEGORIES.find(category => category.id === ZICA_CATEGORY_ID)!] : []),
  ];
  const groupedTvChannels = [
    {
      id: 'gumball-channel',
      name: 'O Incrível Mundo de Gumball',
      categoryIds: [
        GUMBALL_CATEGORY_ID,
        STRANGE_GUMBALL_CATEGORY_ID,
        DARWIN_YEARBOOK_CATEGORY_ID,
        GUMBALL_CHRONICLES_CATEGORY_ID,
      ],
    },
    {
      id: 'digital-circus-channel',
      name: 'O Incrível Circo Digital',
      categoryIds: [DIGITAL_CIRCUS_CATEGORY_ID, DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID],
    },
    {
      id: 'turma-batatinha-channel',
      name: TURMA_BATATINHA_CATEGORY_ID,
      categoryIds: [TURMA_BATATINHA_CATEGORY_ID, TURMA_BATATINHA_CONFLICTS_CATEGORY_ID],
    },
    {
      id: 'under-undergrounds-channel',
      name: UNDER_UNDERGROUNDS_CATEGORY_ID,
      categoryIds: [UNDER_UNDERGROUNDS_CATEGORY_ID, UNDER_CHIBI_CATEGORY_ID],
    },
  ];
  const groupedCategoryIds = new Set(groupedTvChannels.flatMap(channel => channel.categoryIds));
  const tvChannels = [
    {
      id: 'all-series-channel',
      name: 'TV',
      categoryIds: [...new Set(mockVideos.filter(video =>
        isCatalogVideoVisible(video) && isTvEpisodeAllowed(video),
      ).map(video => video.categoryId))],
    },
    ...groupedTvChannels,
    ...topCategories
      .filter(category => !groupedCategoryIds.has(category.id))
      .map(category => ({ id: `channel-${category.id}`, name: category.name, categoryIds: [category.id] })),
  ].filter(channel => mockVideos.some(video =>
    channel.categoryIds.includes(video.categoryId) && isTvEpisodeAllowed(video),
  ));
  const selectedTvChannel = tvChannels.find(channel => channel.id === tvChannelId) ?? null;
  const featuredVideo = mockVideos.find(v => v.categoryId === 'O Incrível Circo Digital') ?? mockVideos[0];
  const subcategories = selectedCategoryId
    ? CATEGORIES.filter(c => c.parentId === selectedCategoryId)
    : [];
  const selectedSubcategory = selectedSubcategoryId
    ? CATEGORIES.find(c => c.id === selectedSubcategoryId) ?? null
    : null;
  const isMovieCategory = selectedCategoryId === TURMA_DA_MONICA_CATEGORY_ID;
  const getOrderedSeriesPlaylist = (categoryId: string) => mockVideos
    .map((video, originalIndex) => ({ video, originalIndex }))
    .filter(({ video }) => video.categoryId === categoryId && Boolean(video.subcategoryId))
    .sort((left, right) => {
      const getOrder = ({ video, originalIndex }: { video: Video; originalIndex: number }) => {
        const idMatch = video.id.match(/s(\d+)e(\d+)/i);
        const seasonMatch = video.subcategoryId?.match(/(?:season|temporada)\s*(\d+)/i);
        const episodeMatch = video.title.match(/\b(?:ep(?:is[oó]dio)?|e)\s*0*(\d+)\b/i);
        return {
          season: Number(idMatch?.[1] ?? seasonMatch?.[1] ?? Number.MAX_SAFE_INTEGER),
          episode: Number(idMatch?.[2] ?? episodeMatch?.[1] ?? originalIndex),
          originalIndex,
        };
      };
      const a = getOrder(left);
      const b = getOrder(right);
      return a.season - b.season || a.episode - b.episode || a.originalIndex - b.originalIndex;
    })
    .map(({ video }) => video);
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
  const seriesSeasons = selectedVideo?.categoryId
    ? CATEGORIES.filter(category => category.parentId === selectedVideo.categoryId)
        .map(season => ({
          id: season.id,
          name: season.name.startsWith(`${selectedVideo.categoryId} - `)
            ? season.name.slice(selectedVideo.categoryId.length + 3)
            : season.name,
          episodes: seriesVideos.filter(video => video.subcategoryId === season.id),
        }))
        .filter(season => season.episodes.length > 0 && !TEMPORARILY_UNAVAILABLE_SEASON_IDS.has(season.id))
    : [];
  const isFinalEpisodeOfSeries = Boolean(
    selectedVideo?.subcategoryId &&
      seriesVideos[seriesVideos.length - 1]?.id === selectedVideo.id,
  );
  const recommendedSeries = isFinalEpisodeOfSeries
    ? Object.entries(SERIES_TRAILERS).flatMap(([categoryId, trailerVideo]) => {
        if (categoryId === selectedVideo?.categoryId) return [];
        const category = CATEGORIES.find(item => item.id === categoryId);
        const firstEpisode = getOrderedSeriesPlaylist(categoryId)[0];
        if (!category || !firstEpisode) return [];
        return [{ name: category.name, video: firstEpisode, trailerVideo }];
      })
    : [];

  const getCoverForCategoryOrSubcategory = (id: string) => {
    if (CATEGORY_COVER_IMAGES[id]) return CATEGORY_COVER_IMAGES[id];
    const video = mockVideos.find(v => v.categoryId === id || v.subcategoryId === id);
    return video?.externalThumbnail ?? '';
  };

  const handleVideoSelect = (video: Video) => {
    if (video.subcategoryId) {
      setSelectedSubcategoryId(video.subcategoryId);
      setCurrentPlaylist(getOrderedSeriesPlaylist(video.categoryId));
    } else {
      setCurrentPlaylist([]);
    }
    if (currentPage === 'tv') {
      setTvPausedVideo(video);
    }
    setSelectedVideo(video);
  };

  const renderLiveChannelCard = (channel: Video) => (
    <LiveChannelPreview key={channel.id} channel={channel} onOpen={handleVideoSelect} />
  );

  const createRandomTvPlaylist = (channelCategoryIds: string[], avoidVideoId?: string) => {
    const shuffle = <T,>(items: T[]) => {
      const shuffled = [...items];
      for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
      }
      return shuffled;
    };
    const durationInSeconds = (duration: string) => {
      if (!duration || duration.includes('--')) return null;
      const parts = duration.split(':').map(part => Number.parseFloat(part));
      if (parts.some(part => !Number.isFinite(part))) return null;
      return parts.reduce((total, part) => total * 60 + part, 0);
    };

    const episodesBySeries = new Map<string, Video[]>();
    for (const episode of mockVideos.filter(video =>
      channelCategoryIds.includes(video.categoryId) && isTvEpisodeAllowed(video),
    )) {
      const seriesEpisodes = episodesBySeries.get(episode.categoryId) ?? [];
      seriesEpisodes.push(episode);
      episodesBySeries.set(episode.categoryId, seriesEpisodes);
    }

    const shortSeries = [...episodesBySeries.entries()].filter(([seriesId, episodes]) => {
      if (seriesId === GUMBALL_CATEGORY_ID || episodes.length < 5) return false;
      const knownDurations = episodes
        .map(episode => durationInSeconds(episode.duration))
        .filter((duration): duration is number => duration !== null && duration > 0);
      if (knownDurations.length === 0) return false;
      const averageDuration = knownDurations.length
        ? knownDurations.reduce((sum, duration) => sum + duration, 0) / knownDurations.length
        : 11 * 60;
      return averageDuration < 22 * 60;
    });
    const marathonSeriesId = shortSeries.length > 0 && Math.random() < 0.05
      ? shortSeries[Math.floor(Math.random() * shortSeries.length)][0]
      : null;

    const blocksBySeries = new Map<string, Video[][]>();
    for (const [seriesId, episodes] of shuffle([...episodesBySeries.entries()])) {
      let remainingEpisodes = shuffle(episodes);
      const knownDurations = episodes
        .map(episode => durationInSeconds(episode.duration))
        .filter((duration): duration is number => duration !== null && duration > 0);
      const averageDuration = knownDurations.length
        ? knownDurations.reduce((sum, duration) => sum + duration, 0) / knownDurations.length
        : 11 * 60;
      const isLongEpisodeSeries =
        seriesId !== MUNDO_TORAJO_CATEGORY_ID && averageDuration >= 22 * 60;
      const seriesBlocks: Video[][] = [];

      if (seriesId === marathonSeriesId && !isLongEpisodeSeries) {
        const marathon: Video[] = [];
        let marathonDuration = 0;
        for (const episode of remainingEpisodes) {
          const episodeDuration = durationInSeconds(episode.duration);
          if (episodeDuration === null || episodeDuration >= 22 * 60 || marathonDuration + episodeDuration > 59 * 60) continue;
          marathon.push(episode);
          marathonDuration += episodeDuration;
          if (marathonDuration >= 50 * 60) break;
        }
        if (marathon.length >= 4) {
          seriesBlocks.push(marathon);
          blocksBySeries.set(seriesId, seriesBlocks);
          continue;
        }
      }

      while (remainingEpisodes.length > 0) {
        const blockSize = isLongEpisodeSeries
          ? 1 + Math.floor(Math.random() * 2)
          : remainingEpisodes.length <= 3
            ? remainingEpisodes.length
            : remainingEpisodes.length === 4
              ? 2
              : 2 + Math.floor(Math.random() * 2);
        seriesBlocks.push(remainingEpisodes.splice(0, blockSize));
      }
      blocksBySeries.set(seriesId, seriesBlocks);
    }

    const episodes: Video[] = [];
    while ([...blocksBySeries.values()].some(blocks => blocks.length > 0)) {
      const activeSeries = shuffle([...blocksBySeries.entries()].filter(([, blocks]) => blocks.length > 0));
      for (const [, blocks] of activeSeries) episodes.push(...(blocks.shift() ?? []));
    }

    // Short channels get one shuffled rerun so they keep airing after their
    // first pass through the available episodes.
    if (episodes.length > 0 && episodes.length < 50) {
      const reruns = shuffle([...episodes]);
      if (reruns.length > 1 && reruns[0].id === episodes[episodes.length - 1].id) {
        [reruns[0], reruns[1]] = [reruns[1], reruns[0]];
      }
      episodes.push(...reruns);
    }

    const keepRequestedPairsTogether = (schedule: Video[]) => {
      const pairs: Array<{ categoryId: string; first: (episode: Video) => boolean; second: (episode: Video) => boolean }> = [
        {
          categoryId: GUMBALL_CATEGORY_ID,
          first: episode => episode.title === 'As Origens',
          second: episode => episode.title === 'As Origens Parte 2',
        },
        {
          categoryId: GUMBALL_CATEGORY_ID,
          first: episode => episode.title === 'O Desastre',
          second: episode => episode.title === 'A Reprise',
        },
        {
          categoryId: MUNDO_TORAJO_CATEGORY_ID,
          first: episode => episode.subcategoryId === MUNDO_TORAJO_SEASON_4_ID && episode.id === 'yt-mundo-torajo-s04-0Mts-P4yuyA',
          second: episode => episode.subcategoryId === MUNDO_TORAJO_SEASON_4_ID && episode.id === 'yt-mundo-torajo-s04--Z9ewLhb5CA',
        },
        {
          categoryId: TURMA_BATATINHA_CATEGORY_ID,
          first: episode => episode.id === 'yt-turma-batatinha-s3e08',
          second: episode => episode.id === 'yt-turma-batatinha-s3e09',
        },
      ];

      let nextSchedule = [...schedule];
      for (const pair of pairs) {
        const isPairMember = (episode: Video) => pair.first(episode) || pair.second(episode);
        const pairIndexes = nextSchedule
          .map((episode, index) => ({ episode, index }))
          .filter(({ episode }) => episode.categoryId === pair.categoryId && isPairMember(episode));
        if (pairIndexes.length === 0) continue;

        const firstEpisodes = pairIndexes
          .filter(({ episode }) => pair.first(episode))
          .map(({ episode }) => episode);
        const secondEpisodes = pairIndexes
          .filter(({ episode }) => pair.second(episode))
          .map(({ episode }) => episode);
        const pairedEpisodes = [];
        for (let index = 0; index < Math.min(firstEpisodes.length, secondEpisodes.length); index += 1) {
          pairedEpisodes.push(firstEpisodes[index], secondEpisodes[index]);
        }
        if (pairedEpisodes.length === 0) continue;

        const insertionIndex = pairIndexes[0].index;
        const pairIds = new Set(pairedEpisodes.map(episode => episode.id));
        const remainingSchedule = nextSchedule.filter(episode =>
          !(episode.categoryId === pair.categoryId && isPairMember(episode)) || !pairIds.has(episode.id),
        );
        remainingSchedule.splice(insertionIndex, 0, ...pairedEpisodes);
        nextSchedule = remainingSchedule;
      }

      // Keep every DC Super Hero Girls multi-part story together, in part order.
      // This handles two-, three-, and four-part stories without hard-coding episode numbers.
      const dcPartGroups = new Map<string, Map<number, Video[]>>();
      for (const episode of nextSchedule) {
        if (episode.categoryId !== DC_SUPER_HERO_GIRLS_CATEGORY_ID) continue;
        const match = episode.title.match(/^(.*?)\s*\(Parte\s*(\d+)\)$/i);
        if (!match) continue;
        const baseTitle = match[1].trim();
        const partNumber = Number(match[2]);
        const parts = dcPartGroups.get(baseTitle) ?? new Map<number, Video[]>();
        const occurrences = parts.get(partNumber) ?? [];
        occurrences.push(episode);
        parts.set(partNumber, occurrences);
        dcPartGroups.set(baseTitle, parts);
      }

      for (const parts of dcPartGroups.values()) {
        const orderedPartNumbers = [...parts.keys()].sort((left, right) => left - right);
        if (orderedPartNumbers.length < 2) continue;
        const groupedOccurrences: Video[][] = [];
        const occurrenceCount = Math.min(...orderedPartNumbers.map(part => parts.get(part)?.length ?? 0));
        for (let occurrence = 0; occurrence < occurrenceCount; occurrence += 1) {
          groupedOccurrences.push(orderedPartNumbers.map(part => parts.get(part)![occurrence]));
        }
        const groupedVideos = groupedOccurrences.flat();
        if (groupedVideos.length === 0) continue;
        const groupedReferences = new Set(groupedVideos);
        const firstIndex = nextSchedule.findIndex(episode => groupedReferences.has(episode));
        nextSchedule = nextSchedule.filter(episode => !groupedReferences.has(episode));
        nextSchedule.splice(firstIndex, 0, ...groupedVideos);
      }
      return nextSchedule;
    };

    let scheduledEpisodes = keepRequestedPairsTogether(episodes);

    // Keep a long, varied schedule while staying within the available catalog.
    const targetEpisodeCount = 200 + Math.floor(Math.random() * 101);
    if (scheduledEpisodes.length > targetEpisodeCount) scheduledEpisodes.length = targetEpisodeCount;

    if (scheduledEpisodes.length > 1 && scheduledEpisodes[0].id === avoidVideoId) {
      [scheduledEpisodes[0], scheduledEpisodes[1]] = [scheduledEpisodes[1], scheduledEpisodes[0]];
    }
    return scheduledEpisodes;
  };

  const warmYouTubePlayer = () => {
    void preloadYouTubeIframeApi().catch(loadError => {
      console.error('Falha ao preparar o player do YouTube:', loadError);
    });
  };

  const handleTvSelect = (
    channelId: string,
    outgoingPosition?: number,
    outgoingDuration?: number,
    outgoingChannelId?: string,
  ) => {
    const channel = tvChannels.find(candidate => candidate.id === channelId);
    if (!channel) return;
    const synchronizedStates: Record<string, { playlist: Video[]; videoId: string | null }> = {
      ...tvChannelStates,
    };
    const channelsToInitialize = [
      channel,
      ...tvChannels.filter(candidate => candidate.id !== channelId),
    ];
    for (const candidate of channelsToInitialize) {
      if (synchronizedStates[candidate.id]?.playlist.length) continue;
      const playlist = createRandomTvPlaylist(candidate.categoryIds, tvPausedVideo?.id);
      const firstEpisode = playlist[0];
      if (firstEpisode) {
        synchronizedStates[candidate.id] = {
          playlist,
          videoId: firstEpisode.id,
        };
      }
    }

    const channelState = synchronizedStates[channel.id];
    const playlist = channelState?.playlist ?? [];
    const selectedEpisode = playlist.find(video => video.id === channelState?.videoId)
      ?? playlist[0];
    if (!selectedEpisode) return;
    synchronizedStates[channel.id] = { playlist, videoId: selectedEpisode.id };
    setTvChannelStates(synchronizedStates);
    const allChannelIds = tvChannels.map(candidate => candidate.id);
    allChannelIds.forEach(channelId => scheduledTvPlayerIdsRef.current.add(channelId));
    setTvStartedPlayerIds(previous => {
      const nextIds = new Set(previous);
      allChannelIds.forEach(channelId => nextIds.add(channelId));
      return Array.from(nextIds);
    });
    setTvChannelPositions(previous => {
      const nextPositions = { ...previous };
      const previousChannelId = outgoingChannelId ?? tvChannelId;
      const previousChannelVideoId = previousChannelId
        ? synchronizedStates[previousChannelId]?.videoId
        : undefined;
      if (
        previousChannelId &&
        previousChannelVideoId &&
        outgoingPosition !== undefined &&
        Number.isFinite(outgoingPosition)
      ) {
        nextPositions[previousChannelId] = {
          videoId: previousChannelVideoId,
          position: Math.max(0, outgoingPosition),
          duration: outgoingDuration ?? nextPositions[previousChannelId]?.duration ?? 0,
        };
      }
      allChannelIds.forEach(channelId => {
        const channelState = synchronizedStates[channelId];
        const videoId = channelState?.videoId;
        if (videoId && !nextPositions[channelId]) {
          nextPositions[channelId] = { videoId, position: 0, duration: 0 };
        }
      });
      return nextPositions;
    });
    setTvChannelId(channel.id);
    setIsTvBackgroundActive(true);
    setCurrentPage('tv');
    setIsTvPlayerVisible(true);
    setSelectedCategoryId(null);
    setSelectedSubcategoryId(null);
    setCurrentPlaylist(playlist);
    setTvPausedVideo(selectedEpisode);
    setSelectedVideo(null);
  };

  const handlePageChange = (page: 'home' | 'search' | 'favorites' | 'profiles' | 'tv' | 'games') => {
    if (page === 'tv') {
      warmYouTubePlayer();
      setCurrentPage('tv');
      setIsTvPlayerVisible(false);
      return;
    }
    setCurrentPage(page);
  };

  const handleCategorySelect = (categoryId: string) => {
    if (HIDDEN_CATALOG_CATEGORY_IDS.has(categoryId) || TEMPORARILY_UNAVAILABLE_CATEGORY_IDS.has(categoryId)) return;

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
    if (TEMPORARILY_UNAVAILABLE_SEASON_IDS.has(subcategoryId)) return;
    const videos = mockVideos.filter(v => v.subcategoryId === subcategoryId);
    const parentCategoryId = CATEGORIES.find(category => category.id === subcategoryId)?.parentId;
    setSelectedSubcategoryId(subcategoryId);
    setCurrentPlaylist(parentCategoryId ? getOrderedSeriesPlaylist(parentCategoryId) : videos);
    setSelectedVideo(null);
  };

  const handleNoveltySelect = (itemId: string) => {
    const category = CATEGORIES.find(item => item.id === itemId);
    if (category?.parentId) {
      handleCategorySelect(category.parentId);
      handleSubcategorySelect(category.id);
      return;
    }
    if (category) {
      handleCategorySelect(category.id);
      return;
    }
    const video = mockVideos.find(item => item.id === itemId);
    if (video) handleVideoSelect(video);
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

  const handleTvPositionChange = useCallback((channelId: string, videoId: string, position: number, duration: number) => {
    setTvChannelPositions(previous => {
      const current = previous[channelId];
      if (
        current?.videoId === videoId &&
        Math.abs(current.position - position) < 1 &&
        current.duration === duration
      ) {
        return previous;
      }
      return {
        ...previous,
        [channelId]: { videoId, position, duration },
      };
    });
  }, []);

  const handleTvChannelEpisodeEnded = (channelId: string) => {
    const channelState = tvChannelStates[channelId];
    if (!channelState?.playlist.length) return;

    const currentIndex = channelState.playlist.findIndex(video => video.id === channelState.videoId);
    let playlist = channelState.playlist;
    let nextEpisode = currentIndex >= 0 ? playlist[currentIndex + 1] : undefined;
    if (!nextEpisode) {
      const channel = tvChannels.find(candidate => candidate.id === channelId);
      playlist = channel ? createRandomTvPlaylist(channel.categoryIds, channelState.videoId ?? undefined) : playlist;
      nextEpisode = playlist[0];
    }
    if (!nextEpisode) return;

    const nextState = {
      ...channelState,
      playlist,
      videoId: nextEpisode.id,
    };
    setTvChannelStates(previous => ({ ...previous, [channelId]: nextState }));
    setTvChannelPositions(previous => ({
      ...previous,
      [channelId]: { videoId: nextEpisode.id, position: 0, duration: 0 },
    }));
    if (tvChannelId === channelId) {
      setCurrentPlaylist(playlist);
      setTvPausedVideo(nextEpisode);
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
    warmYouTubePlayer();
    setCurrentProfile(profile);
    setCurrentPage('home');
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background transition-colors">
        {Object.entries(tvChannelStates)
          .filter(([channelId]) => tvStartedPlayerIds.includes(channelId))
          .map(([channelId, channelState]) => {
          const channelVideo = channelState.playlist.find(video => video.id === channelState.videoId);
          if (!channelVideo) return null;
            const playerKey = `${channelId}-${channelVideo.id}`;
          const isVisibleTvPlayer = currentPage === 'tv' && isTvPlayerVisible && tvChannelId === channelId;
          const isPipTvPlayer = isTvBackgroundActive && currentPage !== 'tv' && tvChannelId === channelId;
          const channelPosition = tvChannelPositions[channelId]?.videoId === channelVideo.id
            ? tvChannelPositions[channelId].position
            : 0;
          return (
            <div
              key={playerKey}
              className={isVisibleTvPlayer
                ? 'fixed inset-0 z-[100] bg-black'
                : isPipTvPlayer
                  ? 'fixed bottom-4 right-4 z-[110]'
                  : 'pointer-events-none fixed inset-0 z-0 opacity-0'}
              aria-hidden={!isVisibleTvPlayer && !isPipTvPlayer}
            >
              <VideoPlayer
                video={channelVideo}
                isTvMode
                isTvForeground={isVisibleTvPlayer}
                resumeTime={channelPosition}
                onPositionChange={(position, duration) => {
                  handleTvPositionChange(channelId, channelVideo.id, position, duration);
                }}
                isPipMode={isPipTvPlayer}
                onPipExpand={() => {
                  setCurrentPage('tv');
                  setIsTvPlayerVisible(true);
                }}
                onPipClose={() => {
                  setIsTvPlayerVisible(false);
                  setIsTvBackgroundActive(false);
                }}
                forceMuted={isPipTvPlayer ? Boolean(selectedVideo) : !isVisibleTvPlayer}
                tvSchedule={channelState.playlist}
                tvCurrentVideoId={channelVideo.id}
                tvChannels={tvChannels.map(({ id, name }) => ({ id, name }))}
                tvCurrentChannelId={channelId}
                onTvChannelSelect={handleTvSelect}
                onClose={() => {
                  setIsTvPlayerVisible(false);
                  setIsTvBackgroundActive(true);
                  setTvPausedVideo(channelVideo);
                }}
                relatedVideos={[]}
                onVideoSelect={handleVideoSelect}
                isFavorite={favorites.includes(channelVideo.id)}
                onToggleFavorite={() => toggleFavorite(channelVideo.id)}
                hasNextEpisode={channelState.playlist.findIndex(video => video.id === channelVideo.id) < channelState.playlist.length - 1}
                nextEpisode={channelState.playlist[channelState.playlist.findIndex(video => video.id === channelVideo.id) + 1]}
                onEnded={() => handleTvChannelEpisodeEnded(channelId)}
              />
            </div>
          );
        })}
        {!currentProfile ? (
          <ProfileManager
            onProfileSelect={handleProfileSelect}
          />
        ) : selectedVideo ? (
          <div className="min-h-screen bg-gray-900">
            <VideoPlayer 
              video={selectedVideo}
              onClose={() => setSelectedVideo(null)}
              relatedVideos={mockVideos
                .filter(v => isCatalogVideoVisible(v) && v.id !== selectedVideo.id)
                .slice(0, 4)}
              onVideoSelect={handleVideoSelect}
              isFavorite={favorites.includes(selectedVideo.id)}
              onToggleFavorite={() => toggleFavorite(selectedVideo.id)}
              hasNextEpisode={hasNextEpisode}
              nextEpisode={hasNextEpisode ? activePlaylist[selectedVideoIndex + 1] : undefined}
              seriesSeasons={seriesSeasons}
              recommendedSeries={recommendedSeries}
              realChannelOptions={REAL_TV_CHANNELS}
              onRealChannelSelect={channel => setSelectedVideo(channel)}
              onRealChannelVariantSelect={(country, videoUrl) => setSelectedVideo(current => current ? {
                ...current,
                realChannelCountry: country,
                videoUrl,
              } : current)}
              onEnded={handleVideoEnded}
            />
          </div>
        ) : (
          <>
            <Header 
              currentPage={currentPage}
              onPageChange={handlePageChange}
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
                      {REAL_TV_CHANNELS.filter(channel => channel.id === 'real-channel-cartoon-network-brasil').map(renderLiveChannelCard)}
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {CARTOON_NETWORK_SERIES
                          .filter(series => !HIDDEN_CATALOG_CATEGORY_IDS.has(series.id))
                          .map(series => {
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
                                  loading="lazy"
                                  decoding="async"
                                  src={cover}
                                  alt={series.name}
                                  onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                                  className="absolute inset-0 h-full w-full object-contain"
                                onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                              </div>
                              <div className="mt-4">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                  {CATEGORY_LOGOS[series.id] ? (
                                    <img
                                      loading="lazy"
                                      decoding="async"
                                      src={getLogoImageUrl(CATEGORY_LOGOS[series.id])}
                                      alt={series.name}
                                      className="h-auto max-h-10 max-w-48 object-contain object-left"
                                    onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                                  ) : series.name}
                                </h3>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                                  {formatEpisodeAvailability(videosCount)}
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
                      {REAL_TV_CHANNELS.filter(channel => channel.id === 'real-channel-nickelodeon-brasil' || channel.id === 'real-channel-nick-jr-latino-espanol').map(renderLiveChannelCard)}
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <button
                            onClick={() => handleCategorySelect(ZICA_CATEGORY_ID)}
                            className="group text-left"
                          >
                            <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={CATEGORY_COVER_IMAGES[ZICA_CATEGORY_ID]}
                                alt={ZICA_CATEGORY_ID}
                                onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                                className="absolute inset-0 h-full w-full object-contain"
                              onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                            </div>
                            <div className="mt-4">
                              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                {CATEGORY_LOGOS[ZICA_CATEGORY_ID] ? (
                                  <img
                                    loading="lazy"
                                    decoding="async"
                                    src={getLogoImageUrl(CATEGORY_LOGOS[ZICA_CATEGORY_ID])}
                                    alt={ZICA_CATEGORY_ID}
                                    className="h-auto max-h-10 max-w-48 object-contain object-left"
                                  onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                                ) : ZICA_CATEGORY_ID}
                              </h3>
                              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">26 episódios</p>
                            </div>
                          </button>
                        <button
                          onClick={() => handleCategorySelect(UNDER_UNDERGROUNDS_CATEGORY_ID)}
                          className="group text-left"
                        >
                          <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={CATEGORY_COVER_IMAGES[UNDER_UNDERGROUNDS_CATEGORY_ID]}
                              alt={UNDER_UNDERGROUNDS_CATEGORY_ID}
                              onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                          </div>
                          <div className="mt-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={getLogoImageUrl(CATEGORY_LOGOS[UNDER_UNDERGROUNDS_CATEGORY_ID])}
                                alt={UNDER_UNDERGROUNDS_CATEGORY_ID}
                                className="h-auto max-h-10 max-w-48 object-contain object-left"
                              onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                              {formatEpisodeAvailability(mockVideos.filter(video => video.categoryId === UNDER_UNDERGROUNDS_CATEGORY_ID).length)}
                            </p>
                          </div>
                        </button>
                        <button
                          onClick={() => handleCategorySelect(UNDER_CHIBI_CATEGORY_ID)}
                          className="group text-left"
                        >
                          <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={CATEGORY_COVER_IMAGES[UNDER_CHIBI_CATEGORY_ID]}
                              alt={UNDER_CHIBI_CATEGORY_ID}
                              onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                              onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }}
                            />
                          </div>
                          <div className="mt-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={getLogoImageUrl(CATEGORY_LOGOS[UNDER_CHIBI_CATEGORY_ID])}
                                alt={UNDER_CHIBI_CATEGORY_ID}
                                className="h-auto max-h-10 max-w-48 object-contain object-left"
                                onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }}
                              />
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                              {formatEpisodeAvailability(mockVideos.filter(video => video.categoryId === UNDER_CHIBI_CATEGORY_ID).length)}
                            </p>
                            <ImdbRating rating={SERIES_IMDB_INFO[UNDER_CHIBI_CATEGORY_ID]} className="mt-3" />
                          </div>
                        </button>
                        <button
                          type="button"
                          disabled={TEMPORARILY_UNAVAILABLE_CATEGORY_IDS.has(THE_LOUD_HOUSE_CATEGORY_ID)}
                          aria-disabled={TEMPORARILY_UNAVAILABLE_CATEGORY_IDS.has(THE_LOUD_HOUSE_CATEGORY_ID)}
                          onClick={() => handleCategorySelect(THE_LOUD_HOUSE_CATEGORY_ID)}
                          className="group cursor-not-allowed text-left opacity-75"
                        >
                          <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={CATEGORY_COVER_IMAGES[THE_LOUD_HOUSE_CATEGORY_ID]}
                              alt={THE_LOUD_HOUSE_CATEGORY_ID}
                              onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                              onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }}
                            />
                          </div>
                          <div className="mt-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={getLogoImageUrl(CATEGORY_LOGOS[THE_LOUD_HOUSE_CATEGORY_ID])}
                                alt={THE_LOUD_HOUSE_CATEGORY_ID}
                                className="h-auto max-h-10 max-w-48 object-contain object-left"
                                onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }}
                              />
                            </h3>
                            <span className="mt-2 inline-flex rounded-full border border-amber-400/60 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-400/15 dark:text-amber-300">
                              {'Indispon\u00edvel no momento'}
                            </span>
                            <ImdbRating rating={SERIES_IMDB_INFO[THE_LOUD_HOUSE_CATEGORY_ID]} className="mt-3" />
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
                              loading="lazy"
                              decoding="async"
                              src={CATEGORY_COVER_IMAGES[DIGITAL_CIRCUS_CATEGORY_ID]}
                              alt={DIGITAL_CIRCUS_CATEGORY_ID}
                              onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                          </div>
                          <div className="mt-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              {CATEGORY_LOGOS[DIGITAL_CIRCUS_CATEGORY_ID] ? (
                                <img
                                  loading="lazy"
                                  decoding="async"
                                  src={getLogoImageUrl(CATEGORY_LOGOS[DIGITAL_CIRCUS_CATEGORY_ID])}
                                  alt={DIGITAL_CIRCUS_CATEGORY_ID}
                                  className="h-auto max-h-10 max-w-48 object-contain object-left"
                                onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                              ) : DIGITAL_CIRCUS_CATEGORY_ID}
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                              {formatEpisodeAvailability(mockVideos.filter(video => video.categoryId === DIGITAL_CIRCUS_CATEGORY_ID).length)}
                            </p>
                          </div>
                        </button>
                        <button
                          onClick={() => handleCategorySelect(DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID)}
                          className="group text-left"
                        >
                          <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={CATEGORY_COVER_IMAGES[DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID]}
                              alt={DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID}
                              onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                          </div>
                          <div className="mt-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={getLogoImageUrl(CATEGORY_LOGOS[DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID])}
                                alt={DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID}
                                className="h-auto max-h-10 max-w-48 object-contain object-left"
                              onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                              {formatEpisodeAvailability(mockVideos.filter(video => video.categoryId === DIGITAL_CIRCUS_SIDESHOW_CATEGORY_ID).length)}
                            </p>
                          </div>
                        </button>
                        <button
                          onClick={() => handleCategorySelect(MURDER_DRONES_CATEGORY_ID)}
                          className="group text-left"
                        >
                          <div className="relative aspect-video overflow-hidden rounded-3xl border border-gray-200 bg-slate-100 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-700">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={CATEGORY_COVER_IMAGES[MURDER_DRONES_CATEGORY_ID]}
                              alt={MURDER_DRONES_CATEGORY_ID}
                              onLoad={event => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                          </div>
                          <div className="mt-4">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={getLogoImageUrl(CATEGORY_LOGOS[MURDER_DRONES_CATEGORY_ID])}
                                alt={MURDER_DRONES_CATEGORY_ID}
                                className="h-auto max-h-10 max-w-48 object-contain object-left"
                              onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                              {formatEpisodeAvailability(mockVideos.filter(video => video.categoryId === MURDER_DRONES_CATEGORY_ID).length)}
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
                          logo={getLogoImageUrl(CATEGORY_LOGOS['O Incrível Circo Digital'])}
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
                            loading="lazy"
                            decoding="async"
                            src={CATEGORY_COVER_IMAGES[CARTOON_NETWORK_COLLECTION_ID]}
                            alt=""
                            className="h-9 w-9 rounded-full object-cover"
                          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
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
                              loading="lazy"
                              decoding="async"
                              src={NICKELODEON_COLLECTION_COVER}
                              alt=""
                              className="h-9 w-9 rounded-full object-cover"
                            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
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
                              loading="lazy"
                              decoding="async"
                              src={GLITCH_COLLECTION_COVER}
                              alt=""
                              className="h-9 w-9 rounded-full object-cover"
                            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                            <span>Glitch</span>
                          </button>
                        </div>
                      </div>
                      {catalogGenreSections.length > 0 || upcomingCatalogItems.length > 0 ? (
                        <div className="space-y-10 px-4 py-6 md:px-8">
                          <div
                            role="note"
                            className="flex items-center gap-3 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100"
                          >
                            <span className="font-semibold">Aviso</span>
                            <p>{'Alguns t\u00edtulos podem estar indispon\u00edveis no momento.'}</p>
                          </div>
                          <UpcomingCatalogSection items={upcomingCatalogItems} />
                          {noveltyItems.length > 0 && (
                            <SeriesGenreCarousel
                              title="Novidades"
                              items={noveltyItems.map(item => ({
                                ...item,
                                unavailable: TEMPORARILY_UNAVAILABLE_CATEGORY_IDS.has(item.id),
                              }))}
                              onSelect={handleNoveltySelect}
                            />
                          )}
                          {catalogGenreSections.map(section => (
                            <SeriesGenreCarousel
                              key={section.title}
                              title={section.title}
                              items={section.categories.map(category => ({
                                id: category.id,
                                name: category.name,
                                cover: getCoverForCategoryOrSubcategory(category.id),
                                unavailable: TEMPORARILY_UNAVAILABLE_CATEGORY_IDS.has(category.id),
                              }))}
                              onSelect={handleCategorySelect}
                            />
                          ))}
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
                            loading="lazy"
                            decoding="async"
                            src={getLogoImageUrl(CATEGORY_LOGOS[selectedCategoryId])}
                            alt={CATEGORIES.find(c => c.id === selectedCategoryId)?.name ?? selectedCategoryId}
                            className="h-auto max-h-20 max-w-64 object-contain object-left"
                          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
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
                            const isUnavailable = TEMPORARILY_UNAVAILABLE_SEASON_IDS.has(sub.id);
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                disabled={isUnavailable}
                                aria-disabled={isUnavailable}
                                onClick={() => handleSubcategorySelect(sub.id)}
                                className={`group rounded-3xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 text-left shadow-sm transition ${isUnavailable ? 'cursor-not-allowed opacity-75' : 'hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md'}`}
                              >
                                <div className="relative aspect-video rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-700">
                                  {cover ? (
                                    <img
                                      loading="lazy"
                                      decoding="async"
                                      src={cover}
                                      alt={sub.name}
                                      onLoad={(event) => updateImageContainerAspectRatio(event.currentTarget)}
                                      className="absolute inset-0 h-full w-full object-contain"
                                    onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                                  ) : (
                                    <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
                                      Sem capa
                                    </div>
                                  )}
                                </div>
                                <div className="mt-4">
                                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{sub.name}</h3>
                                  {isUnavailable ? (
                                    <span className="mt-3 inline-flex rounded-full border border-amber-400/60 bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900 shadow-sm dark:bg-amber-400/15 dark:text-amber-300">
                                      {'Indispon\u00edvel no momento'}
                                    </span>
                                  ) : videosCount > 0 ? (
                                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                                      {videosCount} episódio{videosCount === 1 ? '' : 's'}
                                    </p>
                                  ) : (
                                    <span className="mt-3 inline-flex rounded-full border border-amber-400/60 bg-amber-100 px-4 py-2 text-lg font-extrabold uppercase tracking-wide text-amber-900 shadow-sm dark:bg-amber-400/15 dark:text-amber-300">
                                      Em breve
                                    </span>
                                  )}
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
                              loading="lazy"
                              decoding="async"
                              src={SERIES_HERO_IMAGES[selectedCategoryId] ?? getCoverForCategoryOrSubcategory(selectedCategoryId)}
                              alt={CATEGORIES.find(c => c.id === selectedCategoryId)?.name ?? selectedCategoryId}
                              onLoad={(event) => updateImageContainerAspectRatio(event.currentTarget)}
                              className="absolute inset-0 h-full w-full object-contain"
                            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                          </div>
                          <div className="flex flex-col justify-center p-6 md:p-8">
                            {CATEGORY_LOGOS[selectedCategoryId] && (
                              <img
                                loading="lazy"
                                decoding="async"
                                src={getLogoImageUrl(CATEGORY_LOGOS[selectedCategoryId])}
                                alt={CATEGORIES.find(c => c.id === selectedCategoryId)?.name ?? selectedCategoryId}
                                className="mb-4 h-auto max-h-20 max-w-72 object-contain object-left"
                              onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                            )}
                            {SERIES_DESCRIPTIONS[selectedCategoryId] && (
                              <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                                {SERIES_DESCRIPTIONS[selectedCategoryId]}
                              </p>
                            )}
                            {SERIES_GENRES[selectedCategoryId]?.length > 0 && (
                              <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Gêneros da série">
                                <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Gêneros</span>
                                {SERIES_GENRES[selectedCategoryId]?.map(genre => (
                                  <span
                                    key={genre}
                                    className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground"
                                  >
                                    {genre}
                                  </span>
                                ))}
                              </div>
                            )}
                            {SERIES_RELEASE_YEARS[selectedCategoryId] && (
                              <p className="mt-3 text-sm text-muted-foreground">
                                Ano de estreia: {SERIES_RELEASE_YEARS[selectedCategoryId]}
                              </p>
                            )}
                            {SERIES_IMDB_INFO[selectedCategoryId] && (
                              <ImdbRating
                                rating={SERIES_IMDB_INFO[selectedCategoryId]}
                                className="mt-4"
                              />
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
                          {isMovieCategory ? (
                            <p className="text-sm text-muted-foreground">Filme</p>
                          ) : episodeVideos.length > 0 ? (
                            <p className="text-sm text-muted-foreground">
                              {formatEpisodeAvailability(episodeVideos.length)}
                            </p>
                          ) : (
                            <p className="mt-3 inline-flex rounded-xl border border-amber-400/60 bg-amber-100 px-5 py-3 text-2xl font-extrabold uppercase tracking-wide text-amber-900 shadow-sm dark:bg-amber-400/15 dark:text-amber-300">
                              Em breve
                            </p>
                          )}
                        </div>
                        {episodeVideos[0] && (
                          <button
                            onClick={() => handleVideoSelect(episodeVideos[0])}
                            className="rounded-full bg-blue-600 px-5 py-3 text-white shadow hover:bg-blue-700 transition"
                          >
                            {isMovieCategory ? 'Assistir filme' : 'Assistir primeiro episódio'}
                          </button>
                        )}
                        {subcategories.length > 1 && selectedSubcategoryId && (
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
                                {subcategories.map(season => {
                                  const seasonEpisodeCount = mockVideos.filter(video => video.subcategoryId === season.id).length;
                                  const isUnavailable = TEMPORARILY_UNAVAILABLE_SEASON_IDS.has(season.id);
                                  return (
                                    <button
                                      key={season.id}
                                      type="button"
                                      disabled={isUnavailable}
                                      aria-disabled={isUnavailable}
                                      aria-pressed={selectedSubcategoryId === season.id}
                                      onClick={() => {
                                        handleSubcategorySelect(season.id);
                                        setIsSeasonMenuOpen(false);
                                      }}
                                      className={`flex w-full items-center justify-between gap-5 whitespace-nowrap rounded-lg px-4 py-2 text-left text-white ${isUnavailable ? 'cursor-not-allowed opacity-60' : 'hover:bg-slate-700'}`}
                                    >
                                      <span>{season.name.split(' - ').slice(-1)[0]}</span>
                                      {isUnavailable ? (
                                        <span className="rounded-full bg-amber-400/15 px-2 py-1 text-xs font-bold tracking-wide text-amber-300">
                                          Indisponível
                                        </span>
                                      ) : seasonEpisodeCount === 0 && (
                                        <span className="rounded-full bg-amber-400/15 px-2 py-1 text-xs font-bold uppercase tracking-wide text-amber-300">
                                          Em breve
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                        {SERIES_TRAILERS[selectedCategoryId] && (
                          <button
                            onClick={() => handleVideoSelect(SERIES_TRAILERS[selectedCategoryId])}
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
                                    <a href={'magnet:?xt=urn:btih:4ef26d8149e7656242317696eba11b549c639a55&dn=O+Incr%26iacute%3Bvel+Mundo+de+Gumball+Dublado+1%26ordf%3B+Temporada+Com&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=udp%3A%2F%2Ftracker.publicbt.com%3A80&tr=udp%3A%2F%2Ftracker.istole.it%3A6969&tr=udp%3A%2F%2Fopen.demonii.com%3A1337'}>
                                      Torrent — Temporada 1
                                    </a>
                                  </Button>
                                  <Button asChild className="w-full">
                                    <a href={'magnet:?xt=urn:btih:3e08f66420c014706ed7d36445a70c643c4d2b2e&xt=urn:btmh:122091ad7564e37d451e6d990c6784ca56c5dfebed2a675fab3e3d45d6b6b6357ab6&dn=Gumball%20Temporada%204&xl=6168772608&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80%2Fannounce&tr=https%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969%2Fannounce&ws=https%3A%2F%2Fjmsjunior87.github.io%2Fstreamflex%2F'}>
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

              {currentPage === 'games' && (
                <section className="mx-4 my-8 rounded-3xl border border-border bg-card p-6 shadow-sm md:mx-8 md:p-10">
                  <div className="mb-6">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-500">StreamFlow</p>
                    <h2 className="text-3xl font-bold text-foreground">Jogos</h2>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      {
                        title: 'Wheels of Rage',
                        url: 'https://www.minijuegosgratis.com/v3/games/games/prod/209086/theamazingworldofgumballwheelsofrage.swf',
                      },
                      {
                        title: 'Dino Donkey Dash',
                        url: 'https://files.g2k.co/files/games/other1/gumball_dino_donkey_dash/game.swf',
                      },
                      {
                        title: 'Sewer Sweater Search',
                        url: 'https://files.g2k.co/files/games/o6/gumball_sewer_sweater_search.swf',
                      },
                      {
                        title: 'Suburban Super Sports',
                        url: 'https://media.numuki.com/gumball/games/suburban-super-sports/main.swf',
                      },
                      {
                        title: 'Gumball Game Spots',
                        url: `${import.meta.env.BASE_URL}games/gumball/gumball-game-spots.swf`,
                        missingFiles: ['preloader.swf', 'assets.swf', 'locale.txt', 'sounds.txt', 'config.di', 'leaderboard.json'],
                      },
                    ].map(game => (
                      <button
                        key={game.title}
                        type="button"
                        onClick={() => setSelectedFlashGame(game)}
                        className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                      >
                        <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 text-amber-400">
                          <Gamepad2 size={48} aria-hidden="true" />
                        </div>
                        <div className="p-4">
                          <h3 className="text-lg font-semibold text-foreground">{game.title}</h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {game.missingFiles ? 'Arquivo Flash incompleto' : 'Jogar com o emulador Flash'}
                          </p>
                        </div>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Ghost Blast',
                        url: 'https://games.toon-cdn.com/gumball/ghost-blast/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/25/thumb_en_6849fdc0acf71.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Ghost Blast</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Splash Master',
                        url: 'https://thisispop.com/archive/cn-gumball/',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/1440/thumb_en_6af63d1aa39af.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Splash Master</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Multiverse Mayhem',
                        url: 'https://kdata1.com/2023/06/multiversemayhem/',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/1078/thumb_en_6ae7b2fbbdc58.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Multiverse Mayhem</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: "Gumball: Darwin's Yearbook",
                        url: 'https://games.toon-cdn.com/gumball/darwins-yearbook/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/786/thumb_en_68b972f01425b.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Darwin's Yearbook</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Sky Streaker',
                        url: 'https://games.toon-cdn.com/gumball/sky-streaker/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/911/thumb_en_68bbfbb2529c2.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Sky Streaker</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Water Sons',
                        url: 'https://games.toon-cdn.com/gumball/water-sons/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/905/thumb_en_68b984638f593.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Water Sons</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball Paintball',
                        url: 'https://ext.minijuegosgratis.com/gumball-painball/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/1328/thumb_en_68dd0d78aa507.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball Paintball</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: The Bungee',
                        url: 'https://games.toon-cdn.com/gumball/the-bungee/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/353/thumb_en_6849fe0183337.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: The Bungee</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Bro-Squad',
                        url: 'https://games.toon-cdn.com/gumball/bro-squad/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/908/thumb_en_68b982668cc55.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Bro-Squad</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Dumb Race',
                        url: 'https://games.toon-cdn.com/gumball/dumb-race/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/1232/thumb_en_68b99eaaa1bef.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Dumb Race</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Home Alone Survival',
                        url: 'https://games.toon-cdn.com/gumball/home-alone-survival/index.html',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/721/thumb_en_68b973e569cd4.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Home Alone Survival</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball: Tidy Up!',
                        url: 'https://games.toon-cdn.com/gumball/tidy-up/',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://images.toon-cdn.com/g/927/thumb_en_68b98df778710.webp"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball: Tidy Up!</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFlashGame({
                        title: 'Gumball Downhill Dash',
                        url: 'https://files.g2k.co/files/games/other1/gumball_downhill_dash/preloader.swf',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 text-amber-400">
                        <Gamepad2 size={48} aria-hidden="true" />
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball Downhill Dash</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar com o emulador Flash</p>
                      </div>
                    </button>
                    <a
                      href="https://files.g2k.co/files/games/html5/the_gumball_games/index.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 text-amber-400">
                        <Gamepad2 size={48} aria-hidden="true" />
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">The Gumball Games</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Abrir jogo em nova aba</p>
                      </div>
                    </a>
                    <a
                      href="https://files.g2k.co/files/games/html5/gumball_swing_out/index.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 text-amber-400">
                        <Gamepad2 size={48} aria-hidden="true" />
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball Swing Out</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Abrir jogo em nova aba</p>
                      </div>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Gumball Donkey Dash',
                        url: 'https://archive.org/embed/gumball-donkey-dash_202409',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://archive.org/services/img/gumball-donkey-dash_202409"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Gumball Donkey Dash</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'Hard Hat Hustle',
                        url: 'https://archive.org/embed/hard-hat-hustle',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://archive.org/services/img/hard-hat-hustle"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">Hard Hat Hustle</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEmbeddedGame({
                        title: 'The Amazing World of Gumball: Battle Bowlers',
                        url: 'https://archive.org/embed/the-amazing-world-of-gumball-battle-bowlers',
                      })}
                      className="block w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src="https://archive.org/services/img/the-amazing-world-of-gumball-battle-bowlers"
                        alt=""
                        className="aspect-video w-full object-cover"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-foreground">The Amazing World of Gumball: Battle Bowlers</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Jogar dentro do site</p>
                      </div>
                    </button>
                  </div>
                  <Dialog open={selectedFlashGame !== null} onOpenChange={open => {
                    if (!open) setSelectedFlashGame(null);
                  }}>
                    <DialogContent className="w-[calc(100vw-2rem)] max-w-5xl">
                      <DialogHeader>
                        <DialogTitle>{selectedFlashGame?.title}</DialogTitle>
                        <DialogDescription>
                          {selectedFlashGame?.missingFiles
                            ? 'Este SWF precisa de arquivos auxiliares que não foram enviados.'
                            : 'Emulação Flash pelo Ruffle.'}
                        </DialogDescription>
                      </DialogHeader>
                      {selectedFlashGame && (
                        selectedFlashGame.missingFiles ? (
                          <div role="alert" className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-4 text-sm">
                            <p>Para iniciar o jogo, envie também estes arquivos:</p>
                            <ul className="mt-2 list-inside list-disc">
                              {selectedFlashGame.missingFiles.map(file => <li key={file}>{file}</li>)}
                            </ul>
                          </div>
                        ) : (
                          <RufflePlayer
                            key={selectedFlashGame.url}
                            source={selectedFlashGame.url}
                            title={selectedFlashGame.title}
                          />
                        )
                      )}
                    </DialogContent>
                  </Dialog>
                  <Dialog open={selectedEmbeddedGame !== null} onOpenChange={open => {
                    if (!open) setSelectedEmbeddedGame(null);
                  }}>
                    <DialogContent className="w-[calc(100vw-2rem)] max-w-5xl">
                      <DialogHeader>
                        <DialogTitle>{selectedEmbeddedGame?.title}</DialogTitle>
                        <DialogDescription>Jogo carregado dentro do StreamFlow.</DialogDescription>
                      </DialogHeader>
                      {selectedEmbeddedGame && (
                        <iframe
                          key={selectedEmbeddedGame.url}
                          src={selectedEmbeddedGame.url}
                          title={selectedEmbeddedGame.title}
                          allow="autoplay; fullscreen; picture-in-picture"
                          allowFullScreen
                          className="aspect-video w-full border-0 bg-black"
                        />
                      )}
                    </DialogContent>
                  </Dialog>
                </section>
              )}

              {currentPage === 'tv' && (
                <section className="mx-4 my-8 rounded-3xl border border-border bg-card p-6 shadow-sm md:mx-8 md:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-6">
                    <div>
                      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-red-500">StreamFlow</p>
                      <h2 className="text-3xl font-bold text-foreground">
                        {selectedTvChannel ? `TV · ${selectedTvChannel.name}` : 'Canais de TV'}
                      </h2>
                      <p className="mt-2 max-w-xl text-muted-foreground">
                        Escolha um canal para assistir episódios aleatórios. Especiais e séries derivadas ficam junto ao canal principal.
                      </p>
                    </div>
                    {selectedTvChannel && (
                      <button
                        type="button"
                        onClick={() => {
                          setTvChannelId(null);
                          setIsTvPlayerVisible(false);
                          setIsTvBackgroundActive(false);
                          setSelectedVideo(null);
                        }}
                        className="rounded-full bg-red-600 px-6 py-3 font-semibold text-white shadow transition hover:bg-red-700"
                      >
                        Escolher canal
                      </button>
                    )}
                  </div>
                  <div className="mt-8">
                    <h3 className="mb-3 text-xl font-semibold text-foreground">Canais StreamFlow</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {tvChannels.map(channel => {
                      const channelEpisodeCount = mockVideos.filter(video =>
                        channel.categoryIds.includes(video.categoryId) && isTvEpisodeAllowed(video),
                      ).length;
                      return (
                        <button
                          key={channel.id}
                          type="button"
                          onClick={() => handleTvSelect(channel.id)}
                          className={`rounded-2xl border p-5 text-left transition hover:border-red-400 hover:shadow-md ${
                            tvChannelId === channel.id
                              ? 'border-red-500 bg-red-50 dark:bg-red-950/30'
                              : 'border-border bg-background'
                          }`}
                        >
                          <span className="text-lg font-semibold text-foreground">{channel.name}</span>
                          <span className="mt-2 block text-sm text-muted-foreground">
                            {channelEpisodeCount} episódios · Sintonizar
                          </span>
                        </button>
                      );
                    })}
                    </div>
                  </div>
                  <div className="mt-8 border-t border-border pt-6">
                    <h3 className="mb-3 text-xl font-semibold text-foreground">Canais reais</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {REAL_TV_CHANNELS.map(channel => (
                        <button
                          key={channel.id}
                          type="button"
                          onClick={() => setSelectedVideo(channel)}
                          className="rounded-2xl border border-border bg-background p-5 text-left transition hover:border-red-400 hover:shadow-md"
                        >
                          <span className="text-lg font-semibold text-foreground">{channel.title}</span>
                          <span className="mt-2 block text-sm text-muted-foreground">{channel.realChannelCountry} - Assistir ao vivo</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {tvPausedVideo && (
                    <div className="mt-8 flex flex-col gap-5 border-t border-border pt-6 sm:flex-row sm:items-center">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={tvPausedVideo.externalThumbnail}
                        alt=""
                        className="aspect-video w-full rounded-2xl bg-slate-950 object-cover sm:w-64"
                      onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}cover-fallback.svg`; }} />
                      <div>
                        <p className="text-sm text-muted-foreground">Na programação</p>
                        <h3 className="mt-1 text-xl font-semibold text-foreground">{tvPausedVideo.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{tvPausedVideo.category}</p>
                        <button
                          type="button"
                          onClick={() => {
                            if (tvChannelId) {
                              setCurrentPage('tv');
                              setIsTvPlayerVisible(true);
                            }
                          }}
                          className="mt-4 rounded-full border border-border px-5 py-2 font-medium text-foreground transition hover:bg-accent"
                        >
                          Continuar assistindo
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {currentPage === 'search' && (
                <SearchPage
                  videos={mockVideos.filter(isCatalogVideoVisible)}
                  series={searchableCategories.map(category => ({
                    id: category.id,
                    name: category.name,
                    externalThumbnail: [HORA_DE_AVENTURA_CATEGORY_ID, DC_SUPER_HERO_GIRLS_CATEGORY_ID].includes(category.id)
                      ? (CATEGORY_COVER_IMAGES[category.id] ?? '').replace('sz=w640', 'sz=w320')
                      : CATEGORY_COVER_IMAGES[category.id] ?? '',
                    contentType: category.id === TURMA_DA_MONICA_CATEGORY_ID ? 'movie' : 'series',
                    imdbRating: SERIES_IMDB_INFO[category.id],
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
                  videos={mockVideos.filter(v => isCatalogVideoVisible(v) && favorites.includes(v.id))}
                  onVideoSelect={handleVideoSelect}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                />
              )}

              {currentPage === 'profiles' && (
                <ProfileManager
                  onProfileSelect={handleProfileSelect}
                />
              )}
            </main>
          </>
        )}
      </div>
    </ThemeProvider>
  );
};

export default Index;
