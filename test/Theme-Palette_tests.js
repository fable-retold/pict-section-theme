/**
 * Theme-Palette — Unit Tests
 *
 * The point of a palette is that everything can be read, in light and in
 * dark, on every surface. So most of this file is contrast.
 */

const libAssert = require('assert');

const libPictSectionTheme = require('../source/Pict-Section-Theme.js');
const libPalette = require('../source/Theme-Palette.js');
const libDefaultTheme = require('../source/themes/retold-default.json');

// WCAG AA for text of normal size.
const READABLE = 4.5;

// Red, green, blue and alpha of '#rrggbb' or 'rgba(r, g, b, a)'.
function parseColor(pColor)
{
	if (pColor[0] === '#') { return [1, 3, 5].map((pStart) => parseInt(pColor.substr(pStart, 2), 16)).concat(1); }
	return pColor.replace(/^rgba\(|\)$/g, '').split(',').map(Number);
}

// What a see-through color looks like on a solid one.
function layer(pTop, pBottom)
{
	let tmpTop = parseColor(pTop);
	let tmpBottom = parseColor(pBottom);
	return '#' + [0, 1, 2].map((i) => ('0' + Math.round(tmpTop[i] * tmpTop[3] + tmpBottom[i] * (1 - tmpTop[3])).toString(16)).slice(-2)).join('');
}

function paths(pNode, pPrefix)
{
	return Object.keys(pNode).reduce((pList, pKey) =>
	{
		let tmpValue = pNode[pKey];
		let tmpIsLeaf = (typeof tmpValue !== 'object') || Object.keys(tmpValue).every((pName) => pName === 'Light' || pName === 'Dark');
		return pList.concat(tmpIsLeaf ? [pPrefix + pKey] : paths(tmpValue, pPrefix + pKey + '.'));
	}, []);
}

// Every pair of text and ground that sections put on each other.
function eachPair(pColors, fValue, fCheck)
{
	let tmpGrounds = ['Primary', 'Secondary', 'Tertiary', 'Panel'];
	let tmpLayers = [null, 'Hover', 'Selected'];
	for (let tmpGround of tmpGrounds)
	{
		for (let tmpLayer of tmpLayers)
		{
			let tmpSolid = fValue(pColors.Background[tmpGround]);
			let tmpBehind = tmpLayer ? layer(fValue(pColors.Background[tmpLayer]), tmpSolid) : tmpSolid;
			let tmpWhere = ' on ' + tmpGround + (tmpLayer ? ' + ' + tmpLayer : '');
			for (let tmpName of ['Primary', 'Secondary', 'Muted', 'Placeholder', 'Link']) { fCheck('Text.' + tmpName + tmpWhere, fValue(pColors.Text[tmpName]), tmpBehind); }
			for (let tmpName of ['Success', 'Warning', 'Error', 'Info']) { fCheck('Status.' + tmpName + tmpWhere, fValue(pColors.Status[tmpName]), tmpBehind); }
			for (let tmpName of Object.keys(pColors.Syntax)) { fCheck('Syntax.' + tmpName + tmpWhere, fValue(pColors.Syntax[tmpName]), tmpBehind); }
			fCheck('Brand.Primary' + tmpWhere, fValue(pColors.Brand.Primary), tmpBehind);
		}
		for (let tmpName of ['Success', 'Warning', 'Error', 'Info'])
		{
			fCheck('Status.' + tmpName + ' on its own tint on ' + tmpGround, fValue(pColors.Status[tmpName]),
				layer(fValue(pColors.StatusBackground[tmpName]), fValue(pColors.Background[tmpGround])));
		}
	}
	for (let tmpName of ['Primary', 'PrimaryHover']) { fCheck('Text.OnBrand on Brand.' + tmpName, fValue(pColors.Text.OnBrand), fValue(pColors.Brand[tmpName])); }
	for (let tmpName of ['Success', 'Warning', 'Error', 'Info']) { fCheck('Text.OnBrand on Status.' + tmpName, fValue(pColors.Text.OnBrand), fValue(pColors.Status[tmpName])); }
}

