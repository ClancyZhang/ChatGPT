// Run: node test-starvision.cjs
// Optional: node test-starvision.cjs --artifacts tests/generated-starvision
// Pure, deterministic camera simulations. These are not real-phone validation.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const F = require('./tests/starvision-fixtures.cjs');

const networkForbidden = () => { throw new Error('Image recognition must never use the network'); };
const ctx = vm.createContext({ console, performance,
  fetch: networkForbidden, XMLHttpRequest: networkForbidden, WebSocket: networkForbidden,
  navigator: { sendBeacon: networkForbidden },
  localStorage: { setItem: networkForbidden }, indexedDB: { open: networkForbidden }
});
for (const name of ['pointing.js', 'starvision.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, name), 'utf8'), ctx);
const V = vm.runInContext('StarVision', ctx);
const width = 480, height = 360, focal = F.focal(width, height), truthFrame = F.camera(130, 43);
const stars = F.realCatalog().filter(s => s.mag <= 3.5 && s.v[2] > 0.14);
const prior = F.rotateFrame(truthFrame, [0.4, -0.6, 0.7], 5);
const base = { width, height, focal, frame: truthFrame, stars };
const cases = [];
function success(name, rendering, priorFrame = prior, suppliedStars = stars, suppliedFocal = rendering.focal, tolerances = {}) {
  cases.push({ name, rendering, frame: priorFrame, stars: suppliedStars, focal: suppliedFocal,
    expected: true, limits: { rotation: 0.35, rms: 1.5, focal: 0.015, ...tolerances } });
}
function failure(name, rendering, priorFrame = prior, suppliedStars = stars, suppliedFocal = rendering.focal) {
  cases.push({ name, rendering, frame: priorFrame, stars: suppliedStars, focal: suppliedFocal, expected: false });
}

success('real-catalog-heading-pitch-roll-bias', F.render(base));
success('real-catalog-outliers-hot-pixels-gradient', F.render({ ...base, seed: 310, noise: 3,
  gradient: 25, outliers: 8, hotPixels: 90 }), prior);
const omitted = F.visible(stars, truthFrame, focal, width, height).filter((_, i) => i % 3 === 0).map(s => s.id);
success('real-catalog-partial-occlusion', F.render({ ...base, seed: 817, missing: omitted, outliers: 4 }));
success('focal-length-plus-eight-percent', F.render({ ...base, focal: focal * 1.08 }), prior, stars, focal);
success('focal-length-minus-eight-percent', F.render({ ...base, focal: focal * 0.92 }), prior, stars, focal);
const portrait = F.camera(130, 43, 0), portraitPrior = F.rotateFrame(portrait, [0.1, 0.3, 0.9], 4);
success('portrait-centered-cover-crop', F.render({ ...base, width: 360, height: 480, frame: portrait,
  // A 640x480 sensor displayed in a 360x480 box retains its original focal
  // length after a centered horizontal crop. The long side is still 640.
  focal: F.focal(640, 480) }), portraitPrior);
const landscape = F.camera(130, 43, 90), landscapePrior = F.rotateFrame(landscape, [0.9, 0.2, -0.1], 4.5);
success('landscape-screen-rotation-ninety-degrees', F.render({ ...base, width: 640, height: 360,
  frame: landscape, focal: F.focal(640, 360) }), landscapePrior);
success('mild-optical-distortion', F.render({ ...base, distortion: 0.018, noise: 2 }), prior, stars, focal,
  { rotation: 0.5, rms: 1.7, focal: 0.025 });
const six = F.artificialStars([[72,76],[220,65],[392,110],[85,268],[240,285],[385,252]], truthFrame, focal, width, height);
success('six-well-spread-stars', F.render({ ...base, stars: six }), prior, six);

failure('black-frame', F.render({ ...base, stars: [], background: 0, gradient: 0, noise: 0 }));
failure('noise-only-frame', F.render({ ...base, stars: [], seed: 13, noise: 5 }));
failure('uniform-daylight-frame', F.render({ ...base, stars: [], background: 210, gradient: 20, noise: 2 }));
failure('fully-saturated-frame', F.render({ ...base, stars: [], background: 255, gradient: 0, noise: 0 }));
const transparent = F.render(base);
for (let i = 3; i < transparent.image.data.length; i += 4) transparent.image.data[i] = 0;
failure('transparent-stellar-pixels', transparent);
failure('underexposed-clouded-stars', F.render({ ...base, signal: 0.025, noise: 3, background: 22, gradient: 14 }));
failure('isolated-hot-pixels', F.render({ ...base, stars: [], hotPixels: 160 }));
failure('extended-lamps-and-trails', F.render({ ...base, stars: [], blobs: [
  { x: 95, y: 90, sx: 13 }, { x: 380, y: 80, sx: 20 },
  { x: 130, y: 260, sx: 25, sy: 2 }, { x: 350, y: 270, sx: 2, sy: 28 },
  { x: 240, y: 170, sx: 36 }, { x: 60, y: 180, sx: 9 }
] }));
failure('fewer-than-six-stars', F.render({ ...base, maxStars: 5 }));
failure('mirrored-camera-image', F.render({ ...base, mirror: true }));
failure('attitude-outside-search-prior', F.render(base), F.rotateFrame(truthFrame, [0, 0, 1], 45));
failure('focal-length-outside-search-range', F.render({ ...base, focal: focal * 1.3 }), prior, stars, focal);
const wrongTime = F.realCatalog('2026-12-15T18:00:00Z').filter(s => s.mag <= 3.5);
failure('incorrect-time-catalog', F.render(base), prior, wrongTime);

const collinear = F.artificialStars(Array.from({ length: 9 }, (_, i) => [70 + i * 42, 180]), truthFrame, focal, width, height);
failure('collinear-geometric-pattern', F.render({ ...base, stars: collinear }), prior, collinear);
const narrow = F.artificialStars([[75,178],[120,182],[165,178],[210,182],[255,178],[300,182],[345,178],[390,182]], truthFrame, focal, width, height);
failure('near-collinear-poor-spatial-spread', F.render({ ...base, stars: narrow }), prior, narrow);
const ambiguousPoints = [[80,70],[185,52],[315,80],[400,125],[95,240],[195,285],[300,250],[380,285],[235,158],[145,190]];
const originals = F.artificialStars(ambiguousPoints, truthFrame, focal, width, height, 910001);
const ambiguityRotation = F.rotation([0, 0, 1], 5);
const duplicates = originals.map(s => ({ ...s, id: s.id + 100, v: ambiguityRotation(s.v) }));
failure('two-equally-good-catalog-solutions', F.render({ ...base, stars: originals }),
  F.rotateFrame(truthFrame, [0, 0, 1], 2.5), [...originals, ...duplicates]);
for (const seed of [801, 2031, 4089]) failure('unrelated-lights-seed-' + seed,
  F.render({ ...base, stars: [], seed, outliers: 30, hotPixels: 20 }));

function reconstructionRms(result, sample, f) {
  const errors = sample.truth.map(p => {
    const q = F.project(p.v, result.frame, f * result.focalScale, sample.image.width, sample.image.height);
    return q ? (q.x - p.x) ** 2 + (q.y - p.y) ** 2 : Infinity;
  });
  return Math.sqrt(errors.reduce((sum, x) => sum + x, 0) / errors.length);
}
function checkFrame(frame) {
  for (const key of ['right', 'up', 'forward']) {
    assert.ok(frame?.[key]?.every(Number.isFinite), 'finite accepted camera basis');
    assert.ok(Math.abs(F.dot(frame[key], frame[key]) - 1) < 1e-6, 'unit accepted camera axis');
  }
  assert.ok(Math.abs(F.dot(frame.right, frame.up)) < 1e-6, 'orthogonal right/up');
  assert.ok(Math.abs(F.dot(frame.right, frame.forward)) < 1e-6, 'orthogonal right/forward');
  assert.ok(Math.abs(F.dot(frame.up, frame.forward)) < 1e-6, 'orthogonal up/forward');
  assert.ok(F.dot(F.cross(frame.right, frame.up), frame.forward) < -0.999999, 'rear-camera handedness');
}

const report = [];
const artifactIndex = process.argv.indexOf('--artifacts');
const artifactDir = artifactIndex < 0 ? null : path.resolve(process.argv[artifactIndex + 1] || 'tests/generated-starvision');
const onlyIndex = process.argv.indexOf('--only');
const only = onlyIndex < 0 ? null : process.argv[onlyIndex + 1];
if (artifactDir) fs.mkdirSync(artifactDir, { recursive: true });
let failed = 0;
for (const test of cases.filter(t => !only || t.name.includes(only))) {
  const { image } = test.rendering, beforePixels = Buffer.from(image.data), beforeStars = JSON.stringify(test.stars), beforeFrame = JSON.stringify(test.frame);
  const start = performance.now();
  let result;
  try {
    result = V.solve({ image, stars: test.stars, frame: test.frame, focal: test.focal });
    const durationMs = performance.now() - start;
    assert.equal(result.accepted, test.expected, test.name + ': unexpected decision (' + result.reason + ')');
    assert.ok(Number.isFinite(result.confidence) && result.confidence >= 0 && result.confidence <= 1, 'bounded heuristic confidence');
    assert.deepEqual(Buffer.from(image.data), beforePixels, 'recognition must not mutate the captured pixels');
    assert.equal(JSON.stringify(test.stars), beforeStars, 'recognition must not mutate the star catalog');
    assert.equal(JSON.stringify(test.frame), beforeFrame, 'recognition must not mutate the sensor prior');
    let rotationErrorDeg, independentRmsPx, focalRelativeError;
    if (result.accepted) {
      checkFrame(result.frame);
      assert.ok(result.inliers >= 6, 'at least six independent inliers');
      assert.ok(result.rmsPx <= 2.5, 'bounded fitted residual');
      assert.ok(result.focalScale >= 0.9 && result.focalScale <= 1.1, 'bounded focal correction');
      rotationErrorDeg = F.rotationError(result.frame, test.rendering.frame);
      independentRmsPx = reconstructionRms(result, test.rendering, test.focal);
      focalRelativeError = Math.abs(test.focal * result.focalScale / test.rendering.focal - 1);
      assert.ok(rotationErrorDeg < test.limits.rotation, 'recovered full rotation: ' + rotationErrorDeg + '°');
      assert.ok(independentRmsPx < test.limits.rms, 'held-out renderer reprojection: ' + independentRmsPx + 'px');
      assert.ok(focalRelativeError < test.limits.focal, 'recovered focal length: relative error ' + focalRelativeError);
      const truth = new Map(test.rendering.truth.map(p => [String(p.id), p]));
      for (const match of result.matches) {
        const expected = truth.get(String(match.id));
        assert.ok(expected, 'matched identity must be a rendered catalog star: ' + match.id);
        assert.ok(Math.hypot(match.x - expected.x, match.y - expected.y) < 2.5,
          'inlier centroid must agree with independent ground truth for HIP ' + match.id);
      }
    } else assert.equal(typeof result.reason, 'string', 'failure has an actionable reason code');
    const row = { name: test.name, passed: true, expectedAccepted: test.expected, accepted: result.accepted,
      reason: result.reason, confidence: result.confidence, inliers: result.inliers, rmsPx: result.rmsPx,
      rotationErrorDeg, independentRmsPx, focalRelativeError, durationMs: +durationMs.toFixed(2) };
    report.push(row);
    console.log('PASS ' + test.name + ': ' + JSON.stringify(row));
  } catch (error) {
    failed++;
    report.push({ name: test.name, passed: false, expectedAccepted: test.expected, accepted: result?.accepted, reason: result?.reason, error: error.message });
    console.error('FAIL ' + test.name + ': ' + error.message);
    if (result) console.error(JSON.stringify({ ...result, frame: undefined, matches: result.matches?.slice(0, 4) }));
  }
  if (artifactDir) F.writePNG(path.join(artifactDir, test.name + '.png'), image);
}

if (!only) {
  const healthy = F.render(base);
  const invalid = [
    { name: 'zero-size-image', image: { width: 0, height: 1, data: new Uint8ClampedArray(4) } },
    { name: 'nonfinite-size-image', image: { width: Infinity, height: 360, data: new Uint8ClampedArray(4) } },
    { name: 'mismatched-image-buffer', image: { width: 480, height: 360, data: new Uint8ClampedArray(16) } },
    { name: 'oversized-image', image: { width: 2049, height: 512, data: new Uint8ClampedArray(2049 * 512 * 4) } },
    { name: 'nonfinite-focal', focal: NaN },
    { name: 'zero-focal', focal: 0 },
    { name: 'negative-focal', focal: -100 },
    { name: 'nonfinite-pose', frame: { ...prior, forward: [NaN, 0, 1] } },
    { name: 'missing-pose-axis', frame: { forward: prior.forward } },
    { name: 'degenerate-pose', frame: { ...prior, up: prior.right } },
    { name: 'invalid-catalog', stars: [{ id: 1, mag: 1, v: [NaN, 0, 1] }] },
    { name: 'empty-catalog', stars: [] },
    { name: 'oversized-catalog', stars: Array.from({ length: 8193 }, (_, i) => ({ ...stars[0], id: i })) }
  ];
  for (const test of invalid) {
    try {
      const result = V.solve({ image: healthy.image, frame: prior, stars, focal, ...test });
      assert.equal(result.accepted, false, 'malformed data must fail closed');
      assert.ok(Number.isFinite(result.confidence) && result.confidence >= 0 && result.confidence <= 1);
      assert.equal(typeof result.reason, 'string');
      report.push({ name: test.name, passed: true, accepted: false, reason: result.reason });
      console.log('PASS ' + test.name + ': ' + result.reason);
    } catch (error) {
      failed++; report.push({ name: test.name, passed: false, error: error.message });
      console.error('FAIL ' + test.name + ': ' + error.message);
    }
  }
  try {
    const extracted = V.extract(healthy.image);
    assert.ok(extracted.points.length >= 12, 'extracts enough real synthetic stellar PSFs');
    const matched = healthy.truth.map(p => extracted.points.reduce((best, q) => Math.min(best, Math.hypot(q.x - p.x, q.y - p.y)), Infinity));
    const recovered = matched.filter(e => e < 1).length;
    assert.ok(recovered >= healthy.truth.length * 0.9, 'subpixel centroids for >=90% of isolated rendered stars');
    const options = { image: healthy.image, stars, frame: prior, focal };
    const first = V.solve(options), second = V.solve(options);
    assert.equal(first.accepted, true);
    assert.equal(JSON.stringify(first.frame), JSON.stringify(second.frame), 'deterministic solve');
    assert.equal(JSON.stringify(first.matches), JSON.stringify(second.matches), 'deterministic matches');
    report.push({ name: 'centroids-determinism-no-network', passed: true, recoveredCentroids: recovered, rendered: healthy.truth.length });
    console.log('PASS centroids-determinism-no-network: ' + recovered + '/' + healthy.truth.length + ' centroids within 1px');
  } catch (error) {
    failed++; report.push({ name: 'centroids-determinism-no-network', passed: false, error: error.message });
    console.error('FAIL centroids-determinism-no-network: ' + error.message);
  }
  try {
    const result = V.solve({ image: healthy.image, stars, frame: prior, focal, options: null });
    assert.equal(result.accepted, true, 'null optional options uses defaults');
    assert.ok(V.extract(healthy.image, null).points.length >= 12);
    report.push({ name: 'null-options-defaults', passed: true });
    console.log('PASS null-options-defaults');
  } catch (error) {
    failed++; report.push({ name: 'null-options-defaults', passed: false, error: error.message });
    console.error('FAIL null-options-defaults: ' + error.message);
  }
  try {
    const solved = F.rotateFrame(prior, [0.1, 0.9, -0.2], 3);
    const current = F.rotateFrame(prior, [0.5, -0.2, 0.3], 2);
    const expected = F.rotateFrame(current, [0.1, 0.9, -0.2], 3);
    const corrected = V.correctFrame(current, prior, solved);
    checkFrame(corrected);
    for (const key of ['right', 'up', 'forward']) for (let i = 0; i < 3; i++) {
      assert.ok(Math.abs(corrected[key][i] - expected[key][i]) < 1e-10, 'live correction composes a rigid world rotation');
    }
    assert.equal(V.correctFrame({ ...current, right: [NaN, 0, 0] }, prior, solved), null);
    report.push({ name: 'live-rigid-correction-composition', passed: true });
    console.log('PASS live-rigid-correction-composition');
  } catch (error) {
    failed++; report.push({ name: 'live-rigid-correction-composition', passed: false, error: error.message });
    console.error('FAIL live-rigid-correction-composition: ' + error.message);
  }
}
if (artifactDir) fs.writeFileSync(path.join(artifactDir, 'results.json'), JSON.stringify({
  type: 'synthetic-only', catalog: 'Bundled XHIP / d3-celestial',
  fixtureUTC: '2026-12-15T14:00:00Z', observer: { latitude: 39.9042, longitude: 116.4074 },
  realPhoneValidated: false, results: report
}, null, 2) + '\n');
console.log('\nSynthetic image recognition: ' + (report.length - failed) + '/' + report.length + ' checks passed. No real camera was used.');
if (failed) process.exitCode = 1;
