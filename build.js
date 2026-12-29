// Draws the pictures in img/ and writes README.md around them: `bun build.js`. Needs Chrome, and the projects cloned beside this one
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = import.meta.dir;
const PROJECTS = resolve(ROOT, '..');
const SITES = 'https://fatlard1993.github.io';
const GITHUB = 'https://github.com/fatlard1993';
const CHROME = process.env.CHROME ?? '/usr/bin/google-chrome';

/** What there is to pick up and use, in the order the page shows it. */
const THINGS = [
	{
		slug: 'adawable',
		color: '#ef6fae',
		icon: 'adawable/client/favicon.svg',
		shot: 'adawable/docs/studio.png',
		says: 'A music studio in the browser, for making songs with whoever is around. Phones become microphones and drum pads.',
	},
	{
		slug: 'paude',
		color: '#6cb0ee',
		icon: 'paude/client/favicon.svg',
		shot: 'paude/docs/web-session.png',
		says: 'Claude Code sessions you can reach from any terminal or browser, and work in together.',
	},
	{
		slug: 'void-driller',
		color: '#ff9447',
		icon: 'void-driller/site/icon.svg',
		shot: 'void-driller/img/play.png',
		says: 'Drill the asteroid belt for SpaceCo, and retire before the void eats you. A mining game to play with others.',
	},
	{
		slug: 'land-ledger',
		color: '#86c65a',
		icon: 'land-ledger/client/favicon.svg',
		shot: 'land-ledger/docs/map.png',
		credit: 'Leaflet | © OpenStreetMap contributors, © USDA FSA · NAIP',
		says: "A farm's fields, leases, machines and stock, each kept where it is on the map. Runs on your own machine.",
	},
	{
		slug: 'ender-index',
		name: 'ender index',
		color: '#3fd0b8',
		icon: 'fatlard1993.github.io/icons/ender-index.svg',
		shot: 'fatlard1993.github.io/shots/ender-index.png',
		says: "Everyone's Minecraft mods, found where their source lives, each one read for what its code can reach.",
	},
	{
		slug: 'home-page',
		color: '#5a9bd8',
		icon: 'home-page/client/favicon.svg',
		shot: 'home-page/docs/home.png',
		says: 'A start page for your browser: bookmarks as colored keys, and one box that searches them and the web.',
	},
];

/** What those are made from. */
const PARTS = {
	'web-game-framework': { color: '#9a83f5', icon: 'web-game-framework/site/favicon.svg' },
	'vanilla-bean-components': { color: '#a3cc52', icon: 'vanilla-bean-components/site/favicon.svg' },
	hypertether: { color: '#e2b45c' },
	oxject: { color: '#e08a6a' },
	lldtdd: { color: '#5fc98a', icon: 'lldtdd/site/favicon.svg' },
};

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

const embed = async path => {
	const file = Bun.file(join(PROJECTS, path));

	return `data:${file.type.split(';')[0]};base64,${Buffer.from(await file.arrayBuffer()).toString('base64')}`;
};

/** Which parts each project's package.json asks for, so the lines drawn are the ones that are there. */
const uses = async slug => {
	const { dependencies, peerDependencies, devDependencies } =
		slug === 'ender-index'
			? { dependencies: { '@vanilla-bean/components': '' } }
			: await Bun.file(join(PROJECTS, slug, 'package.json')).json();
	const names = Object.keys({ ...dependencies, ...peerDependencies, ...devDependencies });
	const packages = {
		'@vanilla-bean/components': 'vanilla-bean-components',
		'@vanilla-bean/web-game-framework': 'web-game-framework',
		'@vanilla-bean/hypertether': 'hypertether',
		'@vanilla-bean/oxject': 'oxject',
		lldtdd: 'lldtdd',
	};

	return names.flatMap(name => packages[name] ?? []);
};

