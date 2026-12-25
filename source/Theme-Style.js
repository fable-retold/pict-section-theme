/**
 * Theme-Style — type, spacing, corners and surfaces, apart from the colors.
 *
 * A theme bundle brings colors. A style brings everything else that makes an
 * application look the way it does: the faces and sizes of its type, the room
 * around things, how round a corner is, whether an area is a card or only a
 * line. The two are chosen separately, so any style goes with any theme.
 *
 * # Off by default
 *
 * Nothing here runs unless the host asks for it with the `Style` option of
 * the section. Without it no attribute, no variable and no stylesheet is
 * added, and every application looks as it did.
 *
 * # What applying a style does
 *
 *   1. `<html data-theme-style="quiet">`. The look (Theme-Style-CSS.js) hangs
 *      on this attribute, so it is gone as soon as the attribute is.
 *   2. `<style id="pict-theme-style">` with the tokens of the style as CSS
 *      variables, named like those of a theme: `Size.Control` becomes
 *      `--theme-size-control`. They win over the same tokens of the theme
 *      bundle (its type sizes, spacing and corners).
 *
 * # Styles of an application
 *
 * A style is plain data: `{ Hash, Name, Description, BasedOn, Tokens }`. It
 * lists only what differs from the one in `BasedOn` ('quiet' when nothing is
 * named), and most values follow from a few others:
 *
 *     libTheme.Style.register(
 *     {
 *         Hash: 'field', Name: 'Field', BasedOn: 'soft',
 *         Tokens: { Spacing: { Unit: '6px' }, Size: { Control: '46px' } }
 *     });
 */
'use strict';

const STYLE_ELEMENT_ID = 'pict-theme-style';
const HTML_ATTRIBUTE = 'data-theme-style';
const CSS_VAR_PREFIX = '--theme-';
const BASE_STYLE = 'quiet';

// Each require() is a literal string, so browserify puts the data into the
// bundle.
const BUNDLED =
[
	require('./styles/quiet.json'),
	require('./styles/journal.json'),
	require('./styles/compact.json'),
	require('./styles/soft.json')
];

let _styles = new Map();
let _activeHash = null;
let _listeners = [];

function _loadBundled()
{
	_styles = new Map();
	for (let i = 0; i < BUNDLED.length; i++) { _styles.set(BUNDLED[i].Hash, BUNDLED[i]); }
}
_loadBundled();

function _isGroup(pValue)
{
	return pValue !== null && typeof pValue === 'object' && !Array.isArray(pValue);
}

function _merge(pBase, pChanges)
{
	let tmpResult = Object.assign({}, pBase);
	let tmpKeys = Object.keys(pChanges || {});
	for (let i = 0; i < tmpKeys.length; i++)
	{
		let tmpValue = pChanges[tmpKeys[i]];
		tmpResult[tmpKeys[i]] = (_isGroup(tmpValue) && _isGroup(tmpResult[tmpKeys[i]]))
			? _merge(tmpResult[tmpKeys[i]], tmpValue)
			: tmpValue;
	}
	return tmpResult;
}

/**
 * All tokens of a style, with those of the styles it is based on.
 */
function _resolveTokens(pHash)
{
	let tmpChain = [];
	let tmpHash = pHash;
	while (tmpHash && _styles.has(tmpHash) && !tmpChain.some((pStyle) => pStyle.Hash === tmpHash))
	{
		let tmpStyle = _styles.get(tmpHash);
		tmpChain.unshift(tmpStyle);
		tmpHash = tmpStyle.BasedOn || ((tmpHash === BASE_STYLE) ? null : BASE_STYLE);
	}
	return tmpChain.reduce((pTokens, pStyle) => _merge(pTokens, pStyle.Tokens), {});
}

function _collectLines(pNode, pName, pLines)
{
	let tmpKeys = Object.keys(pNode);
	for (let i = 0; i < tmpKeys.length; i++)
	{
		let tmpValue = pNode[tmpKeys[i]];
		let tmpName = pName + tmpKeys[i].toLowerCase();
		if (_isGroup(tmpValue)) { _collectLines(tmpValue, tmpName + '-', pLines); }
		else { pLines.push('\t' + tmpName + ': ' + tmpValue + ';'); }
	}
	return pLines;
}

/**
 * The variables of a style as CSS. The selector carries the attribute, so it
 * is stronger than the `:root` and `.theme-dark` of a theme bundle, whatever
 * stands first in the page.
 *
 * @param {string} pHash
 * @returns {string}
 */
function buildCSS(pHash)
{
	return ':root[' + HTML_ATTRIBUTE + '] {\n'
		+ _collectLines(_resolveTokens(pHash), CSS_VAR_PREFIX, []).join('\n')
		+ '\n}\n';
}

