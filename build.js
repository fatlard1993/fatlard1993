// Draws the pictures in img/ and writes README.md around them: `bun build.js`. Needs Chrome, and gh logged in.
// A project's files are read from its clone beside this one, or from GitHub when there is none. A folder with a project's
// name that isn't a clone of it is passed over: it may hold what was never published
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = import.meta.dir;
const PROJECTS = resolve(ROOT, '..');
const SITES = 'https://fatlard1993.github.io';
const GITHUB = 'https://github.com/fatlard1993';
const CHROME = process.env.CHROME ?? '/usr/bin/google-chrome';

/** What there is to pick up and use, in the order the page shows it. */
const APPS = [
	{
		slug: 'adawable',
		color: '#ef6fae',
		icon: 'client/favicon.svg',
		shot: 'docs/studio.png',
		says: 'A music studio in the browser, for making songs with whoever is around. Phones become microphones and drum pads.',
	},
	{
		slug: 'paude',
		color: '#6cb0ee',
		icon: 'client/favicon.svg',
		shot: 'docs/web-session.png',
		says: 'Claude Code sessions you can reach from any terminal or browser, and work in together.',
	},
	{
		slug: 'void-driller',
		color: '#ff9447',
		icon: 'site/icon.svg',
		shot: 'img/play.png',
		credit: 'Art CC BY-NC 4.0, fatlard1993',
		says: 'Drill the asteroid belt for SpaceCo, and retire before the void eats you. A mining game to play with others.',
	},
	{
		slug: 'land-ledger',
		color: '#86c65a',
		icon: 'client/favicon.svg',
		shot: 'docs/map.png',
		credit: 'Leaflet | © OpenStreetMap contributors, © USDA FSA · NAIP',
		says: "A farm's fields, leases, machines and stock, each kept where it is on the map. Runs on your own machine.",
	},
	{
		slug: 'ender-index',
		name: 'ender index',
		color: '#3fd0b8',
		icon: 'client/favicon.svg',
		shot: '/fatlard1993.github.io/shots/ender-index.png',
		says: "Everyone's Minecraft mods, found where their source lives, each one read for what its code can reach.",
	},
	{
		slug: 'ender-launcher',
		name: 'ender',
		color: '#e8b04b',
		icon: 'assets/ender.svg',
		shot: 'assets/ender-web.png',
		site: `${SITES}/ender-index/get`,
		says: 'A Minecraft launcher built around the people who make mods: who they are, and how to support them.',
	},
	{
		slug: 'pandorical',
		name: 'Pandorical',
		color: '#8c5ac6',
		icon: 'site/favicon.svg',
		shot: 'screenshots/server-drawn.jpg',
		at: '100% 100%',
		says: 'One Minecraft mod to install, and a server can draw its own screens, blocks, keys and creatures through it.',
	},
	{
		slug: 'home-page',
		color: '#5a9bd8',
		icon: 'client/favicon.svg',
		shot: 'docs/home.png',
		says: 'A start page for your browser: bookmarks as colored keys, and one box that searches them and the web.',
	},
	{
		slug: 'pain-map',
		color: '#d9534f',
		icon: 'client/favicon.svg',
		shot: 'img/pains.png',
		says: 'Map what hurts, weigh what would help, and see what to do first. For a house, a job or a budget.',
	},
	{
		slug: 'budget-visualizer',
		color: '#3987e5',
		icon: 'client/favicon.svg',
		shot: 'docs/screenshots/months.png',
		says: "A household's money, years of it in one place, and where a plan leads. Made for my own, shared as it is.",
	},
	{
		slug: 'game-night',
		color: '#9a5fd0',
		icon: 'client/favicon.svg',
		shot: 'img/screenshot.png',
		credit: 'Covers from Wikimedia Commons, credited in its docs',
		says: 'A library of games, from cards to consoles, that answers "what should we play tonight?"',
	},
	{
		slug: 'web-game-mother-hub',
		name: 'mother hub',
		color: '#8f7cf0',
		icon: 'client/favicon.svg',
		shot: 'img/home.png',
		says: "One page for the house's web games: what's running, who's playing, and a switch for each.",
	},
	{
		slug: 'vanilla-bean-components',
		color: '#a3cc52',
		icon: 'site/favicon.svg',
		shot: 'docs/showcase.png',
		says: 'Reactive UI in plain JavaScript, from buttons to a router. What every app here is built from.',
	},
	{
		slug: 'web-game-framework',
		color: '#9a83f5',
		icon: 'site/favicon.svg',
		shot: 'docs/img/playing.png',
		says: 'What the games below are built on: join from the phone in your hand, watch on the TV.',
	},
];

