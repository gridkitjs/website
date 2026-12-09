import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  PayloadError,
  parseReleasePayload,
  parseSnapshotPayload,
} from "./gridkit-payload.mjs";

const SHA = "e3657a6aef2bbc917e78ef1a49bff4478595bd9d";
const MANIFEST_SHA = "73c067f64c5546c4da1fbd23c4f53bbbd7111034";
const EXPECTED = ["@gridkitjs/core", "@gridkitjs/react"];

/** @param {Record<string, unknown>} payload */
const json = (payload) => JSON.stringify(payload);

/**
 * Runs `parse` and returns the problems its `PayloadError` lists.
 *
 * @param {() => unknown} parse
 */
function problemsOf(parse) {
  try {
    parse();
  } catch (error) {
    assert.ok(error instanceof PayloadError);
    return error.message;
  }
  assert.fail("expected a PayloadError");
}

describe("parseReleasePayload", () => {
  const release = (/** @type {Record<string, unknown>} */ versions) =>
    json({ sha: SHA, versions, manifestSha: MANIFEST_SHA });

  test("keeps the site's packages and ignores the rest", () => {
    const { payload, ignored } = parseReleasePayload(
      release({
        "@gridkitjs/core": "0.21.0",
        "@gridkitjs/forms": "0.1.0",
        "@gridkitjs/react": "0.21.0",
        "@gridkitjs/forms-core": "0.1.0",
      }),
      EXPECTED,
    );
    assert.deepEqual(payload, {
      sha: SHA,
      versions: { "@gridkitjs/core": "0.21.0", "@gridkitjs/react": "0.21.0" },
      manifestSha: MANIFEST_SHA,
    });
    assert.deepEqual(ignored, ["@gridkitjs/forms", "@gridkitjs/forms-core"]);
  });

  test("ignores nothing when it names only the site's packages", () => {
    const { ignored } = parseReleasePayload(
      release({ "@gridkitjs/core": "0.21.0", "@gridkitjs/react": "0.21.0" }),
      EXPECTED,
    );
    assert.deepEqual(ignored, []);
  });

  test("leaves an ignored package's version unchecked", () => {
    const { ignored } = parseReleasePayload(
      release({
        "@gridkitjs/core": "0.21.0",
        "@gridkitjs/react": "0.21.0",
        "@gridkitjs/forms": "0.0.0-dev-20261106120000",
      }),
      EXPECTED,
    );
    assert.deepEqual(ignored, ["@gridkitjs/forms"]);
  });

  test("refuses a payload that lacks one of the site's packages", () => {
    const message = problemsOf(() =>
      parseReleasePayload(
        release({ "@gridkitjs/core": "0.21.0", "@gridkitjs/forms": "0.1.0" }),
        EXPECTED,
      ),
    );
    assert.match(message, /versions lacks @gridkitjs\/react/);
    assert.doesNotMatch(message, /forms/);
  });

  test("refuses a payload that names none of the site's packages", () => {
    const message = problemsOf(() =>
      parseReleasePayload(release({ "@gridkitjs/forms": "0.1.0" }), EXPECTED),
    );
    assert.match(message, /versions lacks @gridkitjs\/core/);
    assert.match(message, /versions lacks @gridkitjs\/react/);
  });

  test("refuses a prerelease of one of the site's packages", () => {
    const message = problemsOf(() =>
      parseReleasePayload(
        release({
          "@gridkitjs/core": "0.21.0",
          "@gridkitjs/react": "0.0.0-dev-20261106120000",
        }),
        EXPECTED,
      ),
    );
    assert.match(message, /versions\.@gridkitjs\/react must be a release/);
  });

  test("refuses versions that aren't an object, and bad SHAs", () => {
    const message = problemsOf(() =>
      parseReleasePayload(
        json({ sha: "abc", versions: [], manifestSha: null }),
        EXPECTED,
      ),
    );
    assert.match(message, /^ {2}sha must be a full/m);
    assert.match(message, /versions must be an object/);
    assert.match(message, /manifestSha must be a full/);
  });
});

describe("parseSnapshotPayload", () => {
  const snapshot = (/** @type {Record<string, unknown>} */ versions) =>
    json({ sha: SHA, versions, manifestRef: "docs-meta-next" });

  test("keeps the site's packages and ignores the rest", () => {
    const { payload, ignored } = parseSnapshotPayload(
      snapshot({
        "@gridkitjs/core": "0.0.0-dev-20261106120000",
        "@gridkitjs/forms-lookup": "0.0.0-dev-20261106120000",
        "@gridkitjs/react": "0.0.0-dev-20261106120000",
      }),
      EXPECTED,
    );
    assert.deepEqual(payload, {
      sha: SHA,
      versions: {
        "@gridkitjs/core": "0.0.0-dev-20261106120000",
        "@gridkitjs/react": "0.0.0-dev-20261106120000",
      },
      manifestRef: "docs-meta-next",
    });
    assert.deepEqual(ignored, ["@gridkitjs/forms-lookup"]);
  });

  test("refuses a payload that lacks one of the site's packages", () => {
    const message = problemsOf(() =>
      parseSnapshotPayload(
        snapshot({ "@gridkitjs/core": "0.0.0-dev-20261106120000" }),
        EXPECTED,
      ),
    );
    assert.match(message, /versions lacks @gridkitjs\/react/);
  });

  test("refuses a range for one of the site's packages", () => {
    const message = problemsOf(() =>
      parseSnapshotPayload(
        snapshot({
          "@gridkitjs/core": "^0.21.0",
          "@gridkitjs/react": "0.21.0",
        }),
        EXPECTED,
      ),
    );
    assert.match(message, /versions\.@gridkitjs\/core must be an exact/);
  });
});
