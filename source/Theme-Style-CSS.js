/**
 * Theme-Style-CSS — the look that every style shares.
 *
 * One stylesheet for all styles. It holds no color, no size and no typeface
 * of its own: each value is a variable of the theme or of the style, so a
 * style is only data (see styles/*.json).
 *
 * How strong a rule is, on purpose:
 *
 *   - Page, text and plain elements stand in `:where()` and weigh nothing.
 *     Any rule of an application or a section wins over them.
 *   - Building blocks (`.pict-ui-...`) weigh one class. This sheet comes
 *     first in the CSS cascade, so a class of the application wins.
 *   - Rules for other sections (`[data-theme-style] .pict-content h1`) weigh
 *     one class more than the section's own rule. An application that wants
 *     something else there adds a class of its own container.
 *   - Forms weigh nothing either: pict-section-form has no CSS for its fields
 *     and rows, so there is nothing to win against.
 *
 * State is read from ARIA attributes (`aria-pressed`, `aria-current`,
 * `aria-selected`), so what looks chosen is also read out as chosen.
 */
'use strict';

// ── What other modules draw, sorted by what it is ───────────────────────────
//
// A button is a button, whoever draws it. The parts in these lists stand in the
// same rules as the building blocks, so the two cannot look different.
//
// Inside `:is()` the strongest name counts for the whole list. So a name is one
// class, or it stands in `:where()`, and a list weighs one class more than the
// rules of the modules.
const oneOf = (...pNames) => `[data-theme-style] :is(${pNames.join(', ')})`;
// The four pages that change many records at once have the same parts.
const onBulkPages = (pPart) => ['bulk', 'matrix', 'unlink', 'bdel'].map((pPage) => `.prsp-${pPage}-${pPart}`);

const BUTTON_NAMES = ['.prsp-filters-btn-text', '.prsp-filters-toggle', '.prsp-filter-remove', '.prsp-colchooser-trigger', '.prsp-audit-button',
	'.prsp-list-title-create', '.prsp-list-title-bulkdelete', ...onBulkPages('colbtn'), '.prsp-bdel-mode', '.prsp-assoc-synth-btn', '.psrs-tab', '.psrs-card-action',
	'.pict-tabular-colchooser-trigger', '.pict-login-logout-btn', ':where(.prsp-filter button:not([hidden], [class*="pps-"]))',
	':where(.record-button-bar > button:not(.record-button-bar-hidden))'];
const PRIMARY_NAMES = ['.prsp-filters-apply', '.prsp-bulk-apply', '.prsp-matrix-link', '.prsp-assoc-add-btn', '.pict-login-submit', '.pict-nav-sb-open'];
const DANGER_NAMES = ['.prsp-unlink-btn', '.prsp-bdel-btn'];
const ANY_BUTTON = oneOf(...BUTTON_NAMES, ...PRIMARY_NAMES, ...DANGER_NAMES);
const BUTTON = oneOf(...BUTTON_NAMES);
const PRIMARY_BUTTON = oneOf(...PRIMARY_NAMES, ':where(#PRSP-Read-SaveButton, #PRSP-Create-SaveButton)');
const DANGER_BUTTON = oneOf(...DANGER_NAMES);

const FIELD = oneOf('.prsp-filters-input', '.prsp-quickfilter-input', '.prsp-exp-select', '.prsp-exp-name', '.prsp-filter-distinct-options',
	'.prsp-bulk-search', '.prsp-matrix-search', '.prsp-unlink-search', '.pps-control:where(:not(.pps-readonly *))', '.pict-login-input', '.pict-modal-confirm-input',
	'.pict-theme-picker', '.pict-theme-scaleselect', '.pict-theme-styleselect', ':where(.pict-nav-search input)',
	':where(.prsp-filter :is(input, select, textarea):not([type="checkbox"], .pps *))');
const FORM_FIELD = '[data-theme-style] .pict-form-section :is(select, textarea, input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"]))';

const LABEL = oneOf('.prsp-quickfilters-label', '.prsp-exp-label', '.prsp-colchooser-group', '.prsp-read-eyebrow', '.prsp-bulk-card-label', '.prsp-matrix-col-label',
	'.prsp-unlink-card-label', '.prsp-bdel-card-label', '.prsp-assoc-add-label', '.prsp-assoc-list-title', '.psrs-card-label', '.pps-group', '.pps-decorate-title',
	'.pict-nav-sb-group-head', '.pict-nav-pl-cat', ':where(.prsp-audit-dl dt)', ':where(.prsp-rtbl, .prsp-mtbl, .prsp-utbl, .prsp-btbl) th');
const PANEL = oneOf('.prsp-bulk-card', '.prsp-matrix-col', '.prsp-unlink-card', '.prsp-bdel-card', '.pict-nav-hub-card', '.pict-nav-list-group', '.pict-login-card');
const POPUP = oneOf('.prsp-addfilter-panel', '.prsp-colchooser-panel', ...onBulkPages('colchooser'), '.prsp-audit-popover', '.prsp-row-actions-menu', '.psrs-card-popover',
	'.pict-tabular-colchooser-panel', '.pps-panel', '.pict-nav-pl');
const POPUP_ROW = oneOf('.prsp-addfilter-field-btn', '.prsp-addfilter-clause', '.prsp-colchooser-row', ...onBulkPages('colrow'), ':where(.prsp-row-actions-menu a)',
	'.pict-tabular-colchooser-row', '.pps-option', '.pps-create');

// White, or black on a ground that is lighter than 0.179: at that point the two
// can be read equally well. The three numbers are white in this color space.
const readableOn = (pGround) => `color(from var(${pGround}) xyz-d65 ${[0.9505, 1, 1.089].map((pWhite) => `clamp(0, (0.179 - y) * 1e4, ${pWhite})`).join(' ')})`;

