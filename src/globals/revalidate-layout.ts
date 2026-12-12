import type { GlobalAfterChangeHook } from 'payload'

/** Header/footer appear on every page, so purge the whole layout cache. */
export const revalidateLayout: GlobalAfterChangeHook = async ({ doc, req }) => {
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch (error) {
    req.payload.logger.debug({ msg: 'Skipped revalidation outside the Next.js runtime', error })
  }
  return doc
}
