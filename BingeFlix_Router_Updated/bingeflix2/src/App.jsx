import React, { useState, useMemo, useRef, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { Provider, useSelector, useDispatch } from "react-redux";
import { searchMovies, getMovieDetails } from "./services/omdb";
import {
  getDynamicStatus,
  getDynamicMeta,
  fetchIndiaLiveMetadata,
  getPlatformDirectUrl,
} from "./services/tmdb";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import {
  auth,
  saveAccountToCloud,
  updateUserProfileInCloud,
  findAccountInCloud,
  checkAccountExistsInCloud,
  fetchUserActivityFromCloud,
  syncUserActivityToCloud,
  fetchAllPublicReviewsFromCloud,
  postReviewToCloud,
} from "./services/firebase";

import {
  Search, Bookmark, Film, Tv, Sparkles, X, ChevronLeft, ChevronRight,
  Home, Compass, User as UserIcon, Play, TrendingUp, LogIn,
  ArrowRight, Gift, Volume2, VolumeX, Clock, Check, FolderPlus,
  Settings, LogOut, Lock, Globe, Plus, Calendar
} from "lucide-react";

/* ============================== DATA ============================== */

const VERDICTS = [
  { key: "perfection", label: "Perfection", emoji: "💜", color: "var(--perfection)" },
  { key: "goodtogo", label: "Good to Go", emoji: "✅", color: "var(--goodtogo)" },
  { key: "mid", label: "Mid", emoji: "👍", color: "var(--mid)" },
  { key: "skipit", label: "Skip It", emoji: "❌", color: "var(--skipit)" },
];

const GENRES = [
  "Action", "Drama", "Sci-Fi", "Comedy", "Thriller", "Fantasy", "Horror",
  "Crime", "Adventure", "Supernatural", "History", "Romance", "Mythology", "Mystery", "Animation"
];

const PLATFORMS_LIST = ["Netflix", "Prime Video", "Disney+ Hotstar", "Apple TV+", "Crunchyroll", "Theatres", "Sony LIV", "Zee5"];

const TRENDING_NOW_IDS = [
  "ramayanapart1",
  "jailer2",
  "drishyamtheconclusion",
  "clayface",
  "visionquest",
  "godzillaminuszero",
  "avengersdoomsday",
  "theodyssey",
  "spidermanbrandnewday",
  "avengersendgameencore",
];

const RAW_TITLES = [
  {
    id: "interstellar",
    title: "Interstellar",
    type: "movie",
    year: 2014,
    genres: ["Sci-Fi", "Drama", "Adventure"],
    meta: "2h 49m",
    platform: "Prime Video",
    watchUrl: "https://www.primevideo.com/detail/0SK4MKYI5Q3IBR39MM86QNKVLF?ref_=atv_dp_share_cu_r",
    status: "released",
    releaseDate: "November 7, 2014",
    runtime: "2h 49m",
    language: "English",
    country: "USA",
    crew: "Christopher Nolan",
    tagline: "Mankind was born on Earth. It was never meant to die here.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/zSWdZVtXT7E",
    cast: [
      { name: "Matthew McConaughey", character: "Cooper" },
      { name: "Anne Hathaway", character: "Brand" },
      { name: "Jessica Chastain", character: "Murph" },
      { name: "Michael Caine", character: "Professor Brand" },
      { name: "Casey Affleck", character: "Tom Cooper" }
    ],
    synopsis: "When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked to pilot a spacecraft to find a new home across a wormhole.",
    votes: 68900,
    split: { perfection: 84, goodtogo: 12, mid: 3, skipit: 1 },
    reviews: [{ user: "@cosmic_nerd", verdict: "perfection", text: "Hans Zimmer's organ score makes this pure cinema." }]
  },
  {
    id: "jailer2",
    title: "Jailer 2",
    type: "movie",
    year: 2026,
    genres: ["Action", "Crime", "Thriller"],
    meta: "2h 45m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/national-capital-region-ncr/rajini-the-jailer-2/ET00429213",
    status: "released",
    releaseDate: "October 15, 2026",
    runtime: "2h 45m",
    language: "Tamil",
    country: "India",
    crew: "Nelson Dilipkumar",
    tagline: "Tiger Muthuvel Pandian is back on duty.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BYmJiYzc1ODctZjQzZS00NzEzLWI0NDEtZGVkNjI4YzEzNGRjXkEyXkFqcGc@._V1_QL75_UX190_CR0,2,190,281_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/PWuJ5-WiEgY",
    cast: [
      { name: "Rajinikanth", character: "'Tiger' Muthuvel Pandian" },
      { name: "Ramya Krishnan", character: "Vijaya Pandian" },
      { name: "Vidya Balan", character: "Kantha" },
      { name: "S.J. Suryah", character: "Bodhi" },
      { name: "Yogi Babu", character: "Vimal" }
    ],
    synopsis: "Retired jailer 'Tiger' Muthuvel Pandian is dragged back into the shadows of the criminal underworld when a lingering threat puts his family and legacy on the line.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "inception",
    title: "Inception",
    type: "movie",
    year: 2010,
    genres: ["Sci-Fi", "Action", "Thriller"],
    meta: "2h 28m",
    platform: "Prime Video",
    watchUrl: "https://www.primevideo.com/detail/0FFJSDLK6HUWC5T8XJUQODMFJ3?ref_=atv_dp_share_cu_r",
    status: "released",
    releaseDate: "July 16, 2010",
    runtime: "2h 28m",
    language: "English",
    country: "USA",
    crew: "Christopher Nolan",
    tagline: "Your mind is the scene of the crime.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR42MpsAgrw1dBlvBlxBml22hYBfQ541eeI6GL4f3IJUmXEA4TKs1ZNw0sGD2cQs6PgGjdDKA&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/YoHD9XEInc0",
    cast: [
      { name: "Leonardo DiCaprio", character: "Cobb" },
      { name: "Joseph Gordon-Levitt", character: "Arthur" },
      { name: "Elliot Page", character: "Ariadne" },
      { name: "Tom Hardy", character: "Eames" },
      { name: "Ken Watanabe", character: "Saito" }
    ],
    synopsis: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.",
    votes: 71200,
    split: { perfection: 81, goodtogo: 15, mid: 3, skipit: 1 },
    reviews: [{ user: "@dreamer", verdict: "perfection", text: "The hallway fight scene alone cements this in history." }]
  },
  {
    id: "darkknight",
    title: "The Dark Knight",
    type: "movie",
    year: 2008,
    genres: ["Action", "Crime", "Drama"],
    meta: "2h 32m",
    platform: "Prime Video",
    watchUrl: "https://www.primevideo.com/detail/0JKQMPWCE3RTK5TFZCSIC3H7XO?ref_=atv_dp_share_cu_r",
    status: "released",
    releaseDate: "July 18, 2008",
    runtime: "2h 32m",
    language: "English",
    country: "USA",
    crew: "Christopher Nolan",
    tagline: "Why so serious?",
    posterImg: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_FMjpg_UX1000_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/EXeTwQWrcwY",
    cast: [
      { name: "Christian Bale", character: "Bruce Wayne" },
      { name: "Heath Ledger", character: "Joker" },
      { name: "Aaron Eckhart", character: "Harvey Dent" },
      { name: "Michael Caine", character: "Alfred" },
      { name: "Gary Oldman", character: "Jim Gordon" }
    ],
    synopsis: "When the Joker wreaks chaos on Gotham, Batman must accept one of the greatest psychological and physical tests of his life.",
    votes: 84300,
    split: { perfection: 89, goodtogo: 9, mid: 1, skipit: 1 },
    reviews: [{ user: "@batfan", verdict: "perfection", text: "Heath Ledger gave the greatest villain performance in film." }]
  },
  {
    id: "endgame",
    title: "Avengers: Endgame",
    type: "movie",
    year: 2019,
    genres: ["Action", "Sci-Fi", "Adventure"],
    meta: "3h 1m",
    platform: "Disney+ Hotstar",
    watchUrl: "https://www.hotstar.com/in/movies/avengers-endgame/1260013556?search_query=end",
    status: "released",
    releaseDate: "April 26, 2019",
    runtime: "3h 1m",
    language: "English",
    country: "USA",
    crew: "Anthony & Joe Russo",
    tagline: "Part of the journey is the end.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRnXEwQlva93WuBdWDK6LlOSf4f96CB5OxToqcdkHiWBnn2p5WOjaOGKo_t6i9F-gQ2tYUp&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/TcMBFSGVi1c",
    cast: [
      { name: "Robert Downey Jr.", character: "Tony Stark" },
      { name: "Chris Evans", character: "Steve Rogers" },
      { name: "Mark Ruffalo", character: "Bruce Banner" },
      { name: "Chris Hemsworth", character: "Thor" },
      { name: "Scarlett Johansson", character: "Natasha Romanoff" }
    ],
    synopsis: "After the devastating events of Infinity War, the remaining allies assemble once more to reverse Thanos' actions.",
    votes: 76500,
    split: { perfection: 72, goodtogo: 20, mid: 6, skipit: 2 },
    reviews: [{ user: "@stark_legacy", verdict: "perfection", text: "I love you 3000. Peak comic book spectacle." }]
  },
  {
    id: "spidermannwh",
    title: "Spider-Man: No Way Home",
    type: "movie",
    year: 2021,
    genres: ["Action", "Adventure", "Sci-Fi"],
    meta: "2h 28m",
    platform: "Sony LIV",
    watchUrl: "https://www.sonyliv.com/movies/spider-man-no-way-home-1500004790",
    status: "released",
    releaseDate: "December 17, 2021",
    runtime: "2h 28m",
    language: "English",
    country: "USA",
    crew: "Jon Watts",
    tagline: "The multiverse unleashed.",
    posterImg: "https://m.media-amazon.com/images/I/81T0GmGsrZL._AC_UF894,1000_QL80_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/JfVOs4VSpmA",
    cast: [
      { name: "Tom Holland", character: "Peter Parker" },
      { name: "Zendaya", character: "MJ" },
      { name: "Benedict Cumberbatch", character: "Doctor Strange" },
      { name: "Andrew Garfield", character: "Peter Parker / Spider-Man" },
      { name: "Tobey Maguire", character: "Peter Parker / Spider-Man" }
    ],
    synopsis: "With Spider-Man's identity revealed, Peter asks Doctor Strange for help, unlocking dangerous multiverse foes.",
    votes: 59800,
    split: { perfection: 68, goodtogo: 24, mid: 6, skipit: 2 },
    reviews: [{ user: "@webhead", verdict: "perfection", text: "Nostalgia done right with three generations together." }]
  },
  {
    id: "oppenheimer",
    title: "Oppenheimer",
    type: "movie",
    year: 2023,
    genres: ["Drama", "History"],
    meta: "3h 0m",
    platform: "Disney+ Hotstar",
    watchUrl: "https://www.hotstar.com/in/movies/oppenheimer/1971011128?search_query=opp",
    status: "released",
    releaseDate: "July 21, 2023",
    runtime: "3h 0m",
    language: "English",
    country: "USA",
    crew: "Christopher Nolan",
    tagline: "Genius is not a guarantee of wisdom.",
    posterImg: "https://m.media-amazon.com/images/I/61etSDPZjsL._AC_UF894,1000_QL80_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/uYPbbksJxIg",
    cast: [
      { name: "Cillian Murphy", character: "J. Robert Oppenheimer" },
      { name: "Emily Blunt", character: "Kitty Oppenheimer" },
      { name: "Matt Damon", character: "Leslie Groves" },
      { name: "Robert Downey Jr.", character: "Lewis Strauss" },
      { name: "Florence Pugh", character: "Jean Tatlock" }
    ],
    synopsis: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
    votes: 62400,
    split: { perfection: 79, goodtogo: 16, mid: 4, skipit: 1 },
    reviews: [{ user: "@filmnerd", verdict: "perfection", text: "Three hours felt like thirty minutes. Unreal score." }]
  },
  {
    id: "dune2",
    title: "Dune: Part Two",
    type: "movie",
    year: 2024,
    genres: ["Sci-Fi", "Adventure", "Action"],
    meta: "2h 46m",
    platform: "Netflix",
    watchUrl: "https://www.netflix.com/title/81602836",
    status: "released",
    releaseDate: "March 1, 2024",
    runtime: "2h 46m",
    language: "English",
    country: "USA",
    crew: "Denis Villeneuve",
    tagline: "Long live the fighters.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGJhXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/Way9Dexny3w",
    cast: [
      { name: "Timothée Chalamet", character: "Paul Atreides" },
      { name: "Zendaya", character: "Chani" },
      { name: "Rebecca Ferguson", character: "Lady Jessica" },
      { name: "Javier Bardem", character: "Stilgar" },
      { name: "Austin Butler", character: "Feyd-Rautha Harkonnen" }
    ],
    synopsis: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    votes: 54100,
    split: { perfection: 82, goodtogo: 14, mid: 3, skipit: 1 },
    reviews: [{ user: "@arrakis", verdict: "perfection", text: "The worm-riding sequences redefined modern large-format cinema." }]
  },
  {
    id: "thebatman",
    title: "The Batman",
    type: "movie",
    year: 2022,
    genres: ["Action", "Crime", "Drama"],
    meta: "2h 56m",
    platform: "Netflix",
    watchUrl: "https://www.netflix.com/title/81500601",
    status: "released",
    releaseDate: "March 4, 2022",
    runtime: "2h 56m",
    language: "English",
    country: "USA",
    crew: "Matt Reeves",
    tagline: "Unmask the truth.",
    posterImg: "https://upload.wikimedia.org/wikipedia/en/f/ff/The_Batman_%28film%29_poster.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/mqqft2x_Aa4",
    cast: [
      { name: "Robert Pattinson", character: "Bruce Wayne" },
      { name: "Zoë Kravitz", character: "Selina Kyle" },
      { name: "Paul Dano", character: "The Riddler" },
      { name: "Jeffrey Wright", character: "James Gordon" },
      { name: "Colin Farrell", character: "Oswald Cobblepot" }
    ],
    synopsis: "In his second year of fighting crime, Batman uncovers corruption in Gotham City connected to the Riddler.",
    votes: 48900,
    split: { perfection: 71, goodtogo: 21, mid: 6, skipit: 2 },
    reviews: [{ user: "@vengeance", verdict: "perfection", text: "A slow-burning, rain-soaked noir detective story." }]
  },
  {
    id: "johnwick4",
    title: "John Wick: Chapter 4",
    type: "movie",
    year: 2023,
    genres: ["Action", "Crime", "Thriller"],
    meta: "2h 49m",
    platform: "Prime Video",
    status: "released",
    releaseDate: "March 24, 2023",
    runtime: "2h 49m",
    language: "English",
    country: "USA",
    crew: "Chad Stahelski",
    tagline: "No way out. One way through.",
    posterImg: "https://m.media-amazon.com/images/I/81J1DaRKzUL._AC_UF1000,1000_QL80_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/qEVUtrk8_B4",
    cast: [
      { name: "Keanu Reeves", character: "John Wick" },
      { name: "Donnie Yen", character: "Caine" },
      { name: "Bill Skarsgård", character: "Marquis" },
      { name: "Laurence Fishburne", character: "Bowery King" },
      { name: "Ian McShane", character: "Winston" }
    ],
    synopsis: "John Wick uncovers a path to defeating The High Table across Osaka, Berlin, and Paris.",
    votes: 43200,
    split: { perfection: 74, goodtogo: 20, mid: 4, skipit: 2 },
    reviews: [{ user: "@action_head", verdict: "perfection", text: "The top-down dragon's breath shotgun sequence was unbelievable." }]
  },
  {
    id: "shawshank",
    title: "The Shawshank Redemption",
    type: "movie",
    year: 1994,
    genres: ["Drama"],
    meta: "2h 22m",
    platform: "Prime Video",
    status: "released",
    releaseDate: "October 14, 1994",
    runtime: "2h 22m",
    language: "English",
    country: "USA",
    crew: "Frank Darabont",
    tagline: "Fear can hold you prisoner. Hope can set you free.",
    posterImg: "https://m.media-amazon.com/images/I/911USrdQtPL.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/PLl99DlL6b4",
    cast: [
      { name: "Tim Robbins", character: "Andy Dufresne" },
      { name: "Morgan Freeman", character: "Red" },
      { name: "Bob Gunton", character: "Warden Norton" },
      { name: "William Sadler", character: "Heywood" },
      { name: "Clancy Brown", character: "Captain Hadley" }
    ],
    synopsis: "Over several decades, two convicts form an unbreakable bond of resilience and redemption inside Shawshank prison.",
    votes: 89400,
    split: { perfection: 92, goodtogo: 6, mid: 1, skipit: 1 },
    reviews: [{ user: "@timeless", verdict: "perfection", text: "The definitive cinematic meditation on hope." }]
  },
  {
    id: "aquietplace",
    title: "A Quiet Place",
    type: "movie",
    year: 2018,
    genres: ["Horror", "Sci-Fi", "Drama"],
    meta: "1h 30m",
    platform: "Disney+ Hotstar",
    status: "released",
    releaseDate: "April 6, 2018",
    runtime: "1h 30m",
    language: "English",
    country: "USA",
    crew: "John Krasinski",
    tagline: "If they hear you, they hunt you.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTp3BN19P6SJo91XD5BCcso83JwYpYutlgfN-Nlnly_2wUcx3fakf4sJvKc&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/WR7cc5t7tv8",
    cast: [
      { name: "Emily Blunt", character: "Evelyn Abbott" },
      { name: "John Krasinski", character: "Lee Abbott" },
      { name: "Millicent Simmonds", character: "Regan Abbott" },
      { name: "Noah Jupe", character: "Marcus Abbott" },
      { name: "Cade Woodward", character: "Beau Abbott" }
    ],
    synopsis: "In a post-apocalyptic world, a family is forced to live in silence while evading blind monsters with ultra-sensitive acoustic hearing.",
    votes: 36700,
    split: { perfection: 62, goodtogo: 28, mid: 8, skipit: 2 },
    reviews: [{ user: "@silence", verdict: "goodtogo", text: "A nail-biting survival thriller relying purely on sound design." }]
  },
  {
    id: "traintobusan",
    title: "Train to Busan",
    type: "movie",
    year: 2016,
    genres: ["Horror", "Action", "Thriller"],
    meta: "1h 58m",
    platform: "Prime Video",
    status: "released",
    releaseDate: "July 20, 2016",
    runtime: "1h 58m",
    language: "Korean",
    country: "South Korea",
    crew: "Yeon Sang-ho",
    tagline: "Life-or-death survival on the high-speed rail.",
    posterImg: "https://upload.wikimedia.org/wikipedia/en/9/95/Train_to_Busan.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    trailerUrl: "https://www.youtube-nocookie.com/embed/pyWuHv2-Abk",
    cast: [
      { name: "Gong Yoo", character: "Seok-woo" },
      { name: "Ma Dong-seok", character: "Sang-hwa" },
      { name: "Kim Su-an", character: "Su-an" },
      { name: "Jung Yu-mi", character: "Sung-kyung" },
      { name: "Choi Woo-shik", character: "Young-guk" }
    ],
    synopsis: "As a zombie viral outbreak strikes South Korea, passengers aboard an express train to Busan battle to survive.",
    votes: 42100,
    split: { perfection: 76, goodtogo: 18, mid: 5, skipit: 1 },
    reviews: [{ user: "@zombie_fan", verdict: "perfection", text: "One of the most thrilling and emotionally gutting zombie films ever made." }]
  },
  {
    id: "theconjuring",
    title: "The Conjuring",
    type: "movie",
    year: 2013,
    genres: ["Horror", "Mystery", "Thriller"],
    meta: "1h 52m",
    platform: "Netflix",
    status: "released",
    releaseDate: "July 19, 2013",
    runtime: "1h 52m",
    language: "English",
    country: "USA",
    crew: "James Wan",
    tagline: "Based on the true case files of the Warrens.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnpg4GpiqpPxpcOPFheZIf2D9bwAwvJIfOJ9qQUHIQL484ckQuGd6Uvqbr&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/k10ETZ41q5o",
    cast: [
      { name: "Patrick Wilson", character: "Ed Warren" },
      { name: "Vera Farmiga", character: "Lorraine Warren" },
      { name: "Ron Livingston", character: "Roger Perron" },
      { name: "Lili Taylor", character: "Carolyn Perron" },
      { name: "Joey King", character: "Christine Perron" }
    ],
    synopsis: "Paranormal investigators Ed and Lorraine Warren travel to Rhode Island to assist a terrorized family living in a secluded farmhouse.",
    votes: 41200,
    split: { perfection: 69, goodtogo: 23, mid: 6, skipit: 2 },
    reviews: [{ user: "@scare", verdict: "perfection", text: "The basement sequence and clap-clap scene are modern horror milestones." }]
  },
  {
    id: "strangerthings",
    title: "Stranger Things",
    type: "show",
    year: 2025,
    genres: ["Sci-Fi", "Horror", "Drama"],
    meta: "4 Seasons",
    platform: "Netflix",
    status: "released",
    releaseDate: "July 15, 2016",
    runtime: "50m episodes",
    language: "English",
    country: "USA",
    crew: "The Duffer Brothers",
    tagline: "One summer can change everything.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BMjEzMDAxOTUyMV5BMl5BanBnXkFtZTgwNzAxMzYzOTE@._V1_FMjpg_UX1000_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/b9EkMc79ZSU",
    cast: [
      { name: "Millie Bobby Brown", character: "Eleven" },
      { name: "Finn Wolfhard", character: "Mike Wheeler" },
      { name: "Winona Ryder", character: "Joyce Byers" },
      { name: "David Harbour", character: "Jim Hopper" },
      { name: "Gaten Matarazzo", character: "Dustin Henderson" }
    ],
    synopsis: "When a young boy vanishes in Hawkins, Indiana, his friends uncover a secret lab, terrifying monsters, and a telekinetic girl.",
    votes: 54100,
    split: { perfection: 64, goodtogo: 26, mid: 8, skipit: 2 },
    reviews: [{ user: "@upsidedown", verdict: "perfection", text: "Season 4 episode 'Dear Billy' is absolute top-tier television." }]
  },
  {
    id: "thelastofus",
    title: "The Last of Us",
    type: "show",
    year: 2023,
    genres: ["Drama", "Action", "Sci-Fi"],
    meta: "1 Season",
    platform: "Disney+ Hotstar",
    status: "released",
    releaseDate: "January 15, 2023",
    runtime: "55m episodes",
    language: "English",
    country: "USA",
    crew: "Craig Mazin, Neil Druckmann",
    tagline: "When you're lost in the darkness, look for the light.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BYWI3ODJlMzktY2U5NC00ZjdlLWE1MGItNWQxZDk3NWNjN2RhXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/uLtkt8BonwM",
    cast: [
      { name: "Pedro Pascal", character: "Joel Miller" },
      { name: "Bella Ramsey", character: "Ellie" },
      { name: "Gabriel Luna", character: "Tommy" },
      { name: "Anna Torv", character: "Tess" },
      { name: "Merle Dandridge", character: "Marlene" }
    ],
    synopsis: "Twenty years after a fungal pandemic ravages the globe, a hardened survivor must escort an immune teenage girl across ruins.",
    votes: 49800,
    split: { perfection: 78, goodtogo: 17, mid: 4, skipit: 1 },
    reviews: [{ user: "@clicker", verdict: "perfection", text: "Episode 3 is a heartbreaking work of television art." }]
  },
  {
    id: "breakingbad",
    title: "Breaking Bad",
    type: "show",
    year: 2013,
    genres: ["Crime", "Drama", "Thriller"],
    meta: "5 Seasons",
    platform: "Netflix",
    status: "released",
    releaseDate: "January 20, 2008",
    runtime: "47m episodes",
    language: "English",
    country: "USA",
    crew: "Vince Gilligan",
    tagline: "Change the equation.",
    posterImg: "https://resizing.flixster.com/62L88C8qWkMfLCuFC81FWJYCo2Y=/fit-in/705x460/v2/https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p185846_b_v8_ad.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/HhesaQXLuRY",
    cast: [
      { name: "Bryan Cranston", character: "Walter White" },
      { name: "Aaron Paul", character: "Jesse Pinkman" },
      { name: "Anna Gunn", character: "Skyler White" },
      { name: "Dean Norris", character: "Hank Schrader" },
      { name: "Betsy Brandt", character: "Marie Schrader" }
    ],
    synopsis: "A terminally ill chemistry teacher joins forces with a former student to produce crystal meth, descending into ruthless drug empire politics.",
    votes: 87600,
    split: { perfection: 91, goodtogo: 7, mid: 1, skipit: 1 },
    reviews: [{ user: "@heisenberg", verdict: "perfection", text: "The greatest television show ever written. 'Ozymandias' is unmatched." }]
  },
  {
    id: "gameofthrones",
    title: "Game of Thrones",
    type: "show",
    year: 2019,
    genres: ["Fantasy", "Drama", "Action"],
    meta: "8 Seasons",
    platform: "Disney+ Hotstar",
    status: "released",
    releaseDate: "April 17, 2011",
    runtime: "60m episodes",
    language: "English",
    country: "USA",
    crew: "David Benioff, D.B. Weiss",
    tagline: "Winter is coming.",
    posterImg: "https://m.media-amazon.com/images/I/51CteVnYinL._AC_UF894,1000_QL80_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/KPLWWIOCOOQ",
    cast: [
      { name: "Peter Dinklage", character: "Tyrion Lannister" },
      { name: "Emilia Clarke", character: "Daenerys Targaryen" },
      { name: "Kit Harington", character: "Jon Snow" },
      { name: "Lena Headey", character: "Cersei Lannister" },
      { name: "Nikolaj Coster-Waldau", character: "Jaime Lannister" }
    ],
    synopsis: "Noble families of Westeros vie for the Iron Throne through bloodshed and political intrigue while an ancient enemy marches south.",
    votes: 81200,
    split: { perfection: 67, goodtogo: 21, mid: 7, skipit: 5 },
    reviews: [{ user: "@stark", verdict: "perfection", text: "The golden age of television drama. The battle sequences set the bar." }]
  },
  {
    id: "houseofthedragonseason3",
    title: "House of the Dragon",
    type: "show",
    year: 2026,
    genres: ["Fantasy", "Drama", "Action"],
    meta: "3 Seasons",
    platform: "Disney+ Hotstar",
    status: "released",
    releaseDate: "June 21, 2026",
    runtime: "60m episodes",
    language: "English",
    country: "USA",
    crew: "Ryan Condal",
    tagline: "The Dance of the Dragons reaches its bloodiest hour.",
    posterImg: "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f7/House_of_the_Dragon_season_3.jpg/250px-House_of_the_Dragon_season_3.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail",
    trailerUrl: "https://www.youtube-nocookie.com/embed/0JlMjgqduVw",
    cast: [
      { name: "Matt Smith", character: "Daemon Targaryen" },
      { name: "Emma D'Arcy", character: "Rhaenyra Targaryen" },
      { name: "Olivia Cooke", character: "Alicent Hightower" },
      { name: "Steve Toussaint", character: "Corlys Velaryon" },
      { name: "Ewan Mitchell", character: "Aegon II Targaryen" }
    ],
    synopsis: "Season three plunges deeper into the Dance of the Dragons as the Targaryen civil war between Rhaenyra and Aegon II escalates into full-blown dragon warfare across Westeros.",
    votes: 28400,
    split: { perfection: 66, goodtogo: 24, mid: 8, skipit: 2 },
    reviews: [{ user: "@blacks_and_greens", verdict: "perfection", text: "The Battle of the Gullet is the best dragon combat the show has ever staged." }]
  },
  {
    id: "walkingdead",
    title: "The Walking Dead",
    type: "show",
    year: 2022,
    genres: ["Horror", "Drama", "Action"],
    meta: "11 Seasons",
    platform: "Netflix",
    status: "released",
    releaseDate: "October 31, 2010",
    runtime: "44m episodes",
    language: "English",
    country: "USA",
    crew: "Frank Darabont",
    tagline: "Fight the dead. Fear the living.",
    posterImg: "https://preview.redd.it/i-find-it-incredible-how-cool-this-poster-looks-like-yet-v0-jtm8yy42emq81.jpg?width=640&crop=smart&auto=webp&s=d5f8bc7bf9e8ecd72f354a8d56d8be783534d629",
    trailerUrl: "https://www.youtube-nocookie.com/embed/R1v0uFms68U",
    cast: [
      { name: "Andrew Lincoln", character: "Rick Grimes" },
      { name: "Norman Reedus", character: "Daryl Dixon" },
      { name: "Steven Yeun", character: "Glenn Rhee" },
      { name: "Lauren Cohan", character: "Maggie Greene" },
      { name: "Danai Gurira", character: "Michonne" }
    ],
    synopsis: "Sheriff Deputy Rick Grimes awakens from a coma to find the world overrun by walkers, organizing survivor caravans across the country.",
    votes: 43200,
    split: { perfection: 54, goodtogo: 30, mid: 12, skipit: 4 },
    reviews: [{ user: "@grimes", verdict: "goodtogo", text: "Early seasons under Darabont are quintessential apocalyptic television." }]
  },
  {
    id: "dark",
    title: "Dark",
    type: "show",
    year: 2020,
    genres: ["Sci-Fi", "Mystery", "Thriller"],
    meta: "3 Seasons",
    platform: "Netflix",
    status: "released",
    releaseDate: "December 1, 2017",
    runtime: "60m episodes",
    language: "German",
    country: "Germany",
    crew: "Baran bo Odar, Jantje Friese",
    tagline: "The question is not where, but when.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQOvB-kw_Y9glhsTuZU7e8JJGDu_NchdQ4tfL-4EeR_iTl-WgAAF3zWyA&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/rrwycJ08PSA",
    cast: [
      { name: "Louis Hofmann", character: "Jonas Kahnwald" },
      { name: "Oliver Masucci", character: "Ulrich Nielsen" },
      { name: "Jördis Triebel", character: "Katharina Doppler" },
      { name: "Maja Schöne", character: "Hannah Kahnwald" },
      { name: "Karoline Eichhorn", character: "Charlotte Doppler" }
    ],
    synopsis: "The disappearance of two children in a German town exposes the tangled relationships and time loops among four families.",
    votes: 49800,
    split: { perfection: 83, goodtogo: 13, mid: 3, skipit: 1 },
    reviews: [{ user: "@time_loop", verdict: "perfection", text: "The tightest, most brilliant puzzle box narrative ever created." }]
  },
  {
    id: "peakyblinders",
    title: "Peaky Blinders",
    type: "show",
    year: 2022,
    genres: ["Crime", "Drama", "History"],
    meta: "6 Seasons",
    platform: "Netflix",
    status: "released",
    releaseDate: "September 12, 2013",
    runtime: "60m episodes",
    language: "English",
    country: "UK",
    crew: "Steven Knight",
    tagline: "By order of the Peaky Blinders.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJ5vFq6xRW9VwJUlGav5dk38wRSjNJF0F8AQ6YH-oTivu-vzhC40yBngY7&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/oVzVdvGIC7U",
    cast: [
      { name: "Cillian Murphy", character: "Thomas Shelby" },
      { name: "Paul Anderson", character: "Arthur Shelby" },
      { name: "Helen McCrory", character: "Polly Gray" },
      { name: "Sophie Rundle", character: "Ada Shelby" },
      { name: "Tom Hardy", character: "Alfie Solomons" }
    ],
    synopsis: "In 1919 Birmingham, war veteran Thomas Shelby leads his razor-wielding street gang into British political power.",
    votes: 56300,
    split: { perfection: 77, goodtogo: 18, mid: 4, skipit: 1 },
    reviews: [{ user: "@shelby_co", verdict: "perfection", text: "Cillian Murphy defines cool. The swagger and soundtrack are immaculate." }]
  },
  {
    id: "moneyheist",
    title: "Money Heist",
    type: "show",
    year: 2021,
    genres: ["Crime", "Thriller", "Action"],
    meta: "5 Seasons",
    platform: "Netflix",
    status: "released",
    releaseDate: "May 2, 2017",
    runtime: "50m episodes",
    language: "Spanish",
    country: "Spain",
    crew: "Álex Pina",
    tagline: "The Professor always has one more plan.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BODdiNWI5ZjgtY2RhZi00ODlmLTkyNDEtMzIyMTEyZDE2ZjNjXkEyXkFqcGc@._V1_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/htqXL94Rao4",
    cast: [
      { name: "Álvaro Morte", character: "The Professor" },
      { name: "Úrsula Corberó", character: "Tokyo" },
      { name: "Itziar Ituño", character: "Raquel Murillo" },
      { name: "Pedro Alonso", character: "Berlin" },
      { name: "Paco Tous", character: "Moscow" }
    ],
    synopsis: "A criminal mastermind orchestrates eight recruits wearing Dalí masks to hold up the Royal Mint of Spain and print their own billions.",
    votes: 49800,
    split: { perfection: 62, goodtogo: 26, mid: 9, skipit: 3 },
    reviews: [{ user: "@bella_ciao", verdict: "perfection", text: "The smartest heist setups that keep you guessing on the edge of your seat." }]
  },
  {
    id: "theboys",
    title: "The Boys",
    type: "show",
    year: 2024,
    genres: ["Action", "Sci-Fi", "Comedy"],
    meta: "4 Seasons",
    platform: "Prime Video",
    status: "released",
    releaseDate: "July 26, 2019",
    runtime: "60m episodes",
    language: "English",
    country: "USA",
    crew: "Eric Kripke",
    tagline: "Never meet your heroes.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BZjU4OWNiYzQtMzc1NS00NjZlLTgyYTctZWY4ZmEzMTkxYjA4XkEyXkFqcGc@._V1_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/M1bhOaLV4FU",
    cast: [
      { name: "Karl Urban", character: "Billy Butcher" },
      { name: "Antony Starr", character: "Homelander" },
      { name: "Jack Quaid", character: "Hughie Campbell" },
      { name: "Erin Moriarty", character: "Starlight" },
      { name: "Jessie T. Usher", character: "A-Train" }
    ],
    synopsis: "A rogue squad of vigilantes wage guerrilla warfare against corrupt corporate superheroes who abuse their powers.",
    votes: 51200,
    split: { perfection: 73, goodtogo: 20, mid: 5, skipit: 2 },
    reviews: [{ user: "@diabolical", verdict: "perfection", text: "Antony Starr portrays the most deeply terrifying villain on television." }]
  },
  {
    id: "wednesday",
    title: "Wednesday",
    type: "show",
    year: 2022,
    genres: ["Comedy", "Fantasy", "Mystery"],
    meta: "1 Season",
    platform: "Netflix",
    status: "released",
    releaseDate: "November 23, 2022",
    runtime: "45m episodes",
    language: "English",
    country: "USA",
    crew: "Tim Burton",
    tagline: "Smart, sarcastic and a little dead inside.",
    posterImg: "https://m.media-amazon.com/images/I/81Iq5fhfNGL._AC_UF1000,1000_QL80_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/Di310BC80ew",
    cast: [
      { name: "Jenna Ortega", character: "Wednesday Addams" },
      { name: "Emma Myers", character: "Enid Sinclair" },
      { name: "Percy Hynes White", character: "Xavier Thorpe" },
      { name: "Hunter Doohan", character: "Tyler Galpin" },
      { name: "Gwendoline Christie", character: "Principal Larissa Weems" }
    ],
    synopsis: "While attending Nevermore Academy, Wednesday Addams attempts to master her psychic powers and solve a 25-year-old murder spree.",
    votes: 39800,
    split: { perfection: 58, goodtogo: 30, mid: 9, skipit: 3 },
    reviews: [{ user: "@addams", verdict: "goodtogo", text: "Jenna Ortega gives a phenomenal performance with biting deadpan delivery." }]
  },
  {
    id: "squidgame",
    title: "Squid Game",
    type: "show",
    year: 2024,
    genres: ["Thriller", "Drama", "Mystery"],
    meta: "2 Seasons",
    platform: "Netflix",
    status: "released",
    releaseDate: "September 17, 2021",
    runtime: "55m episodes",
    language: "Korean",
    country: "South Korea",
    crew: "Hwang Dong-hyuk",
    tagline: "456 players. One prize. No exit.",
    posterImg: "https://m.media-amazon.com/images/I/7118ecsxO3L.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/oqxAJKy0ii4",
    cast: [
      { name: "Lee Jung-jae", character: "Seong Gi-hun" },
      { name: "Park Hae-soo", character: "Cho Sang-woo" },
      { name: "Wi Ha-joon", character: "Hwang Jun-ho" },
      { name: "HoYeon Jung", character: "Kang Sa-byeok" },
      { name: "O Yeong-su", character: "Oh Il-nam" }
    ],
    synopsis: "Hundreds of cash-strapped contestants battle in childhood games for a 45.6 billion won prize with lethal stakes.",
    votes: 62100,
    split: { perfection: 64, goodtogo: 24, mid: 9, skipit: 3 },
    reviews: [{ user: "@seoul", verdict: "perfection", text: "Unforgiving tension and incredible socio-economic commentary." }]
  },
  {
    id: "you",
    title: "You",
    type: "show",
    year: 2024,
    genres: ["Crime", "Drama", "Thriller"],
    meta: "4 Seasons",
    platform: "Netflix",
    status: "released",
    releaseDate: "September 9, 2018",
    runtime: "45m episodes",
    language: "English",
    country: "USA",
    crew: "Greg Berlanti",
    tagline: "What would you do for love?",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTl1IKj8M2pFiUPZ3hVXXZMF1y7iFTJStHbTbia9jcVG33r4BbO-BgmtKhc&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/vaKJ_e2vLyo",
    cast: [
      { name: "Penn Badgley", character: "Joe Goldberg" },
      { name: "Victoria Pedretti", character: "Love Quinn" },
      { name: "Elizabeth Lail", character: "Guinevere Beck" },
      { name: "Ambyr Childers", character: "Candace Stone" },
      { name: "Jenna Ortega", character: "Ellie Alves" }
    ],
    synopsis: "A dangerously charming bookstore manager turns obsessive, using tech to stalk and entrap those he becomes infatuated with.",
    votes: 38700,
    split: { perfection: 55, goodtogo: 31, mid: 10, skipit: 4 },
    reviews: [{ user: "@hello_you", verdict: "goodtogo", text: "Penn Badgley's whispered interior monologue makes this addictively dark." }]
  },
  {
    id: "lanterns2026",
    title: "Lanterns",
    type: "show",
    year: 2026,
    genres: ["Action", "Mystery", "Sci-Fi", "Crime"],
    meta: "1 Season (Airing)",
    platform: "Disney+ Hotstar",
    status: "released",
    releaseDate: "August 16, 2026",
    runtime: "60m episodes",
    language: "English",
    country: "USA",
    crew: "Chris Mundy",
    tagline: "No evil shall escape their sight.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BM2ZjZDNlNDgtMjJlMy00NGRjLThlMGEtM2U4N2E4MDUwNjNmXkEyXkFqcGc@._V1_QL75_UY281_CR14,0,190,281_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/7UIBOsuUwc4",
    cast: [
      { name: "Kyle Chandler", character: "Hal Jordan" },
      { name: "Aaron Pierre", character: "John Stewart" },
      { name: "Kelly Macdonald", character: "Kerry" },
      { name: "Ulrich Thomsen", character: "Sinestro" },
      { name: "Nathan Fillion", character: "Guy Gardner" }
    ],
    synopsis: "New recruit John Stewart and Lantern legend Hal Jordan, two intergalactic cops, are drawn into a dark, earth-based mystery with cosmic ties as they investigate a murder in the American heartland.",
    votes: 11200,
    split: { perfection: 61, goodtogo: 28, mid: 9, skipit: 2 },
    reviews: [{ user: "@emerald_knight", verdict: "perfection", text: "A True Detective-style mystery wrapped around cosmic Green Lantern lore. Unexpectedly great." }]
  },
  {
    id: "demonslayer",
    title: "Demon Slayer",
    type: "anime",
    year: 2019,
    genres: ["Action", "Fantasy", "Supernatural", "Animation"],
    meta: "4 Seasons",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "April 6, 2019",
    runtime: "23m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Haruo Sotozaki",
    tagline: "A family shattered, a blade forged.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkzWeBAHOkywfcqjhThGccd6eDEmPYx6WYTpNh3OCWcl4OYhnQFoT5Ao-8&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/VQGCw1Bsatk",
    cast: [
      { name: "Natsuki Hanae", character: "Tanjiro Kamado" },
      { name: "Akari Kito", character: "Nezuko Kamado" },
      { name: "Hiro Shimono", character: "Zenitsu Agatsuma" },
      { name: "Yoshitsugu Matsuoka", character: "Inosuke Hashibira" },
      { name: "Takahiro Sakurai", character: "Giyu Tomioka" }
    ],
    synopsis: "Tanjiro Kamado sets out to become a demon slayer to save his sister Nezuko and avenge his slaughtered family.",
    votes: 79200,
    split: { perfection: 88, goodtogo: 9, mid: 2, skipit: 1 },
    reviews: [{ user: "@hashira", verdict: "perfection", text: "Ufotable animation makes every single battle sequence an absolute visual feast." }]
  },
  {
    id: "jujutsukaisen",
    title: "Jujutsu Kaisen",
    type: "anime",
    year: 2020,
    genres: ["Action", "Supernatural", "Fantasy", "Animation"],
    meta: "2 Seasons",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "October 3, 2020",
    runtime: "23m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Sunghoo Park",
    tagline: "Turn the tide against cursed energy.",
    posterImg: "https://thumb.wikimedia.org/wikipedia/en/thumb/0/07/JujutsuKaisenkeyvisual.jpg/250px-JujutsuKaisenkeyvisual.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail",
    trailerUrl: "https://www.youtube-nocookie.com/embed/pkz-QFRqj7c",
    cast: [
      { name: "Junya Enoki", character: "Yuji Itadori" },
      { name: "Yuma Uchida", character: "Megumi Fushiguro" },
      { name: "Asami Seto", character: "Nobara Kugisaki" },
      { name: "Yuichi Nakamura", character: "Satoru Gojo" },
      { name: "Kenjiro Tsuda", character: "Kento Nanami" }
    ],
    synopsis: "A boy swallows a cursed talisman - the finger of a demon - and becomes cursed himself, entering a secret society of Jujutsu Sorcerers.",
    votes: 75400,
    split: { perfection: 85, goodtogo: 11, mid: 3, skipit: 1 },
    reviews: [{ user: "@domain_expansion", verdict: "perfection", text: "The Shibuya Incident arc is peak modern shonen storytelling." }]
  },
  {
    id: "attackontitan",
    title: "Attack on Titan",
    type: "anime",
    year: 2023,
    genres: ["Action", "Drama", "Fantasy", "Animation"],
    meta: "4 Seasons",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "April 7, 2013",
    runtime: "24m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Tetsuro Araki, Yuichiro Hayashi",
    tagline: "To survive, you must become the monster.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BZjliODY5MzQtMmViZC00MTZmLWFhMWMtMjMwM2I3OGY1MTRiXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/M_OauHnAFcI",
    cast: [
      { name: "Yuki Kaji", character: "Eren Jaeger" },
      { name: "Yui Ishikawa", character: "Mikasa Ackerman" },
      { name: "Marina Inoue", character: "Armin Arlert" },
      { name: "Hiroshi Kamiya", character: "Levi Ackerman" },
      { name: "Daisuke Ono", character: "Erwin Smith" }
    ],
    synopsis: "After his hometown is destroyed and his mother is killed, young Eren Jaeger vows cleansing the earth of giant humanoid Titans.",
    votes: 91000,
    split: { perfection: 93, goodtogo: 5, mid: 1, skipit: 1 },
    reviews: [{ user: "@scout_regiment", verdict: "perfection", text: "An absolute masterpiece of geopolitical intrigue, twist, and philosophy." }]
  },
  {
    id: "onepiece",
    title: "One Piece",
    type: "anime",
    year: 1999,
    genres: ["Action", "Adventure", "Fantasy", "Animation"],
    meta: "Ongoing",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "October 20, 1999",
    runtime: "24m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Eiichiro Oda (Creator) / Konosuke Uda",
    tagline: "Set sail for the ultimate treasure!",
    posterImg: "https://m.media-amazon.com/images/I/81pXr7DpHoL.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/S8_oZzgeNQA",
    cast: [
      { name: "Mayumi Tanaka", character: "Monkey D. Luffy" },
      { name: "Kazuya Nakai", character: "Roronoa Zoro" },
      { name: "Akemi Okamura", character: "Nami" },
      { name: "Kappei Yamaguchi", character: "Usopp" },
      { name: "Hiroaki Hirata", character: "Sanji" }
    ],
    synopsis: "Monkey D. Luffy sails with his pirate crew aboard the Straw Hat Pirates in search of the legendary treasure known as 'One Piece'.",
    votes: 84100,
    split: { perfection: 89, goodtogo: 8, mid: 2, skipit: 1 },
    reviews: [{ user: "@pirate_king", verdict: "perfection", text: "The world building and emotional payoffs across decades are unmatched." }]
  },
  {
    id: "chainsawman",
    title: "Chainsaw Man",
    type: "anime",
    year: 2022,
    genres: ["Action", "Horror", "Supernatural", "Animation"],
    meta: "1 Season",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "October 12, 2022",
    runtime: "24m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Ryu Nakayama",
    tagline: "A devilish new breed of hero.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BZmMzNGVhODktYmU5MS00MDg1LThlNTEtNTMyYTg5MDA0Njk4XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/j9SgTNzOjp8",
    cast: [
      { name: "Kikunosuke Toya", character: "Denji" },
      { name: "Tomori Kusunoki", character: "Makima" },
      { name: "Shogo Sakata", character: "Aki Hayakawa" },
      { name: "Fairouz Ai", character: "Power" },
      { name: "Mariya Ise", character: "Himeno" }
    ],
    synopsis: "Following a betrayal, a young man merging with his pet devil dog becomes 'Chainsaw Man', joining elite public safety devil hunters.",
    votes: 51200,
    split: { perfection: 79, goodtogo: 16, mid: 4, skipit: 1 },
    reviews: [{ user: "@pochita", verdict: "perfection", text: "Cinematic directing choices and grounded grit make this unlike any standard anime." }]
  },
  {
    id: "steinsgate",
    title: "Steins;Gate",
    type: "anime",
    year: 2011,
    genres: ["Sci-Fi", "Thriller", "Drama", "Animation"],
    meta: "1 Season",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "April 6, 2011",
    runtime: "24m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Takuya Sato, Hiroshi Hamasaki",
    tagline: "El Psy Kongroo.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BZjI1YjZiMDUtZTI3MC00YTA5LWIzMmMtZmQ0NTZiYWM4NTYwXkEyXkFqcGc@._V1_jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/27OZc-ku6is",
    cast: [
      { name: "Mamoru Miyano", character: "Rintaro Okabe" },
      { name: "Asami Imai", character: "Kurisu Makise" },
      { name: "Kana Hanazawa", character: "Mayuri Shiina" },
      { name: "Tomokazu Seki", character: "Itaru Hashida" },
      { name: "Yu Kobayashi", character: "Ruka Urushibara" }
    ],
    synopsis: "Self-proclaimed mad scientist Rintaro Okabe and his friends accidentally discover a method of sending text messages into the past.",
    votes: 49800,
    split: { perfection: 91, goodtogo: 7, mid: 1, skipit: 1 },
    reviews: [{ user: "@hououin", verdict: "perfection", text: "Slow burn first half pays off into the most intense time travel thriller ever written." }]
  },
  {
    id: "deathnote",
    title: "Death Note",
    type: "anime",
    year: 2006,
    genres: ["Thriller", "Mystery", "Supernatural", "Animation"],
    meta: "1 Season",
    platform: "Netflix",
    status: "released",
    releaseDate: "October 4, 2006",
    runtime: "23m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Tetsuro Araki",
    tagline: "This note shall determine the fate of humanity.",
    posterImg: "https://m.media-amazon.com/images/I/61FscMj+lSL._AC_UF894,1000_QL80_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/NlJZ-Ygsh_A",
    cast: [
      { name: "Mamoru Miyano", character: "Light Yagami" },
      { name: "Kappei Yamaguchi", character: "L" },
      { name: "Aya Hirano", character: "Misa Amane" },
      { name: "Shido Nakamura", character: "Ryuk" },
      { name: "Noriko Hidaka", character: "Near" }
    ],
    synopsis: "An intelligent high school student goes on a secret crusade to eliminate criminals after finding a supernatural notebook that kills anyone whose name is written in it.",
    votes: 82300,
    split: { perfection: 87, goodtogo: 10, mid: 2, skipit: 1 },
    reviews: [{ user: "@kira", verdict: "perfection", text: "The psychological chess match between Light and L is legendary." }]
  },
  {
    id: "fullmetalfa",
    title: "Fullmetal Alchemist: Brotherhood",
    type: "anime",
    year: 2009,
    genres: ["Action", "Adventure", "Fantasy", "Animation"],
    meta: "1 Season",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "April 5, 2009",
    runtime: "24m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Yasuhiro Irie",
    tagline: "To gain, you must endure sacrifice.",
    posterImg: "https://m.media-amazon.com/images/I/61eyyyGXMKL._AC_UF894,1000_QL80_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/fsj3Vl9aI50",
    cast: [
      { name: "Romi Park", character: "Edward Elric" },
      { name: "Rie Kugimiya", character: "Alphonse Elric" },
      { name: "Megumi Takamoto", character: "Winry Rockbell" },
      { name: "Shin-ichiro Miki", character: "Roy Mustang" },
      { name: "Maaya Sakamoto", character: "Riza Hawkeye" }
    ],
    synopsis: "Two brothers search for a Philosopher's Stone after an attempt to revive their deceased mother goes horribly wrong.",
    votes: 88100,
    split: { perfection: 95, goodtogo: 4, mid: 1, skipit: 0 },
    reviews: [{ user: "@state_alchemist", verdict: "perfection", text: "The undisputed gold standard of narrative pacing and character arcs." }]
  },
  {
    id: "hunterxhunter",
    title: "Hunter x Hunter",
    type: "anime",
    year: 2011,
    genres: ["Action", "Adventure", "Fantasy", "Animation"],
    meta: "6 Seasons",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "October 2, 2011",
    runtime: "23m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Hiroshi Kojina",
    tagline: "Enter a vast world of limitless adventure.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BNmM5NjU2MWItOGQzYi00ODgxLWFiNTQtYTg1M2UwODQ1NTE2XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/d6kBeJjTGnY",
    cast: [
      { name: "Megumi Han", character: "Gon Freecss" },
      { name: "Mariya Ise", character: "Killua Zoldyck" },
      { name: "Keiji Fujiwara", character: "Leorio Paradinight" },
      { name: "Daisuke Namikawa", character: "Hisoka Morow" },
      { name: "Miyuki Sawashiro", character: "Kurapika" }
    ],
    synopsis: "Gon Freecss discovers that his father, whom he was told was dead, is actually a world-renowned Hunter, prompting him to take the Hunter Examination.",
    votes: 74200,
    split: { perfection: 90, goodtogo: 8, mid: 1, skipit: 1 },
    reviews: [{ user: "@chimera_ant", verdict: "perfection", text: "The Chimera Ant arc transforms from a shonen into a profound philosophical exploration." }]
  },
  {
    id: "mobpsycho100",
    title: "Mob Psycho 100",
    type: "anime",
    year: 2022,
    genres: ["Action", "Comedy", "Supernatural", "Animation"],
    meta: "3 Seasons",
    platform: "Crunchyroll",
    status: "released",
    releaseDate: "July 12, 2016",
    runtime: "24m episodes",
    language: "Japanese",
    country: "Japan",
    crew: "Yuzuru Tachikawa",
    tagline: "When his emotional meter hits 100, watch out.",
    posterImg: "https://upload.wikimedia.org/wikipedia/en/6/62/Mob_Psycho_100_TV.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    trailerUrl: "https://www.youtube-nocookie.com/embed/EuiUvG_cibY",
    cast: [
      { name: "Setsuo Ito", character: "Shigeo 'Mob' Kageyama" },
      { name: "Takahiro Sakurai", character: "Arataka Reigen" },
      { name: "Akio Otsuka", character: "Dimple" },
      { name: "Miyu Irino", character: "Ritsu Kageyama" },
      { name: "Yoshitsugu Matsuoka", character: "Teruki Hanazawa" }
    ],
    synopsis: "A psychic middle school boy trying to live a normal life finds his psychic powers exploding whenever his emotional capacity reaches 100 percent.",
    votes: 63100,
    split: { perfection: 91, goodtogo: 7, mid: 1, skipit: 1 },
    reviews: [{ user: "@telekinetic", verdict: "perfection", text: "A breathtakingly creative masterpiece about emotional growth and kindness." }]
  },
  {
    id: "theodyssey",
    title: "The Odyssey",
    type: "movie",
    year: 2026,
    genres: ["Action", "Adventure", "Fantasy"],
    meta: "2h 52m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/the-odyssey/ET00452034",
    status: "released",
    releaseDate: "July 17, 2026",
    runtime: "2h 52m",
    language: "English",
    country: "USA",
    crew: "Christopher Nolan",
    tagline: "Defy the gods.",
    posterImg: "https://upload.wikimedia.org/wikipedia/en/9/90/The_Odyssey_%282026_film%29_poster.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail_unscaled",
    trailerUrl: "https://www.youtube-nocookie.com/embed/UFx8AeaXsHQ",
    cast: [
      { name: "Matt Damon", character: "Odysseus" },
      { name: "Tom Holland", character: "Telemachus" },
      { name: "Anne Hathaway", character: "Penelope" },
      { name: "Robert Pattinson", character: "Antinous" },
      { name: "Zendaya", character: "Athena" }
    ],
    synopsis: "Odysseus, the legendary King of Ithaca, embarks on a long and perilous journey home after the Trojan War, confronting gods, monsters, and the limits of his own cunning.",
    votes: 34200,
    split: { perfection: 84, goodtogo: 12, mid: 3, skipit: 1 },
    reviews: [{ user: "@ithaca_bound", verdict: "perfection", text: "Nolan's most humanist film yet. The Cyclops sequence alone justifies IMAX." }]
  },
  {
    id: "spidermanbrandnewday",
    title: "Spider-Man: Brand New Day",
    type: "movie",
    year: 2026,
    genres: ["Action", "Adventure", "Sci-Fi"],
    meta: "2h 25m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/spiderman-brand-new-day/ET00447840",
    status: "released",
    releaseDate: "July 31, 2026",
    runtime: "2h 25m",
    language: "English",
    country: "USA",
    crew: "Destin Daniel Cretton",
    tagline: "The world may have forgotten Peter Parker, but he hasn't forgotten them.",
    posterImg: "https://resizing.flixster.com/A0AhY7vcoHLlqwO6nfwnyOB6wZA=/ems.cHJkLWVtcy1hc3NldHMvbW92aWVzL2E1NWUwMWJhLWI5OTUtNDZkMy04NmE4LWU5Y2I5NTQ2NTE4OC5qcGc=",
    trailerUrl: "https://www.youtube-nocookie.com/embed/62bIsvRcPv0",
    cast: [
      { name: "Tom Holland", character: "Peter Parker / Spider-Man" },
      { name: "Zendaya", character: "MJ" },
      { name: "Sadie Sink", character: "Jean Grey" },
      { name: "Jon Bernthal", character: "Frank Castle / Punisher" },
      { name: "Mark Ruffalo", character: "Bruce Banner" }
    ],
    synopsis: "Four years after the world forgot he was Peter Parker, Spider-Man continues protecting New York City full-time, until the pressure of watching his old friends move on sparks a change in Peter he may not be able to control.",
    votes: 29800,
    split: { perfection: 71, goodtogo: 21, mid: 6, skipit: 2 },
    reviews: [{ user: "@webswinger", verdict: "perfection", text: "A grounded, street-level Spider-Man story after three movies of multiverse chaos. Refreshing." }]
  },
  {
    id: "hanumanansh",
    title: "Hanuman Ansh",
    type: "movie",
    year: 2026,
    genres: ["Mythology", "Drama"],
    meta: "2h 30m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/hanuman-ansh/ET00507738",
    status: "released",
    releaseDate: "August 7, 2026",
    runtime: "2h 30m",
    language: "Hindi",
    country: "India",
    crew: "Vishal Chaturvedi",
    tagline: "Faith awakens. Courage rises. A legend begins.",
    posterImg: "https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/hanuman-ansh-et00507738-1787130927.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/YpGhCA2X3gU",
    cast: [
      { name: "Shobhinaw Satyaa", character: "Neem Karoli Baba / Lakshman Das" },
      { name: "Chandan Anand", character: "Supporting Role" },
      { name: "Anil Rastogi", character: "Supporting Role" },
      { name: "Gulshan Pandey", character: "Supporting Role" }
    ],
    synopsis: "A grieving boy leaves home in search of God after losing his mother, traveling across India through different paths of spirituality until he discovers his calling to serve humanity as Neem Karoli Baba.",
    votes: 9600,
    split: { perfection: 77, goodtogo: 17, mid: 4, skipit: 2 },
    reviews: [{ user: "@bhakti_watch", verdict: "perfection", text: "A surprise box-office phenomenon that turned into one of the year's biggest word-of-mouth hits." }]
  },
  {
    id: "mirzapurthemovie",
    title: "Mirzapur: The Movie",
    type: "movie",
    year: 2026,
    genres: ["Action", "Crime", "Thriller"],
    meta: "3h 17m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/mirzapur-the-movie/ET00417686",
    status: "released",
    releaseDate: "September 4, 2026",
    runtime: "3h 17m",
    language: "Hindi",
    country: "India",
    crew: "Gurmmeet Singh",
    tagline: "Gaddi na toh viraasat se milti hai, na siyasat se.",
    posterImg: "https://thumb.wikimedia.org/wikipedia/en/thumb/4/40/Mirzapur_%28film%29.jpg/250px-Mirzapur_%28film%29.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail",
    trailerUrl: "https://www.youtube-nocookie.com/embed/5vMWZhHPlaw",
    cast: [
      { name: "Pankaj Tripathi", character: "Akhandanand 'Kaleen Bhaiya' Tripathi" },
      { name: "Ali Fazal", character: "Guddu Pandit" },
      { name: "Divyenndu", character: "Munna Tripathi" },
      { name: "Rasika Dugal", character: "Beena Tripathi" },
      { name: "Ravi Kishan", character: "Supporting Role" }
    ],
    synopsis: "An untold, standalone chapter set during the first season of Mirzapur, bringing Munna, Guddu, Kaleen Bhaiya and the rest of the crew to the big screen before the events that reshaped the franchise.",
    votes: 18700,
    split: { perfection: 68, goodtogo: 23, mid: 7, skipit: 2 },
    reviews: [{ user: "@bhaukaal", verdict: "perfection", text: "Bigger canvas, same bhaukaal. Munna's comeback alone is worth the ticket." }]
  },
  {
    id: "avengersendgameencore",
    title: "Avengers: Endgame Encore",
    type: "movie",
    year: 2026,
    genres: ["Action", "Sci-Fi", "Adventure"],
    meta: "3h 10m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/avengers-endgame-encore/ET00514163",
    status: "released",
    releaseDate: "September 25, 2026",
    runtime: "3h 10m",
    language: "English",
    country: "USA",
    crew: "Anthony & Joe Russo",
    tagline: "Every ending deserves an encore.",
    posterImg: "https://lumiere-a.akamaihd.net/v1/images/27_marylou_encore_1sht_philippines_40d65796.jpeg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/L2NAh3CIdig",
    cast: [
      { name: "Robert Downey Jr.", character: "Tony Stark / Iron Man" },
      { name: "Chris Evans", character: "Steve Rogers / Captain America" },
      { name: "Chris Hemsworth", character: "Thor" },
      { name: "Scarlett Johansson", character: "Natasha Romanoff" },
      { name: "Mark Ruffalo", character: "Bruce Banner" }
    ],
    synopsis: "The Oscar-winning saga returns to theaters with roughly five minutes of never-before-seen footage and a new post-credits scene, launching Disney's Infinity Vision format and bridging directly into Avengers: Doomsday.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "visionquest",
    title: "VisionQuest",
    type: "show",
    year: 2026,
    genres: ["Sci-Fi", "Drama", "Fantasy"],
    meta: "1 Season: Airing",
    platform: "Disney+ Hotstar",
    watchUrl: "https://www.hotstar.com/in/shows/visionquest/1271652472?search_query=visio",
    status: "released",
    releaseDate: "October 14, 2026",
    runtime: "50m Episodes",
    language: "English",
    country: "USA",
    crew: "Terry Matalas",
    tagline: "Every memory has a price.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQA8PX2CFYZAZEvsZlns4hCkO1yyQBL-gMvJY9vLaNAdQ&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/sXKnmgmbkoE",
    cast: [
      { name: "Paul Bettany", character: "Vision" },
      { name: "James Spader", character: "Ultron" },
      { name: "Ruaridh Mollica", character: "Tommy Maximoff" },
      { name: "T'Nia Miller", character: "Jocasta" },
      { name: "James D'Arcy", character: "J.A.R.V.I.S." }
    ],
    synopsis: "The final chapter of the WandaVision trilogy follows a rebooted Vision as he goes into hiding, consults the AI personas in his own programming, and confronts Ultron while protecting a mysterious boy who may be his son, reincarnate.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "ramayanapart1",
    title: "Ramayana: Rise of A Legend",
    type: "movie",
    year: 2026,
    genres: ["Mythology", "Drama", "Adventure", "Action"],
    meta: "3h 15m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/namit-malhotras-ramayana/ET00451914",
    status: "released",
    releaseDate: "November 5, 2026",
    runtime: "3h 15m",
    language: "Hindi",
    country: "India",
    crew: "Nitesh Tiwari",
    tagline: "Our Truth. Our History.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThsfGCznsNu3zZyP6yFPsDOYnkrrOBZspgnWLZMV11CZE_6gSg-C_tGdNC&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/T0Uduwg2W2w",
    cast: [
      { name: "Ranbir Kapoor", character: "Lord Ram" },
      { name: "Sai Pallavi", character: "Sita" },
      { name: "Yash", character: "Ravana" },
      { name: "Ravi Dubey", character: "Lakshman" },
      { name: "Sunny Deol", character: "Hanuman" }
    ],
    synopsis: "The first chapter of a grand two-part retelling of the Valmiki Ramayana, spanning Ram's exile, his marriage to Sita, and the beginning of his battle against the demon king Ravana.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "godzillaminuszero",
    title: "Godzilla Minus Zero",
    type: "movie",
    year: 2026,
    genres: ["Action", "Sci-Fi", "Drama"],
    meta: "2h 15m",
    platform: "Theatres",
    status: "released",
    releaseDate: "November 6, 2026 (US)",
    runtime: "2h 15m",
    language: "Japanese",
    country: "Japan",
    crew: "Takashi Yamazaki",
    tagline: "There is no third time. Everything ends here.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQh9IhH4VNkw30wSUOspjMjAxzeMC3_46_75_xtP99pBA&s",
    trailerUrl: "https://www.youtube-nocookie.com/embed/kw0YhiqOPFg",
    cast: [
      { name: "Ryunosuke Kamiki", character: "Koichi Shikishima" },
      { name: "Minami Hamabe", character: "Noriko Oishi" },
      { name: "Yuki Yamada", character: "Shiro Mizushima" },
      { name: "Kuranosuke Sasaki", character: "Supporting Role" },
      { name: "Sakura Ando", character: "Sumiko Ota" }
    ],
    synopsis: "Two years after the events of Godzilla Minus One, Japan is still struggling to rebuild when a new threat emerges, forcing the Shikishima family to confront a fresh calamity. The first Japanese production Filmed for IMAX.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "drishyamtheconclusion",
    title: "Drishyam: The Conclusion",
    type: "movie",
    year: 2026,
    genres: ["Thriller", "Crime", "Drama"],
    meta: "2h 30m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/drishyam-the-conclusion/ET00477911",
    status: "released",
    releaseDate: "October 2, 2026",
    runtime: "2h 30m",
    language: "Hindi",
    country: "India",
    crew: "Abhishek Pathak",
    tagline: "Mera Sach, Mera Sahi, Sirf Meri Family Hai.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSo9_12PEeN9PnDABfqjpcwx26UfJUyYUyKz1OlQVJz-w&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/fneuVQ7uO_w",
    cast: [
      { name: "Ajay Devgn", character: "Vijay Salgaonkar" },
      { name: "Tabu", character: "IG Meera Deshmukh" },
      { name: "Shriya Saran", character: "Nandini Salgaonkar" },
      { name: "Jaideep Ahlawat", character: "New Role" },
      { name: "Prakash Raj", character: "New Role" }
    ],
    synopsis: "The final chapter of the Hindi Drishyam franchise brings Vijay Salgaonkar's decade-long fight to protect his family full circle, releasing on the very date that made him a legend.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "clayface",
    title: "Clayface",
    type: "movie",
    year: 2026,
    genres: ["Horror", "Thriller", "Action"],
    meta: "1h 49m",
    platform: "Theatres",
    watchUrl: "https://in.bookmyshow.com/movies/clayface/ET00496545",
    status: "released",
    releaseDate: "October 23, 2026",
    runtime: "1h 49m",
    language: "English",
    country: "USA",
    crew: "James Watkins",
    tagline: "Meet the new face of Gotham.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSt05kfZEi75tJrOtAU2Jv6D3VRbfARaU5N4-u7O1gFew&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/qwacKDJOESw",
    cast: [
      { name: "Tom Rhys Harries", character: "Matt Hagen / Clayface" },
      { name: "Naomi Ackie", character: "Dr. Caitlin Corr" },
      { name: "Max Minghella", character: "John Borrelli" },
      { name: "Eddie Marsan", character: "TBA" },
      { name: "David Dencik", character: "TBA" }
    ],
    synopsis: "Matt Hagen's meteoric rise from Gotham street kid to Hollywood leading man is tragically cut short when a local crime boss's actions leave him horribly disfigured, in DC Studios' first foray into body horror.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "eetha",
    title: "Eetha",
    type: "movie",
    year: 2026,
    genres: ["Drama", "History"],
    meta: "Released",
    platform: "Theatres",
    status: "released",
    releaseDate: "December 4, 2026",
    runtime: "TBA",
    language: "Hindi",
    country: "India",
    crew: "Laxman Utekar",
    tagline: "The rhythm of defiance.",
    posterImg: "https://m.media-amazon.com/images/M/MV5BMDM0ZTgxYjMtMDI3MC00OGUxLTk4N2EtN2U3N2NlY2JhN2MxXkEyXkFqcGc@._V1_.jpg",
    trailerUrl: "https://www.youtube-nocookie.com/embed/zfopTfY3lBU",
    cast: [
      { name: "Shraddha Kapoor", character: "Vithabai Narayangaonkar" },
      { name: "Randeep Hooda", character: "Supporting Role" },
      { name: "Mohammed Zeeshan Ayyub", character: "Supporting Role" },
      { name: "Nana Patekar", character: "Supporting Role" },
      { name: "Anant Joshi", character: "Supporting Role" }
    ],
    synopsis: "A biographical drama charting the resilient life and artistic fire of legendary folk artist and Tamasha performer Vithabai Narayangaonkar as she breaks barriers across Maharashtra.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "dunepart3",
    title: "Dune: Part Three",
    type: "movie",
    year: 2026,
    genres: ["Sci-Fi", "Action", "Adventure"],
    meta: "Upcoming",
    platform: "Theatres",
    status: "upcoming",
    releaseDate: "December 18, 2026",
    runtime: "TBA",
    language: "English",
    country: "USA",
    crew: "Denis Villeneuve",
    tagline: "Forgive me for all I've done.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsDqE20IdhCtNpqD_Go46mhKfyKAoIBrKe5xF0HEChNA&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/NdvqHc56lE0",
    cast: [
      { name: "Timothée Chalamet", character: "Paul Atreides" },
      { name: "Zendaya", character: "Chani" },
      { name: "Jason Momoa", character: "Hayt" },
      { name: "Anya Taylor-Joy", character: "Alia Atreides" },
      { name: "Robert Pattinson", character: "Scytale" }
    ],
    synopsis: "Seventeen years after seizing the Imperium, Emperor Paul Atreides confronts the holy war he unleashed as old allies return and a new threat plots his downfall, in the conclusion to Denis Villeneuve's trilogy based on 'Dune Messiah'.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "avengersdoomsday",
    title: "Avengers: Doomsday",
    type: "movie",
    year: 2026,
    genres: ["Action", "Sci-Fi", "Adventure"],
    meta: "Upcoming",
    platform: "Theatres",
    status: "upcoming",
    releaseDate: "December 18, 2026",
    runtime: "TBA",
    language: "English",
    country: "USA",
    crew: "Anthony & Joe Russo",
    tagline: "Worlds collide.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4JrhH0MZR490ZpgjGRvQsf1_TMPM3kMjWoMXuBAM_-w&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/X1aFkAkFASk",
    cast: [
      { name: "Robert Downey Jr.", character: "Doctor Doom" },
      { name: "Pedro Pascal", character: "Reed Richards / Mister Fantastic" },
      { name: "Chris Hemsworth", character: "Thor" },
      { name: "Vanessa Kirby", character: "Sue Storm / Invisible Woman" },
      { name: "Anthony Mackie", character: "Sam Wilson / Captain America" }
    ],
    synopsis: "Heroes from three different worlds — the Avengers, the Fantastic Four, and the X-Men — are thrust together to confront Victor von Doom, a threat capable of unraveling reality itself.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "king2026",
    title: "King",
    type: "movie",
    year: 2026,
    genres: ["Action", "Thriller"],
    meta: "Upcoming",
    platform: "Theatres",
    status: "upcoming",
    releaseDate: "December 24, 2026",
    runtime: "TBA",
    language: "Hindi",
    country: "India",
    crew: "Siddharth Anand",
    tagline: "Darr nahi, dehshat hoon.",
    posterImg: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRT9c7FOGWqwIOeNYdFnLs7j6MTwaTobKqnK6e6gSilLA&s=10",
    trailerUrl: "https://www.youtube-nocookie.com/embed/Uu2QK9Z9X5E",
    cast: [
      { name: "Shah Rukh Khan", character: "The King" },
      { name: "Suhana Khan", character: "TBA" },
      { name: "Deepika Padukone", character: "TBA" },
      { name: "Abhishek Bachchan", character: "TBA" },
      { name: "Rani Mukerji", character: "TBA" }
    ],
    synopsis: "Shah Rukh Khan returns as a ruthless, world-weary mercenary marked in a hundred countries, in a high-octane action spectacle that also marks his daughter Suhana Khan's theatrical debut.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
  {
    id: "angrybirdsmovie3",
    title: "The Angry Birds Movie 3",
    type: "movie",
    year: 2026,
    genres: ["Animation", "Comedy", "Adventure", "Action"],
    meta: "Upcoming",
    platform: "Theatres",
    status: "upcoming",
    releaseDate: "December 23, 2026",
    runtime: "TBA",
    language: "English",
    country: "USA",
    crew: "John Rice",
    tagline: "Get ready to flock up once more.",
    posterImg: "https://upload.wikimedia.org/wikipedia/en/0/08/The_Angry_Birds_Movie_3_teaser_poster.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    trailerUrl: "https://www.youtube-nocookie.com/embed/a9DB_aUMzME",
    cast: [
      { name: "Jason Sudeikis", character: "Red(Voice)" },
      { name: "Josh Gad", character: "Chuck(Voice)" },
      { name: "Danny McBride", character: "Bomb(Voice)" },
      { name: "Rachel Bloom", character: "Silver(Voice)" },
      { name: "Emma Myers", character: "TBA" }
    ],
    synopsis: "Red, Chuck, and the flock return for a brand new island-hopping adventure, navigating parenthood and wild new threats to protect birdkind.",
    votes: 0,
    split: { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 },
    reviews: []
  },
];

const TITLES = RAW_TITLES.map((m) => ({
  ...m,
  status: getDynamicStatus(m),
  meta: getDynamicMeta(m),
}));
const POSTERS_COL_1 = [
  { title: "Sholay", meta: "1975 · Film", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3xWk3iPV-AT25MvHBXPuGSmXb68h_tQ1uySt_L-HdJQoB28nLfmhUGQcc&s=10" },
  { title: "3 Idiots", meta: "2009 · Film", image: "https://m.media-amazon.com/images/M/MV5BNzc4ZWQ3NmYtODE0Ny00YTQ4LTlkZWItNTBkMGQ0MmUwMmJlXkEyXkFqcGc@._V1_.jpg" },
  { title: "Dangal", meta: "2016 · Film", image: "https://m.media-amazon.com/images/M/MV5BMTQ4MzQzMzM2Nl5BMl5BanBnXkFtZTgwMTQ1NzU3MDI@._V1_.jpg" },
  { title: "RRR", meta: "2022 · Film", image: "https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg" },
  { title: "KGF Chapter 1", meta: "2018 · Film", image: "https://m.media-amazon.com/images/S/pv-target-images/0978dc3775492a124027b21df5153ab61b4c90cc518cbe126ebb3769d34640d5.jpg" },
  { title: "The Godfather", meta: "1972 · Film", image: "https://m.media-amazon.com/images/M/MV5BNGEwYjgwOGQtYjg5ZS00Njc1LTk2ZGEtM2QwZWQ2NjdhZTE5XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg" },
  { title: "Jurassic Park", meta: "1993 · Film", image: "https://upload.wikimedia.org/wikipedia/en/e/e7/Jurassic_Park_poster.jpg" },
  { title: "Saiyaara", meta: "2025 · Film", image: "https://m.media-amazon.com/images/M/MV5BMTk2ZmFhYjctYWZiYy00N2IxLWEzMWItZGRiMDY4ZDQwZWFlXkEyXkFqcGc@._V1_.jpg" },
];

const POSTERS_COL_2 = [
  { title: "Avenger Infinity War", meta: "2018 · Film", image: "https://m.media-amazon.com/images/M/MV5BMjMxNjY2MDU1OV5BMl5BanBnXkFtZTgwNzY1MTUwNTM@._V1_FMjpg_UX1000_.jpg" },
  { title: "Mirzapur", meta: "Series", image: "https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p16201104_b_v11_ab.jpg" },
  { title: "Inception", meta: "2010 · Film", image: "https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg" },
  { title: "The Batman", meta: "2022 · Film", image: "https://upload.wikimedia.org/wikipedia/en/f/ff/The_Batman_%28film%29_poster.jpg" },
  { title: "Interstellar", meta: "2014 · Film", image: "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg" },
  { title: "Breaking Bad", meta: "Series", image: "https://resizing.flixster.com/62L88C8qWkMfLCuFC81FWJYCo2Y=/fit-in/705x460/v2/https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p185846_b_v8_ad.jpg" },
  { title: "Stranger Things", meta: "Series", image: "https://m.media-amazon.com/images/M/MV5BMjEzMDAxOTUyMV5BMl5BanBnXkFtZTgwNzAxMzYzOTE@._V1_FMjpg_UX1000_.jpg" },
];

/* ============================== VALIDATIONS & HELPERS ============================== */

function validateMobile(v) { return /^[6-9]\d{9}$/.test(v); }
function validateUsername(v) { return /^[a-zA-Z0-9_]{4,20}$/.test(v); }
function validatePassword(v) { return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v); }
function validateEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

function isAdult13(dobStr) {
  if (!dobStr) return false;
  const parts = dobStr.split("/");
  if (parts.length !== 3) return false;
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);
  if (isNaN(day) || isNaN(month) || isNaN(year)) return false;
  if (year < 1900 || year > new Date().getFullYear()) return false;
  const dob = new Date(year, month, day);
  if (dob.getFullYear() !== year || dob.getMonth() !== month || dob.getDate() !== day) return false;
  const now = new Date();
  if (dob > now) return false;
  const age = (now - dob) / (365.25 * 24 * 3600 * 1000);
  return age >= 13 && age < 120;
}

function formatDobInput(raw) {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function dominantVerdict(split) {
  if (!split || Object.values(split).every((v) => v === 0)) return null;
  return VERDICTS.reduce((best, v) => (split[v.key] > split[best.key] ? v : best), VERDICTS[0]);
}

function computeSplit(movie, userVerdict, publicReviews = [], currentUsername = null) {
  const counts = {};
  VERDICTS.forEach((v) => {
    counts[v.key] = Math.round(((movie.votes || 0) * (movie.split?.[v.key] || 0)) / 100);
  });

  const handle = currentUsername ? `@${currentUsername.toLowerCase()}` : null;
  let currentUserInReviews = false;

  publicReviews.forEach((rev) => {
    if (rev?.verdict && counts[rev.verdict] !== undefined) {
      counts[rev.verdict] += 1;
      if (handle && rev.user?.toLowerCase() === handle) {
        currentUserInReviews = true;
      }
    }
  });

  if (userVerdict && !currentUserInReviews && counts[userVerdict] !== undefined) {
    counts[userVerdict] += 1;
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 };
  const pct = {};
  VERDICTS.forEach((v) => {
    pct[v.key] = Math.round((counts[v.key] / total) * 1000) / 10;
  });
  return pct;
}

function formatPlatformLabel(platform) {
  if (Array.isArray(platform)) {
    return platform.length > 0 ? platform.join(" · ") : "TBA";
  }
  return platform || "TBA";
}

const getUserKey = (user) => (user ? (user.username || user.mobile || user.firstName) : "__guest__");

const DEFAULT_WATCH_LATER_COLLECTION = {
  id: "watch-later",
  name: "Watch Later",
  isPublic: false,
  items: [],
};

/* ============================== REDUX TOOLKIT SETUP ============================== */

const loadInitialState = () => {
  try {
    return {
      accounts: JSON.parse(localStorage.getItem("bingeflix_accounts") || "[]"),
      user: JSON.parse(localStorage.getItem("bingeflix_current_user") || "null"),
      userActivity: JSON.parse(localStorage.getItem("bingeflix_user_activity") || "{}"),
      publicReviews: JSON.parse(localStorage.getItem("bingeflix_public_reviews") || "{}"),
      dynamicTitles: {},
    };
  } catch {
    return {
      accounts: [],
      user: null,
      userActivity: {},
      publicReviews: {},
      dynamicTitles: {},
    };
  }
};

const ensureUserBucket = (state, key) => {
  if (!state.userActivity[key]) {
    state.userActivity[key] = {
      watchlist: [],
      watched: [],
      interested: [],
      collections: [{ ...DEFAULT_WATCH_LATER_COLLECTION, items: [] }],
      userVerdicts: {},
      ratedOrder: [],
    };
  } else {
    const bucket = state.userActivity[key];
    if (!Array.isArray(bucket.watchlist)) bucket.watchlist = [];
    if (!Array.isArray(bucket.watched)) bucket.watched = [];
    if (!Array.isArray(bucket.interested)) bucket.interested = [];
    if (!Array.isArray(bucket.collections) || bucket.collections.length === 0) {
      bucket.collections = [{ ...DEFAULT_WATCH_LATER_COLLECTION, items: [...bucket.watchlist] }];
    } else if (!bucket.collections.some((c) => c.id === "watch-later" || c.name.toLowerCase() === "watch later")) {
      bucket.collections.unshift({ ...DEFAULT_WATCH_LATER_COLLECTION, items: [...bucket.watchlist] });
    }
    if (!bucket.userVerdicts) bucket.userVerdicts = {};
    if (!Array.isArray(bucket.ratedOrder)) bucket.ratedOrder = [];
  }
};

const bingeFlixSlice = createSlice({
  name: "bingeflix",
  initialState: loadInitialState(),
  reducers: {
    hydrateCloudState(state, action) {
      const { userKey, activity, publicReviews } = action.payload;
      if (userKey && activity) {
        ensureUserBucket(state, userKey);
        const target = state.userActivity[userKey];
        target.watchlist = Array.isArray(activity.watchlist) ? activity.watchlist : target.watchlist;
        target.watched = Array.isArray(activity.watched) ? activity.watched : target.watched;
        target.interested = Array.isArray(activity.interested) ? activity.interested : target.interested;
        if (Array.isArray(activity.collections) && activity.collections.length > 0) {
          target.collections = activity.collections;
        }
        target.userVerdicts = activity.userVerdicts || target.userVerdicts;
        target.ratedOrder = Array.isArray(activity.ratedOrder) ? activity.ratedOrder : target.ratedOrder;
      }
      if (publicReviews) {
        state.publicReviews = publicReviews;
      }
    },
    cacheDynamicTitles(state, action) {
      action.payload.forEach((item) => {
        if (item?.id) {
          const base = TITLES.find((m) => m.id === item.id) || {};
          const merged = {
            ...base,
            ...(state.dynamicTitles[item.id] || {}),
            ...item,
          };
          merged.status = getDynamicStatus(merged);
          merged.meta = getDynamicMeta(merged);
          state.dynamicTitles[item.id] = merged;
        }
      });
    },
    toggleWatchlist(state, action) {
      const id = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const bucket = state.userActivity[key];
      const idx = bucket.watchlist.indexOf(id);
      const watchLaterCol = bucket.collections.find(
        (c) => c.id === "watch-later" || c.name.toLowerCase() === "watch later"
      );

      if (idx >= 0) {
        bucket.watchlist.splice(idx, 1);
        if (watchLaterCol) {
          watchLaterCol.items = watchLaterCol.items.filter((x) => x !== id);
        }
      } else {
        bucket.watchlist.push(id);
        if (watchLaterCol && !watchLaterCol.items.includes(id)) {
          watchLaterCol.items.push(id);
        }
      }
    },
    toggleWatched(state, action) {
      const id = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const list = state.userActivity[key].watched;
      const idx = list.indexOf(id);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.push(id);
      }
    },
    toggleInterested(state, action) {
      const id = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const bucket = state.userActivity[key];
      const idx = bucket.interested.indexOf(id);
      if (idx >= 0) {
        bucket.interested.splice(idx, 1);
        bucket.watchlist = bucket.watchlist.filter((x) => x !== id);
      } else {
        bucket.interested.push(id);
        if (!bucket.watchlist.includes(id)) {
          bucket.watchlist.push(id);
        }
      }
    },
    createCollection(state, action) {
      const { name, isPublic = false, initialMovieId = null } = action.payload;
      const trimmed = (name || "").trim();
      if (!trimmed) return;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const bucket = state.userActivity[key];
      const exists = bucket.collections.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
      if (exists) {
        if (initialMovieId && !exists.items.includes(initialMovieId)) {
          exists.items.push(initialMovieId);
        }
        return;
      }
      bucket.collections.push({
        id: `col-${Date.now()}`,
        name: trimmed,
        isPublic: Boolean(isPublic),
        items: initialMovieId ? [initialMovieId] : [],
      });
    },
    toggleTitleInCollection(state, action) {
      const { collectionId, movieId } = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const bucket = state.userActivity[key];
      const col = bucket.collections.find((c) => c.id === collectionId);
      if (!col) return;
      const idx = col.items.indexOf(movieId);
      if (idx >= 0) {
        col.items.splice(idx, 1);
        if (col.id === "watch-later") {
          bucket.watchlist = bucket.watchlist.filter((x) => x !== movieId);
        }
      } else {
        col.items.push(movieId);
        if (col.id === "watch-later" && !bucket.watchlist.includes(movieId)) {
          bucket.watchlist.push(movieId);
        }
      }
    },
    toggleCollectionVisibility(state, action) {
      const collectionId = action.payload;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      const col = state.userActivity[key].collections.find((c) => c.id === collectionId);
      if (col) {
        col.isPublic = !col.isPublic;
      }
    },
    deleteCollection(state, action) {
      const collectionId = action.payload;
      if (collectionId === "watch-later") return;
      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      state.userActivity[key].collections = state.userActivity[key].collections.filter(
        (c) => c.id !== collectionId
      );
    },
    rateTitle(state, action) {
      const { id, verdict } = action.payload;
      const movie = state.dynamicTitles[id] || TITLES.find((m) => m.id === id);
      if (getDynamicStatus(movie) === "upcoming") return;

      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      state.userActivity[key].userVerdicts[id] = verdict;
      if (!state.userActivity[key].watched.includes(id)) {
        state.userActivity[key].watched.push(id);
      }

      const order = state.userActivity[key].ratedOrder;
      const idx = order.indexOf(id);
      if (idx >= 0) {
        order.splice(idx, 1);
      }
      order.push(id);
    },
    postReview(state, action) {
      const { movieId, text, verdict, author } = action.payload;
      const movie = state.dynamicTitles[movieId] || TITLES.find((m) => m.id === movieId);
      if (getDynamicStatus(movie) === "upcoming") return;

      if (!state.publicReviews[movieId]) {
        state.publicReviews[movieId] = [];
      }
      state.publicReviews[movieId].unshift({
        user: `@${author}`,
        verdict,
        text,
        createdAt: new Date().toISOString(),
      });

      const key = getUserKey(state.user);
      ensureUserBucket(state, key);
      state.userActivity[key].userVerdicts[movieId] = verdict;
      if (!state.userActivity[key].watched.includes(movieId)) {
        state.userActivity[key].watched.push(movieId);
      }
      const order = state.userActivity[key].ratedOrder;
      const idx = order.indexOf(movieId);
      if (idx >= 0) {
        order.splice(idx, 1);
      }
      order.push(movieId);
    },
    registerAccount(state, action) {
      const payload = {
        ...action.payload,
        createdAt: action.payload.createdAt || new Date().toISOString(),
      };
      state.accounts.push(payload);
      state.user = payload;
      const key = getUserKey(payload);
      ensureUserBucket(state, key);
    },
    updateUserProfile(state, action) {
      if (!state.user) return;
      state.user = { ...state.user, ...action.payload };
      const idx = state.accounts.findIndex(
        (a) => a.username.toLowerCase() === state.user.username.toLowerCase()
      );
      if (idx >= 0) {
        state.accounts[idx] = state.user;
      }
    },
    setCurrentUser(state, action) {
      state.user = action.payload;
      const key = getUserKey(action.payload);
      ensureUserBucket(state, key);
    },
    signOut(state) {
      state.user = null;
    },
  },
});

export const {
  hydrateCloudState,
  cacheDynamicTitles,
  toggleWatchlist,
  toggleWatched,
  toggleInterested,
  createCollection,
  toggleTitleInCollection,
  toggleCollectionVisibility,
  deleteCollection,
  rateTitle,
  postReview,
  registerAccount,
  updateUserProfile,
  setCurrentUser,
  signOut,
} = bingeFlixSlice.actions;

const CLOUD_SYNC_ACTIONS = new Set([
  "bingeflix/toggleWatchlist",
  "bingeflix/toggleWatched",
  "bingeflix/toggleInterested",
  "bingeflix/createCollection",
  "bingeflix/toggleTitleInCollection",
  "bingeflix/toggleCollectionVisibility",
  "bingeflix/deleteCollection",
  "bingeflix/rateTitle",
  "bingeflix/postReview",
]);

const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);
  const state = storeApi.getState().bingeflix;

  try {
    localStorage.setItem("bingeflix_accounts", JSON.stringify(state.accounts));
    localStorage.setItem("bingeflix_user_activity", JSON.stringify(state.userActivity));
    localStorage.setItem("bingeflix_public_reviews", JSON.stringify(state.publicReviews));
    if (state.user) {
      localStorage.setItem("bingeflix_current_user", JSON.stringify(state.user));
    } else {
      localStorage.removeItem("bingeflix_current_user");
    }
  } catch (err) {
    console.error("Redux failed syncing to localStorage:", err);
  }

  const userKey = getUserKey(state.user);
  if (state.user && CLOUD_SYNC_ACTIONS.has(action.type)) {
    syncUserActivityToCloud(userKey, state.userActivity[userKey]).catch((err) =>
      console.error("Firestore activity sync error:", err)
    );
  }

  if (action.type === "bingeflix/postReview") {
    const { movieId, text, verdict, author } = action.payload;
    postReviewToCloud(movieId, {
      user: `@${author}`,
      verdict,
      text,
      createdAt: new Date().toISOString(),
    }).catch((err) => console.error("Firestore review sync error:", err));
  }

  if (action.type === "bingeflix/updateUserProfile" && state.user) {
    updateUserProfileInCloud(state.user.username, state.user).catch((err) =>
      console.error("Firestore profile update error:", err)
    );
  }

  return result;
};

