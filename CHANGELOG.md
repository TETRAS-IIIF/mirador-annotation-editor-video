# Changelog

Entries types:

- `ADDED` for new features.
- `CHANGED` for changes in existing functionality.
- `DEPRECATED` for soon-to-be removed features.
- `REMOVED` for now removed features.
- `FIXED` for any bug fixes.
- `SECURITY` to invite users to upgrade in case of vulnerabilities.
- `CHORE` for maintenance tasks.

## [Unreleased]

## [1.7.1]

- MERGE : MAE main + https://github.com/TETRAS-IIIF/mirador-annotation-editor/pull/287 (keep bodies the editor doesn't manage). MAE main brings 1.5.0: dompurify 3.5.1 (https://github.com/TETRAS-IIIF/mirador-annotation-editor/pull/285); react-konva was already kept on 19.2.x in 1.6.3
- FIXED : Saving an annotation edited in the editor keeps the bodies the editor doesn't manage (an `assessing` note, `linking` sources, a second text body, ...) in the multiple-body template, which annotations written outside the editor (such as assistant drafts) open in, video time ranges included. They used to be dropped, as `body` was rebuilt from the text body and tags only. The drawing, image, network and manifest templates keep their single body object as it is. The managed bodies come first, then the kept ones in their original order (https://github.com/TETRAS-IIIF/mmu-agents-backend/issues/43)
- SECURITY : dompurify updated to 3.5.1, bundled in the published files

## [1.7.0]