// Tokens that older themes do not have, or spell differently, made from the
// ones they do have. A theme that defines the token itself wins.
const TOKEN_NAMES = /*css*/`
:where(:root) {
	--theme-color-brand-primary: var(--theme-color-brand-accent, #2a61b1);
	--theme-color-brand-primaryhover: var(--theme-color-brand-accenthover, var(--theme-color-brand-primary));
	--theme-color-brand-primary-hover: var(--theme-color-brand-primaryhover);
	--theme-color-brand-primary-tint: var(--theme-color-background-selected);
	--theme-color-brand-accent-background: var(--theme-color-background-selected);
	--theme-color-accent: var(--theme-color-brand-primary);
	--theme-color-text-onbrand: #ffffff;
	--theme-color-text-on-brand: var(--theme-color-text-onbrand);
	--theme-color-text-on-status: var(--theme-color-text-on-brand);
	--theme-color-text-link: var(--theme-color-brand-primary);
	--theme-color-text-heading: var(--theme-color-text-primary);
	--theme-color-text-placeholder: var(--theme-color-text-muted);
	--theme-color-border: var(--theme-color-border-default);
	--theme-color-border-light: var(--theme-color-border-default);
	--theme-color-border-medium: var(--theme-color-border-default);
	--theme-color-border-strong: var(--theme-color-text-muted);
	--theme-color-border-subtle: var(--theme-color-border-light);
	--theme-color-background-selected: var(--theme-color-background-hover);
	--theme-color-background-selectedsoft: var(--theme-color-background-selected);
	--theme-color-background-field: var(--theme-color-background-secondary);
	--theme-color-background-pressed: var(--theme-color-background-hover);
	--theme-color-background-panelsoft: var(--theme-color-background-panel);
	--theme-color-background-subtle: var(--theme-color-background-secondary);
	--theme-color-background-sunken: var(--theme-color-background-tertiary);
	--theme-color-background-cover: transparent;
	--theme-color-status-error: var(--theme-color-status-danger, #b62828);
	--theme-color-status-warning: var(--theme-color-text-secondary);
	--theme-color-status-success: var(--theme-color-text-secondary);
	--theme-color-status-info: var(--theme-color-brand-primary);
	--theme-color-statusbackground-error: var(--theme-color-background-hover);
	--theme-color-statusbackground-warning: var(--theme-color-background-hover);
	--theme-color-statusbackground-success: var(--theme-color-background-hover);
	--theme-color-statusbackground-info: var(--theme-color-background-hover);
	--theme-color-shadow-color: rgba(0, 0, 0, 0.25);
	--theme-color-shadow-soft: var(--theme-color-shadow-color);
	--theme-color-shadow-strong: var(--theme-color-shadow-color);
	--theme-color-backdrop: rgba(0, 0, 0, 0.45);
	--theme-color-glow-first: transparent;
	--theme-color-glow-second: transparent;
	--theme-color-focus-outline: var(--theme-color-brand-primary);
	--theme-color-selection-background: var(--theme-color-background-selected);
	--theme-font-family: var(--theme-typography-family-sans);
	--theme-font-body: var(--theme-typography-family-sans);
	--theme-font-mono: var(--theme-typography-family-mono);
	--theme-typography-family-base: var(--theme-typography-family-sans);
}
/* Text on a colored ground: black or white, whichever can be read. That gives a contrast of 4.5 or more on every color. */
@supports (color: color(from white xyz-d65 x y z)) {
	:where(:root) {
		--theme-color-text-onbrand: ${readableOn('--theme-color-brand-primary')};
		--theme-color-text-on-status: ${readableOn('--theme-color-status-error')};
	}
}`;

const PAGE = /*css*/`
[data-theme-style] { color-scheme: light dark; }
[data-theme-style].theme-light { color-scheme: light; }
[data-theme-style].theme-dark { color-scheme: dark; }
:where([data-theme-style] body) {
	margin: 0;
	background: var(--theme-surface-page);
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-sans);
	font-size: var(--theme-typography-size-md);
	font-weight: var(--theme-typography-weight-regular);
	line-height: var(--theme-typography-lineheight-normal);
	accent-color: var(--theme-color-brand-primary);
	-webkit-font-smoothing: antialiased;
}
:where([data-theme-style] :is(h1, h2, h3, h4, h5, h6)) {
	font-family: var(--theme-typography-family-heading);
	font-size: var(--theme-typography-size-md);
	font-weight: var(--theme-typography-weight-heading);
	letter-spacing: var(--theme-typography-tracking-heading);
	line-height: var(--theme-typography-lineheight-tight);
}
:where([data-theme-style] h1) { font-size: var(--theme-typography-size-title); }
:where([data-theme-style] h2) { font-size: calc((var(--theme-typography-size-title) + var(--theme-typography-size-md)) / 2); }
:where([data-theme-style] h3) { font-size: var(--theme-typography-size-lg); }
:where([data-theme-style] :is(button, input, select, textarea)) { font: inherit; letter-spacing: inherit; }
:where([data-theme-style]) ::placeholder { color: var(--theme-field-placeholder); opacity: 1; }
:where([data-theme-style] a) {
	color: var(--theme-color-text-link);
	text-decoration-thickness: from-font;
	text-underline-offset: 0.18em;
}
:where([data-theme-style] :focus-visible) { outline: 2px solid var(--theme-color-focus-outline); outline-offset: 2px; }
:where([data-theme-style]) ::selection { background: var(--theme-color-selection-background); }`;

const TEXT_BLOCKS = /*css*/`
.pict-ui-title, .pict-ui-label { margin: 0; }
.pict-ui-title, ${oneOf('.prsp-read-title', '.pict-nav-sb-detail-title', ':where(.prsp-bulk-header, .prsp-matrix-header, .prsp-unlink-header, .prsp-bdel-header) h2', ':where(.pict-nav-sb-welcome) h1')} {
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-heading);
	font-size: var(--theme-typography-size-title);
	font-weight: var(--theme-typography-weight-heading);
	letter-spacing: var(--theme-typography-tracking-heading);
	line-height: var(--theme-typography-lineheight-tight);
}
.pict-ui-label, ${LABEL}, :where([data-theme-style] :is(#PRSP_List_Table, .pict-form-section)) th {
	color: var(--theme-color-text-muted);
	font-family: var(--theme-typography-family-label);
	font-size: var(--theme-typography-size-label);
	font-style: var(--theme-typography-slant-label);
	font-weight: var(--theme-typography-weight-label);
	letter-spacing: var(--theme-typography-tracking-label);
	line-height: 1.35;
	text-transform: var(--theme-typography-case-label);
}
.pict-ui-wordmark {
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-wordmark);
	font-size: var(--theme-typography-size-wordmark);
	font-weight: var(--theme-typography-weight-wordmark);
	letter-spacing: var(--theme-typography-tracking-wordmark);
	line-height: 1.2;
	text-decoration: none;
	text-transform: var(--theme-typography-case-wordmark);
	white-space: nowrap;
}
.pict-ui-small { color: var(--theme-color-text-muted); font-size: var(--theme-typography-size-sm); }
.pict-ui-key {
	padding: 3px 5px;
	border: 1px solid var(--theme-color-border-medium);
	border-radius: var(--theme-radius-sm);
	color: var(--theme-color-text-muted);
	font: 500 var(--theme-typography-size-xs)/1 var(--theme-typography-family-mono);
}
.pict-ui-tag {
	display: inline-flex;
	align-items: center;
	gap: 5px;
	box-sizing: border-box;
	height: calc(var(--theme-typography-size-xs) * 1.9);
	padding: 0 calc(var(--theme-spacing-unit) * 2);
	border-radius: var(--theme-radius-tag);
	background: var(--theme-color-background-hover);
	color: var(--theme-color-text-secondary);
	font-size: var(--theme-typography-size-xs);
	font-weight: var(--theme-typography-weight-medium);
	white-space: nowrap;
}
.pict-ui-tag--accent { background: var(--theme-color-background-selected); color: var(--theme-color-text-link); }
.pict-ui-tag--success { background: var(--theme-color-statusbackground-success); color: var(--theme-color-status-success); }
.pict-ui-tag--warning { background: var(--theme-color-statusbackground-warning); color: var(--theme-color-status-warning); }
.pict-ui-tag--danger { background: var(--theme-color-statusbackground-error); color: var(--theme-color-status-error); }`;

