'use strict';

// Colour rules for the Lawn window. No Electron in here, so the same file runs
// under node --test and loads straight into the page.

function normaliseHex(input) {
  if (typeof input !== 'string') return null;
  let value = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    value = value
      .split('')
      .map((character) => character + character)
      .join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(value)) return null;
  return '#' + value.toLowerCase();
}

function parseHex(input) {
  const hex = normaliseHex(input);
  if (!hex) return null;
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

function clampChannel(value) {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(255, number));
}

function toHex(colour) {
  if (!colour || typeof colour !== 'object') return null;
  const parts = [colour.r, colour.g, colour.b].map(clampChannel);
  return '#' + parts.map((part) => part.toString(16).padStart(2, '0')).join('');
}

function channelLuminance(channel) {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
}

function relativeLuminance(input) {
  const rgb = parseHex(input);
  if (!rgb) return null;
  return (
    0.2126 * channelLuminance(rgb.r) +
    0.7152 * channelLuminance(rgb.g) +
    0.0722 * channelLuminance(rgb.b)
  );
}

function contrastRatio(first, second) {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  if (a === null || b === null) return null;
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

// WCAG 2.1: 3 for large text, 4.5 for normal text, 7 for the strict level.
function wcag(ratio) {
  if (typeof ratio !== 'number' || !Number.isFinite(ratio)) return null;
  return {
    aaLarge: ratio >= 3,
    aaNormal: ratio >= 4.5,
    aaaLarge: ratio >= 4.5,
    aaaNormal: ratio >= 7,
  };
}

function mix(first, second, weight) {
  const a = parseHex(first);
  const b = parseHex(second);
  if (!a || !b) return null;
  const amount = Math.max(0, Math.min(1, Number(weight) || 0));
  return toHex({
    r: a.r + (b.r - a.r) * amount,
    g: a.g + (b.g - a.g) * amount,
    b: a.b + (b.b - a.b) * amount,
  });
}

// A strip of the same colour, lighter on the left and darker on the right, with
// the colour itself in the middle.
function scale(input, count) {
  const base = normaliseHex(input);
  if (!base) return [];
  const requested = Number(count);
  const total = Number.isFinite(requested) ? Math.max(3, Math.min(15, Math.round(requested))) : 11;
  const middle = (total - 1) / 2;
  const strip = [];
  for (let index = 0; index < total; index += 1) {
    if (index === middle) {
      strip.push(base);
    } else if (index < middle) {
      strip.push(mix(base, '#ffffff', ((middle - index) / middle) * 0.88));
    } else {
      strip.push(mix(base, '#000000', ((index - middle) / middle) * 0.82));
    }
  }
  return strip;
}

// Black or white, whichever is easier to read on that background.
function bestTextColor(background) {
  const ratioWithBlack = contrastRatio(background, '#000000');
  const ratioWithWhite = contrastRatio(background, '#ffffff');
  if (ratioWithBlack === null || ratioWithWhite === null) return null;
  return ratioWithWhite >= ratioWithBlack ? '#ffffff' : '#000000';
}

const api = {
  normaliseHex,
  parseHex,
  toHex,
  relativeLuminance,
  contrastRatio,
  wcag,
  mix,
  scale,
  bestTextColor,
};

if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof window !== 'undefined') window.lawn = api;
