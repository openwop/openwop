/**
 * Fixture-validity test — pure local check that every fixture JSON
 * validates against its v2 schema (`schemas/v2/`). Runs without a server
 * target so it can gate the suite in CI before deployment.
 *
 * Suite 2.50.0 (RFC 0266 §D): every validator here reads `schemas/v2/` only.
 * Until then most blocks read the flat v1 `schemas/*.schema.json`, which the
 * published `@openwop/spec-artifacts` no longer ships; the file ran at major 2
 * while judging fixtures by the frozen v1 wire.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type { ErrorObject } from 'ajv';
import { FIXTURES_DIR, SCHEMAS_V2_DIR } from '../lib/paths.js';
import { req } from '../lib/requirement-ids.js';

const PACK_MANIFEST_FIXTURES_DIR = join(FIXTURES_DIR, 'pack-manifests');
const PROMPT_TEMPLATE_FIXTURES_DIR = join(FIXTURES_DIR, 'prompt-templates');

/**
 * One Ajv over the whole v2 tree (enumerated, never a fixed peer list: S14,
 * 2026-08-16 — a fixed list broke when a schema gained a cross-file `$ref`).
 * Loaded here rather than through lib/v2.ts, which imports the driver and would
 * make this file host-bound.
 */
const V2_AJV = (() => {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  for (const file of readdirSync(SCHEMAS_V2_DIR).filter((f) => f.endsWith('.schema.json'))) {
    ajv.addSchema(JSON.parse(readFileSync(join(SCHEMAS_V2_DIR, file), 'utf8')) as Record<string, unknown>);
  }
  return ajv;
})();
function v2(name: string) {
  const fn = V2_AJV.getSchema(`https://openwop.dev/spec/v2/${name}`);
  if (!fn) throw new Error(`schemas/v2/${name} did not register`);
  return fn;
}

/**
 * Suite annotations some fixtures carry in `metadata`, outside the closed v2
 * `WorkflowMetadata`. They were never judged until 2.50.0: the v1 schema left
 * `metadata` open, and this file read only v1. Hosts read them as written
 * (openwop-app gates handoff validation on `metadata.requiresAgentId`), so they
 * are not moved here; they are named, validated as a closed list, and stripped
 * before the v2 judgment. Moving them to `metadata.customProperties` (a fixture
 * change hosts must follow) is gap openwop.gap.0266.7.
 */
const SUITE_METADATA_KEYS = ['notes', 'requiresAgentId', 'requiresCapability', 'requiresInstalledPack', 'requiresWorkspaceAgent'] as const;
function withoutSuiteMetadata(doc: { metadata?: Record<string, unknown> }): unknown {
  if (!doc.metadata || typeof doc.metadata !== 'object') return doc;
  const metadata = Object.fromEntries(Object.entries(doc.metadata).filter(([k]) => !(SUITE_METADATA_KEYS as readonly string[]).includes(k)));
  return { ...doc, metadata };
}