const CONTROL_BLOCKS = /*css*/`
.pict-ui-button { margin: 0; }
.pict-ui-button, ${ANY_BUTTON} {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: calc(var(--theme-spacing-unit) * 1.5);
	flex: none;
	box-sizing: border-box;
	height: var(--theme-size-control);
	padding: 0 calc(var(--theme-spacing-unit) * 3.25);
	border: 1px solid var(--theme-button-line);
	border-radius: var(--theme-radius-control);
	background: var(--theme-button-background);
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-sans);
	font-size: var(--theme-typography-size-sm);
	font-weight: var(--theme-typography-weight-medium);
	line-height: 1;
	text-decoration: none;
	white-space: nowrap;
	cursor: pointer;
	transition: background-color 120ms ease, color 120ms ease;
}
.pict-ui-button:hover { background: var(--theme-color-background-pressed); }
${BUTTON}:hover { border-color: var(--theme-button-line); background: var(--theme-color-background-pressed); color: var(--theme-color-text-primary); }
.pict-ui-button[aria-pressed="true"], .pict-ui-button[aria-expanded="true"], ${oneOf('.prsp-bdel-mode', '.psrs-tab')}.is-active, [data-theme-style] .prsp-filters.drawer-open .prsp-filters-toggle {
	background: var(--theme-selected-background);
	color: var(--theme-selected-text);
	box-shadow: var(--theme-selected-mark);
}
.pict-ui-button:disabled, .pict-ui-button[aria-disabled="true"] { opacity: 0.45; cursor: default; }
.pict-ui-button--primary, .pict-ui-button--primary:hover, ${PRIMARY_BUTTON}, ${PRIMARY_BUTTON}:hover {
	border-color: transparent;
	background: var(--theme-button-primary-background);
	color: var(--theme-button-primary-text);
}
.pict-ui-button--primary:hover, ${PRIMARY_BUTTON}:hover { filter: brightness(1.07); }
${DANGER_BUTTON}, ${DANGER_BUTTON}:hover { border-color: transparent; background: var(--theme-color-status-error); color: var(--theme-color-text-on-status); }
.pict-ui-button--quiet { border-color: transparent; background: none; color: var(--theme-color-text-secondary); }
.pict-ui-button--quiet:hover { background: var(--theme-color-background-hover); color: var(--theme-color-text-primary); }
.pict-ui-button--danger, ${oneOf('.prsp-list-title-bulkdelete', '.prsp-list-title-bulkdelete:hover', '.prsp-filter-remove:hover')} { color: var(--theme-color-status-error); }
.pict-ui-button--icon, [data-theme-style] .prsp-filter-remove { width: var(--theme-size-control); padding: 0; }
.pict-ui-button .pict-icon, :where([data-theme-style] button[class^="prsp-"]) .pict-icon { font-size: 1.3em; }

.pict-ui-segments {
	display: inline-flex;
	gap: 1px;
	flex: none;
	box-sizing: border-box;
	padding: var(--theme-segments-padding);
	border: 1px solid var(--theme-segments-line);
	border-radius: var(--theme-radius-control);
	background: var(--theme-button-background);
}
.pict-ui-segments > button {
	height: calc(var(--theme-size-control) - 6px);
	margin: 0;
	padding: 0 calc(var(--theme-spacing-unit) * 2.75);
	border: 0;
	border-radius: var(--theme-segments-radius);
	background: none;
	color: var(--theme-color-text-muted);
	font-family: var(--theme-typography-family-sans);
	font-size: var(--theme-typography-size-sm);
	font-weight: var(--theme-typography-weight-medium);
	line-height: 1;
	white-space: nowrap;
	cursor: pointer;
}
.pict-ui-segments > button:hover { color: var(--theme-color-text-primary); }
.pict-ui-segments > button[aria-pressed="true"] {
	background: var(--theme-selected-background);
	color: var(--theme-selected-text);
	box-shadow: var(--theme-selected-mark);
}
.pict-ui-segments > button:disabled { opacity: 0.45; cursor: default; }

.pict-ui-field { display: flex; align-items: center; gap: calc(var(--theme-spacing-unit) * 2); width: 100%; min-width: 0; margin: 0; }
.pict-ui-field, ${FIELD}, :where(${FORM_FIELD}) {
	box-sizing: border-box;
	min-height: var(--theme-size-control);
	padding: 0 var(--theme-field-padding);
	border: solid var(--theme-field-line);
	border-width: var(--theme-field-width);
	border-radius: var(--theme-radius-field);
	background-color: var(--theme-field-background);
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-sans);
	font-size: var(--theme-field-size);
	line-height: var(--theme-typography-lineheight-normal);
}
.pict-ui-field > input, .pict-ui-field > textarea {
	flex: 1;
	min-width: 0;
	padding: 0;
	border: 0;
	outline: 0;
	background: none;
	color: inherit;
	font: inherit;
}
.pict-ui-field > .pict-icon { flex: none; color: var(--theme-color-text-muted); font-size: 1.15em; }
.pict-ui-field:focus, .pict-ui-field:focus-within, ${FIELD}:focus-within, [data-theme-style] .pps.pps-open .pps-control, :where(${FORM_FIELD}:focus) {
	border-color: var(--theme-color-focus-outline);
	outline: 0;
	box-shadow: var(--theme-field-focus);
}
.pict-ui-field[aria-invalid="true"] { border-color: var(--theme-color-status-error); }

.pict-ui-form-row { display: grid; gap: calc(var(--theme-spacing-unit) * 1.25); margin: 0 0 calc(var(--theme-spacing-unit) * 3.5); }
.pict-ui-form-row > label, ${oneOf('.prsp-quickfilter-name', '.pict-login-label', ':where(.prsp-filter) label')} { color: var(--theme-color-text-secondary); font-size: var(--theme-typography-size-sm); font-weight: var(--theme-typography-weight-medium); }
.pict-ui-form-error { min-height: 1.4em; margin: 0; color: var(--theme-color-status-error); font-size: var(--theme-typography-size-sm); }`;

