import React from "react";
import { CharacterId } from "../types";

export type ArtItemId =
  | "plane"
  | "star"
  | "rocket"
  | "backpack"
  | "apple"
  | "banana"
  | "strawberry"
  | "watermelon"
  | "car"
  | "train"
  | "ball"
  | "icecream"
  | "sun"
  | "rainbow"
  | "crown"
  | "giftbox"
  | "basket"
  | "balloon"
  | "monkey"
  | "fish"
  | "penguin"
  | "bird"
  | "dino"
  | "elephant"
  | "octopus"
  | "momo-portrait"
  | "koko-portrait"
  | "lulu-portrait"
  | "piko-portrait"
  | CharacterId;

interface ArtAssetMeta {
  src: string;
  label: string;
  wellBg?: string;
  cover?: boolean;
}

export const ART_REGISTRY: Record<ArtItemId, ArtAssetMeta> = {
  plane: { src: "./assets/art/quiz-pesawat.png", label: "Pesawat", wellBg: "#EFF6FF", cover: true },
  star: { src: "./assets/art/quiz-bintang.png", label: "Bintang", wellBg: "#FEFCE8", cover: true },
  rocket: { src: "./assets/art/quiz-roket.png", label: "Roket", wellBg: "#F0FDF4", cover: true },
  backpack: { src: "./assets/art/quiz-tas.png", label: "Tas", wellBg: "#FFF1F2", cover: true },
  apple: { src: "./assets/art/quiz-apel.png", label: "Apel", wellBg: "#FFF1F2", cover: true },
  banana: { src: "./assets/art/quiz-pisang.png", label: "Pisang", wellBg: "#FEFCE8", cover: true },
  strawberry: { src: "./assets/art/quiz-stroberi.png", label: "Stroberi", wellBg: "#FDF2F8", cover: true },
  watermelon: { src: "./assets/art/quiz-semangka.png", label: "Semangka", wellBg: "#F0FDF4", cover: true },
  car: { src: "./assets/art/quiz-mobil.png", label: "Mobil", wellBg: "#EFF6FF", cover: true },
  train: { src: "./assets/art/quiz-kereta.png", label: "Kereta", wellBg: "#FEFCE8", cover: true },
  ball: { src: "./assets/art/quiz-bola.png", label: "Bola", wellBg: "#EFF6FF", cover: true },
  icecream: { src: "./assets/art/quiz-eskrim.png", label: "Es Krim", wellBg: "#FFF1F2", cover: true },
  sun: { src: "./assets/art/quiz-matahari.png", label: "Matahari", wellBg: "#FEFCE8", cover: true },
  rainbow: { src: "./assets/art/quiz-pelangi.png", label: "Pelangi", wellBg: "#E0F2FE", cover: true },
  crown: { src: "./assets/dev-kit/hat-crown.png", label: "Mahkota", wellBg: "#FEFCE8", cover: false },
  giftbox: { src: "./assets/dev-kit/prop-giftbox.png", label: "Kado", wellBg: "#FDF2F8", cover: false },
  basket: { src: "./assets/dev-kit/prop-basket.png", label: "Keranjang", wellBg: "#F0FDF4", cover: false },
  balloon: { src: "./assets/dev-kit/balloon-coral.png", label: "Balon", wellBg: "#EFF6FF", cover: false },
  monkey: { src: "./assets/art/animal-monyet.png", label: "Monyet", wellBg: "#FFFFFF", cover: false },
  fish: { src: "./assets/art/animal-ikan.png", label: "Ikan", wellBg: "#FFFFFF", cover: false },
  penguin: { src: "./assets/art/animal-penguin.png", label: "Penguin", wellBg: "#FFFFFF", cover: false },
  bird: { src: "./assets/art/animal-burung.png", label: "Burung", wellBg: "#FFFFFF", cover: false },
  dino: { src: "./assets/art/animal-dino.png", label: "Dino", wellBg: "#ECFDF5", cover: false },
  elephant: { src: "./assets/art/animal-gajah.png", label: "Gajah", wellBg: "#EFF6FF", cover: false },
  octopus: { src: "./assets/art/animal-gurita.png", label: "Gurita", wellBg: "#FFF1F2", cover: false },
  momo: { src: "./assets/art/momo-island-belajar.png", label: "Momo", cover: false },
  koko: { src: "./assets/art/koko-island-main.png", label: "Koko", cover: false },
  lulu: { src: "./assets/art/lulu-island-mewarnai.png", label: "Lulu", cover: false },
  piko: { src: "./assets/art/piko-island-tebak.png", label: "Piko", cover: false },
  "momo-portrait": { src: "./assets/art/momo-portrait-happy.png", label: "Momo", wellBg: "#FFFBEB", cover: true },
  "koko-portrait": { src: "./assets/art/koko-portrait-giggle.png", label: "Koko", wellBg: "#FFFBEB", cover: true },
  "lulu-portrait": { src: "./assets/art/lulu-portrait-artist.png", label: "Lulu", wellBg: "#FFFBEB", cover: true },
  "piko-portrait": { src: "./assets/art/piko-portrait-excited.png", label: "Piko", wellBg: "#FFFBEB", cover: true },
};

interface ItemArtProps {
  id: ArtItemId;
  size?: number;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
}

export const ItemArt: React.FC<ItemArtProps> = ({
  id,
  size = 88,
  width,
  height,
  borderRadius = 16,
}) => {
  const meta = ART_REGISTRY[id];
  const w = width ?? size;
  const h = height ?? size;

  if (meta.cover) {
    return (
      <img
        src={meta.src}
        alt={meta.label}
        style={{
          width: w,
          height: h,
          borderRadius,
          objectFit: "cover",
          display: "block",
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius,
        backgroundColor: meta.wellBg ?? "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <img
        src={meta.src}
        alt={meta.label}
        style={{
          width: "90%",
          height: "90%",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
};
