/**
 * Theme-Style — Unit Tests
 *
 * Two promises are tested here: without the `Style` option nothing about an
 * application changes, and with it the look has every value it needs.
 */

const libAssert = require('assert');
const libPict = require('pict');

const libPictSectionTheme = require('../source/Pict-Section-Theme.js');
const libThemeScale = require('../source/Theme-Scale.js');
const libThemeStyle = require('../source/Theme-Style.js');
const libThemeStyleCSS = require('../source/Theme-Style-CSS.js');

function createBrowser(pStored)
{
	let tmpStore = Object.assign({}, pStored || {});
	let tmpElements = {};
	let tmpAttributes = {};
	let tmpHead =
	{
		appendChild: function (pElement) { tmpElements[pElement.id] = pElement; pElement.parentNode = tmpHead; },
		removeChild: function (pElement) { delete tmpElements[pElement.id]; pElement.parentNode = null; }
	};
	return {
		Store: tmpStore,
		Elements: tmpElements,
		Attributes: tmpAttributes,
		window:
		{
			location: { hostname: 'app.example' },
			localStorage:
			{
				getItem: (pKey) => (Object.prototype.hasOwnProperty.call(tmpStore, pKey) ? tmpStore[pKey] : null),
				setItem: (pKey, pValue) => { tmpStore[pKey] = String(pValue); },
				removeItem: (pKey) => { delete tmpStore[pKey]; }
			}
		},
		document:
		{
			createElement: (pTag) => ({ tagName: pTag, id: '', textContent: '', parentNode: null }),
			getElementById: (pID) => tmpElements[pID] || null,
			querySelectorAll: () => [],
			querySelector: () => null,
			head: tmpHead,
			documentElement:
			{
				classList: { add: () => {}, remove: () => {} },
				setAttribute: (pName, pValue) => { tmpAttributes[pName] = pValue; },
				removeAttribute: (pName) => { delete tmpAttributes[pName]; }
			}
		}
	};
}

function inBrowser(pBrowser, fRun)
{
	let tmpBefore = { window: global.window, document: global.document };
	global.window = pBrowser.window;
	global.document = pBrowser.document;
	try { return fRun(); }
	finally
	{
		['window', 'document'].forEach((pName) =>
		{
			if (typeof tmpBefore[pName] === 'undefined') { delete global[pName]; }
			else { global[pName] = tmpBefore[pName]; }
		});
	}
}

const STORAGE_KEY = 'pict-section-theme:app.example';
const fPict = () => new libPict({ Product: 'Theme-Style-Tests', LogStreams: [{ level: 'fatal', streamtype: 'console' }] });
const fThemeWindow = (pPict) =>
{
	pPict.views['Theme-Button']._refreshAppData();
	return pPict.parseTemplateByHash('Theme-Button-Modal-Template', {});
};