const AREA_BLOCKS = /*css*/`
.pict-ui-panel, ${PANEL} {
	border: 1px solid var(--theme-surface-panel-line);
	border-radius: var(--theme-radius-panel);
	background: var(--theme-surface-panel-background);
	box-shadow: var(--theme-shadow-panel);
}
.pict-ui-popup, ${POPUP} {
	border: 1px solid var(--theme-color-border-medium);
	border-radius: var(--theme-radius-panel);
	background: var(--theme-color-background-panel);
	box-shadow: var(--theme-shadow-popup);
}

/* The bar on top of an application: name, search, places to go. */
.pict-ui-bar {
	position: relative;
	z-index: 6;
	display: flex;
	align-items: center;
	gap: calc(var(--theme-spacing-unit) * 4);
	flex: none;
	box-sizing: border-box;
	height: var(--theme-size-bar);
	padding: 0 calc(var(--theme-spacing-unit) * 5.5);
	border-bottom: var(--theme-surface-bar-line);
	background: var(--theme-surface-bar-background);
}
.pict-ui-nav { display: flex; gap: 2px; margin-left: auto; }
.pict-ui-nav > a, .pict-ui-nav > button {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: calc(var(--theme-spacing-unit) * 1.5);
	box-sizing: border-box;
	height: var(--theme-size-control);
	min-width: var(--theme-size-control);
	margin: 0;
	padding: 0 calc(var(--theme-spacing-unit) * 1.9);
	border: 0;
	border-radius: var(--theme-radius-control);
	background: none;
	color: var(--theme-color-text-muted);
	font-family: var(--theme-typography-family-sans);
	font-size: var(--theme-typography-size-sm);
	font-weight: var(--theme-typography-weight-medium);
	line-height: 1;
	text-decoration: none;
	white-space: nowrap;
	cursor: pointer;
}
.pict-ui-nav .pict-icon { font-size: 1.35em; }
.pict-ui-nav > :is(a, button):hover { background: var(--theme-color-background-hover); color: var(--theme-color-text-primary); }
.pict-ui-nav > :is(a, button)[aria-current] {
	background: var(--theme-selected-background);
	color: var(--theme-selected-text);
	box-shadow: var(--theme-selected-mark);
}

/* A list on the side, and what was chosen in it next to it. */
.pict-ui-work {
	display: grid;
	grid-template-columns: var(--theme-size-side) minmax(0, 1fr);
	grid-template-rows: minmax(0, 1fr);
	gap: var(--theme-size-gap);
	flex: 1;
	min-height: 0;
	padding: 0 var(--theme-size-gap) var(--theme-size-gap);
}
.pict-ui-side, .pict-ui-main {
	display: flex;
	flex-direction: column;
	min-width: 0;
	min-height: 0;
	border-radius: var(--theme-surface-side-radius);
	box-shadow: var(--theme-surface-side-shadow);
}
.pict-ui-side {
	gap: 2px;
	padding: calc(var(--theme-spacing-unit) * 3);
	border-right: var(--theme-surface-side-line);
	background: var(--theme-surface-side-background);
	overflow: auto;
}
.pict-ui-main { background: var(--theme-surface-main-background); overflow: hidden; }
.pict-ui-side-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: calc(var(--theme-spacing-unit) * 2);
	padding: calc(var(--theme-spacing-unit) * 0.5) calc(var(--theme-spacing-unit) * 0.5) calc(var(--theme-spacing-unit) * 2.5) calc(var(--theme-spacing-unit) * 2.5);
}
.pict-ui-head {
	display: flex;
	align-items: center;
	gap: calc(var(--theme-spacing-unit) * 2);
	flex: none;
	padding: calc(var(--theme-spacing-unit) * 4) calc(var(--theme-spacing-unit) * 6) calc(var(--theme-spacing-unit) * 2.5);
}
.pict-ui-tools {
	display: flex;
	align-items: center;
	gap: calc(var(--theme-spacing-unit) * 0.5);
	flex: none;
	padding: 0 calc(var(--theme-spacing-unit) * 6) calc(var(--theme-spacing-unit) * 3);
	border-bottom: 1px solid var(--theme-color-border-light);
}
.pict-ui-divider { flex: none; width: 1px; height: 18px; margin: 0 calc(var(--theme-spacing-unit) * 2); background: var(--theme-color-border-medium); }
.pict-ui-space { flex: 1; }

.pict-ui-item {
	display: block;
	flex: none;
	box-sizing: border-box;
	width: 100%;
	margin: 0;
	padding: calc(var(--theme-spacing-unit) * 1.75) calc(var(--theme-spacing-unit) * 2.5);
	border: 0;
	border-radius: var(--theme-radius-item);
	background: none;
	color: var(--theme-color-text-secondary);
	font: inherit;
	text-align: left;
	text-decoration: none;
	cursor: pointer;
}
.pict-ui-item:hover { background: var(--theme-color-background-hover); }
.pict-ui-item[aria-current], .pict-ui-item[aria-selected="true"], [data-theme-style] .pict-nav-sb-item.is-active, [data-theme-style] .pict-nav-pl-row.hl {
	background: var(--theme-item-selected-background);
	box-shadow: var(--theme-item-selected-mark);
}
.pict-ui-item-name { display: flex; align-items: center; gap: 7px; }
.pict-ui-item-name, ${oneOf('.pict-nav-sb-item-name', '.pict-nav-list-row-name', '.pict-nav-pl-name', '.pict-nav-hub-card-name')} {
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-item);
	font-size: var(--theme-typography-size-item);
	font-weight: var(--theme-typography-weight-item);
	line-height: 1.4;
}
.pict-ui-item-name > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pict-ui-item-name > .pict-icon { flex: none; color: var(--theme-color-text-muted); font-size: 1em; }
.pict-ui-item-detail {
	display: block;
	overflow: hidden;
	color: var(--theme-color-text-muted);
	font-size: var(--theme-typography-size-sm);
	text-overflow: ellipsis;
	white-space: nowrap;
}
.pict-ui-item[aria-current] .pict-ui-item-detail, .pict-ui-item[aria-selected="true"] .pict-ui-item-detail,
[data-theme-style] :where(.pict-nav-sb-item.is-active, .pict-nav-pl-row.hl) :is(.pict-nav-sb-item-desc, .pict-nav-pl-desc, .pict-nav-pl-adv-pill, .pict-nav-pl-enter) { color: var(--theme-color-text-secondary); }

.pict-ui-empty {
	display: grid;
	place-content: center;
	justify-items: center;
	gap: calc(var(--theme-spacing-unit) * 3);
	flex: 1;
	padding: calc(var(--theme-spacing-unit) * 8);
	color: var(--theme-color-text-muted);
	text-align: center;
}

/* On a phone the list and the work take turns: data-show says which. */
@media screen and (max-width: 640px) {
	.pict-ui-bar { gap: calc(var(--theme-spacing-unit) * 2); padding: 0 calc(var(--theme-spacing-unit) * 3); }
	.pict-ui-work { grid-template-columns: minmax(0, 1fr); }
	.pict-ui-work[data-show="side"] > .pict-ui-main, .pict-ui-work[data-show="main"] > .pict-ui-side { display: none; }
	.pict-ui-side { border-right: 0; }
	.pict-ui-head { padding: calc(var(--theme-spacing-unit) * 3) calc(var(--theme-spacing-unit) * 3) calc(var(--theme-spacing-unit) * 2); }
	.pict-ui-tools { padding: 0 calc(var(--theme-spacing-unit) * 3) calc(var(--theme-spacing-unit) * 2); overflow-x: auto; scrollbar-width: none; }
}`;