const store = configureStore({
  reducer: {
    bingeflix: bingeFlixSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistenceMiddleware),
});
/* ============================== STYLES ============================== */

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

:root {
  --bg: #090506;
  --surface: #141011;
  --surface-2: #1e191a;
  --input-surface: #1e191a;
  --border: #404445;
  --slate: #404445;
  --brick: #912614;
  --vermilion: #cb2d22;
  --text: #F2F1F7;
  --text-dim: #A6A3BE;
  --text-faint: #6f6664;
  --perfection: #8B5CF6;
  --goodtogo: #22C55E;
  --mid: #EAB308;
  --skipit: #cb2d22;
  --font-display: 'Georgia', serif;
  --font-body: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --radius: 6px;
}

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; width: 100%; overflow-x: hidden; background: var(--bg); }
.bf-root { min-height: 100vh; width: 100%; display: flex; flex-direction: column; background: var(--bg); color: var(--text); font-family: var(--font-body); }
.main-content { flex: 1; width: 100%; }
.bf-root button { font-family: inherit; }
.bf-root input, .bf-root select { font-family: inherit; }
.bf-root *:focus-visible { outline: 2px solid var(--vermilion); outline-offset: 2px; border-radius: 4px; }
.bf-root ::selection { background: var(--vermilion); color: #fff; }

@keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { transform: translateY(24px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes floatGlow { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(25px, -15px); } }

.navbar { position: sticky; top: 0; z-index: 40; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); background: rgba(9, 5, 6, 0.85); border-bottom: 1px solid var(--border); width: 100%; }
.navbar-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 32px; max-width: 100%; width: 100%; margin: 0; }
.brand { background: none; border: none; cursor: pointer; display: flex; align-items: baseline; gap: 8px; padding: 0; }
.brand-mark { font-family: var(--font-display); font-weight: 700; font-size: 1.65rem; letter-spacing: 0.02em; color: var(--text); }
.brand-mark em { font-style: italic; color: var(--vermilion); }
.brand-tag { font-family: var(--font-mono); font-size: 0.62rem; letter-spacing: 0.08em; color: var(--text-dim); text-transform: uppercase; border-left: 1px solid var(--border); padding-left: 8px; }
.nav-links { display: flex; gap: 4px; }
.nav-link { background: none; border: none; color: var(--text-dim); font-weight: 600; font-size: 0.9rem; padding: 8px 14px; border-radius: 999px; cursor: pointer; transition: color 0.15s ease, background 0.15s ease; }
.nav-link:hover { color: var(--text); }
.nav-link.active { color: var(--text); background: var(--surface-2); }
.navbar-actions { display: flex; align-items: center; gap: 10px; }

