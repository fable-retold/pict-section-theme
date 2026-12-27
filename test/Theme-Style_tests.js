/**
 * Theme-Style — Unit Tests
 *
 * Two promises are tested here: without the `Style` option nothing about an
 * application changes, and with it the look has every value it needs.
 */

const libAssert = require('assert');
const libFS = require('fs');
const libPath = require('path');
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
				// `data-theme-style` stands in front of every rule for the parts of other sections.
				['pict-ui-', 'data-theme-style', '@media print'].forEach((pPart) => libAssert.strictEqual(tmpPict.CSSMap.generateCSS().indexOf(pPart), -1, pPart));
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

	suite('the look', () =>
	{
		// What stands in the brackets that open at a position.
		const fInBrackets = (pText, pOpen) =>
		{
			let tmpDepth = 0;
			for (let i = pOpen; i < pText.length; i++)
			{
				if (pText[i] === '(') { tmpDepth++; }
				else if (pText[i] === ')' && --tmpDepth === 0) { return pText.slice(pOpen + 1, i); }
			}
			throw new Error('No closing bracket: ' + pText.slice(pOpen, pOpen + 80));
		};
		// The look without all that stands in `:where()`, because that weighs nothing.
		const fWithWeight = () =>
		{
			let tmpCSS = libThemeStyleCSS.replace(/\/\*[^]*?\*\//g, '');
			for (let tmpAt = tmpCSS.indexOf(':where('); tmpAt >= 0; tmpAt = tmpCSS.indexOf(':where('))
			{
				tmpCSS = tmpCSS.slice(0, tmpAt) + tmpCSS.slice(tmpAt + fInBrackets(tmpCSS, tmpAt + 6).length + 8);
			}
			return tmpCSS;
		};

		test('it is put together without gaps', () =>
		{
			libAssert.strictEqual((libThemeStyleCSS.match(/undefined|null|NaN|\[object|\$\{|, ,|\(,|, \)/) || [''])[0], '');
			libAssert.strictEqual(libThemeStyleCSS.split('{').length, libThemeStyleCSS.split('}').length);
			libAssert.strictEqual(libThemeStyleCSS.split('(').length, libThemeStyleCSS.split(')').length);
		});

		test('CSS of an application still wins: no id counts, and a name in a list weighs one class', () =>
		{
			let tmpCSS = fWithWeight();
			let tmpSelectors = tmpCSS.match(/[^{}]+(?=\{)/g);
			libAssert.deepStrictEqual(tmpSelectors.filter((pSelector) => /#/.test(pSelector)), []);

			// The strongest name in `:is()` counts for all of them.
			let tmpHeavy = [];
			for (let tmpAt = tmpCSS.indexOf(':is('); tmpAt >= 0; tmpAt = tmpCSS.indexOf(':is(', tmpAt + 1))
			{
				let tmpNames = fInBrackets(tmpCSS, tmpAt + 3).replace(/:hover/g, '').split(',');
				tmpHeavy = tmpHeavy.concat(tmpNames.filter((pName) => (pName.match(/[.[]|:(?!has)/g) || []).length > 1));
			}
			libAssert.deepStrictEqual(tmpHeavy, []);
		});

		test('it names no part that the module it belongs to does not have', function ()
		{
			// In a checkout of all of Retold the modules lie next to this one. Anywhere else there is nothing to compare with.
			let tmpParts =
			{
				'pict-section-recordset': /[.#](?:prsp|psrs|PRSP|record-button-bar)[\w-]*/g,
				'pict-section-picker': /\.pps[\w-]*/g,
				'pict-section-form': /\.pict-(?:form|tabular)-[\w-]*/g,
				'pict-section-login': /\.pict-login-[\w-]*/g,
				'pict-section-navigation': /\.pict-nav[\w-]*/g,
				'pict-section-modal': /\.pict-modal-[\w-]*/g,
				'pict-section-content': /\.pict-content[\w-]*/g,
				'pict-section-markdowneditor': /\.pict-mde[\w-]*/g
			};
			let tmpCompared = 0;
			let tmpGone = [];
			Object.keys(tmpParts).forEach((pModule) =>
			{
				let tmpFolder = libPath.join(__dirname, '..', '..', pModule, 'source');
				if (!libFS.existsSync(tmpFolder)) { return; }
				let tmpSource = libFS.readdirSync(tmpFolder, { recursive: true }).filter((pFile) => /\.(js|json|css)$/.test(pFile))
					.map((pFile) => libFS.readFileSync(libPath.join(tmpFolder, pFile), 'utf8')).join('\n');
				let tmpNames = Array.from(new Set(libThemeStyleCSS.match(tmpParts[pModule]))).map((pName) => pName.slice(1));
				libAssert.ok(tmpNames.length > 0, pModule);
				tmpCompared += tmpNames.length;
				tmpGone = tmpGone.concat(tmpNames.filter((pName) => !(new RegExp('(?<![\\w-])' + pName + '(?![\\w-])')).test(tmpSource)).map((pName) => pModule + ' ' + pName));
			});
			if (tmpCompared === 0) { this.skip(); }
			libAssert.deepStrictEqual(tmpGone, []);
		});

		test('the pointer does not take its look from what is chosen', () =>
		{
			// `:hover` weighs as much as the class that says what is chosen, so a rule for the pointer has to leave that one out.
			let tmpPointer = libThemeStyleCSS.replace(/\/\*[^]*?\*\//g, '').match(/[^{}]+(?=\{)/g).filter((pSelector) => pSelector.indexOf(':hover') >= 0);
			[['.pict-nav-sb-item', '.is-active'], ['#PRSP_PaginationTop_Container', '.page-offset_0']].forEach(([pEntry, pChosen]) =>
			{
				let tmpRules = tmpPointer.filter((pSelector) => pSelector.indexOf(pEntry) >= 0);
				libAssert.ok(tmpRules.length > 0, pEntry);
				tmpRules.forEach((pSelector) => libAssert.ok(pSelector.indexOf(':hover:where(:not(' + pChosen + '))') >= 0, pSelector));
			});
			// The search window of the menu marks the row under the pointer itself. A rule here would mark a second one.
			libAssert.deepStrictEqual(tmpPointer.filter((pSelector) => pSelector.indexOf('.pict-nav-pl-row') >= 0), []);
		});

		test('on paper a third part of the frame, such as a card over the list, stands in full below the work', () =>
		{
			// The frame is only as high as the work there. A card that takes its height from the frame would be cut off.
			let tmpPrint = libThemeStyleCSS.slice(libThemeStyleCSS.indexOf('@media print'));
			let tmpRule = /\.pict-ui-work > :not\(\.pict-ui-side, \.pict-ui-main\) \{([^}]*)\}/.exec(tmpPrint) || ['', ''];
			['position: static', 'height: auto', 'max-height: none', 'overflow: visible'].forEach((pPart) => libAssert.ok(tmpRule[1].indexOf(' ' + pPart + ';') >= 0, pPart));
		});

		test('on paper no ground of a theme is left behind the text', () =>
		{
			// The text turns black there. A ground that only the theme names would keep its color.
			let tmpPaper = libThemeStyleCSS.indexOf('@media print');
			let tmpLook = libThemeStyleCSS.slice(0, tmpPaper) + JSON.stringify(libThemeStyle.list());
			libPictSectionTheme.Catalog.list().forEach((pEntry) => Object.keys(pEntry.Bundle.Tokens.Color.Background).forEach((pName) =>
			{
				let tmpVariable = '--theme-color-background-' + pName.toLowerCase();
				let tmpIsRead = (new RegExp('var\\(' + tmpVariable + '[,)]')).test(tmpLook);
				libAssert.ok(!tmpIsRead || libThemeStyleCSS.indexOf(tmpVariable + ': #', tmpPaper) > 0, pEntry.Hash + ' ' + tmpVariable);
			}));
		});

		test('text on a colored ground can be read on every color', () =>
		{
			// The rule: white up to a certain lightness of the ground, black above it.
			let tmpTurn = Number(/--theme-color-text-onbrand: color\(from [^;]*?\(([\d.]+) - y\)/.exec(libThemeStyleCSS)[1]);
			let tmpLowest = 21;
			for (let tmpGround = 0; tmpGround <= 1; tmpGround += 0.001)
			{
				let tmpText = (tmpGround < tmpTurn) ? 1 : 0;
				tmpLowest = Math.min(tmpLowest, (Math.max(tmpGround, tmpText) + 0.05) / (Math.min(tmpGround, tmpText) + 0.05));
			}
			libAssert.ok(tmpLowest >= 4.5, 'contrast ' + tmpLowest);
		});

		test('the text of a theme can be read on the ground of what is chosen', () =>
		{
			libPictSectionTheme.Catalog.list().forEach((pEntry) => ['Light', 'Dark'].forEach((pMode) =>
			{
				let tmpColors = pEntry.Bundle.Tokens.Color;
				let fColor = (pToken) => (pToken && typeof pToken === 'object') ? pToken[pMode] : pToken;
				// `contrast` gives null for a color that lets the ground shine through.
				let tmpContrast = libPictSectionTheme.Palette.contrast(fColor(tmpColors.Text.Primary), fColor(tmpColors.Background.SelectedSoft || tmpColors.Background.Selected));
				libAssert.ok(tmpContrast === null || tmpContrast >= 3, pEntry.Hash + ' ' + pMode + ' ' + tmpContrast);
			}));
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
