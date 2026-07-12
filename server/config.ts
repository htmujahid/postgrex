export const config = {
  port: Number(process.env.PORT ?? 3003),
  isDev: process.env.NODE_ENV !== 'production',
}
