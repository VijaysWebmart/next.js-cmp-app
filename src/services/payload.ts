import config from '@payload-config'
import { getPayload } from 'payload'

/** Returns the cached Payload Local API client (server-only). */
export function getPayloadClient() {
  return getPayload({ config })
}