.search-box { position: relative; display: flex; align-items: center; }
.search-box:not(.static) input {
  width: 0; opacity: 0; padding: 0; margin-left: 0; border: 1px solid var(--border);
  background: var(--surface); color: var(--text); border-radius: 999px; font-size: 0.85rem;
  transition: width 0.25s ease, opacity 0.2s ease, padding 0.25s ease, margin-left 0.25s ease;
}
.search-box.open:not(.static) input, .search-box:not(.static) input:focus {
  width: 220px; opacity: 1; padding: 8px 14px; margin-left: 8px;
}
.search-box.static { background: var(--surface); border: 1px solid var(--border); border-radius: 999px; padding: 0 14px; gap: 8px; flex: 1; max-width: 380px; }
.search-box.static input { flex: 1; border: none; background: transparent; color: var(--text); padding: 11px 0; font-size: 0.9rem; }
.search-box input::placeholder { color: var(--text-dim); }
.search-box input:focus { outline: none; }
.search-box svg { color: var(--text-dim); flex-shrink: 0; }

.icon-btn { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 999px; border: 1px solid transparent; background: transparent; color: var(--text-dim); cursor: pointer; transition: background 0.15s ease, color 0.15s ease; }
.icon-btn:hover { background: var(--surface-2); color: var(--text); }
.badge { position: absolute; top: -2px; right: -2px; background: var(--vermilion); color: #fff; font-family: var(--font-mono); font-size: 0.62rem; min-width: 16px; height: 16px; border-radius: 999px; display: flex; align-items: center; justify-content: center; padding: 0 4px; }

.profile-menu-wrap { position: relative; }
.user-chip { display: flex; align-items: center; gap: 8px; background: var(--surface); border: 1px solid var(--border); border-radius: 999px; padding: 5px 14px 5px 6px; cursor: pointer; color: var(--text); transition: border-color 0.15s ease; }
.user-chip:hover { border-color: var(--vermilion); }
.user-avatar { width: 26px; height: 26px; border-radius: 50%; background: linear-gradient(135deg, var(--brick), var(--vermilion)); display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 0.95rem; flex-shrink: 0; font-weight: 700; }
.user-name { font-size: 0.82rem; font-weight: 600; white-space: nowrap; }
.profile-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 210px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 6px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.85);
  z-index: 60;
  animation: fadeIn 0.15s ease both;
}
.dropdown-header {
  padding: 8px 12px 10px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 4px;
}
.dropdown-header strong { display: block; font-size: 0.88rem; color: var(--text); }
.dropdown-header span { display: block; font-size: 0.74rem; color: var(--text-dim); font-family: var(--font-mono); }
.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 600;
  padding: 10px 12px;
  border-radius: 9px;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease;
}
.dropdown-item:hover { background: var(--surface-2); }
.dropdown-item.danger { color: var(--vermilion); }
.btn-signin { display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, var(--brick), var(--vermilion)); color: #fff; border: none; border-radius: 999px; padding: 9px 18px; font-weight: 700; font-size: 0.85rem; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease; white-space: nowrap; }
.btn-signin:hover { transform: translateY(-1px); box-shadow: 0 6px 20px -6px rgba(203, 45, 34, 0.6); }

