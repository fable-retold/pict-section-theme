/**
 * Theme-Palette — makes a complete theme bundle from a few numbers.
 *
 * A bundle written by hand has more than a hundred colors, twice, for light
 * and for dark. It is easy to miss one, and hard to see that muted text on a
 * selected row can no longer be read. Here a palette is only two hues (one
 * for the surfaces, one for the accent) and how strong they are. The
 * lightness of every role is fixed, so each palette can be read just as well
 * as the next one, in both modes.
 *
 *     const libTheme = require('pict-section-theme');
 *
 *     // The seven palettes that come with the module, as catalog entries:
 *     libTheme.Palette.entries().forEach((pEntry) => libTheme.Catalog.register(pEntry));
 *
 *     // One of your own, light and dark:
 *     libTheme.Catalog.register(libTheme.Palette.entry(
 *         { Hash: 'moss', Name: 'Moss', Hue: 140, Chroma: 0.02, AccentHue: 150, AccentChroma: 0.11 }));
 *
 *     // Or from three colors that somebody picked, in one mode:
 *     libTheme.Palette.createFromColors(
 *         { Hash: 'mine', Name: 'Mine', Background: '#12161f', Text: '#e8edf5', Accent: '#6ea8fe' });
 *
 * None of this is registered by default: an application that does nothing
 * keeps the starter catalog as it is.
 *
 * Colors are calculated in OKLCH and written as plain hex and rgba(), so
 * they work in every browser, in canvas and in SVG.
 */
'use strict';

// Everything that is not a color (type, spacing, corners, durations) is the
// same as in the default theme. A style (Theme-Style.js) changes it.
const libDefaultTheme = require('./themes/retold-default.json');

// Hue is in degrees. Chroma is how much color there is: 0 is grey.
const PALETTES =
[
	{ Hash: 'midnight', Name: 'Midnight', Hue: 268, Chroma: 0.024, AccentHue: 258, AccentChroma: 0.14, GlowHue: 345, Description: 'Night blue with a clear blue accent.' },
	{ Hash: 'paper', Name: 'Paper', Hue: 85, Chroma: 0.013, AccentHue: 262, AccentChroma: 0.115, GlowHue: 60, Description: 'Warm white, ink blue.' },
	{ Hash: 'slate', Name: 'Slate', Hue: 255, Chroma: 0.009, AccentHue: 250, AccentChroma: 0.055, GlowHue: 255, Description: 'Almost grey, with little color anywhere.' },
	{ Hash: 'dusk', Name: 'Dusk', Hue: 322, Chroma: 0.028, AccentHue: 345, AccentChroma: 0.105, GlowHue: 290, Description: 'Plum and rose.' },
	{ Hash: 'aurora', Name: 'Aurora', Hue: 215, Chroma: 0.024, AccentHue: 170, AccentChroma: 0.115, GlowHue: 262, Description: 'Deep sea with a green light.' },
	{ Hash: 'dawn', Name: 'Dawn', Hue: 318, Chroma: 0.034, AccentHue: 52, AccentChroma: 0.125, GlowHue: 350, Description: 'Violet with an orange light.' },
	{ Hash: 'deep', Name: 'Deep', Hue: 250, Chroma: 0.038, AccentHue: 245, AccentChroma: 0.135, GlowHue: 200, Description: 'Strong blue, like deep water.' }
];

