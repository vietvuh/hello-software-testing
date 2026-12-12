import { z } from 'zod';

export const configSchema = z.object({
  backendUrl: z.url().transform((url) => url.replace(/\/+$/, '')),
  idp: z.object({
    auth0: z.object({
      domain: z.string().min(1),
      clientId: z.string().min(1),
      audience: z.string().min(1),
      redirectUri: z.url(),
      scope: z.string().min(1),
    }),
  }),
});

export type AppConfig = z.infer<typeof configSchema>;