.hero-home { position: relative; max-width: 1440px; width: 100%; margin: 0 auto; padding: 56px 32px 72px; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 44px; align-items: center; overflow: hidden; }
.hero-glow { position: absolute; width: 440px; height: 440px; border-radius: 50%; filter: blur(120px); opacity: 0.28; pointer-events: none; z-index: 0; animation: floatGlow 14s ease-in-out infinite; }
.glow-a { background: var(--brick); top: -140px; left: -100px; }
.glow-b { background: var(--vermilion); bottom: -160px; right: -80px; animation-delay: -6s; }
.hero-copy { position: relative; z-index: 1; }
.hero-eyebrow { font-family: var(--font-mono); font-size: 0.72rem; letter-spacing: 0.18em; color: var(--vermilion); text-transform: uppercase; margin: 0 0 14px; animation: fadeUp 0.6s ease both; }
.hero-title { font-family: var(--font-display); font-size: clamp(2.6rem, 6.5vw, 4.6rem); line-height: 1.06; margin: 0 0 18px; font-weight: 600; animation: fadeUp 0.6s ease 0.08s both; }
.hero-title i { font-style: italic; color: var(--vermilion); }
.hero-sub { color: var(--text-dim); font-size: 1rem; line-height: 1.6; max-width: 480px; margin: 0 0 28px; animation: fadeUp 0.6s ease 0.16s both; }
.hero-cta-row { display: flex; gap: 14px; flex-wrap: wrap; animation: fadeUp 0.6s ease 0.24s both; }

.btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: linear-gradient(135deg, var(--brick), var(--vermilion)); color: #fff; border: none; border-radius: 999px; padding: 13px 26px; font-weight: 700; font-size: 0.92rem; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease; }
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 28px -6px rgba(203, 45, 34, 0.55); }
.btn-primary.sm { padding: 9px 18px; font-size: 0.82rem; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }
.btn-ghost { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: transparent; border: 1px solid var(--border); color: var(--text); border-radius: 999px; padding: 13px 26px; font-weight: 600; font-size: 0.92rem; cursor: pointer; transition: background 0.15s ease, border-color 0.15s ease; }
.btn-ghost:hover { background: var(--surface-2); border-color: var(--text-dim); }
.btn-ghost.sm { padding: 9px 18px; font-size: 0.82rem; }

.spotlight-card { position: relative; z-index: 1; display: flex; gap: 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 20px; animation: fadeUp 0.7s ease 0.2s both; }
.spotlight-poster { position: relative; flex: 0 0 130px; aspect-ratio: 2/3; border-radius: 10px; background-size: cover; background-position: center; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.spotlight-info { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.spotlight-eyebrow { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 0.66rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--vermilion); }
.spotlight-title { font-family: var(--font-display); font-size: 1.6rem; font-weight: 600; line-height: 1.1; margin: 0; }
.spotlight-meta { font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.03em; margin: 0 0 4px; }
.spotlight-actions { display: flex; gap: 10px; margin-top: 8px; flex-wrap: wrap; }

.rail { max-width: 1440px; width: 100%; margin: 0 auto; padding: 32px; }
.rail-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.rail-title { font-family: var(--font-display); font-size: 1.45rem; font-weight: 600; letter-spacing: 0.01em; margin: 0; }
.rail-arrows { display: flex; gap: 8px; }
.rail-arrows button { width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--border); background: var(--surface); color: var(--text); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s ease; }
.rail-arrows button:hover { background: var(--surface-2); }
.rail-track { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x proximity; padding-bottom: 6px; scrollbar-width: none; }
.rail-track::-webkit-scrollbar { display: none; }
.rail-track .poster-card { flex: 0 0 165px; scroll-snap-align: start; }