/**
 * Add a style, or replace the one with the same hash.
 *
 * @param {{Hash: string, Name?: string, Description?: string, BasedOn?: string, Tokens?: object}} pStyle
 * @returns {object} the style as it is stored
 */
function register(pStyle)
{
	if (!pStyle || typeof pStyle.Hash !== 'string' || pStyle.Hash.length === 0)
	{
		throw new Error('Theme-Style.register: a style needs a Hash');
	}
	// Data gets into a stylesheet here. A brace or an angle bracket has no
	// place in a value and would end the rule, or the element.
	let tmpBad = _collectLines(pStyle.Tokens || {}, '', []).filter((pLine) => /[{}<>]/.test(pLine));
	if (tmpBad.length > 0)
	{
		throw new Error('Theme-Style.register: not a CSS value in style "' + pStyle.Hash + '":' + tmpBad[0]);
	}
	_styles.set(pStyle.Hash, pStyle);
	if (_activeHash === pStyle.Hash) { _write(pStyle.Hash); }
	return pStyle;
}

function get(pHash)
{
	return _styles.get(pHash) || null;
}

/**
 * @param {Array<string>} [pHashes] - only these, in this order
 * @returns {Array<object>}
 */
function list(pHashes)
{
	if (Array.isArray(pHashes)) { return pHashes.map(get).filter((pStyle) => !!pStyle); }
	return Array.from(_styles.values());
}

function _write(pHash)
{
	if (typeof document === 'undefined') { return; }
	let tmpElement = document.getElementById(STYLE_ELEMENT_ID);
	if (!tmpElement)
	{
		tmpElement = document.createElement('style');
		tmpElement.id = STYLE_ELEMENT_ID;
		document.head.appendChild(tmpElement);
	}
	tmpElement.textContent = buildCSS(pHash);
	if (document.documentElement && typeof document.documentElement.setAttribute === 'function')
	{
		document.documentElement.setAttribute(HTML_ATTRIBUTE, pHash);
	}
}

/**
 * Switch to a style. An unknown hash changes nothing.
 *
 * @param {string} pHash
 * @returns {string|null} the hash of the style that is active now
 */
function applyStyle(pHash)
{
	if (!_styles.has(pHash)) { return _activeHash; }
	let tmpPrevious = _activeHash;
	_activeHash = pHash;
	_write(pHash);
	if (tmpPrevious !== pHash) { _fireChange(pHash, tmpPrevious); }
	return pHash;
}

function getActive()
{
	return _activeHash;
}

/**
 * Take the style away again: the page looks as it does without this option.
 */
function clear()
{
	let tmpPrevious = _activeHash;
	_activeHash = null;
	if (typeof document !== 'undefined')
	{
		let tmpElement = document.getElementById(STYLE_ELEMENT_ID);
		if (tmpElement && tmpElement.parentNode) { tmpElement.parentNode.removeChild(tmpElement); }
		if (document.documentElement && typeof document.documentElement.removeAttribute === 'function')
		{
			document.documentElement.removeAttribute(HTML_ATTRIBUTE);
		}
	}
	if (tmpPrevious !== null) { _fireChange(null, tmpPrevious); }
}

/**
 * @param {function(string|null, string|null)} fCallback - gets the new and the previous hash
 * @returns {function} call it to stop listening
 */
function onChange(fCallback)
{
	if (typeof fCallback !== 'function') { return function () {}; }
	_listeners.push(fCallback);
	return function () { offChange(fCallback); };
}

function offChange(fCallback)
{
	let tmpIndex = _listeners.indexOf(fCallback);
	if (tmpIndex >= 0) { _listeners.splice(tmpIndex, 1); }
}

function _fireChange(pNewHash, pOldHash)
{
	let tmpListeners = _listeners.slice();
	for (let i = 0; i < tmpListeners.length; i++)
	{
		try { tmpListeners[i](pNewHash, pOldHash); }
		catch (pError) { /* a listener that fails must not stop the others */ }
	}
}

/**
 * Back to how the module loads: no active style, no listeners, only the
 * styles that come with it. For tests.
 */
function reset()
{
	_listeners = [];
	clear();
	_loadBundled();
}

module.exports =
{
	applyStyle: applyStyle,
	getActive: getActive,
	clear: clear,
	register: register,
	get: get,
	list: list,
	buildCSS: buildCSS,
	onChange: onChange,
	offChange: offChange,
	reset: reset,

	BASE_STYLE: BASE_STYLE,
	HTML_ATTRIBUTE: HTML_ATTRIBUTE,
	STYLE_ELEMENT_ID: STYLE_ELEMENT_ID
};
