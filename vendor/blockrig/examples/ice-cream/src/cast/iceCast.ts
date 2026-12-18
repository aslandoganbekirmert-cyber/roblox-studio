// The ice cream truck cast, built with the Roblox look kit (./robloxLook, ./hair2). Rules: the "characters" skill.
import { hoodie, tee, jeans, shorts } from "./wardrobe";
import { baseballCap } from "./props";
import { sculptedHair } from "./hair2";
import { buildCharacter, faceSet as faces, maskFace, beanie, pyjamas, type FaceStyle, type FaceOpts } from "./robloxLook";
export { EXPRESSIONS } from "./robloxLook";

export function buildIceCast(style: FaceStyle = "classic") {
  const faceSet = (o: FaceOpts = {}) => faces({ style, ...o });
  const kid = { scale: { height: 0.9, head: 1.05 } };
  const leo = buildCharacter("Leo", { ...kid, skin: "#f0cdb0", shirt: hoodie("#22a35a", "#ffffff", "⚡", 3), pants: jeans("#33405e", "#ffffff", "#ff4b3e"), hair: sculptedHair("underBeanie", "#6b3f22", { seed: 4 }), hat: beanie("#8b3fd9"), faces: faceSet({ iris: "#3d7a3a" }), seed: 2 });
  const mia = buildCharacter("Mia", { skin: "#fcf3f0", scale: { height: 0.78, head: 1.1 }, ...pyjamas("#ff9cc7", "#ffffff", 6), hair: sculptedHair("twintails", "#6b3f22", { tie: "#ffd84a", seed: 7 }), faces: faceSet({ blush: true, lashes: true, iris: "#7a4a2a" }), seed: 8 });
  const sam = buildCharacter("Sam", { ...kid, skin: "#f5d0b5", shirt: tee("#ffd84a", "★", 2), pants: shorts("#2c3e66"), hair: sculptedHair("underBeanie", "#c47a3a", { seed: 3 }), hat: baseballCap("#e63946", "#b8212d"), faces: faceSet({ iris: "#3a5fa8" }), seed: 5 });
  const kids = [
    { skin: "#e0ac69", shirt: tee("#16b3c9", "~", 9), pants: jeans("#59507a"), hair: sculptedHair("curly", "#2a1a14", { seed: 11 }) },
    { skin: "#fcf3f0", shirt: hoodie("#ff6f91", "#ffffff", "♥", 12), pants: jeans("#2c6fb0"), hair: sculptedHair("long", "#f2c14e", { seed: 12 }) },
    { skin: "#c68642", shirt: tee("#ffffff", "#1", 13), pants: shorts("#3b73c8"), hair: sculptedHair("fluffy", "#c9502a", { seed: 13 }) },
  ].map((k, i) => buildCharacter(`kid${i + 1}`, { ...kid, ...k, faces: faceSet({ blush: i === 1, lashes: i === 1 }), seed: 20 + i }));
  // It: twice a kid's height, thin, black; one face (the mask)
  const black = "#07070b", it = buildCharacter("It", { skin: black, shape: "slender", scale: { height: 2.1, width: 0.72, depth: 0.7, head: 1.0 }, shirt: tee(black, " ", 1), pants: shorts(black, black, black), faces: { neutral: maskFace() } as any });
  return { leo, mia, sam, kids, it, all: [leo, mia, sam, ...kids, it] };
}