// pict-section-modal: windows, menus, messages, hints.
const MODAL = /*css*/`
[data-theme-style] .pict-modal-root {
	--pict-modal-overlay-bg: var(--theme-color-backdrop);
	--pict-modal-bg: var(--theme-color-background-panel);
	--pict-modal-border: var(--theme-color-border-medium);
	--pict-modal-border-radius: var(--theme-radius-panel);
	--pict-modal-shadow: var(--theme-shadow-popup);
	--pict-modal-header-bg: transparent;
	--pict-modal-header-border: transparent;
	--pict-modal-btn-bg: var(--theme-button-background);
	--pict-modal-btn-hover-bg: var(--theme-color-background-pressed);
	--pict-modal-btn-primary-bg: var(--theme-button-primary-background);
	--pict-modal-btn-primary-fg: var(--theme-button-primary-text);
	--pict-modal-btn-primary-hover-bg: var(--theme-button-primary-background);
	--pict-modal-btn-danger-fg: var(--theme-color-text-on-status);
	--pict-modal-btn-border-radius: var(--theme-radius-control);
	--pict-modal-toast-bg: var(--theme-color-background-panel);
	--pict-modal-toast-fg: var(--theme-color-text-primary);
	--pict-modal-toast-info-bg: var(--theme-color-background-panel);
	--pict-modal-toast-success-bg: var(--theme-color-background-panel);
	--pict-modal-toast-warning-bg: var(--theme-color-background-panel);
	--pict-modal-toast-error-bg: var(--theme-color-background-panel);
	--pict-modal-toast-border-radius: var(--theme-radius-panel);
	--pict-modal-toast-shadow: var(--theme-shadow-popup);
	--pict-modal-tooltip-bg: var(--theme-color-text-primary);
	--pict-modal-tooltip-fg: var(--theme-color-background-primary);
	--pict-modal-tooltip-border-radius: var(--theme-radius-sm);
	--pict-modal-dropdown-border: var(--theme-color-border-medium);
	--pict-modal-dropdown-border-radius: var(--theme-radius-panel);
	--pict-modal-dropdown-shadow: var(--theme-shadow-popup);
	--pict-modal-font-family: var(--theme-typography-family-sans);
	--pict-modal-font-size: var(--theme-typography-size-md);
}
[data-theme-style] .pict-modal-dialog-header { padding: calc(var(--theme-spacing-unit) * 4.5) calc(var(--theme-spacing-unit) * 5) 0; }
${oneOf('.pict-modal-dialog-title', '.pict-login-sent-title', '.psrs-card-title', ':where(.pict-nav-hub-cat-head, .pict-nav-list-group-head) h3')} { font-family: var(--theme-typography-family-heading); font-size: var(--theme-typography-size-lg); font-weight: var(--theme-typography-weight-heading); letter-spacing: var(--theme-typography-tracking-heading); }
[data-theme-style] .pict-modal-dialog-body { padding: calc(var(--theme-spacing-unit) * 4) calc(var(--theme-spacing-unit) * 5); }
[data-theme-style] .pict-modal-dialog-footer { gap: calc(var(--theme-spacing-unit) * 2); padding: 0 calc(var(--theme-spacing-unit) * 5) calc(var(--theme-spacing-unit) * 5); border-top: 0; }
[data-theme-style] .pict-modal-btn {
	height: var(--theme-size-control);
	padding: 0 calc(var(--theme-spacing-unit) * 3.75);
	border: 1px solid var(--theme-button-line);
	font-size: var(--theme-typography-size-sm);
	font-weight: var(--theme-typography-weight-medium);
}
[data-theme-style] .pict-modal-btn--primary, [data-theme-style] .pict-modal-btn--danger { border-color: transparent; }
[data-theme-style] .pict-modal-btn--primary:hover { filter: brightness(1.07); }
[data-theme-style] .pict-modal-toast { border: 1px solid var(--theme-color-border-medium); }
[data-theme-style] .pict-modal-toast::before { content: ""; flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--theme-color-status-info); }
[data-theme-style] .pict-modal-toast--success::before { background: var(--theme-color-status-success); }
[data-theme-style] .pict-modal-toast--warning::before { background: var(--theme-color-status-warning); }
[data-theme-style] .pict-modal-toast--error::before { background: var(--theme-color-status-error); }
${oneOf('.pict-modal-dropdown', '.prsp-addfilter-list', '.prsp-colchooser-list', '.pict-tabular-colchooser-list')} { padding: calc(var(--theme-spacing-unit) * 1.25); }
[data-theme-style] .pict-modal-dropdown.pict-modal-dropdown--content { padding: 0; }
[data-theme-style] .pict-modal-dropdown-item, ${POPUP_ROW} {
	min-height: calc(var(--theme-size-control) * 0.94);
	box-sizing: border-box;
	padding: calc(var(--theme-spacing-unit) * 0.5) calc(var(--theme-spacing-unit) * 2.5);
	border-radius: max(2px, calc(var(--theme-radius-panel) - var(--theme-spacing-unit) * 1.5));
	font-size: var(--theme-typography-size-sm);
}
${POPUP_ROW}:hover, [data-theme-style] .pps-option.pps-highlight { background: var(--theme-color-background-hover); }
[data-theme-style] .prsp-addfilter-clause { padding-left: calc(var(--theme-spacing-unit) * 6.5); }
[data-theme-style] .prsp-row-actions-menu a { display: flex; align-items: center; }
[data-theme-style] .pict-modal-dropdown-separator { margin: calc(var(--theme-spacing-unit) * 1.25) calc(var(--theme-spacing-unit) * 2); }`;

// pict-section-form: fields one under the other, with their names in front.
const FORMS = /*css*/`
:where([data-theme-style] .pict-form-vertical-input) {
	display: grid;
	grid-template-columns: 9em minmax(0, 1fr);
	align-items: start;
	gap: 0 calc(var(--theme-spacing-unit) * 3);
	margin: calc(var(--theme-spacing-unit) * 2) 0;
}
:where([data-theme-style] .pict-form-vertical-input > *) { grid-column: 2; }
:where([data-theme-style] .pict-form-vertical-input > :is(input, select, textarea)) { width: 100%; max-width: 28em; }
/* The name. In some rows a hidden field with the value comes before it. */
:where([data-theme-style] .pict-form-vertical-input > :is(span:first-child, [type="hidden"]:first-child + span, .pict-form-label)) {
	display: flex;
	align-items: center;
	grid-column: 1;
	min-height: var(--theme-size-control);
	color: var(--theme-color-text-secondary);
	font-size: var(--theme-typography-size-sm);
	font-weight: var(--theme-typography-weight-medium);
}
/* The description goes under the field. Most fields have none. */
:where([data-theme-style] .pict-form-vertical-input > span + span:not(:last-child)) { order: 1; color: var(--theme-color-text-muted); font-size: var(--theme-typography-size-sm); }
:where([data-theme-style] .pict-form-vertical-input > span:empty) { display: none; }
:where([data-theme-style] .pict-form-vertical-input > :is([type="checkbox"], [type="color"])) { align-self: center; justify-self: start; width: revert; margin: 0; }
:where([data-theme-style] .pict-form-section :is(textarea, [type="color"])) { padding-block: var(--theme-spacing-unit); }
:where([data-theme-style] .pict-form-section div:not([class]) > :is(input, select)) { margin-block: calc(var(--theme-spacing-unit) * 0.75); }`;