/** The smaller games, for a house full of phones. */
const GAMES = [
	{
		slug: 'doodle-duel',
		color: '#f2b632',
		shot: '/web-game-framework/docs/img/playing.png',
		at: '50% 50%',
		says: 'take turns drawing and guessing',
	},
	{
		slug: 'mic-drop',
		color: '#ff3d8b',
		shot: '/fatlard1993/shots/mic-drop.png',
		at: '50% 14%',
		says: 'a rap battle for robots, by filling in the blanks',
	},
	{
		slug: 'stick-wars',
		color: '#c9372c',
		shot: 'screenshot.png',
		at: '36% 100%',
		says: 'draw an army of stick men and watch them fight',
	},
	{
		slug: 'sorcery-and-savagery',
		name: 'sorcery & savagery',
		color: '#6aa84f',
		shot: 'img/play.png',
		at: '50% 60%',
		says: 'a medieval strategy game, built out from a campfire',
	},
	{
		slug: 'sand-sorter',
		color: '#e0b04a',
		shot: 'screenshot.png',
		at: '50% 30%',
		says: 'draw lines to roll falling sand into its jar',
	},
	{ slug: 'humanity', color: '#d9d9d9', says: 'fill in the blank, for a table of adults' },
];

/** What those are made from. */
const PARTS = {
	'web-game-framework': { color: '#9a83f5', icon: 'site/favicon.svg' },
	'vanilla-bean-components': { color: '#a3cc52', icon: 'site/favicon.svg' },
	hypertether: { color: '#e2b45c', icon: 'icon.svg' },
	oxject: { color: '#e08a6a', icon: 'icon.svg' },
	argi: { color: '#4fb6bd', icon: 'icon.svg' },
	log: { color: '#8fae74', icon: 'icon.svg' },
	lldtdd: { color: '#5fc98a', icon: 'site/favicon.svg' },
	pandorical: { name: 'Pandorical', color: '#8c5ac6', icon: 'site/favicon.svg' },
};

/** What is on the opening picture and nowhere among the tiles. */
const ALSO = {
	mods: { color: '#e0955c' },
	sites: { color: '#a3cc52' },
	'htpc-remote': { color: '#c78be0', icon: 'client/favicon.svg' },
};

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

const cloned = slug => {
	const { stdout } = Bun.spawnSync(['git', '-C', join(PROJECTS, slug), 'remote', 'get-url', 'origin'], {
		stderr: 'ignore',
	});

	return new RegExp(`[:/]fatlard1993/${RegExp.escape(slug)}(\\.git)?$`).test(stdout.toString().trim());
};

/** A project's file: `path` in `slug`, or in the project a leading slash names. */
const read = async (slug, path) => {
	const [from, file] = path.startsWith('/') ? [path.split('/')[1], path.split('/').slice(2).join('/')] : [slug, path];
	const local = Bun.file(join(PROJECTS, from, file));

	if ((await local.exists()) && cloned(from))
		return { type: local.type.split(';')[0], bytes: Buffer.from(await local.arrayBuffer()) };

	const response = await fetch(`https://raw.githubusercontent.com/fatlard1993/${from}/HEAD/${file}`);

	if (!response.ok) throw new Error(`No ${file} in ${from}`);

	return { type: Bun.file(file).type.split(';')[0], bytes: Buffer.from(await response.arrayBuffer()) };
};

const embed = async (slug, path) => {
	const { type, bytes } = await read(slug, path);

	return `data:${type};base64,${bytes.toString('base64')}`;
};

const iconOf = ({ slug, icon = 'client/favicon.svg' }) => embed(slug, icon);

const PACKAGES = {
	'@vanilla-bean/web-game-framework': 'web-game-framework',
	'@vanilla-bean/components': 'vanilla-bean-components',
	'@vanilla-bean/hypertether': 'hypertether',
	'@vanilla-bean/oxject': 'oxject',
	'argi-cli': 'argi',
	'@vanilla-bean/log': 'log',
	log: 'log',
	lldtdd: 'lldtdd',
};

