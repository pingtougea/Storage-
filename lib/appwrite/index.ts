import { cookies } from 'next/headers'
import { AppwriteConfig } from './config'
import { Account, Avatars, Client, Databases } from 'node-appwrite'
import { get } from 'http'
export const createSessionClient = async () => {
  const client = new Client()
    .setEndpoint(AppwriteConfig.endpointUrl)
    .setProject(AppwriteConfig.projectId)

  const session = (await cookies()).get('appwrite-sesstion')
  if (!session || !session.value) {
    throw new Error('No session')
  }
  client.setSession(session.value)

  return {
    get account() {
      return new Account(client)
    },
    get databases() {
      return new Databases(client)
    },
  }
}

export const createAdminClient = async () => {
  const client = new Client()
    .setEndpoint(AppwriteConfig.endpointUrl)
    .setProject(AppwriteConfig.projectId)
    .setKey(AppwriteConfig.secretKey)
  return {
    get account() {
      return new Account(client)
    },
    get databases() {
      return new Databases(client)
    },
    get storage() {
      return new Storage(client)
    },
    get avatar() {
      return new Avatars(client)
    },
  }
}