- MERGE : MAE main after 1.4.1 (drafts footer no longer covers the annotation list: https://github.com/TETRAS-IIIF/mirador-annotation-editor/pull/280)
- FIXED : The drafts footer ("N drafts, Reject all, Accept all") no longer covers the annotation list: it sits under the list, sticky at the bottom of the companion window with an opaque background. In a narrow window its text and buttons no longer wrap word by word (the buttons move to a second line together), and in book view it is shown once, under the last canvas
- ADDED : Video/audio time range: big "Set start here" / "Set end here" buttons take the playhead time (keys I / O, ignored while typing in a field), to the millisecond instead of whole seconds. A "Precise time" switch shows a milliseconds field; by default the fields stay hours / minutes / seconds. Up / Down arrows in a time field nudge the time by 0.1 s (Shift: 1 s)
- CHANGED : Time fields apply what is typed on Enter or when leaving the field, and seek the player once; dragging the slider no longer seeks on every move, only on release. Video seeking from the time inputs now actually reaches the player
- FIXED : Start and end are kept inside the media duration (the end field had no limit) and never inverted: moving the start past the end pushes the end, moving the end before the start pulls the start. Time labels are translated (English, French)
- CHANGED : A new video annotation ends at the media duration to the millisecond, instead of the duration floored to the second (the last second fraction was left out)
- MERGE : MAE main after 1.4.1, up to #284 (editor keys, undo/redo, duplicate, next/previous, creator name, AI draft labels, review words: https://github.com/TETRAS-IIIF/mirador-annotation-editor/pull/281, https://github.com/TETRAS-IIIF/mirador-annotation-editor/pull/282, https://github.com/TETRAS-IIIF/mirador-annotation-editor/pull/283, https://github.com/TETRAS-IIIF/mirador-annotation-editor/pull/284)
- CHANGED : Same review words as Mirador Multi User. French: "Suggestion de l’IA" (was "Suggérée par l’IA"), "Modifier" (was "Éditer"), "Enregistrer" (was "Sauvegarder"). The drafts footer shows Accept all before Reject all, as every review view does. A test checks that every English string has a French one with the same {{variables}}
- CHANGED : Clearer AI wording. A draft's badge in the annotation list and the editor banner say "Suggested by AI (<model>), not yet checked" (the model when known) instead of "DRAFT · AI" / "Suggested by <model>". A published annotation whose content records a reviewer (`reviewedBy`, with `lastReviewed`, as written by Mirador Multi User when a draft is accepted) shows "Suggested by AI (<model>) · Checked by <name>" under its text (just "Checked by <name>" without a `generator`)
- ADDED : "Reject all" and "Accept all" in the drafts footer ask for confirmation first, in a dialog stating how many drafts they affect (Cancel is focused; Escape cancels). Single Accept / Reject are unchanged
- ADDED : Tool keys in the annotation editor: V select, R rectangle, C circle (ellipse in the drawing mode), P polygon, F freehand, T text. Each tool button shows a label under its icon and its key in the tooltip. Keys are ignored while typing in a field
- ADDED : Freehand tool button. FIXED : freehand drawing, which failed on the first mouse move
- ADDED : Undo / redo of drawing changes (Ctrl+Z, Ctrl+Shift+Z or Ctrl+Y, and Undo / Redo buttons), up to 50 steps
- ADDED : Duplicate the selected shape (Ctrl+D or the Duplicate button), and Duplicate annotation in the annotation list
- ADDED : Next / previous annotation of the visible canvases (J / K, and Previous / Next buttons under the annotation list), off while an editor is open
- ADDED : Save and create next button in the editor footer
- CHANGED : Enter saves only a note, text or tag annotation that has a target and some content, and otherwise says what is missing. The Save button is unchanged
- FIXED : An annotation whose `creator` (or `lastEditor`) is an object such as `{ type: "Person", name: "…" }`, or an array, shows the name instead of "[object Object]"
- FIXED : A key MAE uses no longer also acts in OpenSeadragon when its canvas has the focus (R rotating, F flipping, A panning, J/K changing page): MAE cancels OpenSeadragon's action through its `canvas-key` event. Keys MAE doesn't use in the current state (R without an open editor) still go to OpenSeadragon
- CHANGED : Hotkeys no longer fire with Ctrl or Alt held (except their own Ctrl combinations), so Ctrl+V, Ctrl+A and the like keep their usual meaning

## [1.6.3]

- FIXED : react-konva is kept on 19.2.x (`~19.2.7`). 1.6.2 was built with react-konva 19.3.2, which is bundled in `dist` and refuses to start with React 19.2 ("react-konva requires React 19.3 or later"), so apps on React 19.2 (MMU) crashed at load. react-konva 19.2 runs on any React 19

## [1.6.2]

- MERGE : MAE main after 1.4.1 (draft actions inside the list item: https://github.com/TETRAS-IIIF/mirador-annotation-editor/pull/279)
- CHANGED : Draft actions in the annotation list sit inside the draft's own item, after its text: the item gets a left border and a light tint in the draft color, and Accept / Reject are check / cross icon buttons (tooltips "Accept (publish)" / "Reject (delete)", labels naming the annotation). They used to be a bar outside the item, below its divider, which read as belonging to the next annotation
- ADDED : The demo marks annotations with `"x-status": "draft"` as drafts

## [1.6.1]

- MERGE : MAE main after 1.4.1 (overlay tool bar Grid props: TETRAS-IIIF/mirador-annotation-editor#278)
- FIXED : MUI 9: the overlay tool bar no longer passes Grid's legacy `item` / `xs` props, which reached the DOM. MUI 7 already ignored them, so the layout is unchanged

## [1.6.0]

- MERGE : MAE main after 1.4.1 (MUI 9 layout props, hotkey hints: TETRAS-IIIF/mirador-annotation-editor#277)
- CHANGED : Runs on mirador-video 4.3 / MUI 9. The peer range stays `mirador-video@^4.2.1`: 4.2 / MUI 7 still works
- FIXED : MUI 9: MAEV's own forms (video time range, drawing, image, network, manifest link) no longer pass Grid's legacy `item` / `xs` props, which MUI 9 sends to the DOM. MUI 7 already ignored them, so the layout is unchanged
- FIXED : MUI 9: layout props (`alignItems`, `justifyContent`, `padding`) moved into `sx` in the draft actions, the annotation form header and footer, and the unsupported-media panel; they were reaching the DOM
- FIXED : Hotkey hints in tooltips render as `<kbd>` (they rendered an unknown `<hotkey>` element)
- MERGE : MAE 1.4.1 and MAE main (draft annotations, #196 upstream fixes)
- CHANGED : Templates now come from MAE's template registry. MAEV's image, drawing and manifest-link templates are registered in it, and the template picker offers the same templates per media as before (tag stays hidden). Annotations saved by earlier versions open and save exactly as before (`__tests__/templateBackwardCompat.test.js`)
- SECURITY : The current note shown in the template merge dialog is sanitized too
- ADDED : Draft annotations (`annotations.draftMarker`): badge and Accept / Reject in the annotation list, Accept all / Reject all, editor banner; Save publishes a draft. Drafts without `maeData` open in the regular editor

- FIXED : Compatibility with Mirador 4.3 / MUI 9 (#273). Drop the `@mui/system` peer dependency so the MUI version follows Mirador's (MUI 7 for Mirador 4.2.x, MUI 9 for Mirador 4.3+)
- SECURITY : Sanitize comment-template HTML before rendering it in the merge-confirmation dialog (stored XSS) (#196)
- ADDED : Ask for confirmation before deleting an annotation, from the Delete/Backspace hotkey and the annotation list (#196)
- ADDED : Export `convertIIIFAnnoToMaeData` from the package entry point (#196)
- ADDED : `build:watch` npm script (#196)
- CHANGED : `react-redux` is now a peer dependency (`^8 || ^9`, same as Mirador) instead of being bundled (#196)
- CHANGED : Annotation template files grouped under `src/annotationForm/templates/` (`builtin/`, `examples/`, `templateComponents/`, `kit.js`, `registry.jsx`) (#196)
- CHANGED : `LocalStorageAdapter.all()` adds `maeData` to annotations not created through MAE so they are editable (#196)
- FIXED : Backspace/Delete typed in a text field no longer deletes the selected shape (#196)
- FIXED : Saga-only plugin no longer enters Mirador's Window render chain (#196)
- FIXED : `CanvasListItem` forwarded ref lost by `withTranslation()` (MUI focus warning, `t` prop leaked onto `<li>`) (#196)
- FIXED : `types` condition added to the package `exports` map (#196)
- FIXED : Wrong `toolState` / `selectedShapeId` prop types (#196)
- REMOVED : Unused `AdvancedAnnotationEditor` component (#196)

## [ 1.5.1]

- MERGE : MAE 1.3.3
- CHORE : mirador-video 4.2.1 support
- CHANGED : merge branch jerry-hotfix 

## [ 1.5.0]

- MERGE : MAE 1.3.2

## [ 1.3.1]

- CHORE : support for Mirador video 4.1.1
- SECURITY update npm deps

## [ 1.3.0]

- MERGE : MAE 1.3.0
- CHORE : support for Mirador vidéo 4.1.0

## [ 1.2.17]

- MERGE : MAE 1.2.5
- SECURITY update npm deps


## [ 1.2.16]

- MERGE : MAE 1.2.4
- SECURITY update npm deps

## [ 1.2.15]

- MERGE : MAE 1.2.3
- FIXED : exports in package.json

## [ 1.2.12 ]

- MERGE : MAE 1.2.2
- SECURITY update npm deps

## [ 1.2.11 ]

- FIXED : resize image in image template

## [ 1.2.6 - 1.2.10 ]

- MERGE : MAE 1.2.1 (Probably a breaking change, I keep 1.2.x notation here to have coherent notation between MAE and MAEV)

## [ 1.2.5 ]

- MERGE : MAE 1.1.5

## [ 1.2.4 ]

- MERGE : MAE 1.1.4

## [1.3.3 ]

- SECURITY : Update dependencies to fix vulnerabilities
- FIXED : Fix white background on generated annotation
- FIXED : Polygon tools

## [1.3.2 ]

- SECURITY : Update dependencies to fix vulnerabilities

## [ 1.3.1 ]

- SECURITY : Update dependencies to fix vulnerabilities
- REMOVED : Draftsj deps removed from package.json

## [ 1.2.3 ]

- MERGE : MAE 1.1.3

## [ 1.1.7]

- MERGE : MAE 1.1.2

## [ 1.1.6]

- MERGE : MAE 1.0.88