suite('Theme-Style', () =>
{
	setup(() => { libThemeStyle.reset(); libThemeScale.reset(); });
	teardown(() => { libThemeStyle.reset(); libThemeScale.reset(); });

	suite('without the option', () =>
	{
		test('nothing of it reaches the page', () =>
		{
			let tmpBrowser = createBrowser();
			inBrowser(tmpBrowser, () =>
			{
				let tmpPict = fPict();
				libPictSectionTheme.install(tmpPict, { ApplyDefault: 'retold-default' });

				libAssert.strictEqual(libThemeStyle.getActive(), null);
				libAssert.deepStrictEqual(tmpBrowser.Attributes, {});
				libAssert.strictEqual(tmpBrowser.Elements[libThemeStyle.STYLE_ELEMENT_ID], undefined);
				libAssert.strictEqual(tmpPict.CSSMap.generateCSS().indexOf('pict-ui-'), -1);
				libAssert.strictEqual(tmpPict.views['Theme-StyleSelect'], undefined);
			});
		});

		test('the theme window has its three rows', () =>
		{
			inBrowser(createBrowser(), () =>
			{
				let tmpPict = fPict();
				libPictSectionTheme.install(tmpPict, { ApplyDefault: 'retold-default' });
				let tmpHTML = fThemeWindow(tmpPict);
				libAssert.strictEqual(tmpHTML.split('pict-theme-button-menu-row').length - 1, 3);
				libAssert.strictEqual(tmpHTML.indexOf('Theme-StyleSelect'), -1);
			});
		});

		test('the saved entry has the same fields as before, and a saved style is ignored', () =>
		{
			let tmpBrowser = createBrowser({ [STORAGE_KEY]: JSON.stringify({ Version: 1, ThemeHash: 'cyberpunk', Mode: 'dark', Scale: 1, Style: 'soft' }) });
			inBrowser(tmpBrowser, () =>
			{
				let tmpPict = fPict();
				libPictSectionTheme.install(tmpPict, { ApplyDefault: 'retold-default' });
				tmpPict.providers.Theme.applyTheme('retold-default', 'light');
				libAssert.strictEqual(libThemeStyle.getActive(), null);
				libAssert.deepStrictEqual(Object.keys(JSON.parse(tmpBrowser.Store[STORAGE_KEY])), ['Version', 'ThemeHash', 'Mode', 'Scale', 'SavedAt']);
			});
		});
	});

	suite('with the option', () =>
	{
		test('the style is applied, and the look stands before the CSS of the views', () =>
		{
			let tmpBrowser = createBrowser();
			inBrowser(tmpBrowser, () =>
			{
				let tmpPict = fPict();
				libPictSectionTheme.install(tmpPict, { ApplyDefault: 'retold-default', Style: 'journal' });

				libAssert.strictEqual(libThemeStyle.getActive(), 'journal');
				libAssert.strictEqual(tmpBrowser.Attributes['data-theme-style'], 'journal');
				libAssert.ok(tmpBrowser.Elements[libThemeStyle.STYLE_ELEMENT_ID].textContent.indexOf('--theme-spacing-unit: 4.5px;') > 0);
				let tmpCSS = tmpPict.CSSMap.generateCSS();
				libAssert.ok(tmpCSS.indexOf('.pict-ui-button {') >= 0);
				libAssert.ok(tmpCSS.indexOf('.pict-ui-button {') < tmpCSS.indexOf('.pict-theme-picker {'));
			});
		});

		test('the theme window has a row for the style, unless there is only one', () =>
		{
			inBrowser(createBrowser(), () =>
			{
				let tmpPict = fPict();
				libPictSectionTheme.install(tmpPict, { Style: 'quiet' });
				libAssert.ok(fThemeWindow(tmpPict).indexOf('id="Theme-StyleSelect"') > 0);

				let tmpFixed = fPict();
				libPictSectionTheme.install(tmpFixed, { Style: 'quiet', Styles: ['quiet'] });
				libAssert.strictEqual(fThemeWindow(tmpFixed).indexOf('id="Theme-StyleSelect"'), -1);
			});
		});

		test('the dropdown lists the styles on offer and switches', () =>
		{
			inBrowser(createBrowser(), () =>
			{
				let tmpPict = fPict();
				libPictSectionTheme.install(tmpPict, { Style: 'soft', Styles: ['soft', 'compact'] });
				let tmpView = tmpPict.views['Theme-StyleSelect'];
				tmpView._refreshAppData();
				libAssert.deepStrictEqual(tmpPict.AppData.PictSectionTheme.StyleSelect.Options,
					[{ Hash: 'soft', Name: 'Soft', Selected: true }, { Hash: 'compact', Name: 'Compact', Selected: false }]);
				libAssert.strictEqual(tmpView.pickStyle('compact'), 'compact');
				libAssert.strictEqual(libThemeStyle.getActive(), 'compact');
			});
		});

		test('a picked style is saved, and comes back', () =>
		{
			let tmpBrowser = createBrowser();
			inBrowser(tmpBrowser, () =>
			{
				libPictSectionTheme.install(fPict(), { ApplyDefault: 'retold-default', Style: 'quiet' });
				libThemeStyle.applyStyle('compact');
				libAssert.strictEqual(JSON.parse(tmpBrowser.Store[STORAGE_KEY]).Style, 'compact');

				libThemeStyle.reset();
				libPictSectionTheme.install(fPict(), { ApplyDefault: 'retold-default', Style: 'quiet' });
				libAssert.strictEqual(libThemeStyle.getActive(), 'compact');
			});
		});

		test('a saved style that is no longer on offer gives way to the default', () =>
		{
			inBrowser(createBrowser({ [STORAGE_KEY]: JSON.stringify({ Version: 1, ThemeHash: 'retold-default', Style: 'soft' }) }), () =>
			{
				libPictSectionTheme.install(fPict(), { Style: 'quiet', Styles: ['quiet', 'compact'] });
				libAssert.strictEqual(libThemeStyle.getActive(), 'quiet');
			});
		});

		test('a host can bring its own style, and a wrong name does not stop it', () =>
		{
			inBrowser(createBrowser(), () =>
			{
				libPictSectionTheme.install(fPict(), { Style: { Hash: 'field', Name: 'Field', BasedOn: 'soft', Tokens: { Size: { Control: '46px' } } } });
				libAssert.strictEqual(libThemeStyle.getActive(), 'field');

				libThemeStyle.reset();
				libPictSectionTheme.install(fPict(), { Style: 'no-such-style' });
				libAssert.strictEqual(libThemeStyle.getActive(), 'quiet');
			});
		});

		test('clear() takes it all away again', () =>
		{
			let tmpBrowser = createBrowser();
			inBrowser(tmpBrowser, () =>
			{
				libThemeStyle.applyStyle('quiet');
				libThemeStyle.clear();
				libAssert.deepStrictEqual(tmpBrowser.Attributes, {});
				libAssert.strictEqual(tmpBrowser.Elements[libThemeStyle.STYLE_ELEMENT_ID], undefined);
			});
		});
	});

	suite('styles as data', () =>
	{
		const fVariables = (pCSS) => (pCSS.match(/--theme-[a-z0-9-]+(?=:)/g) || []);

		test('a style takes what it does not name from the one it is based on', () =>
		{
			libThemeStyle.register({ Hash: 'field', BasedOn: 'soft', Tokens: { Spacing: { Unit: '6px' } } });
			let tmpCSS = libThemeStyle.buildCSS('field');
			libAssert.ok(tmpCSS.indexOf('--theme-spacing-unit: 6px;') > 0, 'its own');
			libAssert.ok(tmpCSS.indexOf('--theme-size-control: 38px;') > 0, 'from soft');
			libAssert.ok(tmpCSS.indexOf('--theme-typography-lineheight-tight: 1.2;') > 0, 'from quiet, through soft');
		});

		test('every style has the same variables as the first one', () =>
		{
			let tmpExpected = fVariables(libThemeStyle.buildCSS('quiet')).sort();
			libThemeStyle.list().forEach((pStyle) => libAssert.deepStrictEqual(fVariables(libThemeStyle.buildCSS(pStyle.Hash)).sort(), tmpExpected, pStyle.Hash));
		});

		test('two styles based on each other do not hang', () =>
		{
			libThemeStyle.register({ Hash: 'one', BasedOn: 'two', Tokens: { Spacing: { Unit: '1px' } } });
			libThemeStyle.register({ Hash: 'two', BasedOn: 'one', Tokens: { Spacing: { Unit: '2px' } } });
			libAssert.ok(libThemeStyle.buildCSS('one').indexOf('--theme-spacing-unit: 1px;') > 0);
		});

		test('a value that would end the rule is refused', () =>
		{
			libAssert.throws(() => libThemeStyle.register({ Hash: 'bad', Tokens: { Size: { Control: '1px; } body { display: none' } } }), /not a CSS value/);
			libAssert.throws(() => libThemeStyle.register({ Name: 'no hash' }), /needs a Hash/);
		});

		test('a listener that fails does not stop the others', () =>
		{
			let tmpHeard = [];
			libThemeStyle.onChange(() => { throw new Error('broken'); });
			let fStop = libThemeStyle.onChange((pNew, pOld) => tmpHeard.push([pNew, pOld]));
			libThemeStyle.applyStyle('quiet');
			libThemeStyle.applyStyle('quiet');
			libThemeStyle.applyStyle('soft');
			fStop();
			libThemeStyle.applyStyle('compact');
			libAssert.deepStrictEqual(tmpHeard, [['quiet', null], ['soft', 'quiet']]);
		});

		test('the look and the styles use no variable that nobody defines, with any theme', () =>
		{
			let tmpStyleCSS = libThemeStyle.list().map((pStyle) => libThemeStyle.buildCSS(pStyle.Hash)).join('\n');
			let tmpUsed = Array.from(new Set((libThemeStyleCSS + tmpStyleCSS).match(/var\(--theme-[a-z0-9-]+/g).map((pUse) => pUse.slice(4))));
			let tmpAlways = new Set(fVariables(tmpStyleCSS).concat(fVariables(libThemeStyleCSS)));
			// A picture behind the page is the one thing that only some themes have.
			let tmpOpen = tmpUsed.filter((pName) => !tmpAlways.has(pName) && pName !== '--theme-color-background-image');

			let tmpPict = fPict();
			libPictSectionTheme.install(tmpPict, {});
			let tmpProvider = tmpPict.providers.Theme;
			let tmpMissing = [];
			tmpProvider.listThemes().forEach((pTheme) =>
			{
				let tmpBundle = tmpProvider._resolveBundle(tmpProvider.getTheme(pTheme.Hash));
				let tmpDefined = new Set(tmpProvider._flattenTokens(tmpBundle.Tokens, '').map((pToken) => tmpProvider._cssVarName(pToken.Path)));
				// Status.Danger or Brand.Accent stand in for each other, see TOKEN_NAMES.
				tmpOpen.filter((pName) => !tmpDefined.has(pName) && ['--theme-color-brand-accent', '--theme-color-brand-accenthover', '--theme-color-status-danger'].indexOf(pName) < 0)
					.forEach((pName) => tmpMissing.push(pTheme.Hash + ' ' + pName));
			});
			libAssert.deepStrictEqual(tmpMissing, []);
		});
	});
});
