'use strict';

const test = require('node:test');
const assert = require('node:assert');
const lawn = require('../lib/lawn.js');

test('hex input is normalised, bad input is refused', () => {
  assert.strictEqual(lawn.normaliseHex('#ABC'), '#aabbcc');
  assert.strictEqual(lawn.normaliseHex('ff8800'), '#ff8800');
  assert.strictEqual(lawn.normaliseHex('  #FF8800 '), '#ff8800');
  assert.strictEqual(lawn.normaliseHex('#ff88'), null);
  assert.strictEqual(lawn.normaliseHex('not a colour'), null);
  assert.strictEqual(lawn.normaliseHex(''), null);
  assert.strictEqual(lawn.normaliseHex(null), null);
});

test('hex and channels round trip', () => {
  assert.deepStrictEqual(lawn.parseHex('#0a1b2c'), { r: 10, g: 27, b: 44 });
  assert.strictEqual(lawn.toHex({ r: 10, g: 27, b: 44 }), '#0a1b2c');
  assert.strictEqual(lawn.toHex({ r: 300, g: -4, b: 12.6 }), '#ff000d');
});

test('luminance of the ends is 0 and 1', () => {
  assert.strictEqual(lawn.relativeLuminance('#000000'), 0);
  assert.strictEqual(lawn.relativeLuminance('#ffffff'), 1);
  assert.strictEqual(lawn.relativeLuminance('nope'), null);
});

test('contrast of black on white is the full 21', () => {
  assert.strictEqual(lawn.contrastRatio('#000000', '#ffffff'), 21);
  assert.strictEqual(lawn.contrastRatio('#ffffff', '#000000'), 21);
  assert.strictEqual(lawn.contrastRatio('#777777', '#ffffff'), 4.48);
  assert.strictEqual(lawn.contrastRatio('#000', '#000'), 1);
  assert.strictEqual(lawn.contrastRatio('#000', 'zzz'), null);
});

test('wcag levels follow the 3 / 4.5 / 7 thresholds', () => {
  assert.deepStrictEqual(lawn.wcag(2.9), {
    aaLarge: false,
    aaNormal: false,
    aaaLarge: false,
    aaaNormal: false,
  });
  assert.deepStrictEqual(lawn.wcag(3), {
    aaLarge: true,
    aaNormal: false,
    aaaLarge: false,
    aaaNormal: false,
  });
  assert.deepStrictEqual(lawn.wcag(4.5), {
    aaLarge: true,
    aaNormal: true,
    aaaLarge: true,
    aaaNormal: false,
  });
  assert.deepStrictEqual(lawn.wcag(7), {
    aaLarge: true,
    aaNormal: true,
    aaaLarge: true,
    aaaNormal: true,
  });
  assert.strictEqual(lawn.wcag('x'), null);
});

test('mixing walks from one colour to the other and stops at both ends', () => {
  assert.strictEqual(lawn.mix('#000000', '#ffffff', 0), '#000000');
  assert.strictEqual(lawn.mix('#000000', '#ffffff', 1), '#ffffff');
  assert.strictEqual(lawn.mix('#000000', '#ffffff', 0.5), '#808080');
  assert.strictEqual(lawn.mix('#000000', '#ffffff', 5), '#ffffff');
  assert.strictEqual(lawn.mix('#000000', 'zzz', 0.5), null);
});

test('the scale keeps the colour, gets darker to the right, and is all valid hex', () => {
  const strip = lawn.scale('#3b82f6');
  assert.strictEqual(strip.length, 11);
  assert.strictEqual(strip[5], '#3b82f6');
  assert.ok(strip.every((hex) => lawn.normaliseHex(hex) === hex));
  const luminance = strip.map((hex) => lawn.relativeLuminance(hex));
  for (let index = 1; index < luminance.length; index += 1) {
    assert.ok(luminance[index] <= luminance[index - 1], 'step ' + index + ' got lighter');
  }
  assert.strictEqual(lawn.scale('#3b82f6', 5).length, 5);
  assert.strictEqual(lawn.scale('#3b82f6', 2).length, 3);
  assert.deepStrictEqual(lawn.scale('nope'), []);
});

test('the text colour is the one that reads better', () => {
  assert.strictEqual(lawn.bestTextColor('#ffffff'), '#000000');
  assert.strictEqual(lawn.bestTextColor('#111111'), '#ffffff');
  assert.strictEqual(lawn.bestTextColor('#7f7f7f'), '#000000');
  assert.strictEqual(lawn.bestTextColor('zzz'), null);
});