/** Which parts a project's published package.json asks for, so the lines drawn are the ones that are there. */
const uses = async slug => {
	if (slug === 'mods') return ['pandorical'];
	if (slug === 'sites') return ['vanilla-bean-components'];
	if (slug === 'pandorical') return [];

	// From the API: raw.githubusercontent.com goes on serving the last one for minutes after a push
	const { content } = await github(`repos/fatlard1993/${slug}/contents/package.json`);
	const { dependencies, peerDependencies, devDependencies } = JSON.parse(Buffer.from(content, 'base64'));
	const names = Object.keys({ ...dependencies, ...peerDependencies, ...devDependencies });
	const unknown = names.find(name => name.startsWith('@vanilla-bean/') && !PACKAGES[name]);

	if (unknown) throw new Error(`${slug} uses ${unknown}, which has no part on the picture`);

	const parts = [...new Set(names.flatMap(name => PACKAGES[name] ?? []))];

	// What comes with the framework is reached through it
	return parts.includes('web-game-framework') ? parts.filter(part => part !== 'vanilla-bean-components') : parts;
};

/** Four of the mods, where one icon would stand. */
const handful = async (x, y) => {
	const images = ['big-boats', 'village-quests', 'baby-ender-dragon', 'better-trees'].map(
		async (repo, index) =>
			`<image href="${await embed('fatlard1993', `mods/${repo}.png`)}" x="${x - 20 + (index % 2) * 21}" y="${y - 20 + Math.floor(index / 2) * 21}" width="19" height="19"/>`,
	);

	return (await Promise.all(images)).join('');
};

/** A page of writing under a bar, for the docs sites. */
const page = (x, y) =>
	`<rect x="${x - 19}" y="${y - 17}" width="38" height="34" rx="6" fill="#efe9dc"/><path d="M${x - 19} ${y - 7}v-4a6 6 0 0 1 6 -6h26a6 6 0 0 1 6 6v4z" fill="#a3cc52"/><path d="M${x - 12} ${y}h17M${x - 12} ${y + 5.5}h24M${x - 12} ${y + 11}h20" stroke="#5b564b" stroke-width="2.4" stroke-linecap="round"/>`;

