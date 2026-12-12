/**
 * Neon Object Storage (S3-compatible) through the Files SDK. Credentials and endpoint come from the AWS_* variables that
 * `neon deploy` / `neon env pull` write to .env.local. Résumés go to a private bucket; the database keeps only the key.
 * Nothing here is used unless those variables are set.
 */
export function createStorage(config, { log = console } = {}) {
  const { bucket } = config.storage;
  const enabled = Boolean(bucket && config.storage.endpoint && config.storage.accessKeyId && config.storage.secretAccessKey);
  let files = null;

  async function client() {
    if (!files) {
      const [{ Files }, { neon }] = await Promise.all([import("files-sdk"), import("files-sdk/neon")]);
      files = new Files({ adapter: neon({ bucket }) });
    }
    return files;
  }

  return {
    enabled,

    async putResume({ key, mimeType, buffer }) {
      await (await client()).upload(key, buffer, { contentType: mimeType });
      return { key };
    },

    /** A short-lived link the team can open; the bucket itself stays private. */
    async resumeUrl(key, { expiresIn = 300, filename } = {}) {
      return (await client()).url(key, { expiresIn, ...(filename ? { responseContentDisposition: `attachment; filename="${filename.replace(/["\\\r\n]/g, "_")}"` } : {}) });
    },

    async deleteResume(key) {
      try {
        await (await client()).delete(key);
      } catch (error) {
        log.warn?.(`[storage] could not delete ${key}: ${error.message}`);
      }
    },
  };
}
