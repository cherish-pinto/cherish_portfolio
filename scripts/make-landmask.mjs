// Rasterises Natural Earth land polygons (public domain) into the equirectangular
// mask the globe shader samples to decide where the bright dots go.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoEquirectangular, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve("world-atlas/land-50m.json"), "utf8"));
const W = 2048;
const H = 1024;
const projection = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
const d = geoPath(projection)(feature(topo, topo.objects.land));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><path d="${d}" fill="#fff"/></svg>`;
const info = await sharp(Buffer.from(svg)).greyscale().png({ palette: true, colours: 8, compressionLevel: 9 }).toFile("public/landmask.png");
console.log("landmask.png", info.width, info.height, info.size, "bytes");
