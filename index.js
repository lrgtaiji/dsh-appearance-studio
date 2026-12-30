import z from './vendor/schemastery.mjs';

/**
 * Durable appearance preferences. Every field is volatile so the Client edits
 * it through the Host settings document without remounting the Host plugin.
 */
export const Config = z.object({
  enabled: z.boolean().default(true).volatile(),
  textColor: z.string().default('#DEDFE1').volatile(),
  backgroundColor: z.string().default('#222325').volatile(),
});

/**
 * The Client half owns the live palette and the settings page. The Host's job
 * is to expose this entry's volatile schema to the settings service and to
 * suppress the generic generated form in favor of that custom page.
 * @param {import('@deepseek-ai/cordis').Context} ctx Host plugin context.
 */
export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(
      () => child.settings.configure({ auto: false }, ctx.fiber),
      'appearance-studio: use the custom appearance page',
    );
  });
}
