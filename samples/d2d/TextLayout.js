"use strict";

// Persistent DirectWrite layout: resize it, do not recreate it in on_paint.
window.DrawMode = 1;

const BG = 0xFF171B24;
const TEXT = 0xFFF0F2F6;
const MUTED = 0xFFAEB9CB;
const SELECTED = 0x994F85D4;
const CARET = 0xFFFFC86A;
const MARGIN = 22;
const BODY_TOP = 74;

const font = d2d.Font("Segoe UI", 17, 0);
const captionFont = d2d.Font("Segoe UI", 12, 0);

const text =
    "D2DTextLayout creates a native DirectWrite layout once and reuses it across paint calls. " +
    "Resizing changes MaxWidth without rebuilding the text from JavaScript.\n\n" +
    "Drag across these words to select a range. Click to position a caret. " +
    "Press W to toggle wrapping, A to cycle alignment, or L to change line spacing.\n\n" +
    "HitTestPoint maps mouse coordinates to text positions; HitTestTextPosition returns " +
    "the caret geometry; HitTestTextRange provides one or more rectangles for the selection.";

const layout = d2d.TextLayout(text, font, 400, 4096);
let ww = 400;
let wh = 280;
let anchor = 0;
let caret = 0;
let dragging = false;
let selectionRects = [];
let caretMetrics = layout.HitTestTextPosition(0, false);
let lineSpacingUniform = false;

function refreshGeometry() {
    const begin = Math.min(anchor, caret);
    const length = Math.abs(anchor - caret);
    selectionRects = length ? layout.HitTestTextRange(begin, length) : [];
    caretMetrics = layout.HitTestTextPosition(caret, false);
}

function on_size(width, height) {
    ww = width;
    wh = height;
    layout.MaxWidth = Math.max(1, width - MARGIN * 2);
    refreshGeometry();
}

function hitPosition(x, y) {
    const hit = layout.HitTestPoint(x - MARGIN, y - BODY_TOP);
    return Math.min(text.length, hit.TextPosition + (hit.IsTrailingHit ? hit.Length : 0));
}

function on_mouse_lbtn_down(x, y) {
    if (y < BODY_TOP) return;
    anchor = caret = hitPosition(x, y);
    dragging = true;
    refreshGeometry();
    window.Repaint();
}

function on_mouse_move(x, y) {
    if (!dragging) return;
    const position = hitPosition(x, y);
    if (caret === position) return;
    caret = position;
    refreshGeometry();
    window.Repaint();
}

function on_mouse_lbtn_up() {
    dragging = false;
}

function on_key_down(vkey) {
    if (vkey === 0x57) { // W: wrapping
        layout.WordWrapping = layout.WordWrapping === 0 ? 1 : 0;
    }
    else if (vkey === 0x41) { // A: leading / trailing / center
        layout.TextAlignment = (layout.TextAlignment + 1) % 3;
    }
    else if (vkey === 0x4C) { // L: default / uniform line spacing
        lineSpacingUniform = !lineSpacingUniform;
        layout.SetLineSpacing(lineSpacingUniform ? 1 : 0, lineSpacingUniform ? 27 : 0, lineSpacingUniform ? 20 : 0);
    }
    else return;
    refreshGeometry();
    window.Repaint();
}

function on_paint(gr) {
    gr.FillSolidRect(0, 0, ww, wh, BG);
    gr.DrawText("DirectWrite text layout", captionFont, TEXT, MARGIN, 10, ww - 2 * MARGIN, 23, 0);
    gr.DrawText("Drag to select  |  W: wrap  A: align  L: spacing", captionFont, MUTED,
        MARGIN, 37, ww - 2 * MARGIN, 24, 0);

    gr.PushClip(MARGIN, BODY_TOP, Math.max(0, ww - 2 * MARGIN), Math.max(0, wh - BODY_TOP - 10));
    for (const region of selectionRects) {
        gr.FillSolidRect(MARGIN + region.Left, BODY_TOP + region.Top,
            region.Width, region.Height, SELECTED);
    }
    gr.DrawTextLayout(layout, MARGIN, BODY_TOP, TEXT);
    if (!dragging && anchor === caret) {
        gr.DrawLine(MARGIN + caretMetrics.X, BODY_TOP + caretMetrics.Y,
            MARGIN + caretMetrics.X, BODY_TOP + caretMetrics.Y + caretMetrics.Height,
            1, CARET);
    }
    gr.PopClip();
}