// pict-section-recordset: lists, search and record pages.
const PAGING = ':where([data-theme-style] :is(#PRSP_PaginationTop_Container, #PRSP_PaginationBottom_Container))';
const DELETE_BUTTON = '[data-theme-style] .record-button-bar > .prsp-read-delete-btn';
const RECORDSET = /*css*/`
/* The title of a list, and its buttons next to it. */
:where([data-theme-style] #PRSP_Title_Container) { display: flex; flex-wrap: wrap; align-items: center; gap: calc(var(--theme-spacing-unit) * 2); margin: 0 0 calc(var(--theme-spacing-unit) * 4); }
:where([data-theme-style] #PRSP_Title) { flex: 1 1 5em; margin: 0; }
header > h1:where([data-theme-style] #PRSP_Title:has(~ button)) { padding: 0; border: 0; }
:where([data-theme-style] #PRSP_Subtitle) { flex: 1 0 100%; order: 1; margin: 0; }
:where([data-theme-style] #PRSP_Subtitle:empty) { display: none; }

[data-theme-style] .prsp-filters-toggle { min-width: var(--theme-size-control); padding: 0 calc(var(--theme-spacing-unit) * 2); }
[data-theme-style] .prsp-filters-search-ic, [data-theme-style] .pict-nav-search .pict-nav-search-ic { left: var(--theme-field-padding); }
${oneOf('.prsp-filters-input', ':where(.pict-nav-search input)')} { padding-left: calc(var(--theme-field-padding) + var(--theme-spacing-unit) * 2 + 1.1em); }
[data-theme-style] .prsp-filter select { padding-right: 1.9rem; }
[data-theme-style] .prsp-filter .is-hidden { display: none; }
${oneOf('.prsp-filter-distinct-options', ':where(.prsp-filter textarea, .pps-multi .pps-control)')} { padding-block: calc(var(--theme-spacing-unit) * 0.75); }
${oneOf('.prsp-filters-drawer-card', ...onBulkPages('bar'), ...onBulkPages('tablewrap'), '.prsp-read-deleted-banner', '.prsp-assoc-row')} { border-radius: min(var(--theme-radius-panel), 12px); }
${oneOf('.pps-chip', '.pps-tag', '.prsp-assoc-chip')} { border-radius: var(--theme-radius-tag); }

/* How many records there are, the pages and the choice of columns stand in one line. */
:where([data-theme-style] #PRSP_ColumnChooser_Container) { float: right; margin-left: calc(var(--theme-spacing-unit) * 3); }
${oneOf('.prsp-colchooser-bar', '.pict-tabular-colchooser-bar')} { margin: calc(var(--theme-spacing-unit) * 2) 0; }
${PAGING} { display: flex; flex-wrap: wrap; align-items: center; gap: 0 calc(var(--theme-spacing-unit) * 3); min-height: var(--theme-size-control); margin: calc(var(--theme-spacing-unit) * 2) 0; color: var(--theme-color-text-muted); font-size: var(--theme-typography-size-sm); }
${PAGING} > nav { display: contents; }
${PAGING} > nav > div { flex: 1; }
${PAGING} ul { order: 1; margin: 0; }
${PAGING} a { padding: calc(var(--theme-spacing-unit) * 1.5) calc(var(--theme-spacing-unit) * 2); border-radius: var(--theme-radius-control); color: var(--theme-color-text-secondary); text-decoration: none; }
${PAGING} a:hover:where(:not(.page-offset_0)) { background: var(--theme-color-background-hover); }
${PAGING} .page-offset_0 { background: var(--theme-selected-background); color: var(--theme-selected-text); box-shadow: var(--theme-selected-mark); }

/* A list has its look in the markup, hence !important. A cell without that look comes from an application and stays as it is. */
:where([data-theme-style] #PRSP_RecordList_Container) { clear: both; }
:where([data-theme-style] #PRSP_List_Table) :is(th, td)[style*="padding: 5px"] { box-sizing: border-box; padding: var(--theme-spacing-unit) calc(var(--theme-spacing-unit) * 1.5) !important; border-bottom-color: var(--theme-color-border-light) !important; }
:where([data-theme-style] #PRSP_List_Table) td[style*="padding: 5px"] { height: var(--theme-size-row); }
:where([data-theme-style] #PRSP_List_Table) th[style*="padding: 5px"] { border-bottom-color: var(--theme-color-border-medium) !important; background: none !important; color: var(--theme-color-text-muted) !important; }
:where([data-theme-style] :is(#PRSP_List_Table, .pict-form-section)) th { text-align: left; }
/* The names of columns take little room: with many of them, a list must not get wider than the page. */
:where([data-theme-style] #PRSP_List_Table) th, ${oneOf('.prsp-rtbl', '.prsp-mtbl', '.prsp-utbl', '.prsp-btbl')} :where(th) { letter-spacing: calc(var(--theme-typography-tracking-label) * 0.4); }
[data-theme-style] .prsp-row-actions > :where(ul) { display: flex; justify-content: flex-end; gap: calc(var(--theme-spacing-unit) * 3); margin: 0; padding: 0; list-style: none; }

[data-theme-style] .psrs-split-tabnav { margin-bottom: calc(var(--theme-spacing-unit) * 3); }
[data-theme-style] .record-button-bar { margin-top: calc(var(--theme-spacing-unit) * 5); }
${DELETE_BUTTON}, ${DELETE_BUTTON}:hover { border-color: var(--theme-button-line); border-radius: var(--theme-radius-control); background: var(--theme-button-background); color: var(--theme-color-status-error); }
${DELETE_BUTTON}:hover { background: var(--theme-color-background-pressed); }
/* The values of a record are text until "Edit" makes fields of them. */
:where([data-theme-style] .prsp-record-read :is(input, select, textarea):is([readonly], [disabled])) { field-sizing: content; max-width: 100%; padding-inline: 0; border-color: transparent; background: none; -webkit-text-fill-color: currentColor; opacity: 1; text-overflow: ellipsis; }
[data-theme-style] .prsp-record-read :is(input, select, textarea):is([readonly], [disabled]) { font-size: var(--theme-typography-size-md) !important; font-weight: var(--theme-typography-weight-regular) !important; }`;