/** The opening picture: the things on top, the parts beneath, and a line for every one a thing is made from. */
const hero = async ({ width, height, title, lead, places, floor }) => {
	const nodes = Object.fromEntries([...THINGS.map(thing => [thing.slug, thing]), ...Object.entries(PARTS)]);
	const lines = [];

	for (const slug of Object.keys(places)) for (const part of await uses(slug)) lines.push([slug, part]);

	const path = ([from, to]) => {
		const [x1, y1] = places[from];
		const [x2, y2] = places[to];

		// Side by side, the line dips beneath both names
		if (Math.abs(y1 - y2) < 30) return `M${x2} ${y2}C${x2} ${y2 + 62} ${x1} ${y1 + 62} ${x1} ${y1}`;

		return `M${x2} ${y2}C${x2} ${(y1 + y2) / 2} ${x1} ${(y1 + y2) / 2} ${x1} ${y1}`;
	};
	const drawn = lines.map(
		(line, index) =>
			`<path id="l${index}" d="${path(line)}" pathLength="1" stroke="${nodes[line[1]].color}" style="animation-delay:${(0.5 + index * 0.07).toFixed(2)}s"/>`,
	);
	const sparks = lines.map(
		([, part], index) =>
			`<circle r="2.6" fill="${nodes[part].color}"><animateMotion dur="${4 + (index % 4)}s" begin="${(2.4 + index * 0.45).toFixed(2)}s" repeatCount="indefinite" path="${path(lines[index])}"/><animate attributeName="opacity" values="0;1;1;0" dur="${4 + (index % 4)}s" begin="${(2.4 + index * 0.45).toFixed(2)}s" repeatCount="indefinite"/></circle>`,
	);
	const icons = await Promise.all(
		Object.entries(places).map(async ([slug, [x, y]], index) => {
			const { icon, name = slug, color } = nodes[slug];
			const mark = icon
				? `<image href="${await embed(icon)}" x="${x - 19}" y="${y - 19}" width="38" height="38"/>`
				: `<circle cx="${x}" cy="${y}" r="9" fill="${color}"/>`;

			return `<g class="node" style="animation-delay:${(index * 0.05).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="${icon ? 27 : 16}" fill="#15171a"/>${mark}<text class="name" x="${x}" y="${y + (icon ? 43 : 33)}">${name}</text></g>`;
		}),
	);

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(title.join(' '))}">
<style>
text { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
.title { font-size: ${width > 600 ? 46 : 38}px; font-weight: 800; letter-spacing: -1px; fill: #f2f4f6; }
.lead { font-size: ${width > 600 ? 17 : 15}px; fill: #a9afb5; }
.name { font-size: 13px; font-weight: 600; fill: #dfe3e6; text-anchor: middle; paint-order: stroke; stroke: #15171a; stroke-width: 5px; stroke-linejoin: round; }
.floor { font-size: 13px; fill: #c9a75f; text-anchor: middle; }
.lines path { fill: none; stroke-width: 1.6; opacity: 0.55; stroke-dasharray: 1; animation: draw 1.4s ease-out backwards; }
.node { animation: rise 0.6s ease-out backwards; }
.sparks circle { opacity: 0; }
@keyframes draw { from { stroke-dashoffset: 1; } }
@keyframes rise { from { opacity: 0; transform: translateY(10px); } }
@media (prefers-reduced-motion: reduce) { .lines path, .node { animation: none; } .sparks { display: none; } }
</style>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="14" fill="#15171a" stroke="#30363d"/>
${title.map((line, index) => `<text class="title" x="32" y="${62 + index * 42}">${line}</text>`).join('')}
${lead.map((line, index) => `<text class="lead" x="33" y="${94 + (title.length - 1) * 42 + index * 23}">${line}</text>`).join('')}
<g class="lines">${drawn.join('')}</g>
<g class="sparks">${sparks.join('')}</g>
${icons.join('\n')}
<path d="M1 ${height - 44}H${width - 1}" stroke="#30363d"/>
<text class="floor" x="${width / 2}" y="${height - 17}">${floor}</text>
</svg>
`;
};

const wide = {
	width: 846,
	height: 540,
	title: ['Things made to be used'],
	lead: ["and the parts they're made from"],
	floor: 'on machines set up by dotfiles',
	places: {
		adawable: [84, 180],
		'ender-index': [220, 180],
		'home-page': [356, 180],
		'land-ledger': [492, 180],
		'void-driller': [628, 180],
		paude: [764, 180],
		'vanilla-bean-components': [290, 318],
		'web-game-framework': [650, 318],
		hypertether: [170, 434],
		oxject: [400, 434],
		lldtdd: [650, 430],
	},
};

const narrow = {
	width: 400,
	height: 700,
	title: ['Things made', 'to be used'],
	lead: ["and the parts they're made from"],
	floor: 'on machines set up by dotfiles',
	places: {
		adawable: [70, 215],
		'ender-index': [200, 215],
		'home-page': [330, 215],
		'land-ledger': [70, 325],
		'void-driller': [200, 325],
		paude: [330, 325],
		'vanilla-bean-components': [110, 465],
		'web-game-framework': [300, 465],
		hypertether: [66, 592],
		oxject: [196, 592],
		lldtdd: [326, 588],
	},
};

const tile = async ({
	slug,
	name = slug,
	color,
	icon,
	shot,
	credit,
	says,
}) => `<!doctype html><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; }
body { width: 414px; background: transparent; font-family: system-ui, sans-serif; }
article { width: 414px; height: 366px; border: 1px solid #30363d; border-top: 3px solid ${color}; border-radius: 12px; overflow: hidden; background: #15171a; color: #a9afb5; }
.shot { display: block; width: 100%; height: 246px; object-fit: cover; object-position: left top; }
.credit { position: absolute; top: 233px; right: 1px; padding: 1px 6px; background: #ffffffd9; color: #222; font-size: 10px; }
h2 { display: flex; align-items: center; gap: 9px; margin: 13px 16px 4px; color: #f2f4f6; font-size: 19px; }
h2 img { width: 22px; height: 22px; }
p { margin: 0 16px; font-size: 14.5px; line-height: 1.4; }
</style><article><img class="shot" src="${await embed(shot)}">${credit ? `<div class="credit">${credit}</div>` : ''}<h2><img src="${await embed(icon)}">${name}</h2><p>${says}</p></article>`;

const draw = async () => {
	const { default: puppeteer } = await import(
		join(PROJECTS, 'adawable/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js')
	);
	const userDataDir = mkdtempSync(join(tmpdir(), 'profile-'));
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir });
	const page = await browser.newPage();

	try {
		await page.setViewport({ width: 414, height: 366, deviceScaleFactor: 2 });

		for (const thing of THINGS) {
			await page.setContent(await tile(thing), { waitUntil: 'load' });
			await page.screenshot({
				path: join(ROOT, 'img', `${thing.slug}.webp`),
				type: 'webp',
				quality: 88,
				omitBackground: true,
			});
		}

		// The wall runs through the colors: each icon's own, by the hue most of it is
		await page.goto('about:blank');

		const mods = await Bun.file(join(ROOT, 'mods.json')).json();
		const pictures = await Promise.all(mods.map(({ repo }) => embed(`fatlard1993/mods/${repo}.png`)));
		const hues = await page.evaluate(async sources => {
			const context = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }).getContext('2d');
			const found = [];

			for (const source of sources) {
				const image = new Image();

				image.src = source;
				await image.decode();
				context.clearRect(0, 0, 32, 32);
				context.drawImage(image, 0, 0, 32, 32);

				const { data } = context.getImageData(0, 0, 32, 32);
				let [x, y, weight] = [0, 0, 0];

				for (let i = 0; i < data.length; i += 4) {
					const [r, g, b, a] = data.slice(i, i + 4);
					const chroma = ((Math.max(r, g, b) - Math.min(r, g, b)) * a) / 255;
					const hue = Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b);

					x += Math.cos(hue) * chroma;
					y += Math.sin(hue) * chroma;
					weight += chroma;
				}

				found.push(weight / 1024 < 14 ? 9 : (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI));
			}

			return found;
		}, pictures);

		return mods.map((mod, index) => ({ ...mod, hue: hues[index] })).sort((a, b) => a.hue - b.hue);
	} finally {
		await browser.close();
		rmSync(userDataDir, { recursive: true, force: true });
	}
};

await Bun.write(join(ROOT, 'img/made.svg'), await hero(wide));
await Bun.write(join(ROOT, 'img/made-narrow.svg'), await hero(narrow));

const mods = await draw();

// A project whose site isn't up yet is linked to its source
const homes = Object.fromEntries(
	await Promise.all(
		[...THINGS.map(({ slug }) => slug), ...Object.keys(PARTS), 'dotfiles'].map(async slug => {
			const { ok } = await fetch(`${SITES}/${slug}/`, { method: 'HEAD' });

			return [slug, ok ? `${SITES}/${slug}/` : `${GITHUB}/${slug}`];
		}),
	),
);
const link = slug => `[${slug}](${homes[slug]})`;

await Bun.write(
	join(ROOT, 'README.md'),
	`<!-- Written by build.js: change it there -->
<a href="${SITES}/"><picture><source media="(max-width: 600px)" srcset="img/made-narrow.svg"><img src="img/made.svg" width="100%" alt="Things made to be used, and the parts they're made from: ${THINGS.map(({ name, slug }) => name ?? slug).join(', ')}, with lines down to ${Object.keys(PARTS).join(', ')}"></picture></a>

<p align="center">
${THINGS.map(({ slug, name = slug, says }) => `<a href="${homes[slug]}"><img src="img/${slug}.webp" width="414" alt="${escape(`${name}: ${says}`)}"></a>`).join('\n')}
</p>

### The parts

- ${link('vanilla-bean-components')}: reactive UI in plain JavaScript, from buttons to a router, on ${link('hypertether')} for data and ${link('oxject')} for state
- ${link('web-game-framework')}: multiplayer games people join from the phone in their hand
- ${link('lldtdd')}: design documents that run, so the code is checked against what they say
- ${link('dotfiles')}: every machine in the house, set up and kept up to date from one repo

### ${mods.length} Minecraft mods

Ships you build and sail, villages that grow, a dragon to raise, all made to be played together. Every one of these is a link.

<p align="center">
${mods.map(({ repo, name }) => `<a href="${GITHUB}/${repo}"><img src="mods/${repo}.png" width="50" alt="${escape(name)}" title="${escape(name)}"></a>`).join('\n')}
</p>
`,
);

console.log(
	`${THINGS.length} tiles and ${mods.length} mods; not up yet: ${Object.keys(homes)
		.filter(slug => homes[slug].startsWith(GITHUB))
		.join(', ')}`,
);
