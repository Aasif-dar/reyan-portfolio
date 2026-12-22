// Self-check for the admin's link and image parsers: node --experimental-strip-types scripts/check-parsers.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseVideoLink } from "../src/lib/video-link.ts";
import { imageInfo } from "../src/lib/image-size.ts";
import { socialLinks } from "../src/data/social.ts";
import { cloudinaryVideo } from "../src/lib/utils.ts";

const id = "1UVPkAB7RPf9Yn2gm1JTz7DeHz_ljioGW";
assert.deepEqual(parseVideoLink(`https://drive.google.com/file/d/${id}/view?usp=sharing`), { kind: "drive", id });
assert.deepEqual(parseVideoLink(`https://drive.google.com/open?id=${id}`), { kind: "drive", id });
assert.deepEqual(parseVideoLink(id), { kind: "drive", id });
assert.deepEqual(parseVideoLink("https://youtu.be/dQw4w9WgXcQ?t=3"), { kind: "youtube", id: "dQw4w9WgXcQ" });
assert.deepEqual(parseVideoLink("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), { kind: "youtube", id: "dQw4w9WgXcQ" });
assert.deepEqual(parseVideoLink("https://youtube.com/shorts/dQw4w9WgXcQ"), { kind: "youtube", id: "dQw4w9WgXcQ" });
assert.deepEqual(parseVideoLink("https://vimeo.com/76979871"), { kind: "vimeo", id: "76979871" });
assert.deepEqual(parseVideoLink("https://cdn.example.com/a/b.mp4"), { kind: "mp4", url: "https://cdn.example.com/a/b.mp4" });
assert.equal(parseVideoLink("http://cdn.example.com/b.mp4"), null);
assert.equal(parseVideoLink("javascript:alert(1)"), null);
assert.equal(parseVideoLink("hello"), null);
const cld = "https://res.cloudinary.com/demo/video/upload/v1700000000/reels/chinar.mp4";
assert.deepEqual(parseVideoLink(cld), { kind: "mp4", url: cld });
assert.deepEqual(parseVideoLink("https://res.cloudinary.com/demo/video/upload/v1/reels/chinar"), { kind: "mp4", url: "https://res.cloudinary.com/demo/video/upload/v1/reels/chinar" });
assert.equal(cloudinaryVideo(cld, "q_auto,w_720"), "https://res.cloudinary.com/demo/video/upload/q_auto,w_720/v1700000000/reels/chinar.mp4");
assert.equal(cloudinaryVideo(cld, "so_1", "jpg"), "https://res.cloudinary.com/demo/video/upload/so_1/v1700000000/reels/chinar.jpg");
assert.equal(cloudinaryVideo("https://cdn.example.com/a.mp4", "q_auto"), null);

const links = socialLinks({ instagram: "https://instagram.com/reyan.edits/", linkedin: "@reyan-reyaz", whatsapp: "+91 98765 43210" });
assert.deepEqual(links.map((l) => [l.brand, l.handle, l.href.split("?")[0]]), [
  ["instagram", "@reyan.edits", "https://www.instagram.com/reyan.edits/"],
  ["linkedin", "reyan-reyaz", "https://www.linkedin.com/in/reyan-reyaz/"],
  ["whatsapp", "+919876543210", "https://wa.me/919876543210"],
]);
assert.deepEqual(socialLinks({ instagram: "", linkedin: "  ", whatsapp: "12" }), []);
assert.deepEqual(socialLinks({ instagram: "bad handle!" }), []);

assert.deepEqual(imageInfo(readFileSync("public/images/hero-cutout.png")), { type: "image/png", width: 1240, height: 1268 });
// Minimal JPEG header: SOI, APP0 (16 bytes), SOF0 with 300x200.
const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, ...new Array(14).fill(0), 0xff, 0xc0, 0, 17, 8, 0, 200, 1, 44, 3, ...new Array(12).fill(0)]);
assert.deepEqual(imageInfo(jpeg), { type: "image/jpeg", width: 300, height: 200 });
assert.equal(imageInfo(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg> padding padding")), null);
console.log("parsers ok");