.poster-card { position: relative; aspect-ratio: 2/3; border-radius: 10px; overflow: hidden; background: var(--surface); border: 1px solid var(--border); }
.poster { position: absolute; inset: 0; width: 100%; height: 100%; border: none; padding: 0; margin: 0; cursor: pointer; display: flex; align-items: flex-end; text-align: left; background-size: cover; background-position: center; }
.poster-scrim { position: absolute; left: 0; right: 0; bottom: 0; height: 62%; background: linear-gradient(to top, rgba(9, 5, 6, 0.95), transparent); pointer-events: none; }
.poster-info { position: relative; z-index: 2; padding: 10px; display: flex; flex-direction: column; gap: 4px; width: 100%; }
.poster-title { font-family: var(--font-display); font-size: 0.98rem; font-weight: 600; line-height: 1.15; color: #fff; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.poster-meta-row { display: flex; align-items: center; gap: 6px; }
.lean-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.poster-meta { font-family: var(--font-mono); font-size: 0.6rem; letter-spacing: 0.03em; color: rgba(255, 255, 255, 0.7); text-transform: uppercase; }
.poster-badge { position: absolute; top: 8px; left: 8px; z-index: 3; background: rgba(9, 5, 6, 0.85); border: 1px solid var(--border); color: var(--text); font-family: var(--font-mono); font-size: 0.56rem; letter-spacing: 0.05em; text-transform: uppercase; padding: 4px 8px; border-radius: 999px; }
.bookmark-btn { position: absolute; top: 8px; right: 8px; z-index: 3; width: 30px; height: 30px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(9, 5, 6, 0.65); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s ease, transform 0.15s ease; }
.bookmark-btn:hover { transform: scale(1.08); }
.bookmark-btn.active { background: linear-gradient(135deg, var(--brick), var(--vermilion)); border-color: transparent; }
.poster-uservote { position: absolute; bottom: 8px; right: 8px; z-index: 3; background: rgba(9, 5, 6, 0.85); border: 1px solid var(--border); border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; }

.meter-bar { display: flex; width: 100%; height: 8px; border-radius: 999px; overflow: hidden; background: var(--surface-2); }
.meter-seg { height: 100%; transition: width 0.4s ease; }
.meter-legend { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 16px; margin-top: 10px; }
.meter-legend-item { display: flex; align-items: center; gap: 6px; font-size: 0.78rem; }
.meter-legend-emoji { font-size: 0.9rem; }
.meter-legend-label { color: var(--text-dim); flex: 1; }
.meter-legend-pct { font-family: var(--font-mono); font-weight: 700; }
.meter-buttons { display: flex; flex-wrap: wrap; gap: 10px; }
.meter-btn { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1 1 100px; padding: 12px 8px; border-radius: 10px; border: 1.5px solid var(--border); background: var(--surface); color: var(--text-dim); cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease, color 0.15s ease; }
.meter-btn:hover { transform: translateY(-2px); }
.meter-btn-emoji { font-size: 1.3rem; }
.meter-btn-label { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; }
.meter-btn.selected { border-color: var(--verdict-color); background: var(--verdict-color); color: #fff; }

.upcoming-banner { background: var(--surface); border: 1px dashed var(--border); border-radius: 12px; padding: 18px 20px; display: flex; align-items: center; gap: 14px; margin-top: 10px; color: var(--text-dim); font-size: 0.9rem; }
.upcoming-banner-icon { color: var(--vermilion); flex-shrink: 0; }

.rewind-banner { max-width: 1440px; width: calc(100% - 64px); margin: 12px auto 60px; padding: 28px 32px; border-radius: 16px; background: linear-gradient(120deg, rgba(145, 38, 20, 0.22), rgba(203, 45, 34, 0.14)); border: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 20px; cursor: pointer; transition: transform 0.15s ease, border-color 0.15s ease; flex-wrap: wrap; text-align: left; }
.rewind-banner:hover { transform: translateY(-2px); border-color: var(--vermilion); }
.rewind-eyebrow { font-family: var(--font-mono); font-size: 0.66rem; letter-spacing: 0.14em; color: var(--vermilion); text-transform: uppercase; }
.rewind-copy h2 { font-family: var(--font-display); font-size: 1.8rem; font-weight: 600; margin: 6px 0; }
.rewind-copy p { color: var(--text-dim); margin: 0; max-width: 480px; font-size: 0.92rem; }
.rewind-cta { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; white-space: nowrap; color: var(--vermilion); }

.discover { max-width: 1440px; width: 100%; margin: 0 auto; padding: 36px 32px 80px; }
.discover-head { margin-bottom: 24px; }
.page-title { font-family: var(--font-display); font-size: 2.4rem; font-weight: 600; margin: 0 0 4px; }
.page-sub { color: var(--text-dim); font-size: 0.9rem; margin: 0; }
.discover-controls { display: flex; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; }
.sort-select { background: var(--surface); border: 1px solid var(--border); color: var(--text); border-radius: 999px; padding: 0 16px; font-size: 0.85rem; cursor: pointer; }
.type-pills { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
.pill { background: var(--surface); border: 1px solid var(--border); color: var(--text-dim); padding: 8px 18px; border-radius: 999px; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: all 0.15s ease; }
.pill.active { background: linear-gradient(135deg, var(--brick), var(--vermilion)); color: #fff; border-color: transparent; }
.genre-chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px; margin-bottom: 20px; scrollbar-width: none; }
.genre-chips::-webkit-scrollbar { display: none; }
.chip { flex-shrink: 0; background: transparent; border: 1px solid var(--border); color: var(--text-dim); padding: 7px 14px; border-radius: 999px; font-size: 0.78rem; cursor: pointer; transition: all 0.15s ease; white-space: nowrap; }
.chip.active { border-color: var(--vermilion); color: #fff; background: rgba(203, 45, 34, 0.2); }
.poster-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 18px; }
.empty-state { text-align: center; padding: 64px 20px; border: 1px dashed var(--border); border-radius: 16px; }
.empty-title { font-family: var(--font-display); font-size: 1.6rem; font-weight: 600; margin: 0 0 6px; }
.empty-sub { color: var(--text-dim); margin: 0 0 18px; }

/* ============================== MOCTALE 3-COLUMN PROFILE LAYOUT ============================== */
.moctale-profile {
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
  padding: 36px 32px 80px;
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr) 290px;
  gap: 28px;
  align-items: start;
}
.mp-sidebar-left {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 28px 22px;
  text-align: center;
  position: sticky;
  top: 84px;
}
.mp-avatar-large {
  width: 108px;
  height: 108px;
  border-radius: 50%;
  margin: 0 auto 16px;
  background: radial-gradient(circle at 30% 30%, #ff6b4a, var(--vermilion) 55%, #2a0a08 100%);
  box-shadow: 0 0 0 3px rgba(203, 45, 34, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: 2.8rem;
  font-weight: 700;
  color: #fff;
}
.mp-name { font-family: var(--font-display); font-size: 1.35rem; font-weight: 700; margin: 0 0 4px; }
.mp-handle { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-dim); display: block; margin-bottom: 18px; }
.mp-stats-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 14px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
}
.mp-stat-box strong { display: block; font-size: 1.35rem; font-weight: 700; color: var(--text); }
.mp-stat-box span { display: block; font-size: 0.72rem; color: var(--text-dim); margin-top: 2px; }
.mp-meta-list { text-align: left; display: flex; flex-direction: column; gap: 8px; font-size: 0.8rem; color: var(--text-dim); margin-bottom: 18px; }
.mp-meta-row { display: flex; align-items: center; gap: 8px; }

.mp-center { min-width: 0; }
.mp-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 4px;
  margin-bottom: 20px;
}
.mp-tab-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 16px;
  border-radius: 9px;
  border: none;
  background: transparent;
  color: var(--text-dim);
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mp-tab-btn.active {
  background: var(--surface-2);
  color: var(--text);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4);
}

.mp-review-item {
  display: flex;
  gap: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 14px;
  transition: border-color 0.15s ease;
}
.mp-review-item:hover { border-color: var(--text-dim); }
.mp-review-poster {
  width: 82px;
  aspect-ratio: 2/3;
  border-radius: 8px;
  background-size: cover;
  background-position: center;
  background-color: var(--surface-2);
  flex-shrink: 0;
  cursor: pointer;
}
.mp-review-body { flex: 1; min-width: 0; }
.mp-review-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 4px; }
.mp-review-title { font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; margin: 0; cursor: pointer; color: var(--text); }
.mp-review-title:hover { color: var(--vermilion); }
.mp-verdict-pill {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
  flex-shrink: 0;
}
.mp-review-meta { font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); margin-bottom: 10px; }
.mp-review-text { margin: 0; font-size: 0.9rem; line-height: 1.55; color: var(--text); }

.collections-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.collection-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 18px;
  margin-bottom: 14px;
}
.collection-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.collection-title-wrap { display: flex; align-items: center; gap: 10px; }
.collection-title { font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; margin: 0; }
.visibility-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text-dim);
  cursor: pointer;
}
.visibility-badge.public { border-color: var(--goodtogo); color: var(--goodtogo); }
.collection-strip {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}
.collection-strip::-webkit-scrollbar { display: none; }
.collection-mini-poster {
  flex: 0 0 92px;
  cursor: pointer;
  text-align: left;
  background: none;
  border: none;
  padding: 0;
  color: var(--text);
}
.collection-mini-img {
  width: 92px;
  aspect-ratio: 2/3;
  border-radius: 8px;
  background-size: cover;
  background-position: center;
  background-color: var(--surface-2);
  margin-bottom: 5px;
  border: 1px solid var(--border);
}
.collection-mini-name {
  font-size: 0.74rem;
  font-weight: 600;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.mp-sidebar-right {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 20px;
  position: sticky;
  top: 84px;
}
.mp-right-title { font-family: var(--font-display); font-size: 1.25rem; font-weight: 700; margin: 0 0 14px; }
.interested-list { display: flex; flex-direction: column; gap: 12px; }
.interested-item {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--surface-2);
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 8px;
  cursor: pointer;
  text-align: left;
  color: var(--text);
  width: 100%;
  transition: border-color 0.15s ease;
}
.interested-item:hover { border-color: var(--vermilion); }
.interested-thumb {
  width: 46px;
  aspect-ratio: 2/3;
  border-radius: 6px;
  background-size: cover;
  background-position: center;
  background-color: var(--bg);
  flex-shrink: 0;
}
.interested-info strong { display: block; font-size: 0.88rem; line-height: 1.25; margin-bottom: 3px; }
.interested-info span { display: block; font-size: 0.72rem; color: var(--text-dim); }

/* Collection Picker Modal */
.col-modal {
  position: relative;
  width: 100%;
  max-width: 420px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 24px;
  animation: slideUp 0.25s ease both;
}
.col-checklist { display: flex; flex-direction: column; gap: 8px; max-height: 240px; overflow-y: auto; margin: 14px 0; }
.col-check-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  cursor: pointer;
  color: var(--text);
  font-size: 0.88rem;
  font-weight: 600;
}
.col-check-row.active { border-color: var(--vermilion); background: rgba(203, 45, 34, 0.14); }
.col-create-bar { display: flex; gap: 8px; margin-top: 12px; }
.col-create-bar input {
  flex: 1;
  background: var(--input-surface);
  border: 1px solid var(--border);
  color: var(--text);
  border-radius: 8px;
  padding: 9px 12px;
  font-size: 0.85rem;
}

/* Settings Page */
.settings-wrap { max-width: 680px; width: 100%; margin: 0 auto; padding: 36px 24px 80px; }
.settings-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; margin-top: 20px; }

@media (max-width: 1080px) {
  .moctale-profile { grid-template-columns: 240px minmax(0, 1fr); }
  .mp-sidebar-right { grid-column: 1 / -1; position: static; }
}
@media (max-width: 760px) {
  .moctale-profile { grid-template-columns: 1fr; padding: 24px 16px 80px; }
  .mp-sidebar-left { position: static; }
}

.detail-section { margin-top: 28px; }
.detail-section-title { font-family: var(--font-display); font-size: 1.35rem; font-weight: 600; letter-spacing: 0.01em; margin: 0 0 8px; }
.detail-section-sub { color: var(--text-dim); font-size: 0.78rem; margin: 0 0 10px; }

.modal-overlay { position: fixed; inset: 0; z-index: 100; background: rgba(9, 5, 6, 0.75); backdrop-filter: blur(6px); display: flex; align-items: flex-end; justify-content: center; animation: fadeIn 0.2s ease both; }
@media (min-width: 768px) { .modal-overlay { align-items: center; padding: 24px; } }
.detail-close { position: absolute; top: 14px; right: 14px; z-index: 5; width: 36px; height: 36px; border-radius: 50%; background: rgba(9, 5, 6, 0.65); border: 1px solid rgba(255, 255, 255, 0.2); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }

/* FULL-BLEED MOCTALE DETAIL LAYOUT */
.detail-page { width: 100%; max-width: 100%; margin: 0; padding: 0 0 80px; animation: fadeIn 0.25s ease both; }
.detail-hero-banner { position: relative; width: 100%; height: 66vh; min-height: 440px; max-height: 720px; overflow: hidden; background: #000; }
.detail-hero-backdrop-fallback { position: absolute; inset: 0; background-size: cover; background-position: center 20%; filter: blur(18px) brightness(0.55); transform: scale(1.1); }
.detail-hero-banner::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, var(--bg) 5%, rgba(9, 5, 6, 0.82) 34%, rgba(9, 5, 6, 0.15) 75%, rgba(9, 5, 6, 0.65) 100%); pointer-events: none; z-index: 2; }
.detail-page-back { position: absolute; top: 20px; left: 32px; z-index: 6; display: inline-flex; align-items: center; gap: 6px; background: rgba(9, 5, 6, 0.72); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.18); color: var(--text); border-radius: 999px; padding: 8px 16px 8px 12px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: background 0.15s ease; }
.detail-page-back:hover { background: var(--surface-2); }
.widescreen-trailer-container { position: relative; width: 100%; height: 100%; border-radius: 0; overflow: hidden; border: none; background: #000; margin: 0; }
.widescreen-trailer-iframe { position: absolute; top: 50%; left: 50%; width: 100vw; height: 136%; transform: translate(-50%, -50%); border: none; object-fit: cover; }
.trailer-overlay-bar { position: absolute; top: 20px; right: 32px; z-index: 6; display: flex; align-items: center; gap: 10px; pointer-events: none; }
.live-tag { background: rgba(9, 5, 6, 0.82); backdrop-filter: blur(8px); border: 1px solid rgba(255, 255, 255, 0.2); font-family: var(--font-mono); font-size: 0.68rem; padding: 6px 12px; border-radius: 999px; }
.sound-toggle-btn { pointer-events: auto; display: inline-flex; align-items: center; gap: 6px; background: rgba(9, 5, 6, 0.82); backdrop-filter: blur(8px); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 999px; color: #fff; font-size: 0.75rem; font-weight: 600; padding: 6px 14px; cursor: pointer; }

.detail-layout { position: relative; z-index: 5; width: 100%; max-width: 1520px; margin: -155px auto 0; padding: 0 48px; display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 48px; align-items: start; }
.detail-main { min-width: 0; }
.detail-body { padding: 0; }
.detail-identity { display: flex; align-items: flex-end; gap: 28px; margin-bottom: 32px; }
.detail-poster-thumb { width: 170px; aspect-ratio: 2/3; border-radius: 12px; background-size: cover; background-position: center; background-color: var(--surface-2); border: 1px solid rgba(255, 255, 255, 0.16); box-shadow: 0 18px 40px rgba(0, 0, 0, 0.85); flex-shrink: 0; }
.detail-title { font-family: var(--font-display); font-size: clamp(2rem, 4vw, 3rem); font-weight: 700; line-height: 1.08; margin: 6px 0 10px; }
.detail-type { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-dim); }
.detail-sidebar { display: flex; flex-direction: column; gap: 14px; padding-top: 72px; }
.sidebar-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px; }
.sidebar-release-box { background: rgba(20, 16, 17, 0.9); border: 1px solid var(--border); border-radius: 14px; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; }

@media (max-width: 960px) {
  .detail-layout { grid-template-columns: 1fr; margin-top: -90px; padding: 0 20px; gap: 28px; }
  .detail-sidebar { padding-top: 0; }
  .detail-poster-thumb { width: 125px; }
}

.review-form { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px; margin-top: 10px; }
.review-textarea { width: 100%; min-height: 90px; resize: vertical; background: var(--input-surface); border: 1px solid var(--border); color: var(--text); border-radius: 10px; padding: 12px 14px; font-family: inherit; font-size: 0.9rem; margin-bottom: 14px; }
.review-textarea:focus { outline: none; border-color: var(--vermilion); }
.review-form-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; flex-wrap: wrap; }
.review-form-hint { color: var(--text-faint); font-size: 0.76rem; }

