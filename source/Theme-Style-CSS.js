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
 *
 * State is read from ARIA attributes (`aria-pressed`, `aria-current`,
 * `aria-selected`), so what looks chosen is also read out as chosen.
 */
'use strict';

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
	-webkit-font-smoothing: antialiased;
}
:where([data-theme-style] :is(button, input, select, textarea)) { font: inherit; letter-spacing: inherit; }
:where([data-theme-style] a) {
	color: var(--theme-color-text-link);
	text-decoration-thickness: from-font;
	text-underline-offset: 0.18em;
}
:where([data-theme-style] :focus-visible) { outline: 2px solid var(--theme-color-focus-outline); outline-offset: 2px; }
:where([data-theme-style]) ::selection { background: var(--theme-color-selection-background); }`;

const TEXT_BLOCKS = /*css*/`
.pict-ui-title {
	margin: 0;
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-heading);
	font-size: var(--theme-typography-size-title);
	font-weight: var(--theme-typography-weight-heading);
	letter-spacing: var(--theme-typography-tracking-heading);
	line-height: var(--theme-typography-lineheight-tight);
}
.pict-ui-label {
	margin: 0;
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
.pict-ui-button {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: calc(var(--theme-spacing-unit) * 1.5);
	flex: none;
	box-sizing: border-box;
	height: var(--theme-size-control);
	margin: 0;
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
.pict-ui-button[aria-pressed="true"], .pict-ui-button[aria-expanded="true"] {
	background: var(--theme-selected-background);
	color: var(--theme-selected-text);
	box-shadow: var(--theme-selected-mark);
}
.pict-ui-button:disabled, .pict-ui-button[aria-disabled="true"] { opacity: 0.45; cursor: default; }
.pict-ui-button--primary, .pict-ui-button--primary:hover {
	border-color: transparent;
	background: var(--theme-button-primary-background);
	color: var(--theme-button-primary-text);
}
.pict-ui-button--primary:hover { filter: brightness(1.07); }
.pict-ui-button--quiet { border-color: transparent; background: none; color: var(--theme-color-text-secondary); }
.pict-ui-button--quiet:hover { background: var(--theme-color-background-hover); color: var(--theme-color-text-primary); }
.pict-ui-button--danger { color: var(--theme-color-status-error); }
.pict-ui-button--icon { width: var(--theme-size-control); padding: 0; }
.pict-ui-button .pict-icon { font-size: 1.3em; }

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

.pict-ui-field {
	display: flex;
	align-items: center;
	gap: calc(var(--theme-spacing-unit) * 2);
	box-sizing: border-box;
	width: 100%;
	min-width: 0;
	min-height: var(--theme-size-control);
	margin: 0;
	padding: 0 var(--theme-field-padding);
	border: solid var(--theme-field-line);
	border-width: var(--theme-field-width);
	border-radius: var(--theme-radius-field);
	background: var(--theme-field-background);
	color: var(--theme-color-text-primary);
	font-family: var(--theme-typography-family-sans);
	font-size: var(--theme-typography-size-md);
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
.pict-ui-field::placeholder, .pict-ui-field > ::placeholder { color: var(--theme-color-text-placeholder); opacity: 1; }
.pict-ui-field > .pict-icon { flex: none; color: var(--theme-color-text-muted); font-size: 1.15em; }
.pict-ui-field:focus, .pict-ui-field:focus-within {
	border-color: var(--theme-color-focus-outline);
	outline: 0;
	box-shadow: var(--theme-field-focus);
}
.pict-ui-field[aria-invalid="true"] { border-color: var(--theme-color-status-error); }

.pict-ui-form-row { display: grid; gap: calc(var(--theme-spacing-unit) * 1.25); margin: 0 0 calc(var(--theme-spacing-unit) * 3.5); }
.pict-ui-form-row > label { color: var(--theme-color-text-secondary); font-size: var(--theme-typography-size-sm); font-weight: var(--theme-typography-weight-medium); }
.pict-ui-form-error { min-height: 1.4em; margin: 0; color: var(--theme-color-status-error); font-size: var(--theme-typography-size-sm); }`;

const AREA_BLOCKS = /*css*/`
.pict-ui-panel {
	border: 1px solid var(--theme-surface-panel-line);
	border-radius: var(--theme-radius-panel);
	background: var(--theme-surface-panel-background);
	box-shadow: var(--theme-shadow-panel);
}
.pict-ui-popup {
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
.pict-ui-item[aria-current], .pict-ui-item[aria-selected="true"] {
	background: var(--theme-item-selected-background);
	box-shadow: var(--theme-item-selected-mark);
}
.pict-ui-item-name {
	display: flex;
	align-items: center;
	gap: 7px;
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
.pict-ui-item[aria-current] .pict-ui-item-detail, .pict-ui-item[aria-selected="true"] .pict-ui-item-detail { color: var(--theme-color-text-secondary); }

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
@media (max-width: 640px) {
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
	--pict-modal-title-font-size: var(--theme-typography-size-lg);
}
[data-theme-style] .pict-modal-dialog-header { padding: calc(var(--theme-spacing-unit) * 4.5) calc(var(--theme-spacing-unit) * 5) 0; }
[data-theme-style] .pict-modal-dialog-title { font-family: var(--theme-typography-family-heading); font-weight: var(--theme-typography-weight-heading); letter-spacing: var(--theme-typography-tracking-heading); }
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
[data-theme-style] .pict-modal-confirm-input {
	min-height: var(--theme-size-control);
	padding: 0 var(--theme-field-padding);
	border: solid var(--theme-field-line);
	border-width: var(--theme-field-width);
	border-radius: var(--theme-radius-field);
	background: var(--theme-field-background);
	color: var(--theme-color-text-primary);
}
[data-theme-style] .pict-modal-toast { border: 1px solid var(--theme-color-border-medium); }
[data-theme-style] .pict-modal-toast::before { content: ""; flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--theme-color-status-info); }
[data-theme-style] .pict-modal-toast--success::before { background: var(--theme-color-status-success); }
[data-theme-style] .pict-modal-toast--warning::before { background: var(--theme-color-status-warning); }
[data-theme-style] .pict-modal-toast--error::before { background: var(--theme-color-status-error); }
[data-theme-style] .pict-modal-dropdown { padding: calc(var(--theme-spacing-unit) * 1.25); }
[data-theme-style] .pict-modal-dropdown.pict-modal-dropdown--content { padding: 0; }
[data-theme-style] .pict-modal-dropdown-item {
	min-height: calc(var(--theme-size-control) * 0.94);
	box-sizing: border-box;
	padding: 0 calc(var(--theme-spacing-unit) * 2.5);
	border-radius: max(2px, calc(var(--theme-radius-panel) - var(--theme-spacing-unit) * 1.5));
	font-size: var(--theme-typography-size-sm);
}
[data-theme-style] .pict-modal-dropdown-separator { margin: calc(var(--theme-spacing-unit) * 1.25) calc(var(--theme-spacing-unit) * 2); }`;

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
	.pict-ui-field { font-size: max(16px, var(--theme-typography-size-md)); }
	[data-theme-style] .pict-mde-segment-editor .cm-editor .cm-scroller { font-size: max(16px, var(--theme-typography-size-editor)); }
}`;

// The controls of this section: theme window, picker, mode, style and size.
const THEME_CONTROLS = /*css*/`
[data-theme-style] :is(.pict-theme-picker, .pict-theme-scaleselect, .pict-theme-styleselect) {
	box-sizing: border-box;
	width: 100%;
	min-height: var(--theme-size-control);
	padding: 0 var(--theme-field-padding);
	border: solid var(--theme-field-line);
	border-width: var(--theme-field-width);
	border-radius: var(--theme-radius-field);
	background-color: var(--theme-field-background);
	font-size: var(--theme-typography-size-md);
}
[data-theme-style] :is(.pict-theme-picker, .pict-theme-scaleselect, .pict-theme-styleselect):focus-visible { border-color: var(--theme-color-focus-outline); box-shadow: var(--theme-field-focus); }
[data-theme-style] .pict-theme-modetoggle { padding: var(--theme-segments-padding); border-color: var(--theme-segments-line); border-radius: var(--theme-radius-control); background: var(--theme-button-background); }
[data-theme-style] .pict-theme-modetoggle-btn { height: calc(var(--theme-size-control) - 6px); padding: 0 calc(var(--theme-spacing-unit) * 2.75); border-right: 0; border-radius: var(--theme-segments-radius); font-size: var(--theme-typography-size-sm); font-weight: var(--theme-typography-weight-medium); }
[data-theme-style] .pict-theme-modetoggle-btn-active, [data-theme-style] .pict-theme-modetoggle-btn-active:hover { background: var(--theme-selected-background); color: var(--theme-selected-text); box-shadow: var(--theme-selected-mark); }
[data-theme-style] .pict-theme-button { width: var(--theme-size-control); height: var(--theme-size-control); border-color: transparent; border-radius: var(--theme-radius-control); background: none; color: var(--theme-color-text-muted); }
[data-theme-style] .pict-theme-button:hover { background: var(--theme-color-background-hover); color: var(--theme-color-text-primary); }
[data-theme-style] .pict-theme-button-menu-label { color: var(--theme-color-text-secondary); font-size: var(--theme-typography-size-sm); font-weight: var(--theme-typography-weight-medium); letter-spacing: 0; text-transform: none; }`;

module.exports = [TOKEN_NAMES, PAGE, TEXT_BLOCKS, CONTROL_BLOCKS, AREA_BLOCKS, MODAL, CONTENT, MARKDOWN_EDITOR, THEME_CONTROLS, TOUCH].join('\n');
