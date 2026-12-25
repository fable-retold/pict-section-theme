/**
 * Theme-StyleSelect — dropdown that picks a style: type, spacing, corners
 * and surfaces, apart from the colors of the theme.
 *
 * Only there when the host turned styles on (option `Style` of the section).
 * Reads the styles from the Theme-Style helper and follows its onChange, so
 * a style that is picked elsewhere shows here too.
 *
 * Drop-in destination: `<div id="Theme-StyleSelect"></div>`.
 */

const libPictView = require('pict-view');
const libThemeStyle = require('../Theme-Style.js');

const _ViewConfiguration =
{
	ViewIdentifier: 'Theme-StyleSelect',
	AutoInitialize: true,
	AutoRender: false,

	DefaultDestinationAddress: '#Theme-StyleSelect',
	DefaultRenderable: 'Theme-StyleSelect-Renderable',

	// Hashes of the styles on offer, in this order. null: every style there is.
	Styles: null,

	Templates:
	[
		{
			Hash: 'Theme-StyleSelect-Template',
			Template: /*html*/`
<select class="pict-theme-styleselect"
        title="{~D:AppData.PictSectionTheme.StyleSelect.Tooltip~}"
        aria-label="Style"
        onchange="_Pict.views['Theme-StyleSelect'].pickStyle(this.value);">
	{~TS:Theme-StyleSelect-Option-Template:AppData.PictSectionTheme.StyleSelect.Options~}
</select>`
		},
		{
			Hash: 'Theme-StyleSelect-Option-Template',
			Template: /*html*/`
<option value="{~D:Record.Hash~}"{~NE:Record.Selected^ selected~}>{~D:Record.Name~}</option>`
		}
	],

	Renderables:
	[
		{
			RenderableHash: 'Theme-StyleSelect-Renderable',
			TemplateHash: 'Theme-StyleSelect-Template',
			ContentDestinationAddress: '#Theme-StyleSelect',
			RenderMethod: 'replace'
		}
	],

	CSS: /*css*/`
.pict-theme-styleselect {
	min-width: 180px;
	padding: 6px 10px;
	border-radius: 6px;
	font: inherit;
	font-size: 13px;
	background: var(--theme-color-background-secondary, #fbfbfc);
	color: var(--theme-color-text-primary, #1f2933);
	border: 1px solid var(--theme-color-border-default, #cfd5dd);
	cursor: pointer;
}
.pict-theme-styleselect:focus {
	outline: none;
	border-color: var(--theme-color-brand-primary, #2563eb);
}`,
	CSSPriority: 500
};

class PictViewThemeStyleSelect extends libPictView
{
	constructor(pFable, pOptions, pServiceHash)
	{
		super(pFable, pOptions, pServiceHash);
		this._unsubscribeFromStyle = null;
	}

	onAfterInitialize()
	{
		this._subscribeToStyle();
		return super.onAfterInitialize ? super.onAfterInitialize() : undefined;
	}

	onBeforeRender(pRenderable)
	{
		this._refreshAppData();
		return super.onBeforeRender ? super.onBeforeRender(pRenderable) : undefined;
	}

	onAfterRender(pRenderable, pAddress, pRecord, pContent)
	{
		this.pict.CSSMap.injectCSS();
		return super.onAfterRender
			? super.onAfterRender(pRenderable, pAddress, pRecord, pContent)
			: undefined;
	}

	/**
	 * onchange handler. The listener renders the dropdown again.
	 * @param {string} pHash
	 */
	pickStyle(pHash)
	{
		let tmpApplied = libThemeStyle.applyStyle(pHash);
		if (typeof this.options.OnStyleChange === 'function')
		{
			try { this.options.OnStyleChange(tmpApplied); }
			catch (pErr) { /* host hook failure */ }
		}
		return tmpApplied;
	}

	// ================================================================
	// Internals
	// ================================================================

	_subscribeToStyle()
	{
		if (this._unsubscribeFromStyle) return;
		let tmpSelf = this;
		this._unsubscribeFromStyle = libThemeStyle.onChange(function ()
		{
			tmpSelf.render();
		});
	}

	_refreshAppData()
	{
		let tmpActive = libThemeStyle.getActive();
		let tmpActiveStyle = libThemeStyle.get(tmpActive);

		this.pict.AppData.PictSectionTheme = this.pict.AppData.PictSectionTheme || {};
		this.pict.AppData.PictSectionTheme.StyleSelect =
		{
			ActiveHash: tmpActive,
			Tooltip: tmpActiveStyle ? (tmpActiveStyle.Description || '') : '',
			Options: libThemeStyle.list(this.options.Styles).map((pStyle) => (
			{
				Hash: pStyle.Hash,
				Name: pStyle.Name || pStyle.Hash,
				Selected: (pStyle.Hash === tmpActive)
			}))
		};
	}
}

PictViewThemeStyleSelect.default_configuration = _ViewConfiguration;

module.exports = PictViewThemeStyleSelect;