// pict-section-login: the card with the sign-in form.
const LOGIN = /*css*/`
[data-theme-style] .pict-login-card { box-sizing: border-box; width: calc(100% - var(--theme-spacing-unit) * 8); padding: calc(var(--theme-spacing-unit) * 6); font-family: var(--theme-typography-family-sans); }
[data-theme-style] .pict-login-error { border-color: transparent; border-radius: var(--theme-radius-field); background: var(--theme-color-statusbackground-error); }
[data-theme-style] .pict-login-oauth-btn { min-height: var(--theme-size-control); border-radius: var(--theme-radius-control); }
[data-theme-style] .pict-login-user-id { color: var(--theme-color-background-primary); }`;

// pict-section-navigation: the menu on the side, its cards, its list and its search window.
const NAVIGATION = /*css*/`
[data-theme-style] .pict-nav { font-size: var(--theme-typography-size-md); }
[data-theme-style] .pict-nav-sb-docked .pict-nav-sb-rail { background: none; }
[data-theme-style] .pict-nav-sb-item { gap: calc(var(--theme-spacing-unit) * 2); padding: calc(var(--theme-spacing-unit) * 1.75); }
${oneOf('.pict-nav-sb-item', '.pict-nav-pl-row')} { border-radius: var(--theme-radius-item); }
/* Not the rows of the search window: there the one under the pointer becomes the chosen one. */
${oneOf('.pict-nav-sb-item', '.pict-nav-list-row')}:hover:where(:not(.is-active)) { background: var(--theme-color-background-hover); }
[data-theme-style] .pict-nav-ic, [data-theme-style] .pict-nav-sb-item .pict-nav-sb-item-ic { border-radius: var(--theme-radius-control); }
${oneOf('.pict-nav-sb-item-desc', '.pict-nav-hub-card-desc', '.pict-nav-list-row-desc', '.pict-nav-pl-desc')} { font-size: var(--theme-typography-size-sm); }`;

// pict-section-content: text to read, wherever Markdown is shown.
const CONTENT = /*css*/`
[data-theme-style] .pict-content {
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-reading);
	font-size: var(--theme-typography-size-reading);
	line-height: var(--theme-typography-lineheight-reading);
	overflow-wrap: break-word;
}
[data-theme-style] .pict-content :is(h1, h2, h3, h4, h5, h6) {
	margin: 1.45em 0 0.55em;
	padding: 0;
	border: 0;
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-heading);
	font-weight: var(--theme-typography-weight-heading);
	letter-spacing: var(--theme-typography-tracking-heading);
	line-height: 1.3;
}
[data-theme-style] .pict-content h1 { font-size: 1.75em; line-height: 1.2; }
[data-theme-style] .pict-content h2 { font-size: 1.25em; }
[data-theme-style] .pict-content h3 { font-size: 1.1em; }
[data-theme-style] .pict-content :is(h4, h5, h6) { font-size: 1em; }
[data-theme-style] .pict-content > :first-child { margin-top: 0; }
[data-theme-style] .pict-content > :last-child { margin-bottom: 0; }
[data-theme-style] .pict-content :is(p, li, td, th) { color: inherit; line-height: inherit; }
[data-theme-style] .pict-content p { margin: 0 0 0.85em; }
[data-theme-style] .pict-content :is(ul, ol) { margin: 0 0 0.85em; padding-left: 1.5em; line-height: inherit; }
[data-theme-style] .pict-content li { margin: 0.35em 0; }
[data-theme-style] .pict-content li::marker { color: var(--theme-color-text-muted); }
[data-theme-style] .pict-content a {
	color: var(--theme-color-text-link);
	text-decoration: underline;
	text-decoration-color: var(--theme-color-border-strong);
	text-underline-offset: 0.18em;
}
[data-theme-style] .pict-content a:hover { text-decoration-color: currentColor; }
[data-theme-style] .pict-content blockquote {
	margin: 0 0 0.85em;
	padding: 0 0 0 1em;
	border-left: 3px solid var(--theme-color-brand-primary);
	background: none;
	color: var(--theme-color-text-secondary);
	font-style: italic;
}
[data-theme-style] .pict-content code {
	padding: 0.14em 0.4em;
	border-radius: var(--theme-radius-sm);
	background: var(--theme-color-background-hover);
	color: inherit;
	font-family: var(--theme-typography-family-mono);
	font-size: 0.86em;
}
[data-theme-style] .pict-content :is(pre, .pict-content-code-wrap) {
	margin: 0 0 1em;
	border: 1px solid var(--theme-color-border-light);
	border-radius: min(var(--theme-radius-panel), 12px);
	background: var(--theme-color-background-tertiary);
	font-family: var(--theme-typography-family-mono);
	font-size: calc(var(--theme-typography-size-reading) * 0.86);
	line-height: 1.6;
}
[data-theme-style] .pict-content .pict-content-code-container { margin: 0 0 1em; }
[data-theme-style] .pict-content .pict-content-code-wrap pre { margin: 0; border: 0; border-radius: 0; font-size: inherit; }
[data-theme-style] .pict-content .pict-content-code-wrap .pict-content-code-line-numbers { background: none; border-right-color: var(--theme-color-border-light); }
[data-theme-style] .pict-content pre code { padding: 0; background: none; font-size: inherit; }
[data-theme-style] .pict-content table { margin: 0 0 1em; font-size: 0.93em; }
[data-theme-style] .pict-content table :is(th, td) { padding: 0.45em 0.9em 0.45em 0; border: 0; border-bottom: 1px solid var(--theme-color-border-light); background: none; vertical-align: top; }
[data-theme-style] .pict-content table th { border-bottom: 1.5px solid var(--theme-color-border-medium); font-weight: var(--theme-typography-weight-bold); }
[data-theme-style] .pict-content table tr:nth-child(even) { background: none; }
[data-theme-style] .pict-content hr { margin: 1.8em 0; border: 0; border-top: 1px solid var(--theme-color-border-medium); }
[data-theme-style] .pict-content img { border-radius: min(var(--theme-radius-control), 10px); }`;