// Other spellings of the same colors. Sections read them, and no bundle
// defines them, so they fall back to a color that fits no theme.
const OTHER_NAMES =
{
	'--theme-color-accent': 'Color.Brand.Primary',
	'--theme-color-border': 'Color.Border.Default',
	'--theme-color-border-primary': 'Color.Border.Default',
	'--theme-color-border-secondary': 'Color.Border.Light',
	'--theme-color-border-subtle': 'Color.Border.Light',
	'--theme-color-text-on-brand': 'Color.Text.OnBrand',
	'--theme-color-text-on-status': 'Color.Text.OnBrand',
	'--theme-color-text-heading': 'Color.Text.Primary',
	'--theme-color-brand-primary-hover': 'Color.Brand.PrimaryHover',
	'--theme-color-brand-primary-tint': 'Color.Background.Selected',
	'--theme-color-brand-accent-background': 'Color.Background.Selected',
	'--theme-color-background-sunken': 'Color.Background.Tertiary',
	'--theme-color-background-subtle': 'Color.Background.Secondary',
	'--theme-color-status-success-background': 'Color.StatusBackground.Success',
	'--theme-color-status-warning-background': 'Color.StatusBackground.Warning',
	'--theme-color-status-error-background': 'Color.StatusBackground.Error',
	'--theme-color-status-error-tint': 'Color.StatusBackground.Error',
	'--theme-color-status-error-hover': 'Color.Status.Error',
	'--theme-color-status-info-background': 'Color.StatusBackground.Info',
	'--theme-color-editor-linenumber-background': 'Color.Editor.LineNumberBackground',
	'--theme-color-editor-linenumber-text': 'Color.Editor.LineNumberText',
	'--theme-color-editor-selection-background': 'Color.Editor.SelectionBackground',
	'--theme-color-editor-gutter-border': 'Color.Editor.GutterBorder'
};

// ── Color calculation ────────────────────────────────────────────────────

function _toLinearRGB(pLightness, pChroma, pHue)
{
	let tmpRadians = pHue * Math.PI / 180;
	let tmpA = pChroma * Math.cos(tmpRadians);
	let tmpB = pChroma * Math.sin(tmpRadians);
	let tmpL = Math.pow(pLightness + 0.3963377774 * tmpA + 0.2158037573 * tmpB, 3);
	let tmpM = Math.pow(pLightness - 0.1055613458 * tmpA - 0.0638541728 * tmpB, 3);
	let tmpS = Math.pow(pLightness - 0.0894841775 * tmpA - 1.2914855480 * tmpB, 3);
	return [
		4.0767416621 * tmpL - 3.3077115913 * tmpM + 0.2309699292 * tmpS,
		-1.2684380046 * tmpL + 2.6097574011 * tmpM - 0.3413193965 * tmpS,
		-0.0041960863 * tmpL - 0.7034186147 * tmpM + 1.7076147010 * tmpS
	];
}

function _isInScreenRange(pLinear)
{
	return pLinear.every((pChannel) => pChannel >= -0.0005 && pChannel <= 1.0005);
}

function _toByte(pLinearChannel)
{
	let tmpValue = Math.min(1, Math.max(0, pLinearChannel));
	let tmpEncoded = (tmpValue <= 0.0031308) ? (12.92 * tmpValue) : (1.055 * Math.pow(tmpValue, 1 / 2.4) - 0.055);
	return Math.round(tmpEncoded * 255);
}

/**
 * One OKLCH color as hex, or as rgba() when it is see-through. A color that
 * a screen cannot show loses chroma until it can. Lightness and hue stay.
 *
 * @param {number} pLightness - 0 (black) to 1 (white)
 * @param {number} pChroma - 0 (grey) to about 0.3
 * @param {number} pHue - degrees
 * @param {number} [pAlpha] - 0 to 1
 * @returns {string}
 */
function color(pLightness, pChroma, pHue, pAlpha)
{
	let tmpLinear = _toLinearRGB(pLightness, pChroma, pHue);
	if (!_isInScreenRange(tmpLinear))
	{
		let tmpLow = 0;
		let tmpHigh = pChroma;
		for (let i = 0; i < 18; i++)
		{
			let tmpMiddle = (tmpLow + tmpHigh) / 2;
			if (_isInScreenRange(_toLinearRGB(pLightness, tmpMiddle, pHue))) { tmpLow = tmpMiddle; }
			else { tmpHigh = tmpMiddle; }
		}
		tmpLinear = _toLinearRGB(pLightness, tmpLow, pHue);
	}
	let tmpBytes = tmpLinear.map(_toByte);
	if (typeof pAlpha === 'number' && pAlpha < 1)
	{
		return 'rgba(' + tmpBytes.join(', ') + ', ' + pAlpha + ')';
	}
	return '#' + tmpBytes.map((pByte) => ('0' + pByte.toString(16)).slice(-2)).join('');
}

