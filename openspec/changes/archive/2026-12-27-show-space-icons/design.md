# Space icon picker

## Context

The editor uses native text options and a platform arrow. The Rail already renders the same eight validated keys through BB's icon component.

## Goals / Non-Goals

Match the Rail, keep the trigger compact and give the arrow room. Preserve all eight original choices, the storage format, draft ownership and save operation.

## Decisions

Use the existing BB dropdown with a six-column grid of 48 named menu items. Group related icons in rows. Constrain the desktop menu to the height BB provides and allow vertical scrolling on short screens. Use the existing compact sheet on phones. A native select with a decorative overlay would leave text in the expanded options. Use the same icon component for the trigger, chevron and choices. Apply equal horizontal padding. Indicate the checked item visually and to screen readers.

Group Home and the named destinations inside the existing Rail scroll area. Give the group a thin rounded border using the same theme color as inactive icons. Keep selection and focus on the original buttons. Leave retry and other actions outside. Omit the frame when the Rail has no spaces to show.

## Risks / Trade-offs

The BB radio group omits compact content. Use ordinary responsive items with radio semantics and test both layouts. Validate the same 48 built-in keys on the client and server. Older versions only understand the original eight keys. Before downgrading, switch any new selections back to an original icon.