/** The opening picture: the things on top, the parts beneath, and a line for every one a thing is made from. */
const hero = async ({ width, height, title, lead, places, floor }, mods, sites) => {
	const nodes = Object.fromEntries([
		...[...APPS, ...GAMES].map(thing => [thing.slug, thing]),
		...Object.entries({ ...ALSO, ...PARTS }),
	]);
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
			const { icon, name = { mods: `${mods.length} mods`, sites: `${sites.length} docs sites` }[slug] ?? slug } =
				nodes[slug];
			const own = { mods: handful, sites: page }[slug];
			const label = name.length > 13 ? name.split(/(?<=-)(?=[^-]+$)| (?=[^ ]+$)/) : [name];
			const text = label.map((line, row) => `<tspan x="${x}" dy="${row * 14}">${escape(line)}</tspan>`).join('');

			return `<g class="node" style="animation-delay:${(index * 0.04).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="26" fill="#15171a"/>${own ? await own(x, y) : `<image href="${await iconOf({ slug, icon })}" x="${x - 19}" y="${y - 19}" width="38" height="38"/>`}<text class="name" x="${x}" y="${y + 37}">${text}</text></g>`;
		}),
	);

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(title.join(' '))}">
<style>
text { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
.title { font-size: ${width > 600 ? 46 : 38}px; font-weight: 800; letter-spacing: -1px; fill: #f2f4f6; }
.lead { font-size: ${width > 600 ? 17 : 15}px; fill: #a9afb5; }
.name { font-size: 12px; font-weight: 600; fill: #dfe3e6; text-anchor: middle; paint-order: stroke; stroke: #15171a; stroke-width: 5px; stroke-linejoin: round; }
.floor { font-size: 13px; fill: #c9a75f; text-anchor: middle; }
.lines path { fill: none; stroke-width: 1.4; opacity: 0.45; stroke-dasharray: 1; animation: draw 1.4s ease-out backwards; }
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
	height: 660,
	title: ['Things made to be used'],
	lead: ["and the parts they're made from"],
	floor: 'on machines set up by dotfiles',
	places: {
		adawable: [46, 165],
		'home-page': [128, 165],
		'land-ledger': [210, 165],
		'pain-map': [292, 165],
		'budget-visualizer': [374, 165],
		'game-night': [456, 165],
		'ender-index': [87, 265],
		'ender-launcher': [169, 265],
		paude: [251, 265],
		'htpc-remote': [333, 265],
		'web-game-mother-hub': [415, 265],
		'void-driller': [554, 165],
		'sorcery-and-savagery': [636, 165],
		'stick-wars': [718, 165],
		'doodle-duel': [800, 165],
		'mic-drop': [595, 265],
		'sand-sorter': [677, 265],
		humanity: [759, 265],
		sites: [68, 420],
		'vanilla-bean-components': [215, 420],
		'web-game-framework': [631, 420],
		hypertether: [95, 545],
		oxject: [215, 545],
		lldtdd: [335, 545],
		argi: [478, 545],
		log: [631, 545],
		mods: [770, 420],
		pandorical: [770, 545],
	},
};

const narrow = {
	width: 400,
	height: 1040,
	title: ['Things made', 'to be used'],
	lead: ["and the parts they're made from"],
	floor: 'on machines set up by dotfiles',
	places: {
		adawable: [55, 200],
		'home-page': [152, 200],
		'land-ledger': [249, 200],
		'pain-map': [346, 200],
		'budget-visualizer': [55, 290],
		'game-night': [152, 290],
		'ender-index': [249, 290],
		'ender-launcher': [346, 290],
		paude: [103, 380],
		'htpc-remote': [200, 380],
		'web-game-mother-hub': [297, 380],
		'void-driller': [55, 480],
		'sorcery-and-savagery': [152, 480],
		'stick-wars': [249, 480],
		'doodle-duel': [346, 480],
		'mic-drop': [103, 580],
		'sand-sorter': [200, 580],
		humanity: [297, 580],
		sites: [45, 730],
		'vanilla-bean-components': [145, 730],
		'web-game-framework': [248, 730],
		mods: [345, 730],
		hypertether: [55, 845],
		oxject: [152, 845],
		lldtdd: [248, 845],
		pandorical: [345, 845],
		argi: [104, 935],
		log: [200, 935],
	},
};

/** A tile as a page to photograph: `small` for the games, which go three across. */
const tile = async ({ small, ...thing }) => {
	const { slug, name = slug, color, shot, at = 'left top', credit, says } = thing;
	const icon = await iconOf(thing);
	const [width, height, shotHeight] = small ? [204, 176, 128] : [414, 366, 246];

	return `<!doctype html><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; }
body { background: transparent; font-family: system-ui, sans-serif; }
article { position: relative; width: ${width}px; height: ${height}px; border: 1px solid #30363d; border-top: 3px solid ${color}; border-radius: 12px; overflow: hidden; background: #15171a; color: #a9afb5; }
.shot { display: grid; place-items: center; width: 100%; height: ${shotHeight}px; object-fit: cover; object-position: ${at}; background: radial-gradient(${color}55, #15171a 75%); }
.shot img { width: 64px; height: 64px; }
.credit { position: absolute; top: ${shotHeight - 16}px; right: 0; padding: 1px 6px; background: #ffffffd9; color: #222; font-size: 10px; }
h2 { display: flex; align-items: center; gap: ${small ? 8 : 9}px; margin: ${small ? '10px 11px' : '13px 16px 4px'}; color: #f2f4f6; font-size: ${small ? 14.5 : 19}px; white-space: nowrap; }
h2 img { width: ${small ? 20 : 22}px; height: ${small ? 20 : 22}px; }
p { margin: 0 16px; font-size: 14.5px; line-height: 1.4; }
</style><article>${shot ? `<img class="shot" src="${await embed(slug, shot)}">` : `<div class="shot"><img src="${icon}"></div>`}${credit ? `<div class="credit">${credit}</div>` : ''}<h2><img src="${icon}">${escape(name)}</h2>${small ? '' : `<p>${says}</p>`}</article>`;
};

const token = Bun.spawnSync(['gh', 'auth', 'token']).stdout.toString().trim();

/** What GitHub's API answers for `path`, every page of a list. */
const github = async path => {
	const response = await fetch(new URL(path, 'https://api.github.com/'), {
		headers: { authorization: `Bearer ${token}` },
	});

	if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);

	const answer = await response.json();
	const next = response.headers.get('link')?.match(/<([^>]+)>; rel="next"/)?.[1];

	return next ? [...answer, ...(await github(next))] : answer;
};

/** What a repository holds at `sha`, as bytes: named by its contents, so never an old copy. */
const blob = async (repo, sha) =>
	Buffer.from((await github(`repos/fatlard1993/${repo}/git/blobs/${sha}`)).content, 'base64');

/** Every one of `things` through `work`, eight at a time. */
const eachOf = async (things, work) => {
	const waiting = [...things.entries()];
	const done = [];
	const worker = async () => {
		while (waiting.length) {
			const [index, thing] = waiting.shift();

			done[index] = await work(thing);
		}
	};

	await Promise.all(Array.from({ length: 8 }, worker));

	return done;
};

/** Writes an icon where the one kept there is another. */
const keepIcon = async (path, sha, repo) => {
	const file = Bun.file(path);
	const kept = (await file.exists()) && Buffer.from(await file.arrayBuffer());

	if (kept && new Bun.CryptoHasher('sha1').update(`blob ${kept.length}\0`).update(kept).digest('hex') === sha) return;

	await Bun.write(path, await blob(repo, sha));
	console.log(`${kept ? 'New icon' : 'Icon'}: ${path}`);
};

/**
 * mods.json and mods/ as the mods are now, with any released since: a repository of one's own with a release and a mod's
 * icon. The front page keeps some of the same icons, so its clone beside this one is brought up to date too.
 */
const catalogue = async () => {
	const file = Bun.file(join(ROOT, 'mods.json'));
	const known = new Map((await file.json()).map(mod => [mod.repo, mod]));
	const repos = await github('users/fatlard1993/repos?per_page=100');
	const found = await eachOf(
		repos.filter(({ name, fork, language }) => known.has(name) || (!fork && language === 'Java')),
		async ({ name: repo }) => {
			const { tree } = await github(`repos/fatlard1993/${repo}/git/trees/HEAD?recursive=1`);
			const at = pattern => tree.find(({ path }) => pattern.test(path));
			const icon = at(/^src\/(main|client)\/resources\/assets\/[^/]+\/icon\.png$/);
			const manifest = at(/^src\/(main|client)\/resources\/fabric\.mod\.json$/);

			if (!icon || !manifest) {
				if (known.has(repo)) throw new Error(`${repo} no longer has a mod's icon and manifest`);

				return;
			}
			if (!known.has(repo) && !(await github(`repos/fatlard1993/${repo}/releases?per_page=1`)).length) return;

			const { name, depends = {} } = JSON.parse(await blob(repo, manifest.sha));
			const onFrontPage = join(PROJECTS, 'fatlard1993.github.io/mods', `${repo}.png`);

			await keepIcon(join(ROOT, 'mods', `${repo}.png`), icon.sha, repo);
			if (await Bun.file(onFrontPage).exists()) await keepIcon(onFrontPage, icon.sha, repo);

			return { repo, name, onPandorical: Object.keys(depends).some(id => id.startsWith('pandorical')) };
		},
	);
	const mods = found.filter(Boolean).sort((a, b) => a.repo.localeCompare(b.repo));

	await Bun.write(
		file,
		`${JSON.stringify(
			mods.map(({ repo, name }) => ({ repo, name })),
			null,
			'\t',
		)}\n`,
	);

	return mods;
};

/** The projects whose site the library builds, by the build each one tests. */
const docsSites = async () => {
	const repos = await github('users/fatlard1993/repos?per_page=100');
	const built = await Promise.all(
		repos
			.filter(({ has_pages }) => has_pages)
			.map(async ({ name }) => {
				const response = await fetch(`https://raw.githubusercontent.com/fatlard1993/${name}/HEAD/site/site.test.js`);

				return response.ok && (await response.text()).includes('docsSite') && name;
			}),
	);

	return built.filter(Boolean);
};

const draw = async mods => {
	const { default: puppeteer } = await import(
		join(PROJECTS, 'adawable/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js')
	);
	const userDataDir = mkdtempSync(join(tmpdir(), 'profile-'));
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir });
	const page = await browser.newPage();

	try {
		for (const thing of [...APPS, ...GAMES.map(game => ({ ...game, small: true }))]) {
			await page.setViewport({ width: thing.small ? 204 : 414, height: thing.small ? 176 : 366, deviceScaleFactor: 2 });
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

		const pictures = await Promise.all(mods.map(({ repo }) => embed('fatlard1993', `mods/${repo}.png`)));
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

const [known, sites] = await Promise.all([catalogue(), docsSites()]);

await Bun.write(join(ROOT, 'img/made.svg'), await hero(wide, known, sites));
await Bun.write(join(ROOT, 'img/made-narrow.svg'), await hero(narrow, known, sites));

const mods = await draw(known);

const standing = mods.filter(({ onPandorical }) => onPandorical).length;

// As many across as leaves the last row fullest, in the 846px GitHub gives the page
const [across] = [16, 15, 14, 13].sort((a, b) => ((mods.length - 1) % b) / b - ((mods.length - 1) % a) / a);
const iconWidth = Math.floor(840 / across - 4.5);

// A project whose site isn't up yet is linked to its source
const homes = Object.fromEntries(
	await Promise.all(
		[
			...APPS,
			...GAMES,
			...[...Object.keys(PARTS).filter(slug => !APPS.some(app => app.slug === slug)), 'dotfiles', 'htpc-remote'].map(
				slug => ({ slug }),
			),
		].map(async ({ slug, site = `${SITES}/${slug}/` }) => {
			const { ok } = await fetch(site, { method: 'HEAD' });

			return [slug, ok ? site : `${GITHUB}/${slug}`];
		}),
	),
);
const link = (slug, name = slug) => `[${name}](${homes[slug] ?? `${GITHUB}/${slug}`})`;
const tiles = (things, width) =>
	things
		.map(
			({ slug, name = slug, says }) =>
				`<a href="${homes[slug]}"><img src="img/${slug}.webp" width="${width}" alt="${escape(`${name}: ${says}`)}" title="${escape(says)}"></a>`,
		)
		.join('\n');

await Bun.write(
	join(ROOT, 'README.md'),
	`<!-- Written by build.js: change it there -->
<a href="${SITES}/"><picture><source media="(max-width: 600px)" srcset="img/made-narrow.svg"><img src="img/made.svg" width="100%" alt="Things made to be used, and the parts they're made from: ${escape([...APPS, ...GAMES].map(({ name, slug }) => name ?? slug).join(', '))}, with lines down to ${Object.keys(PARTS).join(', ')}"></picture></a>

<p align="center">
${tiles(APPS, 414)}
</p>

### Games for a house full of phones

<p align="center">
${tiles(GAMES, 272)}
</p>

### The parts

- ${link('vanilla-bean-components')}: reactive UI in plain JavaScript, from buttons to a router, on ${link('hypertether')} for data and ${link('oxject')} for state. ${sites.length} of the docs sites are built by it too
- ${link('lldtdd')}: design documents that run, so the code is checked against what they say
- ${link('argi')}: command line arguments, every one declared before it's parsed
- ${link('log')}: console logging with tags, levels and nothing else
- ${link('dotfiles')}: every machine in the house, set up and kept up to date from one repo

And some smaller tools: ${link('htpc-remote')}, a phone as the TV computer's trackpad and keyboard; ${link('zshcheck')}, zsh's own syntax check in VS Code; ${link('listi')}, lists of lists; ${link('slock')}, a lock screen with a picture; ${link('time-to-words')}, the time in English.

### ${mods.length} Minecraft mods

Ships you build and sail, villages that grow, a dragon to raise, all made to be played together. ${standing} of them stand on [Pandorical](${homes.pandorical}). Every one of these is a link.

<p align="center">
${mods.map(({ repo, name }) => `<a href="${GITHUB}/${repo}"><img src="mods/${repo}.png" width="${iconWidth}" alt="${escape(name)}" title="${escape(name)}"></a>`).join('\n')}
</p>
`,
);

console.log(
	`${APPS.length + GAMES.length} tiles and ${mods.length} mods, ${sites.length} docs sites by the library, ${standing} on Pandorical, ${across} across; linked to source: ${Object.keys(
		homes,
	)
		.filter(slug => homes[slug].startsWith(GITHUB))
		.join(', ')}`,
);
