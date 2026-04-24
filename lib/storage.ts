import { supabase } from "@/lib/supabase"

export const uploadCoverImage = async (file: File, userId: string): Promise<string | null> => {
  try {
    const fileExt = file.name.split(".").pop()
    const fileName = `${crypto.randomUUID()}.${fileExt}`
    const filePath = `${userId}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from("jobs-covers")
      .upload(filePath, file, { cacheControl: "3600", upsert: false })

    if (uploadError) {
      console.error("Error uploading file:", uploadError)
      throw uploadError
    }

    const { data } = supabase.storage.from("jobs-covers").getPublicUrl(filePath)
    return data.publicUrl
  } catch (error) {
    console.error("Error in uploadCoverImage:", error)
    return null
  }
}