.info-grid { display: flex; flex-wrap: wrap; gap: 32px; margin-top: 12px; }
.info-item { display: flex; flex-direction: column; gap: 3px; }
.info-label { font-family: var(--font-mono); font-size: 0.65rem; color: var(--text-faint); text-transform: uppercase; }
.info-value { font-size: 0.9rem; font-weight: 600; }
.cast-scroll { display: flex; gap: 20px; overflow-x: auto; padding-bottom: 8px; scrollbar-width: none; margin-top: 12px; }
.cast-scroll::-webkit-scrollbar { display: none; }
.cast-avatar { width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #f5a623, #cb2d22); display: flex; align-items: center; justify-content: center; font-size: 1.3rem; font-weight: 700; color: #fff; margin: 0 auto 6px; object-fit: cover; }

.detail-genres { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.detail-synopsis { color: var(--text-dim); line-height: 1.65; font-size: 0.96rem; margin: 0 0 18px; }
.detail-actions { margin-bottom: 4px; display: flex; flex-direction: column; gap: 10px; }
.btn-watchlist { display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 13px 20px; border-radius: 999px; font-weight: 600; font-size: 0.88rem; cursor: pointer; transition: all 0.15s ease; }
.btn-watchlist:hover { background: var(--surface-2); border-color: var(--text-dim); }
.btn-watchlist.active { background: linear-gradient(135deg, var(--brick), var(--vermilion)); border-color: transparent; color: #fff; }
.btn-watchlist.sm { padding: 9px 16px; font-size: 0.8rem; width: auto; }
.review-list { display: flex; flex-direction: column; gap: 10px; }
.review-card { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; }
.review-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.review-user { font-weight: 700; font-size: 0.85rem; color: var(--vermilion); }
.review-verdict { font-size: 1rem; }
.review-text { margin: 0; color: var(--text-dim); font-size: 0.88rem; line-height: 1.5; }
.similar-row { display: flex; gap: 14px; overflow-x: auto; padding-bottom: 6px; scrollbar-width: none; }
.similar-row::-webkit-scrollbar { display: none; }
.similar-item { flex: 0 0 120px; background: none; border: none; color: var(--text); cursor: pointer; text-align: left; padding: 0; }
.similar-poster { width: 120px; height: 180px; border-radius: 8px; background-size: cover; background-position: center; background-color: var(--surface-2); margin-bottom: 6px; }
.similar-title { font-size: 0.78rem; font-weight: 600; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.auth-overlay { position: fixed; inset: 0; z-index: 100; background: var(--bg); overflow-y: auto; display: flex; }
.auth-close-btn { position: absolute; top: 18px; right: 20px; z-index: 20; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--border); background: var(--surface); color: var(--text); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s ease; }
.auth-close-btn:hover { background: var(--surface-2); }

.layout { position: relative; z-index: 2; display: grid; grid-template-columns: 1.15fr 1fr; width: 100%; min-height: 100vh; }
.hero-auth { position: relative; background: radial-gradient(80% 60% at 10% 10%, rgba(145, 38, 20, 0.25), transparent 60%), linear-gradient(180deg, #100a0b 0%, #080405 100%); padding: 44px 44px 36px 72px; border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; height: 100%; }
.hero-content { display: flex; flex-direction: column; height: 100%; gap: 20px; }
.filmstrip { position: absolute; left: 0; top: 0; bottom: 0; width: 28px; background: rgba(5, 3, 3, 0.9); border-right: 1px solid var(--border); display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; padding: 10px 0; z-index: 3; }
.filmstrip span { width: 12px; height: 12px; border-radius: 2px; background: var(--bg); border: 1px solid rgba(244, 237, 233, 0.15); }
.hero-text-block { max-width: 480px; }
.hero-headline { font-family: var(--font-display); font-size: clamp(24px, 2.6vw, 36px); line-height: 1.18; margin: 0 0 8px; font-weight: 600; }
.hero-headline i { font-style: italic; color: var(--vermilion); }
.desktop-posters-wrap { flex: 1; min-height: 0; position: relative; overflow: hidden; mask-image: linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, transparent 100%); -webkit-mask-image: linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, transparent 100%); }
.poster-showcase { display: flex; gap: 20px; justify-content: center; align-items: center; height: 100%; width: 100%; }
.stream-col { width: 140px; height: 100%; overflow: hidden; position: relative; }
.stream-track { display: flex; flex-direction: column; gap: 16px; width: 100%; }
.stream-poster-card { width: 100%; aspect-ratio: 2/3; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.22); box-shadow: 0 10px 24px rgba(0, 0, 0, 0.7); display: flex; flex-direction: column; justify-content: flex-end; padding: 12px; background-size: cover; background-position: center; flex-shrink: 0; }
.stream-inner { display: flex; flex-direction: column; gap: 3px; text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95); }
.stream-title { font-family: var(--font-display); font-size: 13px; font-weight: 700; color: #fff; line-height: 1.15; }
.stream-meta { font-size: 9.5px; color: rgba(255, 255, 255, 0.85); }
.stream-col.up .stream-track { animation: scrollUp 22s linear infinite; }
.stream-col.down .stream-track { animation: scrollDown 22s linear infinite; }
@keyframes scrollUp { 0% { transform: translateY(0); } 100% { transform: translateY(-50%); } }
@keyframes scrollDown { 0% { transform: translateY(-50%); } 100% { transform: translateY(0); } }

.auth-panel { display: flex; align-items: center; justify-content: center; padding: 40px 32px; background: var(--bg); height: 100%; overflow-y: auto; }
.auth-card { width: 100%; max-width: 380px; }
.tabs { display: flex; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
.tab { flex: 1; background: none; border: none; color: var(--text-faint); font-size: 15px; font-weight: 600; padding: 0 0 12px; cursor: pointer; position: relative; }
.tab.active { color: var(--text); }
.tab::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--vermilion); transform: scaleX(0); transition: transform 0.2s ease; }
.tab.active::after { transform: scaleX(1); }
.panel-head { margin-bottom: 20px; }
.panel-title { font-family: var(--font-display); font-size: 26px; font-weight: 600; margin: 0 0 5px; }
.panel-desc { font-size: 13px; color: var(--text-dim); margin: 0; line-height: 1.45; }

.field { margin-bottom: 14px; }
.field-row { display: flex; gap: 10px; }
.field-row .field { flex: 1; }
label { display: block; font-size: 12px; color: var(--text-dim); margin-bottom: 5px; }
label .opt { color: var(--text-faint); }
.input-wrap { display: flex; align-items: stretch; background: var(--input-surface); border: 1px solid var(--border); border-radius: var(--radius); }
.input-wrap:focus-within { border-color: var(--vermilion); }
.prefix { display: flex; align-items: center; padding: 0 10px; font-size: 13.5px; color: var(--text-dim); border-right: 1px solid var(--border); font-family: var(--font-mono); }
.auth-card input, .auth-card select, .settings-card input, .settings-card select { width: 100%; background: transparent; border: none; color: var(--text); font-size: 14px; font-family: var(--font-body); padding: 10px 12px; min-width: 0; }
.auth-card input:focus, .auth-card select:focus, .settings-card input:focus, .settings-card select:focus { outline: none; }
.auth-card input::placeholder, .settings-card input::placeholder { color: var(--text-faint); }
.select-wrap { position: relative; width: 100%; display: flex; }
.select-wrap::after { content: ""; position: absolute; right: 12px; top: 50%; width: 6px; height: 6px; border-right: 1.5px solid var(--text-dim); border-bottom: 1.5px solid var(--text-dim); transform: translateY(-65%) rotate(45deg); pointer-events: none; }
.otp-input { text-align: center; font-size: 18px; letter-spacing: 0.28em; font-family: var(--font-mono); }
.hint { font-size: 11px; color: var(--text-faint); margin-top: 4px; }
.error-text { font-size: 11.5px; color: var(--vermilion); margin-top: 4px; }
.field.has-error .input-wrap { border-color: var(--vermilion); }
.btn-auth { width: 100%; padding: 12px 14px; border-radius: var(--radius); border: none; font-size: 14px; font-weight: 600; cursor: pointer; background: var(--vermilion); color: #fff; transition: filter 0.15s ease; }
.btn-auth:hover { filter: brightness(1.1); }
.row-between { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.divider { height: 1px; background: var(--border); margin: 18px 0; }
.switch-line { text-align: center; font-size: 13px; color: var(--text-dim); margin-top: 16px; }
.switch-line button { background: none; border: none; color: var(--vermilion); font-weight: 600; cursor: pointer; }
.back-link { background: none; border: none; color: var(--text-faint); font-size: 12px; cursor: pointer; margin-bottom: 10px; padding: 0; }
.form-toast { font-size: 12px; padding: 8px 12px; border-radius: var(--radius); margin-bottom: 12px; }
.form-toast.err { background: rgba(203, 45, 34, 0.16); border: 1px solid var(--vermilion); color: #f3b8b3; }
.form-toast.ok { background: rgba(145, 38, 20, 0.16); border: 1px solid var(--brick); color: #e7bfb2; }

.recap-modal { position: relative; width: 100%; max-width: 400px; background: var(--surface); border: 1px solid var(--border); border-radius: 20px 20px 0 0; padding: 28px 24px 32px; animation: slideUp 0.3s ease both; }
@media (min-width: 768px) { .recap-modal { border-radius: 20px; } }
.recap-title { font-family: var(--font-display); font-size: 1.85rem; font-weight: 600; margin: 10px 0 18px; }
.recap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px; }
.recap-stat { background: var(--surface-2); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 4px; }
.recap-num { font-family: var(--font-display); font-size: 2.2rem; font-weight: 600; color: var(--vermilion); }
.recap-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid var(--border); font-size: 0.86rem; }
.recap-highlight { font-weight: 700; text-align: right; }

.mobile-tabbar { display: none; }
.tab-btn { background: none; border: none; color: var(--text-dim); display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 10px; cursor: pointer; }
.tab-btn.active { color: #fff; }
.tab-icon-wrap { position: relative; }
.tab-badge { position: absolute; top: -4px; right: -8px; background: var(--vermilion); color: #fff; font-size: 0.58rem; min-width: 14px; height: 14px; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); }
.tab-label { font-size: 0.62rem; font-weight: 600; }
.site-footer { text-align: center; padding: 24px; color: var(--text-dim); font-size: 0.72rem; border-top: 1px solid var(--border); }

@media (max-width: 900px) {
  .hero-home { grid-template-columns: 1fr; padding-top: 40px; }
  .layout { grid-template-columns: 1fr; }
  .hero-auth { display: none; }
}
@media (max-width: 520px) {
  .spotlight-card { flex-direction: column; }
  .spotlight-poster { flex-basis: auto; width: 100%; aspect-ratio: 16/9; }
  .recap-grid { grid-template-columns: 1fr; }
}
@media (max-width: 768px) {
  .nav-links { display: none; }
  .mobile-tabbar { display: flex; position: fixed; bottom: 0; left: 0; right: 0; z-index: 40; background: rgba(9, 5, 6, 0.95); backdrop-filter: blur(14px); border-top: 1px solid var(--border); padding: 8px 6px calc(8px + env(safe-area-inset-bottom)); justify-content: space-around; }
  .main-content { padding-bottom: 70px; }
}
`;

/* ============================== POSTER CAROUSEL (AUTH) ============================== */

function StreamPosterCard({ item }) {
  return (
    <div
      className="stream-poster-card"
      style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.1) 40%, rgba(9,5,6,0.92) 100%), url(${item.image})` }}
    >
      <div className="stream-inner">
        <span className="stream-title">{item.title}</span>
        <span className="stream-meta">{item.meta}</span>
      </div>
    </div>
  );
}

function AuthPosterStream() {
  return (
    <div className="poster-showcase" aria-hidden="true">
      <div className="stream-col up">
        <div className="stream-track">
          {[...POSTERS_COL_1, ...POSTERS_COL_1].map((p, idx) => (
            <StreamPosterCard key={`c1-${idx}`} item={p} />
          ))}
        </div>
      </div>
      <div className="stream-col down">
        <div className="stream-track">
          {[...POSTERS_COL_2, ...POSTERS_COL_2].map((p, idx) => (
            <StreamPosterCard key={`c2-${idx}`} item={p} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({ id, label, optional, error, hint, children }) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="opt"> (optional)</span>}
      </label>
      <div className="input-wrap">{children}</div>
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

/* ============================== CORE UI COMPONENTS ============================== */

function TypeIcon({ type, size = 16 }) {
  if (type === "show") return <Tv size={size} strokeWidth={1.5} />;
  if (type === "anime") return <Sparkles size={size} strokeWidth={1.5} />;
  return <Film size={size} strokeWidth={1.5} />;
}

function MeterBar({ split }) {
  const label = VERDICTS.map((v) => `${v.label} ${split[v.key]} percent`).join(", ");
  return (
    <div className="meter-bar" role="img" aria-label={`Community verdict: ${label}`}>
      {VERDICTS.map((v) => (
        <span key={v.key} className="meter-seg" style={{ width: `${split[v.key]}%`, background: v.color }} />
      ))}
    </div>
  );
}

function MeterLegend({ split }) {
  return (
    <div className="meter-legend">
      {VERDICTS.map((v) => (
        <div key={v.key} className="meter-legend-item">
          <span className="meter-legend-emoji">{v.emoji}</span>
          <span className="meter-legend-label">{v.label}</span>
          <span className="meter-legend-pct" style={{ color: v.color }}>{split[v.key]}%</span>
        </div>
      ))}
    </div>
  );
}

function MeterButtons({ value, onChange }) {
  return (
    <div className="meter-buttons" role="group" aria-label="Rate this title">
      {VERDICTS.map((v) => (
        <button
          key={v.key}
          className={`meter-btn ${value === v.key ? "selected" : ""}`}
          style={{ "--verdict-color": v.color }}
          onClick={() => onChange(v.key)}
          aria-pressed={value === v.key}
          type="button"
        >
          <span className="meter-btn-emoji">{v.emoji}</span>
          <span className="meter-btn-label">{v.label}</span>
        </button>
      ))}
    </div>
  );
}

function PosterCard({ movie, onOpen }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);

  const inWatchlist = useSelector((state) =>
    state.bingeflix.userActivity[userKey]?.watchlist?.includes(movie.id) || false
  );
  const userVerdict = useSelector((state) =>
    state.bingeflix.userActivity[userKey]?.userVerdicts?.[movie.id]
  );

  const liveStatus = getDynamicStatus(movie);
  const isUpcoming = liveStatus === "upcoming";
  const dom = isUpcoming ? null : dominantVerdict(movie.split);
  const verdictInfo = !isUpcoming && userVerdict ? VERDICTS.find((v) => v.key === userVerdict) : null;

  return (
    <div className="poster-card">
      <button
        className="poster"
        style={{ backgroundImage: `linear-gradient(to top, rgba(9,5,6,0.95), transparent), url(${movie.posterImg})` }}
        onClick={onOpen}
        aria-label={`Open details for ${movie.title}`}
      >
        <span className="poster-scrim" aria-hidden="true" />
        <span className="poster-info">
          <span className="poster-title">{movie.title}</span>
          <span className="poster-meta-row">
            {dom && <span className="lean-dot" style={{ background: dom.color }} aria-hidden="true" />}
            <span className="poster-meta">{movie.year} · {getDynamicMeta(movie)}</span>
          </span>
        </span>
        {isUpcoming && <span className="poster-badge">Coming Soon</span>}
      </button>
      <button
        className={`bookmark-btn ${inWatchlist ? "active" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          dispatch(toggleWatchlist(movie.id));
        }}
        aria-pressed={inWatchlist}
        aria-label={inWatchlist ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
      >
        <Bookmark size={15} fill={inWatchlist ? "currentColor" : "none"} />
      </button>
      {verdictInfo && <span className="poster-uservote" title="Your verdict">{verdictInfo.emoji}</span>}
    </div>
  );
}

function Rail({ title, icon, badge, badgeBg, movies, openMovie }) {
  const trackRef = useRef(null);
  if (!movies.length) return null;
  const scroll = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * trackRef.current.clientWidth * 0.85, behavior: "smooth" });
  };
  return (
    <section className="rail">
      <div className="rail-head">
        <h2 className="rail-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {badge ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 28,
                height: 28,
                padding: "0 7px",
                borderRadius: 7,
                background: badgeBg || "var(--vermilion)",
                color: "#fff",
                fontFamily: "var(--font-mono)",
                fontSize: "0.75rem",
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              {badge}
            </span>
          ) : (
            icon
          )}
          <span>{title}</span>
        </h2>
        <div className="rail-arrows">
          <button aria-label={`Scroll ${title} left`} onClick={() => scroll(-1)}><ChevronLeft size={18} /></button>
          <button aria-label={`Scroll ${title} right`} onClick={() => scroll(1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="rail-track" ref={trackRef}>
        {movies.map((m) => (
          <PosterCard key={m.id} movie={m} onOpen={() => openMovie(m.id)} />
        ))}
      </div>
    </section>
  );
}
/* ============================== NAVBAR & PROFILE DROPDOWN ============================== */

function Navbar({ view, onNavigate, searchQuery, onSearchChange, onOpenAuth }) {
  const dispatch = useDispatch();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);
  const watchlistCount = useSelector((state) =>
    state.bingeflix.userActivity[userKey]?.watchlist?.length || 0
  );

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="brand" onClick={() => onNavigate("home")} aria-label="BingeFlix home">
          <span className="brand-mark">Binge<em>Flix</em></span>
          <span className="brand-tag">movies &amp; series</span>
        </button>

        <nav className="nav-links" aria-label="Primary">
          {[["home", "Home"], ["discover", "Discover"], ["watchlist", "Watchlist"]].map(([key, label]) => (
            <button key={key} className={`nav-link ${view === key ? "active" : ""}`} onClick={() => onNavigate(key)}>
              {label}
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <div className={`search-box ${searchOpen ? "open" : ""}`}>
            <button className="icon-btn" onClick={() => setSearchOpen((s) => !s)} aria-label="Search">
              <Search size={18} />
            </button>
            <input
              type="text"
              placeholder="Search movies, shows, anime…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              aria-label="Search titles"
            />
          </div>

          <button className="icon-btn" onClick={() => onNavigate("watchlist")} aria-label={`Watchlist, ${watchlistCount} titles`}>
            <Bookmark size={18} />
            {watchlistCount > 0 && <span className="badge">{watchlistCount}</span>}
          </button>

          {user ? (
            <div className="profile-menu-wrap" ref={menuRef}>
              <button
                className="user-chip"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="user-avatar">{user.firstName.charAt(0).toUpperCase()}</span>
                <span className="user-name">{user.firstName}</span>
              </button>

              {menuOpen && (
                <div className="profile-dropdown" role="menu">
                  <div className="dropdown-header">
                    <strong>{user.firstName} {user.lastName || ""}</strong>
                    <span>@{user.username}</span>
                  </div>
                  <button
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate("profile");
                    }}
                  >
                    <UserIcon size={15} /> My Profile
                  </button>
                  <button
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate("settings");
                    }}
                  >
                    <Settings size={15} /> Settings
                  </button>
                  <button
                    className="dropdown-item danger"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      dispatch(signOut());
                      onNavigate("home");
                    }}
                  >
                    <LogOut size={15} /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn-signin" onClick={onOpenAuth}><LogIn size={16} /> Sign In</button>
          )}
        </div>
      </div>
    </header>
  );
}

function MobileTabBar({ view, onNavigate }) {
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);
  const watchlistCount = useSelector((state) =>
    state.bingeflix.userActivity[userKey]?.watchlist?.length || 0
  );

  const items = [
    { key: "home", label: "Home", icon: Home },
    { key: "discover", label: "Discover", icon: Compass },
    { key: "watchlist", label: "Watchlist", icon: Bookmark },
    { key: "profile", label: "Profile", icon: UserIcon },
  ];
  return (
    <nav className="mobile-tabbar" aria-label="Primary">
      {items.map(({ key, label, icon: Icon }) => (
        <button key={key} className={`tab-btn ${view === key ? "active" : ""}`} onClick={() => onNavigate(key)}>
          <span className="tab-icon-wrap">
            <Icon size={20} />
            {key === "watchlist" && watchlistCount > 0 && <span className="tab-badge">{watchlistCount}</span>}
          </span>
          <span className="tab-label">{label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ============================== COLLECTION PICKER MODAL ============================== */

function CollectionModal({ movie, onClose }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);
  const collections = useSelector(
    (state) => state.bingeflix.userActivity[userKey]?.collections || [DEFAULT_WATCH_LATER_COLLECTION]
  );

  const [newName, setNewName] = useState("");
  const [newIsPublic, setNewIsPublic] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    dispatch(createCollection({ name: newName.trim(), isPublic: newIsPublic, initialMovieId: movie.id }));
    setNewName("");
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="col-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Save to Collection">
        <button className="detail-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        <span className="rewind-eyebrow">Collections</span>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", margin: "6px 0 4px" }}>
          Save "{movie.title}"
        </h3>
        <p style={{ color: "var(--text-dim)", fontSize: "0.82rem", margin: 0 }}>
          Choose existing playlists or create a new one.
        </p>

        <div className="col-checklist">
          {collections.map((col) => {
            const checked = col.items.includes(movie.id);
            return (
              <button
                key={col.id}
                type="button"
                className={`col-check-row ${checked ? "active" : ""}`}
                onClick={() => dispatch(toggleTitleInCollection({ collectionId: col.id, movieId: movie.id }))}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {col.isPublic ? <Globe size={14} color="var(--goodtogo)" /> : <Lock size={14} color="var(--text-dim)" />}
                  <span>{col.name}</span>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
                    ({col.items.length})
                  </span>
                </span>
                <span>{checked ? <Check size={16} color="var(--vermilion)" /> : <Plus size={16} />}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCreate}>
          <div className="col-create-bar">
            <input
              type="text"
              placeholder="New collection name (e.g. Weekend Sci-Fi)…"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button
              type="button"
              className={`visibility-badge ${newIsPublic ? "public" : ""}`}
              onClick={() => setNewIsPublic((p) => !p)}
              title="Toggle Public or Private"
            >
              {newIsPublic ? <><Globe size={12} /> Public</> : <><Lock size={12} /> Private</>}
            </button>
          </div>
          <button type="submit" className="btn-primary sm" style={{ width: "100%", marginTop: 10 }} disabled={!newName.trim()}>
            <FolderPlus size={14} /> Create &amp; Add Title
          </button>
        </form>
      </div>
    </div>
  );
}

/* ============================== VIEWS ============================== */

function HomeView({ spotlight, talkOfTheTown, upcoming, platformRails, openMovie, onOpenRecap }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);

  const watchlist = useSelector((state) => state.bingeflix.userActivity[userKey]?.watchlist || []);
  const userVerdicts = useSelector((state) => state.bingeflix.userActivity[userKey]?.userVerdicts || {});

 const publicReviews = useSelector((state) => state.bingeflix.publicReviews || {});
  const spotlightReviews = spotlight ? publicReviews[spotlight.id] || [] : [];
  const isSpotlightUpcoming = spotlight ? getDynamicStatus(spotlight) === "upcoming" : false;
  const inWatchlist = spotlight ? watchlist.includes(spotlight.id) : false;
  const split =
    spotlight && !isSpotlightUpcoming
      ? computeSplit(spotlight, userVerdicts[spotlight.id], spotlightReviews, user?.username)
      : null;

  return (
    <>
      <section className="hero-home">
        <div className="hero-glow glow-a" aria-hidden="true" />
        <div className="hero-glow glow-b" aria-hidden="true" />
        <div className="hero-copy">
          <p className="hero-eyebrow">Movies · Shows · Anime</p>
          <h1 className="hero-title">Find Tales<br />That <i>Matter</i></h1>
          <p className="hero-sub">
            Rated by people who actually watch them — not critics, not bots. Just the verdict that counts, four honest words at a time.
          </p>
          <div className="hero-cta-row">
            <button
              className="btn-primary"
              onClick={() => document.getElementById("talk-of-the-town-rail")?.scrollIntoView({ behavior: "smooth" })}
            >
              Start Exploring <ArrowRight size={16} />
            </button>
            <button className="btn-ghost" onClick={onOpenRecap}>See Your Recap</button>
          </div>
        </div>

        {spotlight && (
          <div className="spotlight-card">
            <div className="spotlight-poster" style={{ backgroundImage: `url(${spotlight.posterImg})` }}></div>
            <div className="spotlight-info">
              <span className="spotlight-eyebrow"><TrendingUp size={13} /> #1 Trending Right Now</span>
              <h3 className="spotlight-title">{spotlight.title}</h3>
              <p className="spotlight-meta">
                {spotlight.year} · {getDynamicMeta(spotlight)} · {formatPlatformLabel(spotlight.platform)}
              </p>
              {isSpotlightUpcoming ? (
                <div style={{ fontStyle: "italic", color: "var(--text-dim)", fontSize: "0.82rem", margin: "4px 0 8px" }}>
                  ⏳ Releasing {spotlight.releaseDate}. Add to watchlist to be notified when verdicts unlock.
                </div>
              ) : (
                <>
                  <MeterBar split={split} />
                  <MeterLegend split={split} />
                </>
              )}
              <div className="spotlight-actions">
                <button className="btn-primary sm" onClick={() => openMovie(spotlight.id)}><Play size={14} /> View Details</button>
                <button
                  className={`btn-watchlist sm ${inWatchlist ? "active" : ""}`}
                  onClick={() => dispatch(toggleWatchlist(spotlight.id))}
                >
                  <Bookmark size={14} fill={inWatchlist ? "currentColor" : "none"} />
                  {inWatchlist ? "Saved" : "Watchlist"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <div id="talk-of-the-town-rail">
        <Rail title="Talk of the Town" icon="📣" movies={talkOfTheTown} openMovie={openMovie} />
      </div>

      <Rail title="Upcoming Releases" icon="📅" movies={upcoming} openMovie={openMovie} />

      {platformRails.map((rail) => (
        <Rail
          key={rail.key}
          title={rail.title}
          badge={rail.badge}
          badgeBg={rail.badgeBg}
          movies={rail.movies}
          openMovie={openMovie}
          onSeeAll={() => onSeeAllPlatform(rail.key)}
        />
      ))}

      <section
        className="rewind-banner"
        onClick={onOpenRecap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter") onOpenRecap(); }}
      >
        <div className="rewind-copy">
          <span className="rewind-eyebrow">BingeFlix Rewind</span>
          <h2>Your Year In Cinema &amp; Pop Culture</h2>
          <p>Every watchlist add and honest verdict, wrapped into one recap. See yours whenever you're ready.</p>
        </div>
        <span className="rewind-cta">View My Recap <ArrowRight size={16} /></span>
      </section>
    </>
  );
}

function DiscoverView({ titles, isSearchingApi, searchQuery, onSearchChange, typeFilter, setTypeFilter, genreFilters, toggleGenre, sortBy, setSortBy, openMovie }) {
  const types = [["all", "All"], ["movie", "Movies"], ["show", "Shows"], ["anime", "Anime"]];
  return (
    <section className="discover">
      <div className="discover-head">
        <h1 className="page-title">Discover</h1>
        <p className="page-sub">
          {isSearchingApi
            ? "Searching OMDb database…"
            : `${titles.length} ${titles.length === 1 ? "tale" : "tales"} match your filters`}
        </p>
      </div>

      <div className="discover-controls">
        <div className="search-box static">
          <Search size={16} />
          <input type="text" placeholder="Search any movie or show worldwide…" value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} aria-label="Search titles" />
        </div>
        <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort by">
          <option value="trending">Trending</option>
          <option value="top">Top Rated</option>
          <option value="newest">Newest</option>
          <option value="az">A–Z</option>
        </select>
      </div>

      <div className="type-pills">
        {types.map(([key, label]) => (
          <button key={key} className={`pill ${typeFilter === key ? "active" : ""}`} onClick={() => setTypeFilter(key)}>{label}</button>
        ))}
      </div>

      <div className="genre-chips">
        {GENRES.map((g) => (
          <button key={g} className={`chip ${genreFilters.has(g) ? "active" : ""}`} onClick={() => toggleGenre(g)}>{g}</button>
        ))}
      </div>

      {titles.length > 0 ? (
        <div className="poster-grid">
          {titles.map((m) => (
            <PosterCard key={m.id} movie={m} onOpen={() => openMovie(m.id)} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-title">{isSearchingApi ? "Searching…" : "No tales found"}</p>
          <p className="empty-sub">Try a different search or clear a few filters.</p>
        </div>
      )}
    </section>
  );
}

function WatchlistView({ allAvailableTitles, openMovie, goDiscover }) {
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);
  const watchlist = useSelector((state) => state.bingeflix.userActivity[userKey]?.watchlist || []);
  const titles = useMemo(() => allAvailableTitles.filter((m) => watchlist.includes(m.id)), [allAvailableTitles, watchlist]);

  return (
    <section className="discover">
      <div className="discover-head">
        <h1 className="page-title">Your Watchlist</h1>
        <p className="page-sub">{titles.length} {titles.length === 1 ? "title" : "titles"} saved for later</p>
      </div>
      {titles.length > 0 ? (
        <div className="poster-grid">
          {titles.map((m) => (
            <PosterCard key={m.id} movie={m} onOpen={() => openMovie(m.id)} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-title">Nothing saved yet</p>
          <p className="empty-sub">Tap the bookmark on any tale that catches your eye.</p>
          <button className="btn-primary sm" onClick={goDiscover}>Explore Titles</button>
        </div>
      )}
    </section>
  );
}

/* ============================== MOCTALE 3-COLUMN MY PROFILE VIEW ============================== */

function ProfileView({ allAvailableTitles, level, onOpenAuth, onOpenRecap, onOpenSettings, openMovie }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);

  const [activeTab, setActiveTab] = useState("reviews");
  const [newColName, setNewColName] = useState("");
  const [newColPublic, setNewColPublic] = useState(true);

  const activity = useSelector((state) => state.bingeflix.userActivity[userKey] || {});
  const publicReviews = useSelector((state) => state.bingeflix.publicReviews || {});

  const ratedOrder = activity.ratedOrder || [];
  const userVerdicts = activity.userVerdicts || {};
  const interestedIds = activity.interested || [];
  const watchedIds = activity.watched || [];
  const collections = activity.collections || [DEFAULT_WATCH_LATER_COLLECTION];

  // Collect all reviews written by this user (plus rated titles if rated without text)
  const userReviewEntries = useMemo(() => {
    const handle = `@${(user?.username || user?.firstName || "guest").toLowerCase()}`;
    const entries = [];
    const seenMovieIds = new Set();

    Object.entries(publicReviews).forEach(([movieId, items]) => {
      const movie = allAvailableTitles.find((m) => m.id === movieId);
      if (!movie || !Array.isArray(items)) return;
      items.forEach((rev, idx) => {
        if (rev.user?.toLowerCase() === handle) {
          seenMovieIds.add(movieId);
          entries.push({
            key: `${movieId}-${idx}`,
            movie,
            verdict: rev.verdict,
            text: rev.text,
            createdAt: rev.createdAt,
          });
        }
      });
    });

    // Also show titles rated via the BingeFlix Meter where no long review text was written yet
    ratedOrder.slice().reverse().forEach((movieId) => {
      if (seenMovieIds.has(movieId)) return;
      const movie = allAvailableTitles.find((m) => m.id === movieId);
      const verdict = userVerdicts[movieId];
      if (movie && verdict) {
        entries.push({
          key: `rated-${movieId}`,
          movie,
          verdict,
          text: "",
          createdAt: null,
        });
      }
    });

    return entries;
  }, [publicReviews, allAvailableTitles, user, ratedOrder, userVerdicts]);

  const interestedMovies = useMemo(
    () => interestedIds.map((id) => allAvailableTitles.find((m) => m.id === id)).filter(Boolean),
    [interestedIds, allAvailableTitles]
  );

  const publicCollectionsCount = useMemo(
    () => collections.filter((c) => c.isPublic).length,
    [collections]
  );

  const joinedLabel = useMemo(() => {
    if (!user?.createdAt) return "Joined recently";
    const d = new Date(user.createdAt);
    if (isNaN(d.getTime())) return "Joined recently";
    return `Joined ${d.toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`;
  }, [user]);

  function handleCreatePlaylist(e) {
    e.preventDefault();
    if (!newColName.trim()) return;
    dispatch(createCollection({ name: newColName.trim(), isPublic: newColPublic }));
    setNewColName("");
  }

  return (
    <section className="moctale-profile">
      {/* LEFT COLUMN: IDENTITY CARD */}
      <aside className="mp-sidebar-left">
        <div className="mp-avatar-large">
          {(user?.firstName || "G").charAt(0).toUpperCase()}
        </div>
        <h1 className="mp-name">{user ? `${user.firstName} ${user.lastName || ""}` : "Guest Cinephile"}</h1>
        <span className="mp-handle">@{user?.username || "guest"} · {level}</span>

        <div className="mp-stats-pair">
          <div className="mp-stat-box">
            <strong>{userReviewEntries.length}</strong>
            <span>Reviews Posted</span>
          </div>
          <div className="mp-stat-box">
            <strong>{publicCollectionsCount}</strong>
            <span>Public Collections</span>
          </div>
        </div>

        <div className="mp-meta-list">
          <div className="mp-meta-row">
            <Check size={14} color="var(--goodtogo)" />
            <span>{watchedIds.length} Titles Watched</span>
          </div>
          <div className="mp-meta-row">
            <Calendar size={14} color="var(--text-dim)" />
            <span>{joinedLabel}</span>
          </div>
        </div>

        {user ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button className="btn-ghost sm" style={{ width: "100%" }} onClick={onOpenSettings}>
              Edit Profile
            </button>
            <button className="btn-ghost sm" style={{ width: "100%", borderColor: "var(--brick)" }} onClick={onOpenRecap}>
              <Gift size={14} /> View Rewind
            </button>
          </div>
        ) : (
          <button className="btn-primary sm" style={{ width: "100%" }} onClick={onOpenAuth}>
            Sign In to Sync Cloud
          </button>
        )}
      </aside>

      {/* CENTER COLUMN: REVIEWS & COLLECTIONS TABS */}
      <div className="mp-center">
        <div className="mp-tabs" role="tablist">
          <button
            type="button"
            className={`mp-tab-btn ${activeTab === "reviews" ? "active" : ""}`}
            onClick={() => setActiveTab("reviews")}
          >
            Reviews ({userReviewEntries.length})
          </button>
          <button
            type="button"
            className={`mp-tab-btn ${activeTab === "collections" ? "active" : ""}`}
            onClick={() => setActiveTab("collections")}
          >
            Collections ({collections.length})
          </button>
        </div>

        {activeTab === "reviews" ? (
          userReviewEntries.length > 0 ? (
            <div>
              {userReviewEntries.map((entry) => {
                const vObj = VERDICTS.find((v) => v.key === entry.verdict);
                return (
                  <article key={entry.key} className="mp-review-item">
                    <div
                      className="mp-review-poster"
                      style={{ backgroundImage: `url(${entry.movie.posterImg})` }}
                      onClick={() => openMovie(entry.movie.id)}
                    />
                    <div className="mp-review-body">
                      <div className="mp-review-top">
                        <h3 className="mp-review-title" onClick={() => openMovie(entry.movie.id)}>
                          {entry.movie.title}
                        </h3>
                        {vObj && (
                          <span className="mp-verdict-pill" style={{ background: vObj.color }}>
                            {vObj.label}
                          </span>
                        )}
                      </div>
                      <div className="mp-review-meta">
                        {entry.movie.type === "movie" ? "Movie" : entry.movie.type === "show" ? "Show" : "Anime"} · {entry.movie.year}
                      </div>
                      {entry.text ? (
                        <p className="mp-review-text">{entry.text}</p>
                      ) : (
                        <p className="mp-review-text" style={{ color: "var(--text-dim)", fontStyle: "italic" }}>
                          Rated {vObj?.emoji} {vObj?.label} on the BingeFlix Meter.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-title">No reviews posted yet</p>
              <p className="empty-sub">Open any released movie or series and share your verdict.</p>
            </div>
          )
        ) : (
          <div>
            {/* Create New Collection Bar */}
            <form className="collection-card" onSubmit={handleCreatePlaylist}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", margin: "0 0 10px" }}>
                Create a New Collection
              </h3>
              <div className="col-create-bar" style={{ marginTop: 0 }}>
                <input
                  type="text"
                  placeholder="Playlist name (e.g. Nolan Mindbenders, Best Anime)…"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                />
                <button
                  type="button"
                  className={`visibility-badge ${newColPublic ? "public" : ""}`}
                  onClick={() => setNewColPublic((p) => !p)}
                >
                  {newColPublic ? <><Globe size={13} /> Public</> : <><Lock size={13} /> Private</>}
                </button>
                <button type="submit" className="btn-primary sm" disabled={!newColName.trim()}>
                  Create
                </button>
              </div>
            </form>

            {/* List User Collections */}
            {collections.map((col) => {
              const colMovies = col.items
                .map((id) => allAvailableTitles.find((m) => m.id === id))
                .filter(Boolean);
              return (
                <div key={col.id} className="collection-card">
                  <div className="collection-card-head">
                    <div className="collection-title-wrap">
                      <h3 className="collection-title">{col.name}</h3>
                      <button
                        type="button"
                        className={`visibility-badge ${col.isPublic ? "public" : ""}`}
                        onClick={() => dispatch(toggleCollectionVisibility(col.id))}
                        title="Click to switch between Public and Private"
                      >
                        {col.isPublic ? <><Globe size={12} /> Public</> : <><Lock size={12} /> Private</>}
                      </button>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                        {colMovies.length} {colMovies.length === 1 ? "title" : "titles"}
                      </span>
                    </div>
                    {col.id !== "watch-later" && (
                      <button
                        type="button"
                        className="btn-ghost sm"
                        style={{ padding: "5px 12px", fontSize: "0.75rem", color: "var(--vermilion)" }}
                        onClick={() => dispatch(deleteCollection(col.id))}
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  {colMovies.length > 0 ? (
                    <div className="collection-strip">
                      {colMovies.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          className="collection-mini-poster"
                          onClick={() => openMovie(m.id)}
                        >
                          <div
                            className="collection-mini-img"
                            style={{ backgroundImage: `url(${m.posterImg})` }}
                          />
                          <span className="collection-mini-name">{m.title}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: "var(--text-faint)", fontSize: "0.82rem", margin: 0 }}>
                      Empty playlist — open any movie or show and click "Add to Collection".
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: INTERESTED IN (UPCOMING MOVIES) */}
      <aside className="mp-sidebar-right">
        <h2 className="mp-right-title">Interested In</h2>
        {interestedMovies.length > 0 ? (
          <div className="interested-list">
            {interestedMovies.map((m) => (
              <button
                key={m.id}
                type="button"
                className="interested-item"
                onClick={() => openMovie(m.id)}
              >
                <div
                  className="interested-thumb"
                  style={{ backgroundImage: `url(${m.posterImg})` }}
                />
                <div className="interested-info">
                  <strong>{m.title}</strong>
                  <span>{m.releaseDate || m.year}</span>
                  <span>{formatPlatformLabel(m.platform)}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p style={{ color: "var(--text-dim)", fontSize: "0.84rem", margin: 0, lineHeight: 1.5 }}>
            No upcoming titles marked yet. Open any upcoming release and click <strong>Mark as Interested</strong> to track it here.
          </p>
        )}
      </aside>
    </section>
  );
}

/* ============================== SETTINGS VIEW ============================== */

function SettingsView({ onBack }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [savedToast, setSavedToast] = useState(false);

  if (!user) {
    return (
      <section className="settings-wrap">
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">Sign in to manage your BingeFlix account settings.</p>
      </section>
    );
  }

  function handleSave(e) {
    e.preventDefault();
    if (!firstName.trim()) return;
    dispatch(
      updateUserProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim() || null,
      })
    );
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  return (
    <section className="settings-wrap">
      <button className="btn-ghost sm" onClick={onBack} style={{ marginBottom: 16 }}>
        <ChevronLeft size={15} /> Back to My Profile
      </button>
      <h1 className="page-title">Account Settings</h1>
      <p className="page-sub">Update your public display details synced with your cloud profile.</p>

      <form className="settings-card" onSubmit={handleSave}>
        {savedToast && <div className="form-toast ok">Profile changes saved to cloud!</div>}
        <div className="field-row">
          <Field id="setFirst" label="First Name">
            <input id="setFirst" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </Field>
          <Field id="setLast" label="Last Name">
            <input id="setLast" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </Field>
        </div>
        <Field id="setUser" label="Username (fixed)">
          <input id="setUser" type="text" value={`@${user.username}`} disabled style={{ opacity: 0.6 }} />
        </Field>
        <Field id="setMobile" label="Verified Mobile">
          <input id="setMobile" type="text" value={`+91 ${user.mobile}`} disabled style={{ opacity: 0.6 }} />
        </Field>
        <Field id="setEmail" label="Email" optional>
          <input id="setEmail" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <button type="submit" className="btn-primary sm" style={{ width: "100%", marginTop: 8 }}>
          Save Changes
        </button>
      </form>
    </section>
  );
}
/* ============================== DETAIL PAGE (MOCTALE FULL-BLEED LAYOUT) ============================== */

function MovieDetailPage({ movie, onBack, similar, onOpenSimilar, onRequireAuthForReview }) {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(currentUser);

  const activity = useSelector((state) => state.bingeflix.userActivity[userKey] || {});
  const isWatched = activity.watched?.includes(movie.id) || false;
  const isInterested = activity.interested?.includes(movie.id) || false;
  const collections = activity.collections || [DEFAULT_WATCH_LATER_COLLECTION];
  const watchLaterCol = collections.find(
    (c) => c.id === "watch-later" || c.name.toLowerCase() === "watch later"
  );
  const isInWatchLater = watchLaterCol?.items?.includes(movie.id) || false;
  const savedCollectionsCount = collections.filter((c) => c.items.includes(movie.id)).length;

  const userVerdict = activity.userVerdicts?.[movie.id];
  const publicReviews = useSelector((state) => state.bingeflix.publicReviews[movie.id] || []);

  const [isMuted, setIsMuted] = useState(true);
  const [draftVerdict, setDraftVerdict] = useState(userVerdict || null);
  const [draftText, setDraftText] = useState("");
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrateLiveDetails() {
      let baseMovie = movie;
      if (movie.isExternal && movie.imdbID && movie.crew === "TBA") {
        const fullDetails = await getMovieDetails(movie.imdbID);
        if (fullDetails && active) {
          baseMovie = { ...movie, ...fullDetails };
          dispatch(cacheDynamicTitles([baseMovie]));
        }
      }

      if (!baseMovie.indiaSynced) {
        const liveIndia = await fetchIndiaLiveMetadata(baseMovie);
        if (active) {
          dispatch(
            cacheDynamicTitles([
              {
                ...baseMovie,
                ...(liveIndia || {}),
                indiaSynced: true,
              },
            ])
          );
        }
      }
    }

    hydrateLiveDetails();
    return () => {
      active = false;
    };
  }, [movie.id, movie.isExternal, movie.imdbID, movie.crew, movie.indiaSynced, dispatch]);

const liveStatus = getDynamicStatus(movie);
  const isUpcoming = liveStatus === "upcoming";
  const split = !isUpcoming
    ? computeSplit(movie, userVerdict, publicReviews, currentUser?.username)
    : null;
  const totalVotesCount = (movie.votes || 0) + publicReviews.length;

  useEffect(() => {
    setDraftVerdict(userVerdict || null);
  }, [userVerdict]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }, [movie.id]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !collectionModalOpen) onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack, collectionModalOpen]);

  const heroMetaFields = [
    [movie.type === "movie" ? "Directed By" : "Created By", movie.crew],
    ["Country", movie.country],
    ["Language", movie.language],
    ["Runtime", movie.runtime],
  ].filter((f) => f && f[1] && f[1] !== "TBA");

  const allReviews = [...publicReviews, ...(movie.reviews || [])];

  const displayedPlatforms = useMemo(() => {
    const current = Array.isArray(movie.platform)
      ? movie.platform
      : movie.platform && movie.platform !== "TBA"
      ? [movie.platform]
      : [];
    const merged = [...PLATFORMS_LIST];
    current.forEach((p) => {
      if (!merged.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
        merged.push(p);
      }
    });
    return merged;
  }, [movie.platform]);

  const isTheatresOnly =
    (!Array.isArray(movie.platform) && movie.platform === "Theatres") ||
    (Array.isArray(movie.platform) && movie.platform.length === 1 && movie.platform[0] === "Theatres");

  function submitReview() {
    if (isUpcoming || !draftVerdict || !draftText.trim()) return;
    if (!currentUser) {
      onRequireAuthForReview({ movieId: movie.id, text: draftText.trim(), verdict: draftVerdict });
      return;
    }
    dispatch(postReview({
      movieId: movie.id,
      text: draftText.trim(),
      verdict: draftVerdict,
      author: currentUser.username || currentUser.firstName,
    }));
    setDraftText("");
  }

  return (
    <div className="detail-page">
      {/* 1. Full-Bleed Edge-to-Edge Hero Banner */}
      <div className="detail-hero-banner">
        <button className="detail-page-back" onClick={onBack}>
          <ChevronLeft size={16} /> Back
        </button>

        {movie.trailerUrl ? (
          <div className="widescreen-trailer-container">
            <iframe
              className="widescreen-trailer-iframe"
              src={`${movie.trailerUrl}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${movie.trailerUrl.split('/').pop()}&rel=0`}
              title={`${movie.title} Trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
            <div className="trailer-overlay-bar">
              <span className="live-tag">{isUpcoming ? "Official Preview" : "Autoplaying Trailer"}</span>
              <button className="sound-toggle-btn" onClick={() => setIsMuted(!isMuted)}>
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                <span>{isMuted ? "Unmute" : "Muted"}</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            className="detail-hero-backdrop-fallback"
            style={{ backgroundImage: `url(${movie.posterImg})` }}
          />
        )}
      </div>

      {/* 2. Two-Column Grid Overlapping Bottom of Hero */}
      <div className="detail-layout">
        {/* LEFT MAIN COLUMN */}
        <div className="detail-main">
          <div className="detail-identity">
            <div
              className="detail-poster-thumb"
              style={{ backgroundImage: `url(${movie.posterImg})` }}
            />
            <div>
              <span className="detail-type">
                <TypeIcon type={movie.type} size={13} /> {movie.type} · {movie.year}
              </span>
              <h1 className="detail-title">{movie.title}</h1>
              {heroMetaFields.length > 0 && (
                <div className="info-grid">
                  {heroMetaFields.map(([label, value]) => (
                    <div key={label} className="info-item">
                      <span className="info-label">{label}</span>
                      <span className="info-value">{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="detail-body">
            <h3 className="detail-section-title">Overview</h3>
            {movie.tagline && (
              <p style={{ fontStyle: "italic", color: "var(--text-dim)", margin: "0 0 10px", fontSize: "0.9rem" }}>
                "{movie.tagline}"
              </p>
            )}
            <p className="detail-synopsis">{movie.synopsis}</p>

            <div className="detail-genres">
              {movie.genres.map((g) => (
                <span key={g} className="genre-chip">{g}</span>
              ))}
            </div>

            {movie.cast && movie.cast.length > 0 && (
              <div className="detail-section">
                <h3 className="detail-section-title">Cast</h3>
                <div className="cast-scroll">
                  {movie.cast.map((c) => (
                    <div key={c.name} style={{ flex: "0 0 96px", textAlign: "center" }}>
                      <div className="cast-avatar">{c.name.charAt(0)}</div>
                      <span style={{ fontSize: "12px", fontWeight: 600, display: "block" }}>{c.name}</span>
                      <span style={{ fontSize: "11px", color: "var(--text-dim)", display: "block" }}>{c.character}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {movie.crew && movie.crew !== "TBA" && (
              <div className="detail-section">
                <h3 className="detail-section-title">Crew</h3>
                <div className="cast-scroll">
                  {movie.crew.split(",").map((person) => (
                    <div key={person.trim()} style={{ flex: "0 0 96px", textAlign: "center" }}>
                      <div className="cast-avatar" style={{ background: "linear-gradient(135deg, #404445, #1e191a)" }}>
                        {person.trim().charAt(0)}
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: 600, display: "block" }}>{person.trim()}</span>
                      <span style={{ fontSize: "11px", color: "var(--text-dim)", display: "block" }}>
                        {movie.type === "movie" ? "Director" : "Creator"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="detail-section">
              <h3 className="detail-section-title">The BingeFlix Meter</h3>
              {isUpcoming ? (
                <div className="upcoming-banner">
                  <Clock size={20} className="upcoming-banner-icon" />
                  <div>
                    <strong style={{ display: "block", color: "var(--text)" }}>Verdicts Locked</strong>
                    <span>Community verdicts unlock once this title premieres on <strong>{movie.releaseDate}</strong>.</span>
                  </div>
                </div>
              ) : (
                <>
                  <p className="detail-section-sub">
                    {totalVotesCount >= 1000
                      ? `${Math.round(totalVotesCount / 100) / 10}k+ verdicts from the community`
                      : `${totalVotesCount} ${totalVotesCount === 1 ? "verdict" : "verdicts"} from the community`}
                  </p>
                  <MeterBar split={split} />
                  <MeterLegend split={split} />
                </>
              )}
            </div>

            <div className="detail-section">
              <h3 className="detail-section-title">Write a Review</h3>
              {isUpcoming ? (
                <div className="upcoming-banner">
                  <Bookmark size={20} className="upcoming-banner-icon" />
                  <div>
                    <strong style={{ display: "block", color: "var(--text)" }}>Reviews Not Yet Open</strong>
                    <span>Ratings and reviews open on release day. Mark this title as interested to track it on your profile.</span>
                  </div>
                </div>
              ) : (
                <>
                  <p className="detail-section-sub">Pick your verdict and share a few words.</p>
                  <div className="review-form">
                    <MeterButtons
                      value={draftVerdict}
                      onChange={(v) => {
                        setDraftVerdict(v);
                        dispatch(rateTitle({ id: movie.id, verdict: v }));
                      }}
                    />
                    <textarea
                      className="review-textarea"
                      placeholder={`What did you think of ${movie.title}?`}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      style={{ marginTop: 14 }}
                    />
                    <div className="review-form-foot">
                      <span className="review-form-hint">
                        {!draftVerdict ? "Select a verdict above" : !draftText.trim() ? "Add a few words to your review" : "Ready to post"}
                      </span>
                      <button
                        className="btn-primary sm"
                        onClick={submitReview}
                        disabled={!draftVerdict || !draftText.trim()}
                      >
                        Post Review
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {!isUpcoming && allReviews.length > 0 && (
              <div className="detail-section">
                <h3 className="detail-section-title">What People Are Saying</h3>
                <div className="review-list">
                  {allReviews.map((r, i) => (
                    <div key={i} className="review-card">
                      <div className="review-head">
                        <span className="review-user">{r.user}</span>
                        <span className="review-verdict">{VERDICTS.find((v) => v.key === r.verdict)?.emoji}</span>
                      </div>
                      <p className="review-text">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {similar.length > 0 && (
              <div className="detail-section">
                <h3 className="detail-section-title">More Tales Like This</h3>
                <div className="similar-row">
                  {similar.map((m) => (
                    <button key={m.id} className="similar-item" onClick={() => onOpenSimilar(m.id)}>
                      <span className="similar-poster" style={{ backgroundImage: `url(${m.posterImg})` }} />
                      <span className="similar-title">{m.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT STICKY SIDEBAR */}
        <aside className="detail-sidebar">
          {movie.releaseDate && (
            <div className="sidebar-release-box">
              <div>
                <span className="info-label" style={{ display: "block" }}>
                  {isUpcoming ? "Coming to Theaters" : "Release Date"}
                </span>
                <strong style={{ fontSize: "0.95rem" }}>{movie.releaseDate}</strong>
              </div>
            </div>
          )}

          {isUpcoming ? (
            <div className="detail-actions">
              <button
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => dispatch(toggleInterested(movie.id))}
              >
                <Bookmark size={16} fill={isInterested ? "currentColor" : "none"} />
                {isInterested ? "Interested ✓" : "Mark as Interested"}
              </button>

              <button
                className="btn-watchlist"
                onClick={() => setCollectionModalOpen(true)}
              >
                <FolderPlus size={16} />
                {savedCollectionsCount > 0
                  ? `In ${savedCollectionsCount} Collection${savedCollectionsCount > 1 ? "s" : ""}`
                  : "Add to Collection"}
              </button>
            </div>
          ) : (
            <div className="detail-actions">
              <button
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => dispatch(toggleWatched(movie.id))}
              >
                <Check size={16} />
                {isWatched ? "Watched ✓" : "Mark as Watched"}
              </button>

              <button
                className="btn-watchlist"
                onClick={() => setCollectionModalOpen(true)}
              >
                <FolderPlus size={16} />
                {savedCollectionsCount > 0
                  ? `Add to Collection (${savedCollectionsCount})`
                  : "Add to Collection"}
              </button>

              <button
                className={`btn-watchlist ${isInWatchLater ? "active" : ""}`}
                onClick={() =>
                  dispatch(
                    toggleTitleInCollection({
                      collectionId: watchLaterCol ? watchLaterCol.id : "watch-later",
                      movieId: movie.id,
                    })
                  )
                }
              >
                <Bookmark size={16} fill={isInWatchLater ? "currentColor" : "none"} />
                {isInWatchLater ? "In Watch Later ✓" : "Watch Later"}
              </button>
            </div>
          )}

          <div className="sidebar-card">
            <h3 className="detail-section-title" style={{ fontSize: "1.05rem", marginBottom: 12 }}>
              {isTheatresOnly ? "Tickets On" : "Where to Watch in India"}
            </h3>
            <div className="detail-genres" style={{ marginBottom: 0 }}>
              {displayedPlatforms.map((p) => {
                const isAvailable = Array.isArray(movie.platform)
                  ? movie.platform.some((plat) => plat.toLowerCase() === p.toLowerCase())
                  : movie.platform?.toLowerCase() === p.toLowerCase();

                const targetUrl = isAvailable
                  ? getPlatformDirectUrl(p, movie.title, movie.platformLinks, movie.watchUrl)
                  : null;

                if (isAvailable && targetUrl) {
                  return (
                    <a
                      key={p}
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="genre-chip active"
                      style={{
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        cursor: "pointer",
                      }}
                      title={`Open on ${p}`}
                    >
                      <span>{p}</span>
                      <span style={{ fontSize: "0.75rem", opacity: 0.85 }}>↗</span>
                    </a>
                  );
                }

                return (
                  <span
                    key={p}
                    className={`genre-chip ${isAvailable ? "active" : ""}`}
                    style={{ opacity: isAvailable ? 1 : 0.35 }}
                  >
                    {p}
                  </span>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {collectionModalOpen && (
        <CollectionModal
          movie={movie}
          onClose={() => setCollectionModalOpen(false)}
        />
      )}
    </div>
  );
}

/* ============================== BLENDED AUTH VIEW ============================== */

function AuthOverlay({ onClose, onAuthSuccess }) {
  const dispatch = useDispatch();
  const accounts = useSelector((state) => state.bingeflix.accounts);

  const [authView, setAuthView] = useState("login");
  const [loginId, setLoginId] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErrors, setLoginErrors] = useState({});
  const [loginToast, setLoginToast] = useState(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [mobile, setMobile] = useState("");
  const [mobileError, setMobileError] = useState(false);
  const [mobileToast, setMobileToast] = useState(null);
  const [sendingOtp, setSendingOtp] = useState(false);

  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [otpError, setOtpError] = useState(false);
  const [otpToast, setOtpToast] = useState(null);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(30);

  const emptyProfile = { firstName: "", lastName: "", dob: "", gender: "", email: "", username: "", password: "", confirmPassword: "" };
  const [profile, setProfile] = useState(emptyProfile);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileToast, setProfileToast] = useState(null);
  const [creatingAccount, setCreatingAccount] = useState(false);

  useEffect(() => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
      });
    }
    return () => {
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch {}
        window.recaptchaVerifier = null;
      }
    };
  }, []);

  useEffect(() => {
    if (authView !== "signup-otp" || resendSeconds <= 0) return;
    const t = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [authView, resendSeconds]);

  function findLocalAccount(identifier) {
    const idLower = identifier.trim().toLowerCase();
    return accounts.find((a) => a.username.toLowerCase() === idLower || a.mobile === identifier.trim());
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setLoginToast(null);
    const errs = {};
    if (!loginId.trim()) errs.id = true;
    if (!loginPass) errs.pass = true;
    setLoginErrors(errs);
    if (errs.id || errs.pass) return;

    setLoggingIn(true);
    try {
      let account = await findAccountInCloud(loginId);
      if (!account) {
        account = findLocalAccount(loginId);
      }

      if (!account) {
        setLoginToast({
          message: "No account found. Redirecting to sign up...",
          type: "err",
        });
        setTimeout(() => setAuthView("signup-mobile"), 1500);
        return;
      }

      if (account.password !== loginPass) {
        setLoginToast({
          message: "Incorrect password. Please check and try again.",
          type: "err",
        });
        return;
      }

      dispatch(setCurrentUser(account));
      const cloudActivity = await fetchUserActivityFromCloud(getUserKey(account));
      if (cloudActivity) {
        dispatch(hydrateCloudState({ userKey: getUserKey(account), activity: cloudActivity }));
      }
      onAuthSuccess(account);
    } catch (err) {
      console.error("Cloud login error:", err);
      setLoginToast({ message: "Unable to sign in right now. Try again.", type: "err" });
    } finally {
      setLoggingIn(false);
    }
  }

  async function triggerSmsOtp() {
    setSendingOtp(true);
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          size: "invisible",
        });
      }
      const result = await signInWithPhoneNumber(auth, `+91${mobile}`, window.recaptchaVerifier);
      setConfirmationResult(result);
      setOtp("");
      setOtpError(false);
      setOtpToast(null);
      setResendSeconds(30);
      setAuthView("signup-otp");
    } catch (err) {
      console.error("Firebase SMS OTP Error:", err);
      const readableError =
        err.code === "auth/too-many-requests"
          ? "Too many OTP requests. Please wait a bit or use a test number."
          : err.code === "auth/invalid-phone-number"
          ? "Invalid Indian mobile number format."
          : err.message || "Could not send SMS OTP. Try again.";
      setMobileToast({ message: readableError, type: "err" });
      setOtpToast({ message: readableError, type: "err" });
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch {}
        window.recaptchaVerifier = null;
      }
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleMobileSubmit(e) {
    e.preventDefault();
    setMobileToast(null);
    if (!validateMobile(mobile)) {
      setMobileError(true);
      return;
    }
    setMobileError(false);

    setSendingOtp(true);
    try {
      const existing = await checkAccountExistsInCloud({ mobile });
      if (existing === "mobile" || accounts.some((a) => a.mobile === mobile)) {
        setMobileToast({ message: "Number already registered. Please log in.", type: "err" });
        setSendingOtp(false);
        return;
      }
    } catch (err) {
      console.error("Cloud mobile check error:", err);
    }

    await triggerSmsOtp();
  }

  async function handleOtpSubmit(e) {
    e.preventDefault();
    setOtpToast(null);
    if (otp.trim().length !== 6 || !confirmationResult) {
      setOtpError(true);
      setOtpToast({ message: "Enter the 6-digit code sent to your phone.", type: "err" });
      return;
    }

    try {
      setVerifyingOtp(true);
      await confirmationResult.confirm(otp.trim());
      setOtpError(false);
      setProfile(emptyProfile);
      setProfileErrors({});
      setAuthView("signup-profile");
    } catch {
      setOtpError(true);
      setOtpToast({ message: "Incorrect or expired OTP.", type: "err" });
    } finally {
      setVerifyingOtp(false);
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileToast(null);

    const errs = {
      firstName: profile.firstName.trim().length < 1,
      lastName: profile.lastName.trim().length < 1,
      dob: !isAdult13(profile.dob),
      gender: !profile.gender,
      email: profile.email.trim().length > 0 && !validateEmail(profile.email.trim()),
      username: !validateUsername(profile.username.trim()),
      password: !validatePassword(profile.password),
      confirmPassword: profile.password !== profile.confirmPassword || profile.confirmPassword.length === 0,
    };
    setProfileErrors(errs);
    if (Object.values(errs).some(Boolean)) {
      setProfileToast({ message: "Please fix highlighted fields.", type: "err" });
      return;
    }

    setCreatingAccount(true);
    try {
      const taken = await checkAccountExistsInCloud({ username: profile.username.trim() });
      if (taken === "username") {
        setProfileErrors((prev) => ({ ...prev, username: true }));
        setProfileToast({ message: "Username already taken. Choose another.", type: "err" });
        setCreatingAccount(false);
        return;
      }

      const newAcc = {
        mobile,
        username: profile.username.trim(),
        password: profile.password,
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        dob: profile.dob,
        gender: profile.gender,
        email: profile.email.trim() || null,
        createdAt: new Date().toISOString(),
      };

      await saveAccountToCloud(newAcc);
      dispatch(registerAccount(newAcc));
      onAuthSuccess(newAcc);
    } catch (err) {
      console.error("Failed saving account to Firestore:", err);
      setProfileToast({ message: "Could not save profile to cloud. Check Firestore rules.", type: "err" });
    } finally {
      setCreatingAccount(false);
    }
  }

  return (
    <div className="auth-overlay">
      <div id="recaptcha-container" />
      <button className="auth-close-btn" onClick={onClose} aria-label="Close auth"><X size={18} /></button>
      <div className="layout">
        <header className="hero-auth">
          <div className="filmstrip" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => <span key={i} />)}
          </div>
          <div className="hero-content">
            <div className="brand">
              <span className="brand-mark">Binge<em>Flix</em></span>
              <span className="brand-tag">movies &amp; series</span>
            </div>
            <div className="hero-text-block">
              <h1 className="hero-headline">Every country has a story worth <i>subtitling.</i></h1>
              <p className="hero-sub">One account, every industry — Indian Cinema to K-drama to Anime &amp; Mollywood to Nordic noir.</p>
            </div>
            <div className="desktop-posters-wrap">
              <AuthPosterStream />
            </div>
          </div>
        </header>

        <main className="auth-panel">
          <div className="auth-card">
            <div className="tabs" role="tablist">
              <button className={`tab ${authView === "login" ? "active" : ""}`} onClick={() => setAuthView("login")} type="button">Log In</button>
              <button className={`tab ${authView.startsWith("signup") ? "active" : ""}`} onClick={() => setAuthView("signup-mobile")} type="button">Sign Up</button>
            </div>

            {authView === "login" && (
              <div>
                <div className="panel-head">
                  <h2 className="panel-title">Welcome back</h2>
                  <p className="panel-desc">Sign in with your username or mobile number.</p>
                </div>
                {loginToast && <div className={`form-toast ${loginToast.type}`}>{loginToast.message}</div>}
                <form onSubmit={handleLoginSubmit} noValidate>
                  <Field id="loginId" label="Username or mobile" error={loginErrors.id && "Required."}>
                    <input id="loginId" type="text" placeholder="e.g. arjun_watches or 98765xxxxx" value={loginId} onChange={(e) => setLoginId(e.target.value)} />
                  </Field>
                  <Field id="loginPass" label="Password" error={loginErrors.pass && "Required."}>
                    <input id="loginPass" type="password" placeholder="••••••••" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} />
                  </Field>
                  <div className="row-between">
                    <span />
                    <button type="button" className="btn-ghost sm" style={{ padding: 0, border: "none" }} onClick={() => setLoginToast({ message: "Password reset disabled in demo.", type: "ok" })}>Forgot password?</button>
                  </div>
                  <button type="submit" className="btn-auth" disabled={loggingIn}>
                    {loggingIn ? "Signing in..." : "Log in"}
                  </button>
                </form>
                <p className="switch-line">New to BingeFlix? <button type="button" onClick={() => setAuthView("signup-mobile")}>Create an account</button></p>
              </div>
            )}

            {authView === "signup-mobile" && (
              <div>
                <div className="panel-head">
                  <h2 className="panel-title">Create account</h2>
                  <p className="panel-desc">Enter your 10-digit mobile number for SMS verification.</p>
                </div>
                {mobileToast && <div className={`form-toast ${mobileToast.type}`}>{mobileToast.message}</div>}
                <form onSubmit={handleMobileSubmit} noValidate>
                  <Field id="mobileInput" label="Mobile number" error={mobileError && "Valid 10-digit number required."}>
                    <span className="prefix">+91</span>
                    <input id="mobileInput" type="tel" inputMode="numeric" maxLength={10} placeholder="98765 43210" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} />
                  </Field>
                  <button type="submit" className="btn-auth" disabled={sendingOtp}>
                    {sendingOtp ? "Sending SMS OTP..." : "Send OTP"}
                  </button>
                </form>
                <p className="switch-line">Already registered? <button type="button" onClick={() => setAuthView("login")}>Log in</button></p>
              </div>
            )}

            {authView === "signup-otp" && (
              <div>
                <button type="button" className="back-link" onClick={() => setAuthView("signup-mobile")}>← Change number</button>
                <div className="panel-head">
                  <h2 className="panel-title">Verify OTP</h2>
                  <p className="panel-desc">Sent via SMS to <strong>+91 {mobile}</strong></p>
                </div>
                {otpToast && <div className={`form-toast ${otpToast.type}`}>{otpToast.message}</div>}
                <form onSubmit={handleOtpSubmit} noValidate>
                  <Field id="otpInput" label="6-digit code" error={otpError && "Enter valid 6 digits."}>
                    <input id="otpInput" className="otp-input" type="text" inputMode="numeric" maxLength={6} placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                  </Field>
                  <div className="row-between">
                    {resendSeconds > 0 ? <span className="hint">Resend in <b>{resendSeconds}</b>s</span> : <span />}
                    <button
                      type="button"
                      className="btn-ghost sm"
                      style={{ padding: 0, border: "none" }}
                      disabled={resendSeconds > 0 || sendingOtp}
                      onClick={() => triggerSmsOtp()}
                    >
                      {sendingOtp ? "Sending..." : "Resend"}
                    </button>
                  </div>
                  <button type="submit" className="btn-auth" disabled={verifyingOtp}>
                    {verifyingOtp ? "Verifying..." : "Verify & continue"}
                  </button>
                </form>
              </div>
            )}

            {authView === "signup-profile" && (
              <div>
                <div className="panel-head">
                  <h2 className="panel-title">Your Profile</h2>
                  <p className="panel-desc">Set your details to finish setup.</p>
                </div>
                {profileToast && <div className={`form-toast ${profileToast.type}`}>{profileToast.message}</div>}
                <form onSubmit={handleProfileSubmit} noValidate>
                  <div className="field-row">
                    <Field id="firstName" label="First name" error={profileErrors.firstName && "Required"}>
                      <input id="firstName" type="text" placeholder="Arjun" value={profile.firstName} onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))} />
                    </Field>
                    <Field id="lastName" label="Last name" error={profileErrors.lastName && "Required"}>
                      <input id="lastName" type="text" placeholder="Rao" value={profile.lastName} onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))} />
                    </Field>
                  </div>
                  <div className="field-row">
                    <Field id="dob" label="DOB (DD/MM/YYYY)" error={profileErrors.dob && "Age 13+ (DD/MM/YYYY)"}>
                      <input
                        id="dob"
                        type="text"
                        inputMode="numeric"
                        placeholder="DD/MM/YYYY"
                        maxLength={10}
                        value={profile.dob}
                        onChange={(e) => {
                          const formatted = formatDobInput(e.target.value);
                          setProfile((p) => ({ ...p, dob: formatted }));
                        }}
                      />
                    </Field>
                    <Field id="gender" label="Gender" error={profileErrors.gender && "Select"}>
                      <div className="select-wrap">
                        <select id="gender" value={profile.gender} onChange={(e) => setProfile((p) => ({ ...p, gender: e.target.value }))}>
                          <option value="" disabled>Select</option>
                          <option>Female</option>
                          <option>Male</option>
                          <option>Non-binary</option>
                          <option>Prefer not to say</option>
                        </select>
                      </div>
                    </Field>
                  </div>
                  <Field id="email" label="Email" optional error={profileErrors.email && "Invalid email"}>
                    <input id="email" type="email" placeholder="you@example.com" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} />
                  </Field>
                  <div className="divider" />
                  <Field id="username" label="Username" error={profileErrors.username && "4–20 characters"}>
                    <input id="username" type="text" placeholder="arjun_watches" value={profile.username} onChange={(e) => setProfile((p) => ({ ...p, username: e.target.value }))} />
                  </Field>
                  <Field id="password" label="Password" error={profileErrors.password && "8+ chars with letter & digit"}>
                    <input id="password" type="password" placeholder="••••••••" value={profile.password} onChange={(e) => setProfile((p) => ({ ...p, password: e.target.value }))} />
                  </Field>
                  <Field id="confirmPassword" label="Confirm password" error={profileErrors.confirmPassword && "Passwords don't match"}>
                    <input id="confirmPassword" type="password" placeholder="••••••••" value={profile.confirmPassword} onChange={(e) => setProfile((p) => ({ ...p, confirmPassword: e.target.value }))} />
                  </Field>
                  <button type="submit" className="btn-auth" disabled={creatingAccount}>
                    {creatingAccount ? "Saving to cloud..." : "Create account"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

/* ============================== RECAP MODAL ============================== */

function RecapModal({ stats, level, onClose, onExplore }) {
  const favVerdict = VERDICTS.find((v) => v.key === stats.favoriteVerdict);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="recap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Your BingeFlix Recap">
        <button className="detail-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <span className="rewind-eyebrow">BingeFlix Rewind</span>
        <h2 className="recap-title">Your Tales, So Far</h2>
        <div className="recap-grid">
          <div className="recap-stat"><span className="recap-num">{stats.rated}</span><span>Verdicts Given</span></div>
          <div className="recap-stat"><span className="recap-num">{stats.watchlist}</span><span>On Your Watchlist</span></div>
        </div>
        <div className="recap-row">
          <span>Favourite Verdict</span>
          <span className="recap-highlight">{favVerdict ? `${favVerdict.emoji} ${favVerdict.label}` : "Rate a title to find out"}</span>
        </div>
        <div className="recap-row">
          <span>Go-To Genre</span>
          <span className="recap-highlight">{stats.favoriteGenre || "Still discovering"}</span>
        </div>
        <div className="recap-row">
          <span>Culture Level</span>
          <span className="recap-highlight">{level}</span>
        </div>
        <button className="btn-primary sm" onClick={onExplore} style={{ marginTop: 12, width: "100%", justifyContent: "center" }}>
          Rate More Titles <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

/* ============================== MAIN APP CONTENT ============================== */

function BingeFlixContent() {
  const dispatch = useDispatch();
  const routerNavigate = useNavigate();
  const location = useLocation();

  const [view, setView] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [genreFilters, setGenreFilters] = useState(() => new Set());
  const [platformFilter, setPlatformFilter] = useState("all");
  const [sortBy, setSortBy] = useState("trending");
  const [selectedId, setSelectedId] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [pendingReview, setPendingReview] = useState(null);
  const [apiResults, setApiResults] = useState([]);
  const [isSearchingApi, setIsSearchingApi] = useState(false);

  const user = useSelector((state) => state.bingeflix.user);
  const dynamicTitles = useSelector((state) => state.bingeflix.dynamicTitles);
  const userKey = getUserKey(user);

  const watchlist = useSelector((state) => state.bingeflix.userActivity[userKey]?.watchlist || []);
  const userVerdicts = useSelector((state) => state.bingeflix.userActivity[userKey]?.userVerdicts || {});
  const ratedOrder = useSelector((state) => state.bingeflix.userActivity[userKey]?.ratedOrder || []);

  useEffect(() => {
    let active = true;
    async function loadCloudData() {
      try {
        const [publicReviews, activity] = await Promise.all([
          fetchAllPublicReviewsFromCloud(),
          userKey !== "__guest__" ? fetchUserActivityFromCloud(userKey) : Promise.resolve(null),
        ]);
        if (active) {
          dispatch(hydrateCloudState({ userKey, activity, publicReviews }));
        }
      } catch (err) {
        console.error("Failed loading initial Firestore data:", err);
      }
    }
    loadCloudData();
    return () => {
      active = false;
    };
  }, [userKey, dispatch]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setApiResults([]);
      setIsSearchingApi(false);
      return;
    }

    setIsSearchingApi(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchMovies(trimmed, 1, typeFilter === "all" ? "" : typeFilter);
        setApiResults(results);
        if (results.length > 0) {
          dispatch(cacheDynamicTitles(results));
        }
      } catch (err) {
        console.error("OMDb search error:", err);
      } finally {
        setIsSearchingApi(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, typeFilter, dispatch]);

  const allAvailableTitles = useMemo(() => {
    const map = new Map();
    TITLES.forEach((m) => map.set(m.id, { ...m, ...(dynamicTitles[m.id] || {}) }));
    Object.values(dynamicTitles).forEach((m) => {
      if (!map.has(m.id)) map.set(m.id, m);
    });
    return Array.from(map.values());
  }, [dynamicTitles]);

  const routeForView = (targetView) => {
    const paths = {
      home: "/",
      discover: "/discover",
      watchlist: "/watchlist",
      profile: "/profile",
      settings: "/settings",
    };
    return paths[targetView] || "/";
  };

  // Keep the existing single-page views in sync with the browser URL.
  useEffect(() => {
    const path = location.pathname;
    const titleMatch = path.match(/^\/title\/(.+)$/);
    if (titleMatch) {
      setSelectedId(decodeURIComponent(titleMatch[1]));
      return;
    }

    setSelectedId(null);
    const pathViews = {
      "/": "home",
      "/discover": "discover",
      "/watchlist": "watchlist",
      "/profile": "profile",
      "/settings": "settings",
    };
    setView(pathViews[path] || "home");
  }, [location.pathname]);

  const navigateTo = (targetView) => {
    setSelectedId(null);
    if (targetView !== "discover") setPlatformFilter("all");
    setView(targetView);
    routerNavigate(routeForView(targetView));
  };

  const openMovie = (id) => {
    setSelectedId(id);
    routerNavigate(`/title/${encodeURIComponent(id)}`);
  };
  const closeMovie = () => {
    setSelectedId(null);
    routerNavigate(routeForView(view));
  };

  const openDiscoverWithPlatform = (plat) => {
    setSelectedId(null);
    setTypeFilter("all");
    setGenreFilters(new Set());
    setSearchQuery("");
    setPlatformFilter(plat);
    setView("discover");
    routerNavigate("/discover");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchChange = (v) => {
    setSearchQuery(v);
    if (v) {
      setSelectedId(null);
      setView("discover");
      if (location.pathname !== "/discover") routerNavigate("/discover", { replace: true });
    }
  };

  const toggleGenre = (g) => {
    setGenreFilters((prev) => {
      const next = new Set(prev);
      if (next.has(g)) next.delete(g); else next.add(g);
      return next;
    });
  };

  const matchesPlatform = (movie, target) => {
    const list = Array.isArray(movie.platform) ? movie.platform : [movie.platform || ""];
    if (target === "JioHotstar") {
      return list.some((p) => /hotstar|jiohotstar/i.test(p));
    }
    return list.some((p) => p.toLowerCase() === target.toLowerCase());
  };

  const filteredTitles = useMemo(() => {
    const localMatches = TITLES.map((m) => ({ ...m, ...(dynamicTitles[m.id] || {}) })).filter((m) => {
      if (typeFilter !== "all" && m.type !== typeFilter) return false;
      if (platformFilter !== "all" && !matchesPlatform(m, platformFilter)) return false;
      if (genreFilters.size > 0 && !m.genres.some((g) => genreFilters.has(g))) return false;
      if (searchQuery && !m.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });

    const existingNames = new Set(localMatches.map((m) => m.title.toLowerCase()));
    const merged = [
      ...localMatches,
      ...(platformFilter === "all"
        ? apiResults.filter((m) => !existingNames.has(m.title.toLowerCase()))
        : []),
    ];

    if (sortBy === "top") return [...merged].sort((a, b) => (b.split?.perfection || 0) - (a.split?.perfection || 0));
    if (sortBy === "az") return [...merged].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "newest") return [...merged].sort((a, b) => b.year - a.year);
    return [...merged].sort((a, b) => (b.votes || 0) - (a.votes || 0));
  }, [typeFilter, platformFilter, genreFilters, searchQuery, sortBy, apiResults, dynamicTitles]);

  const talkOfTheTown = useMemo(
    () => TRENDING_NOW_IDS.map((id) => allAvailableTitles.find((m) => m.id === id)).filter(Boolean),
    [allAvailableTitles]
  );
  const upcoming = useMemo(
    () => allAvailableTitles.filter((m) => getDynamicStatus(m) === "upcoming" && !m.isExternal),
    [allAvailableTitles]
  );

  const platformRails = useMemo(() => {
    const nonExternal = allAvailableTitles.filter((m) => !m.isExternal);
    const byPlatform = (target) => nonExternal.filter((m) => matchesPlatform(m, target));
    const fallbackTop = nonExternal.filter((m) => getDynamicStatus(m) === "released").slice(0, 6);

    return [
      {
        key: "Netflix",
        title: "Don't Miss These on Netflix",
        badge: "N",
        badgeBg: "#E50914",
        movies: byPlatform("Netflix"),
      },
      {
        key: "Prime Video",
        title: "Worth Watching on Prime Video",
        badge: "prime",
        badgeBg: "#00A8E1",
        movies: byPlatform("Prime Video"),
      },
      {
        key: "JioHotstar",
        title: "Don't Miss These on JioHotstar",
        badge: "✦",
        badgeBg: "#1D4ED8",
        movies: byPlatform("JioHotstar"),
      },
      {
        key: "Sony LIV",
        title: "Don't Miss These on Sony LIV",
        badge: "LIV",
        badgeBg: "#7C3AED",
        movies: byPlatform("Sony LIV").length ? byPlatform("Sony LIV") : fallbackTop,
      },
      {
        key: "Crunchyroll",
        title: "Worth Watching on Crunchyroll",
        badge: "C",
        badgeBg: "#F47521",
        movies: byPlatform("Crunchyroll"),
      },
      {
        key: "Apple TV+",
        title: "Worth Watching on Apple TV+",
        badge: "tv+",
        badgeBg: "#27272A",
        movies: byPlatform("Apple TV+").length ? byPlatform("Apple TV+") : fallbackTop,
      },
    ];
  }, [allAvailableTitles]);

  const spotlight = talkOfTheTown[0];

  const selectedMovie = selectedId
    ? allAvailableTitles.find((m) => m.id === selectedId) || null
    : null;

  const similar = useMemo(() => {
    if (!selectedMovie) return [];
    return allAvailableTitles.filter(
      (m) => !m.isExternal && m.id !== selectedMovie.id && m.genres.some((g) => selectedMovie.genres.includes(g))
    ).slice(0, 6);
  }, [selectedMovie, allAvailableTitles]);

  const watchlistTitles = useMemo(
    () => allAvailableTitles.filter((m) => watchlist.includes(m.id)),
    [allAvailableTitles, watchlist]
  );
  const ratedTitles = useMemo(
    () => ratedOrder.slice().reverse().map((id) => allAvailableTitles.find((m) => m.id === id)).filter(Boolean),
    [allAvailableTitles, ratedOrder]
  );

  const level = useMemo(() => {
    const n = ratedOrder.length;
    if (n === 0) return "New Recruit";
    if (n < 5) return "Casual Viewer";
    if (n < 10) return "Cinephile in Training";
    if (n < 15) return "Cinephile";
    return "Certified Culture Head";
  }, [ratedOrder]);

  const recapStats = useMemo(() => {
    const counts = { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 };
    Object.values(userVerdicts).forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
    const favEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const genreCount = {};
    [...watchlistTitles, ...ratedTitles].forEach((m) => m.genres.forEach((g) => { genreCount[g] = (genreCount[g] || 0) + 1; }));
    const genreEntry = Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0];
    return {
      rated: ratedOrder.length,
      watchlist: watchlist.length,
      favoriteVerdict: favEntry && favEntry[1] > 0 ? favEntry[0] : null,
      favoriteGenre: genreEntry ? genreEntry[0] : null,
    };
  }, [userVerdicts, watchlistTitles, ratedTitles, ratedOrder, watchlist]);

  return (
    <>
      <style>{STYLES}</style>
      <div className="bf-root">
        <Navbar
          view={selectedMovie ? "" : view}
          onNavigate={navigateTo}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onOpenAuth={() => setAuthOpen(true)}
        />

        <main className="main-content">
          {selectedMovie ? (
            <MovieDetailPage
              movie={selectedMovie}
              onBack={closeMovie}
              similar={similar}
              onOpenSimilar={openMovie}
              onRequireAuthForReview={(reviewData) => {
                setPendingReview(reviewData);
                setAuthOpen(true);
              }}
            />
          ) : (
            <>
              {view === "home" && (
                <HomeView
                  spotlight={spotlight}
                  talkOfTheTown={talkOfTheTown}
                  upcoming={upcoming}
                  platformRails={platformRails}
                  openMovie={openMovie}
                  onSeeAllPlatform={openDiscoverWithPlatform}
                  onOpenRecap={() => setRecapOpen(true)}
                />
              )}
              {view === "discover" && (
                <DiscoverView
                  titles={filteredTitles}
                  isSearchingApi={isSearchingApi}
                  searchQuery={searchQuery}
                  onSearchChange={handleSearchChange}
                  typeFilter={typeFilter}
                  setTypeFilter={setTypeFilter}
                  genreFilters={genreFilters}
                  toggleGenre={toggleGenre}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  openMovie={openMovie}
                />
              )}
              {view === "watchlist" && (
                <WatchlistView
                  allAvailableTitles={allAvailableTitles}
                  openMovie={openMovie}
                  goDiscover={() => navigateTo("discover")}
                />
              )}
              {view === "profile" && (
                <ProfileView
                  allAvailableTitles={allAvailableTitles}
                  level={level}
                  onOpenAuth={() => setAuthOpen(true)}
                  onOpenRecap={() => setRecapOpen(true)}
                  onOpenSettings={() => navigateTo("settings")}
                  openMovie={openMovie}
                />
              )}
              {view === "settings" && (
                <SettingsView onBack={() => navigateTo("profile")} />
              )}
            </>
          )}
        </main>

        <MobileTabBar view={selectedMovie ? "" : view} onNavigate={navigateTo} />

        {authOpen && (
          <AuthOverlay
            onClose={() => { setAuthOpen(false); setPendingReview(null); }}
            onAuthSuccess={(acc) => {
              setAuthOpen(false);
              if (pendingReview) {
                dispatch(postReview({
                  movieId: pendingReview.movieId,
                  text: pendingReview.text,
                  verdict: pendingReview.verdict,
                  author: acc.username || acc.firstName,
                }));
                setPendingReview(null);
              }
            }}
          />
        )}

        {recapOpen && (
          <RecapModal
            stats={recapStats}
            level={level}
            onClose={() => setRecapOpen(false)}
            onExplore={() => { setRecapOpen(false); navigateTo("discover"); }}
          />
        )}

        <footer className="site-footer">
          <p>BingeFlix — Real community verdicts on the stories that matter.</p>
        </footer>
      </div>
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <Routes>
        <Route path="/*" element={<BingeFlixContent />} />
      </Routes>
    </Provider>
  );
}