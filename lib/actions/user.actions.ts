import { Query, ID } from 'node-appwrite'
import { createAdminClient } from '../appwrite'
import { AppwriteConfig } from '../appwrite/config'
import { avatarPlaceholderUrl } from '@/constants'
const getUserByEmail = async (email: string) => {
  const { databases } = await createAdminClient()
  const result = await databases.listDocuments(
    AppwriteConfig.databaseId,
    AppwriteConfig.usersCollectionId,
    [Query.equal('email', [email])]
  )
  return result.total > 0 ? result.documents[0] : null
}

const handleError = (error: unknown, message: string) => {
  console.log(error, message)
  throw error
}

export const sendEmailOTP = async (email: string) => {
  const { account } = await createAdminClient()
  try {
    const session = await account.createEmailToken(ID.unique(), email)
    return session.userId
  } catch (error) {
    handleError(error, 'Failed to send email OTP')
  }
}

export const createdAccount = async ({
  fullName,
  email,
}: {
  fullName: string
  email: string
}) => {
  const existingUser = await getUserByEmail(email)
  const accountId = await sendEmailOTP(email)
  if (!accountId) {
    throw new Error('Failed to send an OTP')
  }
  if (!existingUser) {
    const { databases } = await createAdminClient()
    await databases.createDocument(
      AppwriteConfig.databaseId,
      AppwriteConfig.usersCollectionId,
      ID.unique(),
      {
        fullName,
        email,
        avatar: avatarPlaceholderUrl,
        accountId,
      }
    )
  }
}