/**
 * Red, green and blue (0 to 255) of a hex color, or null.
 */
function _parseHex(pHex)
{
	let tmpHex = String(pHex || '').trim().replace(/^#/, '');
	if (/^[0-9a-f]{3}$/i.test(tmpHex)) { tmpHex = tmpHex.replace(/./g, '$&$&'); }
	if (!/^[0-9a-f]{6}$/i.test(tmpHex)) { return null; }
	return [0, 2, 4].map((pStart) => parseInt(tmpHex.substr(pStart, 2), 16));
}

function _toOKLCH(pBytes)
{
	let tmpLinear = pBytes.map((pByte) =>
	{
		let tmpValue = pByte / 255;
		return (tmpValue <= 0.04045) ? (tmpValue / 12.92) : Math.pow((tmpValue + 0.055) / 1.055, 2.4);
	});
	let tmpL = Math.cbrt(0.4122214708 * tmpLinear[0] + 0.5363325363 * tmpLinear[1] + 0.0514459929 * tmpLinear[2]);
	let tmpM = Math.cbrt(0.2119034982 * tmpLinear[0] + 0.6806995451 * tmpLinear[1] + 0.1073969566 * tmpLinear[2]);
	let tmpS = Math.cbrt(0.0883024619 * tmpLinear[0] + 0.2817188376 * tmpLinear[1] + 0.6299787005 * tmpLinear[2]);
	let tmpA = 1.9779984951 * tmpL - 2.4285922050 * tmpM + 0.4505937099 * tmpS;
	let tmpB = 0.0259040371 * tmpL + 0.7827717662 * tmpM - 0.8086757660 * tmpS;
	return {
		Lightness: 0.2104542553 * tmpL + 0.7936177850 * tmpM - 0.0040720468 * tmpS,
		Chroma: Math.sqrt(tmpA * tmpA + tmpB * tmpB),
		Hue: (Math.atan2(tmpB, tmpA) * 180 / Math.PI + 360) % 360
	};
}

function _luminance(pBytes)
{
	let tmpLinear = pBytes.map((pByte) =>
	{
		let tmpValue = pByte / 255;
		return (tmpValue <= 0.04045) ? (tmpValue / 12.92) : Math.pow((tmpValue + 0.055) / 1.055, 2.4);
	});
	return 0.2126 * tmpLinear[0] + 0.7152 * tmpLinear[1] + 0.0722 * tmpLinear[2];
}

/**
 * Contrast of two hex colors by the WCAG formula: 1 (the same) to 21 (black
 * on white). Text needs 4.5.
 *
 * @returns {number|null} null when one of them is not a hex color
 */
function contrast(pHexA, pHexB)
{
	let tmpA = _parseHex(pHexA);
	let tmpB = _parseHex(pHexB);
	if (!tmpA || !tmpB) { return null; }
	let tmpLumA = _luminance(tmpA);
	let tmpLumB = _luminance(tmpB);
	return (Math.max(tmpLumA, tmpLumB) + 0.05) / (Math.min(tmpLumA, tmpLumB) + 0.05);
}

// ── Roles ────────────────────────────────────────────────────────────────

/**
 * Every color of one mode. The numbers are the same for all palettes, only
 * the hues and their strength differ.
 */
function _roles(pPalette, pMode)
{
	let tmpHue = pPalette.Hue || 0;
	let tmpChroma = pPalette.Chroma || 0;
	let tmpAccentHue = (typeof pPalette.AccentHue === 'number') ? pPalette.AccentHue : tmpHue;
	let tmpAccentChroma = (typeof pPalette.AccentChroma === 'number') ? pPalette.AccentChroma : 0.12;
	let tmpGlowHue = (typeof pPalette.GlowHue === 'number') ? pPalette.GlowHue : tmpAccentHue;

	let fAccent = (pLightness, pAlpha) => color(pLightness, tmpAccentChroma, tmpAccentHue, pAlpha);

	if (pMode === 'Dark')
	{
		let fSurface = (pLightness) => color(pLightness, tmpChroma, tmpHue);
		let fOverlay = (pAlpha) => color(0.95, 0.01, tmpHue, pAlpha);
		return {
			Page: fSurface(0.185), PageSecond: fSurface(0.208), Panel: fSurface(0.24), PanelSoft: color(0.24, tmpChroma, tmpHue, 0.62), Sunken: fSurface(0.16),
			Text: color(0.95, 0.008, tmpHue), TextSecond: color(0.83, 0.014, tmpHue), TextThird: color(0.715, 0.018, tmpHue),
			LineLight: fOverlay(0.1), Line: fOverlay(0.14), LineMedium: fOverlay(0.19), LineStrong: fOverlay(0.34),
			Hover: fOverlay(0.06), Pressed: fOverlay(0.1), Thumb: fOverlay(0.22), ThumbHover: fOverlay(0.36),
			Accent: fAccent(0.76), AccentHover: fAccent(0.81), OnAccent: color(0.18, 0.03, tmpAccentHue),
			Link: fAccent(0.81), Tint: fAccent(0.76, 0.17), Marked: fAccent(0.76, 0.26),
			Second: color(0.78, 0.1, tmpGlowHue),
			Good: color(0.8, 0.12, 155), GoodTint: color(0.8, 0.12, 155, 0.15),
			Warn: color(0.83, 0.12, 80), WarnTint: color(0.83, 0.12, 80, 0.15),
			Bad: color(0.76, 0.14, 22), BadTint: color(0.76, 0.14, 22, 0.15),
			Info: color(0.8, 0.1, 240), InfoTint: color(0.8, 0.1, 240, 0.15),
			Type: color(0.82, 0.09, 200),
			Shadow: 'rgba(0, 0, 0, 0.5)', ShadowSoft: 'rgba(0, 0, 0, 0.2)', ShadowStrong: 'rgba(0, 0, 0, 0.65)', Backdrop: 'rgba(0, 0, 0, 0.55)',
			Glow: color(0.72, tmpAccentChroma, tmpAccentHue, 0.2), GlowSecond: color(0.72, 0.1, tmpGlowHue, 0.14)
		};
	}

	// Light surfaces carry less color, or white looks dirty.
	let tmpLightChroma = tmpChroma * 0.42;
	let fSurface = (pLightness) => color(pLightness, tmpLightChroma, tmpHue);
	let fOverlay = (pAlpha) => color(0.25, 0.02, tmpHue, pAlpha);
	return {
		Page: fSurface(0.98), PageSecond: fSurface(0.956), Panel: color(0.996, tmpLightChroma * 0.35, tmpHue),
		PanelSoft: color(0.996, tmpLightChroma * 0.35, tmpHue, 0.62), Sunken: fSurface(0.962),
		Text: color(0.25, 0.02, tmpHue), TextSecond: color(0.4, 0.022, tmpHue), TextThird: color(0.485, 0.022, tmpHue),
		LineLight: fOverlay(0.11), Line: fOverlay(0.15), LineMedium: fOverlay(0.21), LineStrong: fOverlay(0.38),
		Hover: fOverlay(0.045), Pressed: fOverlay(0.085), Thumb: fOverlay(0.24), ThumbHover: fOverlay(0.4),
		Accent: fAccent(0.485), AccentHover: fAccent(0.44), OnAccent: color(0.99, 0.004, tmpAccentHue),
		Link: fAccent(0.44), Tint: fAccent(0.5, 0.11), Marked: fAccent(0.5, 0.2),
		Second: color(0.47, 0.1, tmpGlowHue),
		Good: color(0.45, 0.1, 155), GoodTint: color(0.45, 0.1, 155, 0.1),
		Warn: color(0.48, 0.1, 70), WarnTint: color(0.48, 0.1, 70, 0.11),
		Bad: color(0.5, 0.17, 25), BadTint: color(0.5, 0.17, 25, 0.09),
		Info: color(0.47, 0.11, 245), InfoTint: color(0.47, 0.11, 245, 0.1),
		Type: color(0.46, 0.09, 205),
		Shadow: 'rgba(0, 0, 0, 0.14)', ShadowSoft: 'rgba(0, 0, 0, 0.055)', ShadowStrong: 'rgba(0, 0, 0, 0.18)', Backdrop: 'rgba(0, 0, 0, 0.32)',
		Glow: color(0.72, tmpAccentChroma, tmpAccentHue, 0.13), GlowSecond: color(0.72, 0.1, tmpGlowHue, 0.09)
	};
}

/**
 * The token tree of a bundle. `fRole(name)` gives the value of a role: a
 * { Light, Dark } pair, or one color for a theme with a single mode.
 */
function _colorTokens(fRole)
{
	return {
		Background:
		{
			Primary: fRole('Page'), Secondary: fRole('PageSecond'), Tertiary: fRole('Sunken'), Panel: fRole('Panel'), PanelSoft: fRole('PanelSoft'),
			Hover: fRole('Hover'), Pressed: fRole('Pressed'), Field: fRole('Hover'), Selected: fRole('Tint')
		},
		Text:
		{
			Primary: fRole('Text'), Secondary: fRole('TextSecond'), Muted: fRole('TextThird'), Placeholder: fRole('TextThird'),
			Link: fRole('Link'), OnBrand: fRole('OnAccent')
		},
		Brand: { Primary: fRole('Accent'), PrimaryHover: fRole('AccentHover'), Accent: fRole('Second'), Secondary: fRole('Second') },
		Border: { Light: fRole('LineLight'), Default: fRole('Line'), Medium: fRole('LineMedium'), Strong: fRole('LineStrong') },
		Status: { Success: fRole('Good'), Warning: fRole('Warn'), Error: fRole('Bad'), Danger: fRole('Bad'), Info: fRole('Info') },
		StatusBackground: { Success: fRole('GoodTint'), Warning: fRole('WarnTint'), Error: fRole('BadTint'), Info: fRole('InfoTint') },
		Scrollbar: { Track: 'transparent', Thumb: fRole('Thumb'), Hover: fRole('ThumbHover') },
		Selection: { Background: fRole('Marked'), Text: fRole('Text') },
		Focus: { Outline: fRole('Accent') },
		Shadow: { Color: fRole('Shadow'), Soft: fRole('ShadowSoft'), Strong: fRole('ShadowStrong') },
		Backdrop: fRole('Backdrop'),
		Glow: { First: fRole('Glow'), Second: fRole('GlowSecond') },
		Syntax:
		{
			Keyword: fRole('Link'), String: fRole('Good'), Number: fRole('Warn'), Comment: fRole('TextThird'),
			Operator: fRole('Warn'), Punctuation: fRole('TextSecond'), Function: fRole('Second'), Variable: fRole('Text'),
			Type: fRole('Type'), Builtin: fRole('Type'), Property: fRole('Link'), Tag: fRole('Bad'),
			AttrName: fRole('Warn'), AttrValue: fRole('Good')
		},
		Editor:
		{
			LineNumberBackground: 'transparent', LineNumberText: fRole('TextThird'), CurrentLineHighlight: fRole('Hover'),
			SelectionBackground: fRole('Marked'), GutterBorder: fRole('LineLight')
		}
	};
}

function _bundle(pDescription, pModes, pColorTokens)
{
	let tmpTokens = { Color: pColorTokens };
	let tmpGroups = Object.keys(libDefaultTheme.Tokens);
	for (let i = 0; i < tmpGroups.length; i++)
	{
		if (tmpGroups[i] !== 'Color') { tmpTokens[tmpGroups[i]] = libDefaultTheme.Tokens[tmpGroups[i]]; }
	}
	return {
		Hash: pDescription.Hash,
		Name: pDescription.Name || pDescription.Hash,
		Version: '1.0.0',
		Description: pDescription.Description || '',
		Comprehensive: true,
		Modes: pModes,
		Tokens: tmpTokens,
		Aliases: Object.assign({}, OTHER_NAMES, pDescription.Aliases || {})
	};
}

// ── Public ───────────────────────────────────────────────────────────────

/**
 * A theme bundle with a light and a dark mode, made from hues.
 *
 * @param {object} pPalette
 * @param {string} pPalette.Hash
 * @param {string} [pPalette.Name]
 * @param {string} [pPalette.Description]
 * @param {number} pPalette.Hue - hue of the surfaces, in degrees
 * @param {number} pPalette.Chroma - how much of it: 0 to about 0.04
 * @param {number} [pPalette.AccentHue] - hue of buttons, links and marks
 * @param {number} [pPalette.AccentChroma] - how much of it: 0 to about 0.15
 * @param {number} [pPalette.GlowHue] - hue of the second light behind the page
 * @param {object} [pPalette.Aliases] - further variables, see pict-provider-theme
 * @returns {object} a bundle for pict-provider-theme
 */
function create(pPalette)
{
	if (!pPalette || !pPalette.Hash) { throw new Error('Theme-Palette.create: a palette needs a Hash'); }
	let tmpLight = _roles(pPalette, 'Light');
	let tmpDark = _roles(pPalette, 'Dark');
	let tmpColors = _colorTokens((pRole) => ({ Light: tmpLight[pRole], Dark: tmpDark[pRole] }));
	// The same colors for charts as in the default theme.
	tmpColors.Data = libDefaultTheme.Tokens.Color.Data;
	return _bundle(pPalette, { Strategy: 'system', Default: 'system' }, tmpColors);
}

/**
 * Move a color towards white or black until it can be read on a background.
 * Where nothing is enough, white or black is as good as it gets.
 */
function _readable(pHex, pBackgroundHex, pContrast, pTowardsWhite)
{
	let tmpColor = _toOKLCH(_parseHex(pHex));
	let tmpResult = pHex;
	for (let i = 0; i <= 100 && contrast(tmpResult, pBackgroundHex) < pContrast; i++)
	{
		let tmpLightness = pTowardsWhite ? Math.min(1, tmpColor.Lightness + i * 0.01) : Math.max(0, tmpColor.Lightness - i * 0.01);
		tmpResult = color(tmpLightness, tmpColor.Chroma, tmpColor.Hue);
	}
	return tmpResult;
}

/**
 * A theme bundle with one mode, made from colors that somebody picked. The
 * three colors are used as they are where they can be read. Where not (an
 * accent as a link on this background), a lighter or darker one stands in.
 *
 * @param {object} pColors
 * @param {string} pColors.Hash
 * @param {string} [pColors.Name]
 * @param {string} pColors.Background - hex
 * @param {string} pColors.Text - hex
 * @param {string} pColors.Accent - hex
 * @param {string} [pColors.Image] - address of a picture behind the page
 * @param {object} [pColors.Aliases]
 * @returns {object} a bundle for pict-provider-theme
 */
function createFromColors(pColors)
{
	if (!pColors || !pColors.Hash) { throw new Error('Theme-Palette.createFromColors: a theme needs a Hash'); }
	let tmpBackground = _parseHex(pColors.Background) ? pColors.Background : '#12161f';
	let tmpPage = _toOKLCH(_parseHex(tmpBackground));
	// Dark is where white text reads better than black text.
	let tmpIsDark = contrast(tmpBackground, '#ffffff') >= contrast(tmpBackground, '#000000');
	let tmpFarthest = tmpIsDark ? '#ffffff' : '#000000';
	let tmpTextWish = _parseHex(pColors.Text) ? pColors.Text : (tmpIsDark ? '#e8edf5' : '#1f2633');
	let tmpAccentWish = _parseHex(pColors.Accent) ? pColors.Accent : '#6ea8fe';
	let tmpAccent = _toOKLCH(_parseHex(tmpAccentWish));

	// Start with the roles of a palette in these hues ...
	let tmpRoles = _roles(
		{
			Hue: tmpPage.Hue, Chroma: Math.min(tmpPage.Chroma, 0.05),
			AccentHue: tmpAccent.Hue, AccentChroma: tmpAccent.Chroma
		}, tmpIsDark ? 'Dark' : 'Light');

	// ... then put the surfaces around the background that was picked. On a
	// middle tone there is little room, so a surface that takes the last of
	// the contrast is left out.
	tmpRoles.Page = '#' + _parseHex(tmpBackground).map((pByte) => ('0' + pByte.toString(16)).slice(-2)).join('');
	let fSurface = (pStep) =>
	{
		let tmpSurface = color(Math.min(1, Math.max(0, tmpPage.Lightness + pStep)), tmpPage.Chroma, tmpPage.Hue);
		return (contrast(tmpSurface, tmpFarthest) >= 6) ? tmpSurface : tmpRoles.Page;
	};
	tmpRoles.PageSecond = fSurface(tmpIsDark ? 0.023 : -0.024);
	tmpRoles.Panel = fSurface(tmpIsDark ? 0.055 : 0.016);
	tmpRoles.PanelSoft = tmpRoles.Panel;
	tmpRoles.Sunken = fSurface(tmpIsDark ? -0.025 : -0.018);

	// The surface closest to the text decides what can be read.
	let tmpHardest = [tmpRoles.PageSecond, tmpRoles.Panel, tmpRoles.Sunken].reduce(
		(pHardest, pSurface) => ((contrast(pSurface, tmpFarthest) < contrast(pHardest, tmpFarthest)) ? pSurface : pHardest), tmpRoles.Page);
	let fReadable = (pHex, pContrast) => _readable(pHex, tmpHardest, pContrast, tmpIsDark);

	let tmpText = _toOKLCH(_parseHex(tmpTextWish));
	let fText = (pShare) => color(tmpText.Lightness + (tmpPage.Lightness - tmpText.Lightness) * pShare, tmpText.Chroma, tmpText.Hue);
	tmpRoles.Text = fReadable(tmpTextWish, 7);
	tmpRoles.TextSecond = fReadable(fText(0.16), 5.8);
	tmpRoles.TextThird = fReadable(fText(0.31), 5);

	tmpRoles.Accent = fReadable(tmpAccentWish, 3);
	tmpRoles.AccentHover = tmpRoles.Accent;
	tmpRoles.OnAccent = (contrast(tmpRoles.Accent, '#ffffff') >= contrast(tmpRoles.Accent, '#000000')) ? '#ffffff' : '#000000';
	tmpRoles.Link = fReadable(tmpAccentWish, 5);
	tmpRoles.Second = tmpRoles.Link;

	let tmpColors = _colorTokens((pRole) => tmpRoles[pRole]);
	if (pColors.Image)
	{
		// Text never stands on the picture itself: a style puts Cover under it.
		tmpColors.Background.Image = 'url("' + String(pColors.Image).replace(/["\\\n\r]/g, encodeURIComponent) + '") center / cover no-repeat';
		tmpColors.Background.Cover = tmpRoles.Page;
	}
	let tmpData = libDefaultTheme.Tokens.Color.Data;
	tmpColors.Data = {};
	Object.keys(tmpData).forEach((pKey) => { tmpColors.Data[pKey] = tmpData[pKey][tmpIsDark ? 'Dark' : 'Light']; });

	return _bundle(pColors, { Strategy: 'single', Default: tmpIsDark ? 'dark' : 'light' }, tmpColors);
}

/**
 * The palettes that come with the module, as they were written.
 */
function list()
{
	return PALETTES.map((pPalette) => Object.assign({}, pPalette));
}

/**
 * A palette as an entry for the theme catalog.
 *
 * @param {object} pPalette - see create()
 * @param {string} [pCategory] - heading in the theme picker
 */
function entry(pPalette, pCategory)
{
	return { Hash: pPalette.Hash, Bundle: create(pPalette), Category: pCategory || 'Palettes', Source: 'palette' };
}

/**
 * All palettes that come with the module, as entries for the theme catalog.
 */
function entries(pCategory)
{
	return PALETTES.map((pPalette) => entry(pPalette, pCategory));
}

module.exports =
{
	create: create,
	createFromColors: createFromColors,
	list: list,
	entry: entry,
	entries: entries,
	color: color,
	contrast: contrast
};