suite('Theme-Palette', () =>
{
	suite('color()', () =>
	{
		test('knows white, black and a middle grey', () =>
		{
			libAssert.strictEqual(libPalette.color(1, 0, 0), '#ffffff');
			libAssert.strictEqual(libPalette.color(0, 0, 0), '#000000');
			libAssert.strictEqual(libPalette.color(0.5999, 0, 0), '#808080');
		});

		test('writes a see-through color as rgba()', () =>
		{
			libAssert.strictEqual(libPalette.color(1, 0, 0, 0.25), 'rgba(255, 255, 255, 0.25)');
		});

		test('a color no screen can show loses chroma, not lightness', () =>
		{
			let tmpGrey = libPalette.contrast(libPalette.color(0.5, 0, 0), '#ffffff');
			let tmpStrong = libPalette.contrast(libPalette.color(0.5, 0.5, 150), '#ffffff');
			libAssert.ok(Math.abs(tmpGrey - tmpStrong) < 1.2, 'the contrast stays close: ' + tmpGrey + ' and ' + tmpStrong);
		});

		test('contrast() is 21 for black on white, and null for something else', () =>
		{
			libAssert.strictEqual(Math.round(libPalette.contrast('#000', '#ffffff')), 21);
			libAssert.strictEqual(libPalette.contrast('red', '#ffffff'), null);
		});
	});

	suite('the palettes of the module', () =>
	{
		libPalette.list().forEach((pPalette) =>
		{
			['Light', 'Dark'].forEach((pMode) =>
			{
				test(`${pPalette.Name}, ${pMode.toLowerCase()}: everything can be read`, () =>
				{
					let tmpUnreadable = [];
					eachPair(libPalette.create(pPalette).Tokens.Color, (pPair) => pPair[pMode], (pName, pText, pBehind) =>
					{
						let tmpContrast = libPalette.contrast(pText, pBehind);
						if (tmpContrast < READABLE) { tmpUnreadable.push(`${pName}: ${tmpContrast.toFixed(2)}`); }
					});
					libAssert.deepStrictEqual(tmpUnreadable, []);
				});
			});
		});

		test('a palette has every token that the default theme has', () =>
		{
			let tmpExpected = paths(libDefaultTheme.Tokens, '');
			let tmpThere = paths(libPalette.create(libPalette.list()[0]).Tokens, '');
			libAssert.deepStrictEqual(tmpExpected.filter((pPath) => tmpThere.indexOf(pPath) < 0), []);
		});

		test('they are not in the catalog until somebody registers them', () =>
		{
			libPalette.list().forEach((pPalette) => libAssert.strictEqual(libPictSectionTheme.Catalog.get(pPalette.Hash) || null, null));
		});

		test('entries() fits the catalog', () =>
		{
			let tmpEntries = libPalette.entries('Colors');
			libAssert.strictEqual(tmpEntries.length, 7);
			tmpEntries.forEach((pEntry) =>
			{
				libAssert.strictEqual(pEntry.Hash, pEntry.Bundle.Hash);
				libAssert.strictEqual(pEntry.Category, 'Colors');
				libAssert.deepStrictEqual(pEntry.Bundle.Modes, { Strategy: 'system', Default: 'system' });
			});
		});
	});

	suite('createFromColors()', () =>
	{
		const fMake = (pBackground, pText, pAccent) => libPalette.createFromColors({ Hash: 'own', Name: 'Own', Background: pBackground, Text: pText, Accent: pAccent });

		test('keeps colors that can be read', () =>
		{
			let tmpColors = fMake('#12161f', '#e8edf5', '#6ea8fe').Tokens.Color;
			libAssert.strictEqual(tmpColors.Background.Primary, '#12161f');
			libAssert.strictEqual(tmpColors.Text.Primary, '#e8edf5');
			libAssert.strictEqual(tmpColors.Brand.Primary, '#6ea8fe');
		});

		test('has one mode, light or dark by the background', () =>
		{
			libAssert.deepStrictEqual(fMake('#12161f').Modes, { Strategy: 'single', Default: 'dark' });
			libAssert.deepStrictEqual(fMake('#ffffff').Modes, { Strategy: 'single', Default: 'light' });
		});

		test('makes text readable where the picked colors are not', () =>
		{
			[['#101010', '#333333', '#111111'], ['#ffffff', '#eeeeee', '#ffd400'], ['#7a7a7a', '#808080', '#777777']].forEach((pPicked) =>
			{
				let tmpColors = fMake(pPicked[0], pPicked[1], pPicked[2]).Tokens.Color;
				['Primary', 'Secondary', 'Panel'].forEach((pGround) =>
				{
					['Primary', 'Secondary', 'Muted', 'Link'].forEach((pText) =>
					{
						let tmpContrast = libPalette.contrast(tmpColors.Text[pText], tmpColors.Background[pGround]);
						libAssert.ok(tmpContrast >= READABLE, `${pPicked.join(' ')}: ${pText} on ${pGround} is ${tmpContrast.toFixed(2)}`);
					});
				});
				libAssert.ok(libPalette.contrast(tmpColors.Text.OnBrand, tmpColors.Brand.Primary) >= READABLE);
			});
		});

		test('a picture gets a ground under the text, and cannot leave its quotes', () =>
		{
			let tmpColors = libPalette.createFromColors({ Hash: 'own', Background: '#12161f', Image: 'https://example.org/a.jpg") ; } body { display: none' }).Tokens.Color;
			libAssert.strictEqual(tmpColors.Background.Cover, '#12161f');
			libAssert.strictEqual(tmpColors.Background.Image.split('"').length, 3, 'only the two quotes around the address');
		});

		test('colors that are none fall back', () =>
		{
			libAssert.strictEqual(fMake('nonsense', '', undefined).Tokens.Color.Background.Primary, '#12161f');
		});
	});
});