// pict-section-markdowneditor: text to write. Its preview is text to read, so it
// looks like the text above and only its own smaller sizes are taken back.
const MARKDOWN_EDITOR = /*css*/`
[data-theme-style] .pict-mde { font-family: var(--theme-typography-family-sans); font-size: var(--theme-typography-size-md); }
[data-theme-style] .pict-mde-segment-body,
[data-theme-style] .pict-mde-segment.pict-mde-active .pict-mde-segment-body { border-radius: var(--theme-radius-field); background: var(--theme-field-background); }
[data-theme-style] .pict-mde-segment-editor .cm-editor .cm-scroller {
	font-family: var(--theme-typography-family-editor);
	font-size: var(--theme-typography-size-editor);
	line-height: var(--theme-typography-lineheight-editor);
}
[data-theme-style] .pict-mde-segment-editor .cm-editor .cm-content { padding: calc(var(--theme-spacing-unit) * 2) var(--theme-field-padding); }
[data-theme-style] .pict-mde-rich-preview.pict-mde-has-rich-preview { background: none; }
[data-theme-style] .pict-mde-rich-preview .pict-content { padding: calc(var(--theme-spacing-unit) * 3) var(--theme-field-padding); font-size: var(--theme-typography-size-reading); }
[data-theme-style] .pict-mde-rich-preview .pict-content h1 { font-size: 1.75em; }
[data-theme-style] .pict-mde-rich-preview .pict-content h2 { margin-top: 1.45em; font-size: 1.25em; }
[data-theme-style] .pict-mde-rich-preview .pict-content h3 { margin-top: 1.45em; font-size: 1.1em; }
[data-theme-style] .pict-mde-rich-preview .pict-content > :first-child { margin-top: 0; }
[data-theme-style] .pict-mde-tab-bar { border-bottom-color: var(--theme-color-border-light); background: none; }
[data-theme-style] .pict-mde-tab { font-size: var(--theme-typography-size-sm); font-weight: var(--theme-typography-weight-medium); }
[data-theme-style] .pict-mde-btn-add {
	border: 1px dashed var(--theme-color-border-medium);
	border-radius: var(--theme-radius-control);
	font-size: var(--theme-typography-size-sm);
	font-weight: var(--theme-typography-weight-medium);
}
[data-theme-style] .pict-mde-btn-add:hover { background: var(--theme-color-background-hover); }`;

// A phone zooms into the page when a field with small text gets the cursor, and
// does not zoom out again. At 16 pixels it leaves the page alone.
const TOUCH = /*css*/`
@media (hover: none) and (pointer: coarse) {
	:where([data-theme-style] :is(input, select, textarea)) { font-size: max(16px, 1em); }
	:root:root[data-theme-style] { --theme-field-size: max(16px, var(--theme-typography-size-md)); }
	${oneOf('.prsp-addfilter-search input', '.prsp-colchooser-search input', '.pps-search input')} { font-size: max(16px, 1em); }
	[data-theme-style] .pict-mde-segment-editor .cm-editor .cm-scroller { font-size: max(16px, var(--theme-typography-size-editor)); }
}`;

// The controls of this section: theme window, picker, mode, style and size.
const THEME_CONTROLS = /*css*/`
[data-theme-style] :is(.pict-theme-picker, .pict-theme-scaleselect, .pict-theme-styleselect) { width: 100%; }
[data-theme-style] .pict-theme-modetoggle { padding: var(--theme-segments-padding); border-color: var(--theme-segments-line); border-radius: var(--theme-radius-control); background: var(--theme-button-background); }
[data-theme-style] .pict-theme-modetoggle-btn { height: calc(var(--theme-size-control) - 6px); padding: 0 calc(var(--theme-spacing-unit) * 2.75); border-right: 0; border-radius: var(--theme-segments-radius); font-size: var(--theme-typography-size-sm); font-weight: var(--theme-typography-weight-medium); }
[data-theme-style] .pict-theme-modetoggle-btn-active, [data-theme-style] .pict-theme-modetoggle-btn-active:hover { background: var(--theme-selected-background); color: var(--theme-selected-text); box-shadow: var(--theme-selected-mark); }
[data-theme-style] .pict-theme-button { width: var(--theme-size-control); height: var(--theme-size-control); border-color: transparent; border-radius: var(--theme-radius-control); background: none; color: var(--theme-color-text-muted); }
[data-theme-style] .pict-theme-button:hover { background: var(--theme-color-background-hover); color: var(--theme-color-text-primary); }
[data-theme-style] .pict-theme-button-menu-label { color: var(--theme-color-text-secondary); font-size: var(--theme-typography-size-sm); font-weight: var(--theme-typography-weight-medium); letter-spacing: 0; text-transform: none; }`;

// On paper: the work alone and all of it, dark on white. Without this the frame
// of an application cuts off what does not fit on the screen, and a dark theme
// prints pale text. There are two frames: the one from the blocks above, and the
// shell of pict-section-modal. A page with neither is left as it is.
const WITH_FRAME = ':has(.pict-ui-work, .pict-modal-shell)';
const PRINT = /*css*/`
@media print {
	:root[data-theme-style] {
		color-scheme: light;
		--theme-color-text-primary: #000;
		--theme-color-text-link: #000;
		--theme-color-text-secondary: #333;
		--theme-color-text-muted: #555;
		--theme-color-border-strong: #777;
		--theme-color-border-medium: #bbb;
		--theme-color-border-default: #bbb;
		--theme-color-border-light: #ddd;
		--theme-color-background-selected: #eee;
		--theme-color-background-selectedsoft: #eee;
		--theme-color-background-hover: #eee;
		--theme-color-background-tertiary: #eee;
		--theme-color-background-secondary: #f6f6f6;
		--theme-color-background-field: #f6f6f6;
		--theme-color-background-primary: #fff;
		--theme-color-background-panel: #fff;
		--theme-surface-page: #fff;
	}
	/* What the frame stands in gives way, and keeps its own layout. Applications size it by its id, hence !important. */
	[data-theme-style]${WITH_FRAME}, [data-theme-style] ${WITH_FRAME} { flex-basis: auto !important; height: auto !important; max-height: none !important; overflow: visible !important; }
	/* Of the frame itself only the work is left, one block that grows with its content. */
	${oneOf('.pict-ui-work', '.pict-ui-main', '.pict-modal-shell', '.pict-modal-shell-row')}, [data-theme-style] .pict-modal-shell .pict-modal-shell-center { display: block; height: auto; overflow: visible; }
	[data-theme-style] .pict-ui-main { border-radius: 0; background: none; box-shadow: none; }
	/* What an application lays over the work or puts next to it follows below: the frame has no height left to give it. */
	[data-theme-style] .pict-ui-work > :not(.pict-ui-side, .pict-ui-main) { position: static; width: auto; height: auto; max-height: none; overflow: visible; box-shadow: none; }
	${oneOf('.pict-ui-main > *', '.pict-modal-shell-center-content > *', ...onBulkPages('tablewrap'))} { max-height: none; overflow: visible; }
	${ANY_BUTTON}, ${oneOf('.pict-ui-bar', '.pict-ui-side', '.pict-ui-tools', '.pict-ui-button', '.pict-modal-shell-panel', '.pict-modal-shell-overlay-layer', '.pict-modal-toast', '.pict-nav-sb-rail', '.prsp-row-actions > *', ':where(#PRSP_Filters_Container, #PRSP_ColumnChooser_Container, #PRSP_PaginationBottom_Container)')}, ${PAGING} a { display: none; }
	:where([data-theme-style] :is(h1, h2, h3, h4)) { break-after: avoid; }
	:where([data-theme-style] :is(tr, img, pre)) { break-inside: avoid; }
}`;

module.exports = [TOKEN_NAMES, PAGE, TEXT_BLOCKS, CONTROL_BLOCKS, AREA_BLOCKS, MODAL, FORMS, RECORDSET, LOGIN, NAVIGATION, CONTENT, MARKDOWN_EDITOR, THEME_CONTROLS, TOUCH, PRINT].join('\n');
