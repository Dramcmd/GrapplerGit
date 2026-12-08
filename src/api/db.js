/**
 * Local data layer — a drop-in replacement for the Base44 SDK client.
 *
 * Exposes the same surface the app uses (`db.auth`, `db.entities.<Name>`,
 * `db.integrations.Core`) but persists everything to the browser's
 * localStorage, so the app runs with no backend.
 *
 * Entity schemas live in ./entities/*.json; their `default` values are applied
 * on create, mirroring Base44 behaviour. To move to a real backend later, swap
 * this module's implementation and keep the same method signatures.
 */

const STORAGE_PREFIX = "grappler:";
const USER_KEY = `${STORAGE_PREFIX}auth:user`;

const schemaModules = import.meta.glob("./entities/*.json", { eager: true, import: "default" });
const SCHEMAS = Object.fromEntries(Object.values(schemaModules).map((s) => [s.name, s]));

const DEFAULT_USER = {
  id: "local-user",
  email: "athlete@grappler.local",
  full_name: "Local Athlete",
  role: "admin",
};

// ---------- storage helpers ----------

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`[db] Failed to persist ${key} (storage full?)`, err);
    throw err;
  }
};

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

const clone = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));

// ---------- query helpers ----------

/** Sort spec like "-created_date" (desc) or "date" (asc). */
const sortRecords = (records, sort) => {
  if (!sort) return records;
  const desc = sort.startsWith("-");
  const field = desc ? sort.slice(1) : sort;
  return [...records].sort((a, b) => {
    const av = a[field];
    const bv = b[field];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    const cmp = av < bv ? -1 : av > bv ? 1 : 0;
    return desc ? -cmp : cmp;
  });
};

const matchesValue = (actual, expected) => {
  if (expected && typeof expected === "object" && !Array.isArray(expected)) {
    if ("$in" in expected) return expected.$in.includes(actual);
    if ("$ne" in expected) return actual !== expected.$ne;
  }
  if (Array.isArray(actual) && !Array.isArray(expected)) return actual.includes(expected);
  return actual === expected;
};

const matchesQuery = (record, query = {}) =>
  Object.entries(query).every(([k, v]) => matchesValue(record[k], v));

const applyDefaults = (schema, data) => {
  const out = { ...data };
  for (const [field, def] of Object.entries(schema?.properties ?? {})) {
    if (out[field] === undefined && def.default !== undefined) out[field] = clone(def.default);
  }
  return out;
};

// ---------- entities ----------

const createEntity = (name) => {
  const key = `${STORAGE_PREFIX}entity:${name}`;
  const schema = SCHEMAS[name];
  const load = () => readJson(key, []);
  const save = (rows) => writeJson(key, rows);

  const query = async (q, sort, limit, skip = 0) => {
    const rows = sortRecords(load().filter((r) => matchesQuery(r, q)), sort);
    const end = limit != null ? skip + limit : undefined;
    return clone(rows.slice(skip, end));
  };

  return {
    list: (sort, limit, skip) => query({}, sort, limit, skip),
    filter: (q, sort, limit, skip) => query(q, sort, limit, skip),

    async get(id) {
      const row = load().find((r) => r.id === id);
      if (!row) throw Object.assign(new Error(`${name} ${id} not found`), { status: 404 });
      return clone(row);
    },

    async create(data) {
      const now = new Date().toISOString();
      const user = readJson(USER_KEY, DEFAULT_USER);
      const row = {
        ...applyDefaults(schema, data),
        id: newId(),
        created_date: now,
        updated_date: now,
        created_by: user.email,
      };
      save([...load(), row]);
      return clone(row);
    },

    async bulkCreate(items) {
      const created = [];
      for (const item of items) created.push(await this.create(item));
      return created;
    },

    async update(id, data) {
      const rows = load();
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) throw Object.assign(new Error(`${name} ${id} not found`), { status: 404 });
      rows[idx] = { ...rows[idx], ...data, id, updated_date: new Date().toISOString() };
      save(rows);
      return clone(rows[idx]);
    },

    async delete(id) {
      save(load().filter((r) => r.id !== id));
      return { id };
    },

    schema: async () => clone(schema),
  };
};

const entityCache = {};
const entities = new Proxy(
  {},
  {
    get(_, name) {
      if (typeof name !== "string") return undefined;
      if (!SCHEMAS[name]) console.warn(`[db] Unknown entity "${name}" — storing without a schema.`);
      return (entityCache[name] ??= createEntity(name));
    },
  }
);

// ---------- auth (single local user, always signed in) ----------

const auth = {
  async me() {
    const user = readJson(USER_KEY, null);
    if (user) return clone(user);
    writeJson(USER_KEY, DEFAULT_USER);
    return clone(DEFAULT_USER);
  },
  async updateMe(data) {
    const user = { ...(await auth.me()), ...data };
    writeJson(USER_KEY, user);
    return clone(user);
  },
  async isAuthenticated() {
    return true;
  },
  logout(redirectUrl) {
    // No real session locally; just reload so state resets.
    if (redirectUrl) window.location.href = redirectUrl;
  },
  redirectToLogin() {
    /* no-op: local mode is always authenticated */
  },
};

// ---------- integrations ----------

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const integrations = {
  Core: {
    /** Stores the file inline as a data URL (keep uploads small — localStorage is ~5MB). */
    async UploadFile({ file }) {
      return { file_url: await fileToDataUrl(file) };
    },
    /** No LLM backend locally; callers already fall back to empty results. */
    async InvokeLLM() {
      console.info("[db] InvokeLLM is not available in local mode; returning an empty result.");
      return {};
    },
  },
};

export const db = { auth, entities, integrations };
export default db;
