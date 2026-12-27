# Styles and Colors

A theme bundle brings **colors**. A **style** brings everything else that makes an application look the way it does: the faces and sizes of its type, the room around things, how round a corner is, whether an area is a card or only a line. The two are chosen separately, so any style goes with any theme, in light and in dark.

With a style turned on, an application looks finished before it has written any CSS: the page, its lists and forms, the sign-in, the menu, windows and text all take their type, spacing and corners from the style ([how far the look reaches](#how-far-the-look-reaches)). The application then changes only what makes it special.

> **Off by default.** Without the `Style` option no attribute, no variable and no stylesheet is added, and an application looks exactly as it did before.

## Turn It On

```javascript
const libPictSectionTheme = require('pict-section-theme');

this.pict.addProvider('Theme-Section',
	{
		ApplyDefault: 'retold-default',
		DefaultMode:  'system',
		Style:        'quiet'
	}, libPictSectionTheme);
```

| Option | Default | Notes |
|---|---|---|
| `Style` | `null` | The style to start with: a hash (`'quiet'`), or a style of your own as an object (see below). `null` -> no styles at all. An unknown hash logs a warning and starts with `quiet`. |
| `Styles` | `null` | Array of the hashes a user may choose from, in this order. `null` -> every style. One entry -> no choice is shown. |

With more than one style on offer, the popup of the [topbar button](views.md) gets a "Style" row, and the `Theme-StyleSelect` view is registered for a place of your own. The user's choice is saved together with theme, mode and scale.

## The Styles That Come With It

| Hash | Name | What it looks like |
|---|---|---|
| `quiet` | Quiet | Calm and roomy: the computer's own type, thin lines and a soft light behind the page. Every other style starts from it. |
| `journal` | Journal | Like a printed page: a book face for headings, text and writing, square corners, lines in place of boxes. |
| `compact` | Compact | Much on one screen: small type, low rows, every area with its own ground and line. |
| `soft` | Soft | Round and friendly: larger type, large touch areas, areas as cards on a tinted ground. |

## How Far the Look Reaches

Everything in this table follows the style, on every page, without a setting in the module that draws it:

| Module | What follows the style |
|---|---|
| The page itself | Text, headings, links, fields and lines that no other CSS has touched |
| [pict-section-recordset](https://fable-retold.github.io/pict-section-recordset/) | Lists with their search, filters, pages and choice of columns; record pages with their buttons and tabs; the pages that change many records at once |
| [pict-section-form](https://fable-retold.github.io/pict-section-form/) | Fields, their names and descriptions, tables of fields |
| [pict-section-picker](https://github.com/fable-retold/pict-section-picker) | The field, its window and what was chosen |
| [pict-section-login](https://fable-retold.github.io/pict-section-login/) | The card with the sign-in form |
| [pict-section-navigation](https://github.com/fable-retold/pict-section-navigation) | The menu on the side, cards, list and search window |
| [pict-section-modal](https://fable-retold.github.io/pict-section-modal/) | Windows, menus, messages and hints |
| [pict-section-content](https://fable-retold.github.io/pict-section-content/), [pict-section-markdowneditor](https://fable-retold.github.io/pict-section-markdowneditor/) | Text to read and text to write |
| This module | The theme window and its controls |

What a module paints itself does not follow it: charts, diagrams, drawings and code. Neither does a view of your own, until it uses the [building blocks](#building-blocks).

### On Paper

A printed page shows the work and nothing else. The bar on top, the list on the side, tools, buttons and search stay away, text is black on white in every theme, and what is longer than the screen is printed to its end. A chart is a picture and keeps the colors of the screen, so print it from a light theme.

This works in a frame made of `pict-ui-work` and `pict-ui-main`, and in the shell of `pict-section-modal`, whose panels stay away too. A third part in `pict-ui-work`, such as a card that lies over the list, is printed below the main part. What stands around either frame gives way. A frame of your own has to open itself: `@media print { .my-frame { height: auto; overflow: visible; } }`.

To print one of the parts that stay away:

```css
@media print {
	.my-app .pict-ui-side { display: flex; }
}
```

## Colors That Go With Them

Styles work with every theme in the catalog. Seven palettes are included that were made for them. Each has a light and a dark mode, and in each of them text can be read on every ground it stands on. They are not registered by default:

```javascript
const libPictSectionTheme = require('pict-section-theme');

libPictSectionTheme.Palette.entries().forEach((pEntry) => libPictSectionTheme.Catalog.register(pEntry));
```

Do this before `addProvider`. The hashes are `midnight`, `paper`, `slate`, `dusk`, `aurora`, `dawn` and `deep`.

### A Palette of Your Own

A palette is two hues and how strong they are. The lightness of every role is fixed, so a new palette can be read as well as the others:

```javascript
libPictSectionTheme.Catalog.register(libPictSectionTheme.Palette.entry(
	{ Hash: 'moss', Name: 'Moss', Hue: 140, Chroma: 0.02, AccentHue: 150, AccentChroma: 0.11 }));
```

`Hue` and `Chroma` color the surfaces (chroma from 0, which is grey, to about 0.04), `AccentHue` and `AccentChroma` the buttons, links and marks (to about 0.15). `GlowHue` is the hue of the second light behind the page.

### Colors That a User Picked

`createFromColors` makes a whole theme with one mode from three colors. A color that could not be read on the background is moved until it can:

```javascript
let tmpBundle = libPictSectionTheme.Palette.createFromColors(
	{
		Hash:       'mine',
		Name:       'Mine',
		Background: '#12161f',
		Text:       '#e8edf5',
		Accent:     '#6ea8fe',
		Image:      '/pictures/lake.jpg'    // optional: a picture behind the page
	});

this.pict.providers.Theme.registerTheme(tmpBundle);
this.pict.providers.Theme.applyTheme('mine');
```

## Building Blocks

Classes for the parts most applications have. They hold no color, size or typeface of their own, so they follow the style and the theme:

| Class | For |
|---|---|
| `pict-ui-bar`, `pict-ui-wordmark`, `pict-ui-nav` | The bar on top: name, places to go |
| `pict-ui-work` with `pict-ui-side` and `pict-ui-main` | A list on the side and what was chosen in it next to it |
| `pict-ui-side-head`, `pict-ui-head`, `pict-ui-tools`, `pict-ui-divider`, `pict-ui-space` | Heads and rows of tools in them |
| `pict-ui-item`, `pict-ui-item-name`, `pict-ui-item-detail` | An entry of a list |
| `pict-ui-button`, with `--primary`, `--quiet`, `--danger`, `--icon` | Buttons |
| `pict-ui-segments` | A few buttons of which one is on |
| `pict-ui-field`, `pict-ui-form-row`, `pict-ui-form-error` | Fields: on an `<input>`, or around one with an icon |
| `pict-ui-panel`, `pict-ui-popup` | A card, a window |
| `pict-ui-title`, `pict-ui-label`, `pict-ui-small`, `pict-ui-key` | Text |
| `pict-ui-tag`, with `--accent`, `--success`, `--warning`, `--danger` | A small mark |
| `pict-ui-empty` | What stands where nothing is yet |

What is chosen is read from ARIA attributes, so what looks chosen is also read out as chosen: `aria-current` on an entry or a place, `aria-pressed` on a button.

```html
<div class="pict-ui-work" data-show="main">
	<nav class="pict-ui-side" aria-label="Notes">
		<div class="pict-ui-side-head">
			<h2 class="pict-ui-label">Notes</h2>
			<button class="pict-ui-button" type="button">{~I:Plus~} New</button>
		</div>
		<a class="pict-ui-item" href="#/Notes/1" aria-current="page">
			<span class="pict-ui-item-name"><span>Garden plan</span></span>
			<span class="pict-ui-item-detail">Two raised beds by the wall</span>
		</a>
	</nav>
	<section class="pict-ui-main">
		<div class="pict-ui-head"><h1 class="pict-ui-title">Garden plan</h1></div>
	</section>
</div>
```

On a phone the list and the work take turns: `data-show` on `pict-ui-work` says which of the two is there, `side` or `main`.

## Your Own CSS Wins

The look comes first in the CSS cascade, and its rules are as weak as they can be:

- **Page, text, plain elements and forms** weigh nothing. Any rule of an application or a section wins over them.
- **Building blocks** weigh one class. A class of the application wins, because it comes later.
- **Rules for other sections** weigh one class more than the section's own. To change something there, add a class of your own container: `.my-app .pict-content h1 { ... }`.
- **The cells of a list** have a look in their markup, so there the style needs `!important`, and so do you: `.my-app td { padding: 2px !important; }`. A cell from a template of your own stays as you wrote it.

Use the variables in your own CSS, and it follows the user's choice too:

```css
.my-card {
	padding: calc(var(--theme-spacing-unit) * 4);
	border-radius: var(--theme-radius-panel);
	font-size: var(--theme-typography-size-md);
	background: var(--theme-color-background-panel);
}
```

## A Style of Your Own

A style is plain data. It lists only what differs from the one in `BasedOn` (`quiet` when nothing is named):

```javascript
this.pict.addProvider('Theme-Section',
	{
		ApplyDefault: 'retold-default',
		Style:
		{
			Hash:        'field',
			Name:        'Field',
			Description: 'Large areas for gloves and sunlight.',
			BasedOn:     'soft',
			Tokens:
			{
				Spacing: { Unit: '6px' },
				Size:    { Control: '46px' }
			}
		},
		Styles: ['field', 'quiet']
	}, libPictSectionTheme);
```

More than one: call `libPictSectionTheme.Style.register(...)` for each before `addProvider`.

A token becomes a variable with its name in small letters: `Size.Control` is `--theme-size-control`. The complete list with every value is `source/styles/quiet.json`. These change the most:

| Token | In `quiet` | What it does |
|---|---|---|
| `Spacing.Unit` | `4px` | All other spacing is a multiple of it |
| `Size.Control` | `32px` | Height of buttons and fields |
| `Size.Bar`, `Size.Side`, `Size.Gap` | `62px`, `250px`, `0px` | Height of the bar on top, width of the list on the side, gap between areas |
| `Radius.Control`, `Field`, `Item`, `Panel`, `Tag` | `8px`, `8px`, `8px`, `12px`, `999px` | Corners |
| `Typography.Family.Sans`, `Serif`, `Mono` | the computer's own | The three faces |
| `Typography.Family.Heading`, `Item`, `Label`, `Reading`, `Editor`, `Wordmark` | one of the three | Which face stands where |
| `Typography.Size.MD`, `Title`, `Reading`, `Editor` | `14px`, `21px`, `15px`, `13.5px` | Sizes of type |
| `Field.Size`, `Field.Placeholder` | `14px`, between two theme colors | Size of the text in a field, color of the hint in an empty one |
| `Surface.*`, `Button.*`, `Field.*`, `Selected.*`, `Item.*` | | Grounds, lines and marks, made from the theme's colors |

## Change It While Running

```javascript
const libThemeStyle = require('pict-section-theme').Style;

libThemeStyle.applyStyle('journal');      // returns the hash of the style that is active now
libThemeStyle.getActive();                // 'journal', or null without styles
libThemeStyle.list();                     // [{ Hash, Name, Description, BasedOn, Tokens }, ...]
libThemeStyle.onChange((pNew, pOld) => { /* ... */ });   // returns a function that stops listening
libThemeStyle.clear();                    // take the style away again
```

`applyStyle` only does something useful after the section was added with a `Style`, because that is what puts the look into the page.

## Text to Read and Text to Write

With a style on, text from pict-section-content and the preview of the editor get the reading size, line height and face of the style.

The editor colors its text itself. Set its own option [`EnableThemeColors`](https://fable-retold.github.io/pict-section-markdowneditor/) as well, so that text, links, marks and the cursor take their colors from the theme:

```javascript
{ EnableThemeColors: true }
```

## What Older Themes Do Not Define

Many themes in the catalog are older than styles and lack some colors that the look needs. It makes those from the ones a theme does have, for instance the color of a selected row from the one of a row under the pointer. A theme that defines the color itself always wins.

What is chosen stands on `Background.Selected`, with the theme's normal text on it. A theme that made this color for white text names a softer one, `Background.SelectedSoft`.

Text on the brand color, and on the red of a button that deletes, is black or white, whichever can be read there: the contrast is 4.5 or more on every color. A theme that has `Text.OnBrand` decides that itself.

On phones, fields and the editor get type of at least 16 pixels, because a phone zooms into the page when a field with smaller type gets the cursor.