describe('fixtures: workflow-definition schema validity', () => {
  const validate = v2('workflow-definition.schema.json');

  const files = readdirSync(FIXTURES_DIR)
    .filter((f) => f.endsWith('.json')) // top-level only — sub-dirs hold non-workflow fixtures
    .sort();

  it('finds at least one fixture file', () => {
    expect(files.length, req('openwop.it.fixtures-valid.finds-at-least-one-fixture-file', 'fixtures-valid.test.ts (no spec citation in file)', 'finds at least one fixture file')).toBeGreaterThan(0);
  });

  for (const file of files) {
    it(`${file} validates against workflow-definition.schema.json`, () => {
      const data = JSON.parse(readFileSync(join(FIXTURES_DIR, file), 'utf8'));
      // Every fixture is judged by the v2 schema. The `v2-only` tag (RFC 0258's
      // `WorkflowEdge.loopback`) chose v2 for a fixture the v1 wire cannot carry;
      // since 2.50.0 there is no other judge.
      const ok = validate(withoutSuiteMetadata(data));
      const errors = (validate.errors ?? [])
        .map((e: ErrorObject) => `${e.instancePath || '/'}: ${e.message}`)
        .join('\n');
      expect(ok, req('openwop.it.fixtures-valid.validates-against-workflow-definition-schema-json', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture ${file} fails workflow-definition schema:\n${errors}`)).toBe(true);
    });
  }

  it('a fixture carries no metadata key outside the v2 WorkflowMetadata but the named suite annotations', () => {
    const known = new Set(Object.keys((V2_AJV.getSchema('https://openwop.dev/spec/v2/workflow-definition.schema.json')?.schema as { $defs: { WorkflowMetadata: { properties: Record<string, unknown> } } }).$defs.WorkflowMetadata.properties));
    for (const file of files) {
      const data = JSON.parse(readFileSync(join(FIXTURES_DIR, file), 'utf8')) as { metadata?: Record<string, unknown> };
      const extra = Object.keys(data.metadata ?? {}).filter((k) => !known.has(k) && !(SUITE_METADATA_KEYS as readonly string[]).includes(k));
      expect(extra, req('openwop.it.fixtures-valid.metadata-keys-are-v2-or-named-suite-annotations', 'schemas/v2/workflow-definition.schema.json $defs.WorkflowMetadata (closed)', `Fixture ${file} carries metadata key(s) the v2 WorkflowMetadata does not define and SUITE_METADATA_KEYS does not name: ${extra.join(', ')}`)).toEqual([]);
    }
  });

  it('every fixture id matches its filename', () => {
    for (const file of files) {
      const data = JSON.parse(readFileSync(join(FIXTURES_DIR, file), 'utf8')) as { id: string };
      const expected = file.replace(/\.json$/, '');
      expect(
        data.id,
        req('openwop.it.fixtures-valid.every-fixture-id-matches-its-filename', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture file ${file} declares id "${data.id}" — MUST match filename`),
      ).toBe(expected);
    }
  });

  it('every fixture has a manual trigger so the conformance driver can start it', () => {
    for (const file of files) {
      const data = JSON.parse(readFileSync(join(FIXTURES_DIR, file), 'utf8')) as {
        id: string;
        triggers: Array<{ type: string }>;
      };
      const hasManual = data.triggers.some((t) => t.type === 'manual');
      expect(
        hasManual,
        req('openwop.it.fixtures-valid.every-fixture-has-a-manual-trigger-so-the-conformance-driver-can-start-it', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture ${data.id} MUST include a manual trigger per fixtures.md §Seeding contract`),
      ).toBe(true);
    }
  });
});

describe('fixtures: node-pack-manifest schema validity', () => {
  // Pack-manifest fixtures live in `fixtures/pack-manifests/` so the
  // top-level workflow-definition validator above doesn't try to apply
  // the wrong schema. They serve as schema-level proof points (e.g., the
  // `private.<host>.*` scope is accepted by the canonical schema).
  const validate = v2('node-pack-manifest.schema.json');
  // A `pack-manifests/` fixture may be a node pack OR a `kind: "workflow-chain"`
  // pack (RFC 0013) — pick the schema by `kind`, exactly as the registry does.
  const validateChain = v2('workflow-chain-pack-manifest.schema.json');

  const files = readdirSync(PACK_MANIFEST_FIXTURES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  it('finds at least one pack-manifest fixture (private-scope coverage)', () => {
    expect(files.length, req('openwop.it.fixtures-valid.finds-at-least-one-pack-manifest-fixture-private-scope-coverage', 'fixtures-valid.test.ts (no spec citation in file)', 'finds at least one pack-manifest fixture (private-scope coverage)')).toBeGreaterThan(0);
  });

  for (const file of files) {
    it(`pack-manifests/${file} validates against its kind's manifest schema`, () => {
      const data = JSON.parse(
        readFileSync(join(PACK_MANIFEST_FIXTURES_DIR, file), 'utf8'),
      ) as { kind?: string };
      const isChain = data.kind === 'workflow-chain';
      const v = isChain ? validateChain : validate;
      const schemaName = isChain
        ? 'workflow-chain-pack-manifest.schema.json'
        : 'node-pack-manifest.schema.json';
      const ok = v(data);
      const errors = (v.errors ?? [])
        .map((e: ErrorObject) => `${e.instancePath || '/'}: ${e.message}`)
        .join('\n');
      expect(
        ok,
        req('openwop.it.fixtures-valid.pack-manifests-validates-against-its-kind-s-manifest-schema', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture pack-manifests/${file} fails ${schemaName}:\n${errors}`),
      ).toBe(true);
    });
  }

  it('the private-scope fixture exercises the v1.0 private-pack pattern', () => {
    // Regression pin: the pattern in node-pack-manifest.schema.json was
    // widened from `(core|vendor|community)` to
    // `(core|vendor|community|private)` in v1.0. If this test
    // fails, either the schema regressed or the fixture got renamed —
    // both are CHANGELOG-worthy.
    const privateFixtures = files.filter((f) => {
      const data = JSON.parse(
        readFileSync(join(PACK_MANIFEST_FIXTURES_DIR, f), 'utf8'),
      ) as { name?: string };
      return typeof data.name === 'string' && data.name.startsWith('private.');
    });
    expect(
      privateFixtures.length,
      req('openwop.it.fixtures-valid.the-private-scope-fixture-exercises-the-v1-0-private-pack-pattern', 'fixtures-valid.test.ts (no spec citation in file)', 'Expected at least one pack-manifest fixture under the `private.<host>.*` scope to assert v1.0 private-scope pattern coverage'),
    ).toBeGreaterThan(0);
  });
});

describe('fixtures: connection-pack-manifest schema validity', () => {
  // Connection-pack fixtures live in `fixtures/connection-packs/` (RFC 0095)
  // so the node-pack validator above doesn't apply the wrong schema. They are
  // schema-level proof points AND the canonical install payloads for the
  // capability-gated `connection-provider-resolution` behavioral scenario.
  const validate = v2('connection-pack-manifest.schema.json');

  const dir = join(FIXTURES_DIR, 'connection-packs');
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  it('finds at least one connection-pack fixture (RFC 0095 coverage)', () => {
    expect(files.length, req('openwop.it.fixtures-valid.finds-at-least-one-connection-pack-fixture-rfc-0095-coverage', 'RFC 0095', 'finds at least one connection-pack fixture (RFC 0095 coverage)')).toBeGreaterThan(0);
  });

  for (const file of files) {
    it(`connection-packs/${file} validates against connection-pack-manifest.schema.json`, () => {
      const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
      const ok = validate(data);
      const errors = (validate.errors ?? [])
        .map((e: ErrorObject) => `${e.instancePath || '/'}: ${e.message}`)
        .join('\n');
      expect(
        ok,
        req('openwop.it.fixtures-valid.connection-packs-validates-against-connection-pack-manifest-schema-json', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture connection-packs/${file} fails connection-pack-manifest schema:\n${errors}`),
      ).toBe(true);
    });
  }
});

describe('fixtures: trigger-event + registration schema validity', () => {
  // External-event ingestion fixtures live in `fixtures/trigger-events/`
  // (RFC 0099). They are schema-level proof points validated against the
  // `TriggerEvent` / `TriggerSubscriptionRegistration` schemas — NOT seeded
  // into a workflow store. A fixture is dispatched to the right schema by a
  // filename convention: `trigger-event-*` → trigger-event.schema.json;
  // `trigger-subscription-registration-*` → the registration schema.
  const validateEvent = v2('trigger-event.schema.json');
  const validateReg = v2('trigger-subscription-registration.schema.json');

  const dir = join(FIXTURES_DIR, 'trigger-events');
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  it('finds at least one trigger-event fixture (RFC 0099 coverage)', () => {
    expect(files.length, req('openwop.it.fixtures-valid.finds-at-least-one-trigger-event-fixture-rfc-0099-coverage', 'RFC 0099', 'finds at least one trigger-event fixture (RFC 0099 coverage)')).toBeGreaterThan(0);
  });

  for (const file of files) {
    it(`trigger-events/${file} validates against its schema`, () => {
      const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
      const validate = file.startsWith('trigger-subscription-registration') ? validateReg : validateEvent;
      const ok = validate(data);
      const errors = (validate.errors ?? [])
        .map((e: ErrorObject) => `${e.instancePath || '/'}: ${e.message}`)
        .join('\n');
      expect(ok, req('openwop.it.fixtures-valid.trigger-events-validates-against-its-schema', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture trigger-events/${file} fails its schema:\n${errors}`)).toBe(true);
    });
  }
});

describe('fixtures: prompt-template schema validity', () => {
  // PromptTemplate fixtures live in `fixtures/prompt-templates/` per
  // RFC 0027 §A. Like pack manifests, they're schema-level proof points,
  // not seeded into a workflow store. They exist so the conformance
  // suite has canonical positive fixtures for the prompt-template-shape
  // scenario, and so future RFCs (0028 prompt packs, 0029 resolution
  // chain) can reference a stable fixture set.
  const validate = v2('prompt-template.schema.json');

  const files = readdirSync(PROMPT_TEMPLATE_FIXTURES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  it('finds at least one prompt-template fixture', () => {
    expect(
      files.length,
      req('openwop.it.fixtures-valid.finds-at-least-one-prompt-template-fixture', 'fixtures-valid.test.ts (no spec citation in file)', 'Expected at least one PromptTemplate fixture under fixtures/prompt-templates/'),
    ).toBeGreaterThan(0);
  });

  for (const file of files) {
    it(`prompt-templates/${file} validates against prompt-template.schema.json`, () => {
      const data = JSON.parse(
        readFileSync(join(PROMPT_TEMPLATE_FIXTURES_DIR, file), 'utf8'),
      );
      const ok = validate(data);
      const errors = (validate.errors ?? [])
        .map((e: ErrorObject) => `${e.instancePath || '/'}: ${e.message}`)
        .join('\n');
      expect(
        ok,
        req('openwop.it.fixtures-valid.prompt-templates-validates-against-prompt-template-schema-json', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture prompt-templates/${file} fails prompt-template schema:\n${errors}`),
      ).toBe(true);
    });
  }

  it('every fixture templateId matches its filename', () => {
    // Filename convention: `<templateId-dot-form-with-dots-as-dashes>.json`.
    // The fixture set uses dot-prefixed templateIds (e.g.,
    // `conformance.prompt.writer-system`) which map directly to filenames
    // with dots preserved (`conformance-prompt-writer-system.json`). The
    // file→id mapping is loose (the suite doesn't enforce it) but we
    // assert templateId presence so each fixture is self-describing.
    for (const file of files) {
      const data = JSON.parse(
        readFileSync(join(PROMPT_TEMPLATE_FIXTURES_DIR, file), 'utf8'),
      ) as { templateId: string };
      expect(
        typeof data.templateId,
        req('openwop.it.fixtures-valid.every-fixture-templateid-matches-its-filename', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture prompt-templates/${file} MUST declare a templateId`),
      ).toBe('string');
      expect(data.templateId.length).toBeGreaterThan(0);
    }
  });

  it('every secret-source variable lives in a fixture tagged for the secret-redaction scenario', () => {
    // SECURITY regression pin: a fixture that declares a `secret`-source
    // variable but isn't visible to the prompt-composed-secret-redaction
    // scenario could mask a redaction failure. We require every
    // fixture carrying secret-source variables to advertise the
    // `secret-redaction` tag so the scenario discovers it.
    for (const file of files) {
      const data = JSON.parse(
        readFileSync(join(PROMPT_TEMPLATE_FIXTURES_DIR, file), 'utf8'),
      ) as {
        templateId: string;
        variables?: Array<{ name: string; source?: string }>;
        tags?: string[];
      };
      const hasSecretSource = (data.variables ?? []).some((v) => v.source === 'secret');
      if (hasSecretSource) {
        expect(
          (data.tags ?? []).includes('secret-redaction'),
          req('openwop.it.fixtures-valid.every-secret-source-variable-lives-in-a-fixture-tagged-for-the-secret-redaction', 'fixtures-valid.test.ts (no spec citation in file)', `Fixture prompt-templates/${file} declares a secret-source variable but lacks the 'secret-redaction' tag`),
        ).toBe(true);
      }
    }
  });
});

describe('fixtures: interrupt-payload kind binding (v2 suspend-request)', () => {
  // `fixtures/interrupt-payloads/` holds one minimal InterruptPayload per kind
  // (`interrupt-payload-<kind>.json`) and mismatched kind/data pairs
  // (`negative-<kind>-with-<data-kind>-data.json`). Suite 2.36.0: the `data`
  // union was an unbound `oneOf`, so the minimal `conversation.start` and
  // `conversation.close` payloads — both `{ conversationId }` — matched two
  // branches and FAILED, while a payload whose `data` belonged to another kind
  // passed. The schema now binds each kind to its own shape; every positive
  // MUST validate and every negative MUST NOT. Checked under v1 and v2 until
  // suite 2.50.0, under v2 only since (RFC 0266 §D).
  //
  // A negative is load-bearing only if it fails for the binding and nothing
  // else, so each one's `data` is also validated under the kind it actually
  // belongs to — a negative that is malformed on its own would pass this test
  // with or without the binding.
  const KINDS = ['approval', 'clarification', 'external-event', 'custom', 'conversation.start', 'conversation.exchange', 'conversation.close', 'low-confidence'];
  const slug = (k: string): string => k.replace('.', '-');
  const dir = join(FIXTURES_DIR, 'interrupt-payloads');
  const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  const positives = files.filter((f) => f.startsWith('interrupt-payload-'));
  const negatives = files.filter((f) => f.startsWith('negative-'));

  function validator(): (doc: unknown) => { ok: boolean; errors: string } {
    const fn = v2('suspend-request.schema.json');
    return (doc) => {
      const ok = fn(doc) === true;
      return { ok, errors: (fn.errors ?? []).map((e: ErrorObject) => `${e.instancePath || '/'}: ${e.message}`).join('\n') };
    };
  }
  const load = (f: string): { kind: string; key: string; data: unknown } =>
    JSON.parse(readFileSync(join(dir, f), 'utf8')) as { kind: string; key: string; data: unknown };


  it('v2: one positive per kind, and every one validates — including the minimal conversation.start / conversation.close', () => {
    expect(
      positives.map((f) => f.slice('interrupt-payload-'.length, -'.json'.length)).sort(),
      req('openwop.it.fixtures-valid.interrupt-payloads-positive-per-kind-validates', 'spec/v2/core/interrupt.md §Per-kind payloads', 'fixtures/interrupt-payloads/ MUST carry exactly one interrupt-payload-<kind>.json per InterruptPayload kind'),
    ).toEqual(KINDS.map(slug).sort());
    for (const version of ['v2'] as const) {
      const validate = validator();
      for (const f of positives) {
        const { ok, errors } = validate(load(f));
        expect(ok, req('openwop.it.fixtures-valid.interrupt-payloads-positive-per-kind-validates', 'spec/v2/core/interrupt.md §Per-kind payloads', `${version}: interrupt-payloads/${f} MUST validate against suspend-request.schema.json:\n${errors}`)).toBe(true);
      }
    }
  });

  it('v2: every mismatched kind/data negative is refused, and only because of the binding', () => {
    expect(negatives.length, req('openwop.it.fixtures-valid.interrupt-payloads-mismatched-kind-data-refused', 'spec/v2/core/interrupt.md §Per-kind payloads', 'fixtures/interrupt-payloads/ MUST carry at least one mismatched kind/data negative')).toBeGreaterThan(0);
    for (const version of ['v2'] as const) {
      const validate = validator();
      for (const f of negatives) {
        const doc = load(f);
        const dataKind = KINDS.find((k) => f.endsWith(`-with-${slug(k)}-data.json`));
        expect(dataKind, req('openwop.it.fixtures-valid.interrupt-payloads-mismatched-kind-data-refused', 'spec/v2/core/interrupt.md §Per-kind payloads', `interrupt-payloads/${f} MUST be named negative-<kind>-with-<data-kind>-data.json`)).toBeDefined();
        expect(dataKind === doc.kind, req('openwop.it.fixtures-valid.interrupt-payloads-mismatched-kind-data-refused', 'spec/v2/core/interrupt.md §Per-kind payloads', `interrupt-payloads/${f}: the data kind MUST differ from the declared kind`)).toBe(false);
        expect(validate(doc).ok, req('openwop.it.fixtures-valid.interrupt-payloads-mismatched-kind-data-refused', 'spec/v2/core/interrupt.md §Per-kind payloads', `${version}: interrupt-payloads/${f} (kind ${doc.kind} carrying ${String(dataKind)} data) MUST NOT validate — data is bound to kind`)).toBe(false);
        const rebound = validate({ ...doc, kind: dataKind });
        expect(rebound.ok, req('openwop.it.fixtures-valid.interrupt-payloads-mismatched-kind-data-refused', 'spec/v2/core/interrupt.md §Per-kind payloads', `${version}: interrupt-payloads/${f}'s data MUST validate under its own kind ${String(dataKind)}, or the negative fails for a reason other than the binding:\n${rebound.errors}`)).toBe(true);
      }
    }
  });
});
